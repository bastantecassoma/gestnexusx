/**
 * GestNexus Desktop (Windows) - offline-first + online-capable.
 * Starts an embedded local PostgreSQL (PGlite) with persisted data, then boots
 * the bundled Next.js server on 127.0.0.1 and opens the native window.
 * Online features (e-mail OTP, R2 uploads, external APIs) work when internet is
 * available; all core ERP/POS features work with zero internet connection.
 */
const { app, BrowserWindow, shell, dialog, Tray, Menu, nativeImage } = require('electron')
const path = require('path')
const fs = require('fs')
const http = require('http')

const isDev = !app.isPackaged
const APP_PORT = Number(process.env.PORT || 3210)
const APP_URL = `http://127.0.0.1:${APP_PORT}`
// Start directly on the local company login (offline-first, no public domain redirects)
const START_PATH = process.env.DESKTOP_START_PATH || `/c/${process.env.DESKTOP_TENANT_SLUG || 'local'}/login`
const START_URL = APP_URL + START_PATH

let mainWindow = null
let tray = null
let serverStarted = false
let starting = null
let localDb = null

function getAppRoot() {
  // asar: false so server.js / .next / drizzle are real files on disk
  return isDev ? path.join(__dirname, '..') : app.getAppPath()
}

function log(...args) {
  try {
    const line = `[${new Date().toISOString()}] ${args.join(' ')}\n`
    const logDir = path.join(app.getPath('userData'), 'logs')
    fs.mkdirSync(logDir, { recursive: true })
    fs.appendFileSync(path.join(logDir, 'desktop.log'), line)
  } catch {}
  console.log('[GestNexus]', ...args)
}

function ensureUserEnv() {
  const userEnv = path.join(app.getPath('userData'), '.env')
  const example = path.join(getAppRoot(), '.env.example')
  if (!fs.existsSync(userEnv) && fs.existsSync(example)) {
    try {
      fs.copyFileSync(example, userEnv)
      log('criado ficheiro de configuração:', userEnv)
    } catch (e) {
      log('não foi possível criar .env do utilizador:', String(e))
    }
  }
  return userEnv
}

function loadEnv() {
  const root = getAppRoot()
  const userEnv = ensureUserEnv()
  const candidates = [path.join(root, '.env'), userEnv]
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        require('dotenv').config({ path: p, override: false })
        log('carregado env:', p)
      } catch (e) {
        log('falha ao carregar env:', p, String(e))
      }
    }
  }
}

function waitForServer(url, timeoutMs = 120000) {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get(url, (res) => { res.resume(); resolve(true) })
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) return reject(new Error('O servidor local não iniciou a tempo.'))
        setTimeout(tick, 700)
      })
      req.setTimeout(3000, () => {
        try { req.destroy() } catch {}
        if (Date.now() - start > timeoutMs) reject(new Error('Timeout ao iniciar o servidor local.'))
        else setTimeout(tick, 700)
      })
    }
    tick()
  })
}

async function startServer() {
  if (serverStarted) return
  if (starting) return starting
  starting = (async () => {
    loadEnv()

    process.env.NODE_ENV = 'production'
    process.env.DESKTOP_MODE = 'true'
    process.env.PORT = String(APP_PORT)
    process.env.HOSTNAME = '127.0.0.1'
    if (!process.env.NEXTAUTH_URL) process.env.NEXTAUTH_URL = APP_URL
    if (!process.env.NEXTAUTH_URL_INTERNAL) process.env.NEXTAUTH_URL_INTERNAL = APP_URL
    if (!process.env.NEXTAUTH_SECRET) process.env.NEXTAUTH_SECRET = 'gestnexus-desktop-local-secret-change-me'
    process.env.ALLOWED_HOSTS = (process.env.ALLOWED_HOSTS ? process.env.ALLOWED_HOSTS + ',' : '') + 'localhost,127.0.0.1'

    // Offline-first: use embedded local PostgreSQL unless the user opted into a cloud DB
    if (process.env.DESKTOP_USE_CLOUD_DB === 'true' && process.env.DATABASE_URL) {
      log('modo Online: usando DATABASE_URL configurado')
    } else {
      const { startLocalDatabase } = require('./offline-db.cjs')
      localDb = await startLocalDatabase(getAppRoot(), app.getPath('userData'), log)
      const localUrl = `postgresql://postgres:postgres@127.0.0.1:${localDb.port}/postgres`
      process.env.DATABASE_URL = localUrl
      process.env.DATABASE_URL_ADMIN = localUrl
      log('modo Offline-first: base de dados local pronta')
    }

    const serverRoot = getAppRoot()
    process.chdir(serverRoot)
    const serverPath = path.join(serverRoot, 'server.js')
    if (!fs.existsSync(serverPath)) {
      throw new Error('server.js não encontrado em: ' + serverPath)
    }
    log('a iniciar servidor na porta', APP_PORT)
    require(serverPath)
    await waitForServer(APP_URL, 120000)
    serverStarted = true
    log('servidor pronto:', APP_URL)
  })().catch((e) => { starting = null; throw e })
  return starting
}

