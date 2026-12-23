# GestNexus Desktop (Windows) — Offline + Online

## O que é
A versão para computador é um executável Windows (`.exe`) que inclui:
- Servidor Next.js completo empacotado (sem needing Node instalado no PC)
- Base de dados **PostgreSQL local incorporada (PGlite)**, persistida em
  `%APPDATA%\GestNexus\offline-db`
- Todas as migrações e tabelas do sistema (mesmo esquema da versão web)
- Conta administrador local criada automaticamente no primeiro arranque
- Tray icon, atalho no ambiente de trabalho e no menu Iniciar

## Como funciona
- **Offline (sem internet):** todas as funções principais (POS, vendas, stock,
  clientes, contabilidade, facturas, relatórios) funcionam normalmente com a
  base de dados local.
- **Online (com internet):** funções que dependem de serviços externos (envio de
  e-mail/OTP via Resend, upload de ficheiros para R2, integrações) funcionam
  quando houver ligação e as chaves estiverem configuradas.

## Instalação
1. Execute `GestNexus-Setup-1.0.7.exe` (instalador) ou
   `GestNexus-Portable-1.0.7.exe` (portátil, sem instalação).
2. No primeiro arranque, a aplicação cria a base de dados local e aplica as
   migrações (pode demorar alguns segundos).
3. Inicie sessão com:
   - **Empresa (tenant):** `local`
   - **E-mail:** `evaristopaulocassoma00@gmail.com`
   - **Palavra-passe:** `Nexus@2026!`
   Altere a palavra-passe após o primeiro acesso.

## Configuração opcional (e-mail, R2, etc.)
Edite o ficheiro `%APPDATA%\GestNexus\.env` (criado automaticamente a partir do
`.env.example`) e reinicie o GestNexus.

Para ligar a versão desktop a uma base de dados cloud em vez da local, defina:
```
DESKTOP_USE_CLOUD_DB=true
DATABASE_URL=postgresql://...
```

## Logs e dados
- Logs: `%APPDATA%\GestNexus\logs\desktop.log`
- Base de dados: `%APPDATA%\GestNexus\offline-db`
- Configuração: `%APPDATA%\GestNexus\.env`

## Compilar a partir do código
```bash
npm install
npm run desktop:build      # gera instalador + portátil em dist-electron/
npm run desktop:dev        # executa em modo desenvolvimento
```
