# Manual Setup & External Credentials Guide

This checklist lists every external service, real test account, and environment variable you need to prepare manually so the **AAU Configurable Student Clearance System** can run end-to-end with real MySQL 8, Google Sign-In, real email delivery, and the Gemini AI Clearance Assistant.

> **Security rule (NFR-012.3):** Never commit real API keys, SMTP passwords, JWT secrets, or `.env` files into Git. Place real values only in local `backend/.env` and `frontend/.env` (both are gitignored) or in your cloud host's secret manager (Vercel / Railway / Render).

---

## 1. Quick Checklist (What You Need to Provide)

| # | Item | Required for | Where it goes | Status |
|---|---|---|---|---|
| 1 | **Docker Desktop** (running MySQL 8) | Local database (`aau_clearance`, `aau_clearance_test`) | `docker-compose.yml` + `backend/.env` | [ ] |
| 2 | **Session JWT Secret** (random 32+ chars) | Signing `aau_session` httpOnly cookies | `backend/.env` (`SESSION_JWT_SECRET`) | [ ] |
| 3 | **Google OAuth 2.0 Web Client ID** | Real "Continue with Google" sign-in | `backend/.env` (`GOOGLE_CLIENT_ID`) & `frontend/.env` (`VITE_GOOGLE_CLIENT_ID`) | [ ] |
| 4 | **SMTP Email Provider** (e.g., **Resend**, Brevo, Gmail App Password, or Mailtrap) | Real email notifications & retry job | `backend/.env` (`EMAIL_MODE=smtp`, `SMTP_*`, `EMAIL_FROM`) | [ ] |
| 5 | **Gemini API Key** (Google AI Studio) | AI Clearance Assistant + File Search | `backend/.env` (`GEMINI_API_KEY`, `GEMINI_MODEL`) | [ ] |
| 6 | **Gemini File Search Store Name** | Indexing & searching approved AAU docs | `backend/.env` (`GEMINI_FILE_SEARCH_STORE`) | [ ] |
| 7 | **Real Test Google Account(s)** | Testing Google Sign-In live in browser | Seeded or imported into `user_account` + `role_assignment` | [ ] |
| 8 | **Public AAU Knowledge Docs** (PDF/DOCX/TXT/MD) | Uploading on `/admin/ai-knowledge` | Uploaded via System Admin UI (no student PII!) | [ ] |
| 9 | **Hosting URLs** *(only for deployed demo)* | CORS, QR verify links, frontend API base | `APP_BASE_URL`, `PUBLIC_VERIFY_BASE_URL`, `VITE_API_BASE_URL` | [ ] |

---

## 2. Database Setup (Docker Desktop + MySQL 8)

1. Finish installing **Docker Desktop** and start it until the whale icon shows *Engine running*.
2. Our repo already includes `docker-compose.yml` configured for MySQL 8 on `127.0.0.1:3306`.
3. Check the database credentials in `docker-compose.yml` and set matching values in `backend/.env`:
   - `DB_HOST=127.0.0.1`
   - `DB_PORT=3306`
   - `DB_USER=root`
   - `DB_PASSWORD=` *(match `MYSQL_ROOT_PASSWORD` in `docker-compose.yml`)*
   - `DB_NAME=aau_clearance`
   - `DB_NAME_TEST=aau_clearance_test`
4. Once Docker is up, we will run:
   ```powershell
   docker compose up -d
   npm.cmd run setup
   npm.cmd run seed
   npm.cmd test
   ```

---

## 3. Session Security Secret

Generate a strong random 64-character hex string locally in PowerShell:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Paste the output into `backend/.env` as `SESSION_JWT_SECRET`.

---

## 4. Google OAuth 2.0 Setup (Google Sign-In)

The system uses **Google Identity Services (ID Token verification)** via `google-auth-library` on the backend — **no Google Client Secret is required**, only the **Web Client ID** (`*.apps.googleusercontent.com`).