function createWindow(showLoading = false) {
  const root = getAppRoot()
  const iconPath = path.join(root, 'public', 'icons', 'icon-512.png')
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    title: 'GestNexus',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    backgroundColor: '#0b1220',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  })

  mainWindow.once('ready-to-show', () => mainWindow && mainWindow.show())

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http') && !url.startsWith(APP_URL) && !url.startsWith('http://localhost')) {
      shell.openExternal(url)
      return { action: 'deny' }
    }
    return { action: 'allow' }
  })

  mainWindow.webContents.on('did-fail-load', (_e, code, desc, validatedURL) => {
    log('falha ao carregar:', code, desc, validatedURL)
    if (mainWindow) {
      const offline = path.join(root, 'public', 'offline.html')
      if (fs.existsSync(offline)) mainWindow.loadFile(offline).catch(() => {})
    }
  })

  mainWindow.on('close', (e) => {
    if (!app.isQuiting) {
      e.preventDefault()
      mainWindow.hide()
    }
  })
  mainWindow.on('closed', () => { mainWindow = null })

  const loading = path.join(root, 'public', 'loading.html')
  if (showLoading && fs.existsSync(loading)) mainWindow.loadFile(loading).catch(() => {})
  else mainWindow.loadURL(START_URL)
}

function createTray() {
  const root = getAppRoot()
  const iconPath = path.join(root, 'public', 'icons', 'icon-192.png')
  try {
    const img = fs.existsSync(iconPath) ? nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }) : nativeImage.createEmpty()
    tray = new Tray(img)
    const menu = Menu.buildFromTemplate([
      { label: 'Abrir GestNexus', click: () => { if (mainWindow) { mainWindow.show(); mainWindow.focus() } else { createWindow() } } },
      { label: 'Recarregar', click: () => { if (mainWindow) mainWindow.loadURL(START_URL) } },
      { type: 'separator' },
      { label: 'Sair', click: () => { app.isQuiting = true; app.quit() } },
    ])
    tray.setToolTip('GestNexus')
    tray.setContextMenu(menu)
    tray.on('double-click', () => { if (mainWindow) { mainWindow.show(); mainWindow.focus() } })
  } catch (e) { log('tray falhou:', String(e)) }
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.show(); mainWindow.focus() }
  })

  app.whenReady().then(async () => {
    createWindow(true)
    try {
      await startServer()
      if (mainWindow) mainWindow.loadURL(START_URL)
      createTray()
    } catch (e) {
      log('erro ao iniciar:', String(e && e.stack ? e.stack : e))
      const userEnv = path.join(app.getPath('userData'), '.env')
      dialog.showErrorBox(
        'GestNexus - Erro ao iniciar',
        (e && e.message ? e.message : String(e)) +
        '\n\nConfiguração: ' + userEnv +
        '\nLogs: ' + path.join(app.getPath('userData'), 'logs', 'desktop.log')
      )
      app.quit()
    }
  })
}

app.on('window-all-closed', () => { /* mantém em execução no tray no Windows */ })
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
app.on('before-quit', () => {
  app.isQuiting = true
  if (localDb) localDb.stop().catch(() => {})
})
