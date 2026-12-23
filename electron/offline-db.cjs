/**
 * Offline local PostgreSQL (PGlite) for the Windows desktop build.
 * - Persistent database in %APPDATA%/GestNexus/offline-db
 * - Applies bundled Drizzle migrations once
 * - Seeds the local administrator + company so login works without internet
 * - Exposes a local PostgreSQL wire-protocol socket for the existing `pg` pool
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

function splitSqlStatements(sql) {
  const out = []
  let cur = ''
  let inSingle = false
  let inDouble = false
  let inLineComment = false
  let inBlockComment = false
  let dollarTag = null

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i]
    const next = sql[i + 1]

    if (inLineComment) {
      cur += ch
      if (ch === '\n') inLineComment = false
      continue
    }
    if (inBlockComment) {
      cur += ch
      if (ch === '*' && next === '/') { cur += next; i++; inBlockComment = false }
      continue
    }
    if (dollarTag) {
      cur += ch
      if (sql.startsWith(dollarTag, i)) {
        cur += dollarTag.slice(1)
        i += dollarTag.length - 1
        dollarTag = null
      }
      continue
    }
    if (inSingle) {
      cur += ch
      if (ch === "'" && next === "'") { cur += next; i++ }
      else if (ch === "'") inSingle = false
      continue
    }
    if (inDouble) {
      cur += ch
      if (ch === '"') inDouble = false
      continue
    }

    if (ch === '-' && next === '-') { cur += ch + next; i++; inLineComment = true; continue }
    if (ch === '/' && next === '*') { cur += ch + next; i++; inBlockComment = true; continue }
    if (ch === "'") { inSingle = true; cur += ch; continue }
    if (ch === '"') { inDouble = true; cur += ch; continue }
    if (ch === '$') {
      const m = /^\$[A-Za-z0-9_]*\$/.exec(sql.slice(i))
      if (m) { dollarTag = m[0]; cur += m[0]; i += m[0].length - 1; continue }
    }
    if (ch === ';') {
      const trimmed = cur.trim()
      if (trimmed) out.push(trimmed)
      cur = ''
      continue
    }
    cur += ch
  }
  const tail = cur.trim()
  if (tail) out.push(tail)
  return out
}

async function applyMigrations(db, appRoot, log) {
  await db.exec(`
    DO $$ BEGIN
      IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_user') THEN
        CREATE ROLE app_user NOLOGIN;
      END IF;
    END $$;
    GRANT app_user TO postgres;
    CREATE TABLE IF NOT EXISTS desktop_migrations (
      tag text PRIMARY KEY,
      applied_at timestamptz DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS desktop_migration_errors (
      tag text NOT NULL,
      statement_no integer NOT NULL,
      message text NOT NULL,
      created_at timestamptz DEFAULT now()
    );
  `)
  const appliedRes = await db.query('SELECT tag FROM desktop_migrations')
  const applied = new Set(appliedRes.rows.map(r => r.tag))

  const journalPath = path.join(appRoot, 'drizzle', 'meta', '_journal.json')
  if (!fs.existsSync(journalPath)) throw new Error('drizzle/meta/_journal.json não encontrado na instalação')
  const journal = JSON.parse(fs.readFileSync(journalPath, 'utf8'))
  const tags = (journal.entries || []).map(e => e.tag)

  let skipped = 0
  for (const tag of tags) {
    if (applied.has(tag)) continue
    const file = path.join(appRoot, 'drizzle', `${tag}.sql`)
    if (!fs.existsSync(file)) { log('migração ausente:', tag); continue }
    const sql = fs.readFileSync(file, 'utf8')
    const statements = splitSqlStatements(sql)
    let ok = 0
    let failed = 0
    for (let i = 0; i < statements.length; i++) {
      try {
        await db.exec(statements[i])
        ok++
      } catch (e) {
        failed++
        const msg = String(e && e.message ? e.message : e).slice(0, 1000)
        try {
          await db.query(
            'INSERT INTO desktop_migration_errors (tag, statement_no, message) VALUES ($1, $2, $3)',
            [tag, i + 1, msg]
          )
        } catch {}
        log(`migração ${tag} stmt#${i + 1} ignorado: ${msg.slice(0, 180)}`)
      }
    }
    try {
      await db.query('INSERT INTO desktop_migrations (tag) VALUES ($1) ON CONFLICT DO NOTHING', [tag])
    } catch {}
    log(`migração ${tag}: ${ok} OK, ${failed} ignorados`)
  }

  // Extra manual migration shipped with source
  const extra = path.join(appRoot, 'src', 'lib', 'db', 'migrations', 'add_account_status_and_settings.sql')
  if (fs.existsSync(extra) && !applied.has('__extra_account_status')) {
    for (const st of splitSqlStatements(fs.readFileSync(extra, 'utf8'))) {
      try { await db.exec(st) } catch (e) { log('extra SQL ignorado:', String(e.message || e).slice(0, 160)) }
    }
    await db.query("INSERT INTO desktop_migrations (tag) VALUES ('__extra_account_status') ON CONFLICT DO NOTHING")
  }
  skipped = tags.length - applied.size
  log(`migrações concluídas (${skipped} novas)`)
}

async function seedOfflineAdmin(db, log) {
  const email = process.env.DESKTOP_ADMIN_EMAIL || 'evaristopaulocassoma00@gmail.com'
  const password = process.env.DESKTOP_ADMIN_PASSWORD || 'Nexus@2026!'
  const bcrypt = require('bcryptjs')
  const hash = await bcrypt.hash(password, 10)

  let existing = await db.query('SELECT id FROM accounts WHERE email = $1', [email])
  if (existing.rows.length > 0) {
    log('conta local já existe:', email)
    return { email, password }
  }

  const accountId = crypto.randomUUID()
  const tenantId = crypto.randomUUID()
  const userId = crypto.randomUUID()
  const warehouseId = crypto.randomUUID()

  await db.query(
    `INSERT INTO accounts (id, email, password_hash, full_name, phone, country, currency, language, timezone,
      email_verified, is_active, is_super_admin)
     VALUES ($1,$2,$3,$4,$5,'AO','AOA','pt','Africa/Luanda',true,true,true)`,
    [accountId, email, hash, 'Administrador GestNexus', '+244900000000']
  )
  await db.query(
    `INSERT INTO tenants (id, name, slug, email, phone, country, currency, timezone, plan, status,
      primary_owner_id, setup_completed_at)
     VALUES ($1,$2,$3,$4,$5,'AO','AOA','Africa/Luanda','trial','active',$6,now())`,
    [tenantId, 'GestNexus Local', 'local', email, '+244900000000', accountId]
  )
  await db.query(
    `INSERT INTO account_tenants (id, account_id, tenant_id, role, is_owner, is_active, accepted_at)
     VALUES ($1,$2,$3,'owner',true,true,now())`,
    [crypto.randomUUID(), accountId, tenantId]
  )
  await db.query(
    `INSERT INTO users (id, tenant_id, account_id, email, password_hash, full_name, role,
      is_active, is_super_admin)
     VALUES ($1,$2,$3,$4,$5,$6,'owner',true,true)`,
    [userId, tenantId, accountId, email, hash, 'Administrador GestNexus']
  )
  await db.query(
    `INSERT INTO warehouses (id, tenant_id, name, code, is_default, is_active)
     VALUES ($1,$2,$3,'MAIN',true,true) ON CONFLICT DO NOTHING`,
    [warehouseId, tenantId, 'Armazém Principal']
  )
  await db.query(
    `INSERT INTO system_settings (id, key, value, description)
     VALUES ($1,'bank_details',$2,'Dados bancários BFA Angola') ON CONFLICT (key) DO NOTHING`,
    [crypto.randomUUID(), JSON.stringify({
      bank: 'BFA',
      bic: '005100002271454910116',
      iban: 'BFA000600005240713230132',
      entity: '00252',
      reference: '921193115',
    })]
  )
  log('conta local criada:', email)
  return { email, password }
}

async function startLocalDatabase(appRoot, dataDir, log) {
  const { PGlite } = require('@electric-sql/pglite')
  const { PGLiteSocketServer } = require('@electric-sql/pglite-socket')

  fs.mkdirSync(dataDir, { recursive: true })
  const dbDir = path.join(dataDir, 'offline-db')
  log('abrindo base de dados local:', dbDir)
  const db = await PGlite.create({ dataDir: dbDir })
  await applyMigrations(db, appRoot, log)
  const admin = await seedOfflineAdmin(db, log)

  const port = Number(process.env.DESKTOP_DB_PORT || 0)
  const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 25 })
  await server.start()
  const actualPort = server.port
  log('servidor PostgreSQL local na porta', actualPort)

  return {
    port: actualPort,
    admin,
    stop: async () => {
      try { await server.stop() } catch {}
      try { await db.close() } catch {}
    },
  }
}

module.exports = { startLocalDatabase, splitSqlStatements }