### Step-by-step in Google Cloud Console
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create (or select) a project (e.g., `AAU-Clearance-Pilot`).
2. Go to **Google Auth Platform → Branding / OAuth consent screen**:
   - **App name:** `AAU Student Clearance System`
   - **User support email:** your project email
   - **Audience:**
     - If you are inside AAU's Google Workspace org, choose **Internal** (restricts automatically to `@aau.edu.et`).
     - If using a personal Google Cloud project for testing, choose **External** (Testing mode) and add your real test Gmail / `@aau.edu.et` accounts under **Test users**.
3. Go to **Clients → Create Client**:
   - **Application type:** `Web application`
   - **Name:** `AAU Clearance Web Client`
   - **Authorized JavaScript origins:**
     - `http://localhost:5173` *(local Vite dev server)*
     - Add your deployed Vercel URL later (e.g., `https://your-app.vercel.app`)
   - **Authorized redirect URIs:** *(leave empty for GIS popup/One Tap, or add `http://localhost:5173`)*
4. Copy the generated **Client ID** (`xxxxxxxx.apps.googleusercontent.com`) into **both**:
   - `backend/.env` → `GOOGLE_CLIENT_ID=...`
   - `frontend/.env` → `VITE_GOOGLE_CLIENT_ID=...`

> **Note:** Once you provide `VITE_GOOGLE_CLIENT_ID`, tell me and I will wire the live Google Identity Services (`accounts.google.com/gsi/client`) button script directly into `frontend/src/auth/SignInPage.jsx`.

---

## 5. Real User Testing Accounts & Domain Rule (`BR-001`)

By policy (`BR-001`), `ALLOWED_EMAIL_DOMAIN=aau.edu.et` rejects any Google account outside `@aau.edu.et` with `403 DOMAIN_NOT_ALLOWED`.

### Option A: Testing with real `@aau.edu.et` accounts *(Recommended)*
Prepare 1–3 real `@aau.edu.et` Google accounts (e.g., your own student account or teammates' accounts) and tell me which role(s) to assign to each:
- Example Student test account: `your.student@aau.edu.et` → `ROLE_STUDENT` (CNCS, Information Science)
- Example Staff / Officer test account: `teammate1@aau.edu.et` → `ROLE_DEPARTMENT_OFFICER` or `ROLE_REGISTRAR_OFFICER`
- Example Admin test account: `teammate2@aau.edu.et` → `ROLE_SYSTEM_ADMIN` or `ROLE_COLLEGE_ADMIN`

*(Remember: a signed-in Google account with no active `role_assignment` row lands on `/access-denied?reason=NO_ROLE` per FR-005 — so every real test account must be seeded or added via Admin/College Admin before signing in!)*

### Option B: Temporary testing with `@gmail.com` before AAU accounts are ready
- **Only for local dev testing**, you can temporarily set `ALLOWED_EMAIL_DOMAIN=gmail.com` in `backend/.env` (and add your Gmail under Google Cloud OAuth **Test users** + seed that Gmail in `user_account`).
- **Before final submission/defense**, restore `ALLOWED_EMAIL_DOMAIN=aau.edu.et` and keep `DEV_LOGIN_ENABLED=true` locally so you can also demonstrate all 15 seeded `@aau.edu.et` personas cleanly without needing 15 separate Google accounts.

---

## 6. Email Delivery Setup (Resend SMTP or Compatible Provider)

Our backend (`backend/src/services/emailAdapter.js`) uses standard **Nodemailer SMTP**, so any SMTP provider works with zero code changes!

### Option 1: **Resend SMTP** *(Recommended — simple, generous free tier)*
1. Create a free account at [resend.com](https://resend.com/).
2. Go to **API Keys → Create API Key** (permission: *Sending access*) and copy the key starting with `re_...`.
3. Under **Domains**:
   - If you own a domain, verify it so you can send to any recipient from `clearance@yourdomain.com`.
   - On Resend's free sandbox (without a custom domain), set `EMAIL_FROM=onboarding@resend.dev` (note: Resend sandbox only delivers to the email address you signed up to Resend with — perfect for testing with your own account!).
4. Put these values in `backend/.env`:
   ```env
   EMAIL_MODE=smtp
   EMAIL_FROM=onboarding@resend.dev
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=465
   SMTP_USER=resend
   SMTP_PASSWORD=re_your_resend_api_key_here
   ```

### Option 2: **Gmail App Password** *(Quick personal testing)*
1. Enable 2-Step Verification on your Google account.
2. Create an **App Password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Put these values in `backend/.env`:
   ```env
   EMAIL_MODE=smtp
   EMAIL_FROM=yourname@gmail.com
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_USER=yourname@gmail.com
   SMTP_PASSWORD=xxxx xxxx xxxx xxxx
   ```

### Option 3: **Mailtrap / Ethereal** *(Safe inbox sandbox — never emails real people)*
- Great for testing emails for all 15 synthetic `@aau.edu.et` demo users without bouncing!
- Create a free sandbox inbox at [mailtrap.io](https://mailtrap.io/) and copy its `SMTP_HOST`, `SMTP_PORT` (`2525` or `587`), `SMTP_USER`, and `SMTP_PASSWORD`.

### Option 4: **Console Mode** *(No external account needed)*
- Keep `EMAIL_MODE=console` in `backend/.env` — all emails succeed locally and log metadata safely without leaving your machine.

---

## 7. Gemini API & File Search Store Setup (AI Clearance Assistant)

Per the final report (§1.9.2, FR-126 to FR-135, BR-072 to BR-077):
- One `GEMINI_API_KEY` powers both the Interactions API (`GEMINI_MODEL`) and Gemini File Search (`GEMINI_FILE_SEARCH_STORE`).
- Pilot runs on the **free tier** using **public AAU documents only** (zero student data or personal records).

### Step-by-step
1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and sign in.
2. Click **Create API key** and copy it → `GEMINI_API_KEY=...` in `backend/.env`.
3. Confirm the model name → `GEMINI_MODEL=gemini-3.5-flash-lite` *(if Google AI Studio exposes a different active flash-lite preview/stable ID in your region when you test, e.g. `gemini-2.5-flash-lite`, update `GEMINI_MODEL` in `backend/.env` without touching code)*.
4. **Create your Gemini File Search Store** (run once after setting `GEMINI_API_KEY` in `backend/.env`):
   ```powershell
   Set-Location C:\Users\Administrator\.gemini\antigravity\scratch\web-cms\backend
   node -e "import('dotenv/config'); const { GoogleGenAI } = await import('@google/genai'); const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const store = await ai.fileSearchStores.create({ config: { displayName: 'aau-clearance-knowledge-pilot' } }); console.log('GEMINI_FILE_SEARCH_STORE=' + store.name);"
   ```
5. Copy the printed `fileSearchStores/xxxxxxxx` value into `backend/.env` as `GEMINI_FILE_SEARCH_STORE`.

---

## 8. Official Public AAU Knowledge Documents (for AI Assistant Testing)

Prepare **2–4 public, non-personal** documents (`.pdf`, `.docx`, `.txt`, or `.md`, max 20 MB each) to upload via **System Admin → AI Knowledge Management (`/admin/ai-knowledge`)**:
1. **AAU Undergraduate & Evening Clearance Guidelines** (procedures, 14-day return rule, required offices)
2. **AAU Graduate Clearance & Thesis Deposit Guide** (8-office route, Kennedy Library deposit)
3. **Lost Student ID Card Replacement Guide** (Woreda Police 300 ETB cash receipt, Registrar 200 ETB digital fee, gate display rules)
4. **Clearance FAQ & Office Contact Hours**

> **Privacy rule (BR-074, BR-075):** Never include real student names, ID numbers, phone numbers, or receipts in uploaded knowledge documents.

---

## 9. File Storage & Deployment URLs *(Optional — for Online Hosting)*

### Local Development
- `STORAGE_DRIVER=local`
- `STORAGE_DIR=./storage`
- `APP_BASE_URL=http://localhost:5173`
- `PUBLIC_VERIFY_BASE_URL=http://localhost:5173`
- `VITE_API_BASE_URL=/api/v1`

### Cloud Pilot Deployment (e.g., Vercel + Railway / Render)
- **Backend host (Railway / Render):**
  - Set `NODE_ENV=production`
  - Set `DEV_LOGIN_ENABLED=false` *(required — server refuses to start if `true` in production)*
  - Set `APP_BASE_URL=https://your-frontend.vercel.app`
  - Set `PUBLIC_VERIFY_BASE_URL=https://your-frontend.vercel.app`
  - Set `STORAGE_DRIVER=database` *(if your backend host has ephemeral disk)* or mount a persistent volume for `STORAGE_DIR`
- **Frontend host (Vercel):**
  - Set `VITE_API_BASE_URL=https://your-backend.up.railway.app/api/v1`
  - Set `VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com`
  - Set `VITE_USE_MOCKS=false`

---

## 10. Ready-to-Fill Local Environment Templates

Create these two files locally (**never commit them to Git**) by copying from `.env.example` and filling in your values:

### A. `backend/.env`
```env
# Runtime
NODE_ENV=development
PORT=4000
APP_BASE_URL=http://localhost:5173
PUBLIC_VERIFY_BASE_URL=http://localhost:5173
LOG_LEVEL=info

# MySQL 8 (matches docker-compose.yml)
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<YOUR_MYSQL_ROOT_PASSWORD>
DB_NAME=aau_clearance
DB_NAME_TEST=aau_clearance_test

# Auth & Session
SESSION_JWT_SECRET=<GENERATE_64_CHAR_HEX_SECRET>
SESSION_COOKIE_NAME=aau_session
GOOGLE_CLIENT_ID=<YOUR_CLIENT_ID>.apps.googleusercontent.com
ALLOWED_EMAIL_DOMAIN=aau.edu.et
DEV_LOGIN_ENABLED=true

# Email (use console for local dev, or smtp with Resend / Mailtrap / Gmail)
EMAIL_MODE=smtp
EMAIL_FROM=onboarding@resend.dev
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASSWORD=<YOUR_RESEND_API_KEY>

# Storage & Background Scheduler
STORAGE_DRIVER=local
STORAGE_DIR=./storage
SCHEDULER_ENABLED=true
SCHEDULER_INTERVAL_SECONDS=60

# Gemini API + File Search (backend only)
GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FILE_SEARCH_STORE=fileSearchStores/<YOUR_STORE_ID>
```

### B. `frontend/.env`
```env
VITE_API_BASE_URL=/api/v1
VITE_GOOGLE_CLIENT_ID=<YOUR_CLIENT_ID>.apps.googleusercontent.com
VITE_USE_MOCKS=false
```

---

## 11. Information You Can Send Back to Me When Ready

You do **not** need to paste secret keys into chat if you prefer putting them straight into `backend/.env` and `frontend/.env` yourself. Just let me know:
1. **Docker status:** Ready / running?
2. **Real test account email(s) & desired role(s):** e.g. `student@aau.edu.et` (`ROLE_STUDENT`), `admin@aau.edu.et` (`ROLE_SYSTEM_ADMIN`) — so I can add them cleanly to the dev seed if you want.
3. **Google OAuth:** Ready for me to wire the live Google Identity Services popup script into `SignInPage.jsx`?
4. **Email provider choice:** Resend SMTP, Mailtrap, Gmail App Password, or Console mode?
5. **Gemini API & File Search Store:** Whether you've placed `GEMINI_API_KEY` and want me to run the store-creation command for you locally.
