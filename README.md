# Physiotherapy Clinic Platform

![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MariaDB](https://img.shields.io/badge/MySQL%20%2F%20MariaDB-003545?logo=mariadb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Caddy%20HTTPS-2496ED?logo=docker&logoColor=white)

🇫🇷 [Version française](README.fr.md) · the interface and the detailed guides ([deployment](DEPLOIEMENT.md), [Windows](WINDOWS.md)) are in French.

A complete web platform for a physiotherapy practice: patients **buy rehabilitation programs** and **book appointments online**; the physiotherapist manages the **calendar, patient records, sales and invoices** from an admin area. Front end in HTML/CSS/JS, back end in Node.js + Express, MySQL/MariaDB database, Stripe payments, ready to host with Docker and automatic HTTPS.

## Screenshots

| Home | Program catalog |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![Program catalog](docs/screenshots/programs.png) |
| **Online booking** | **Patient: weekly exercise program** |
| ![Online booking](docs/screenshots/booking.png) | ![Patient program](docs/screenshots/patient-program.png) |
| **Admin: weekly calendar** | **Admin: patient record** |
| ![Admin calendar](docs/screenshots/admin-agenda.png) | ![Patient record](docs/screenshots/admin-patient-file.png) |

<p align="center"><img src="docs/screenshots/mobile-home.png" alt="Mobile home page" width="260"></p>

*Demo data: every patient, appointment and practitioner shown is fictional.*

## Features

**For patients**
- Program catalog with filters, purchase by card (Stripe Checkout), numbered **PDF invoice** sent by e-mail
- Week-by-week programs with exercises to tick off, embedded videos, progress saved across devices
- **Session log**: pain (0–10), feeling and comment after each session, with automatic advice when pain is high
- Online booking: calendar → time slot → details; HTML e-mails with a **calendar invite (.ics)**, a **reminder the day before** and a cancellation link
- Personal space (programs, appointments, invoices, profile), **password reset**, **GDPR**: data export and account deletion

**For the physiotherapist** (`/admin.html`)
- Dashboard (today's and this week's appointments, patients, monthly sales)
- **Weekly calendar** with opening hours, closures and blocked slots; click an empty slot to add an appointment
- Appointment details: status in one click (confirmed, done, **no-show**, cancelled), **private session notes**, rescheduling
- **Patient records**: search, private notes, full history, purchased programs with progress, **pain chart**
- Programs and exercises editor (editing keeps patients' progress), sales, invoices, **CSV export for accounting**

## Security and reliability

- Passwords hashed with **bcrypt**, server-side sessions stored in the database, `Secure` / `HttpOnly` cookies
- **Strict Content Security Policy** (Helmet), **CSRF protection**, **rate limiting** on sensitive routes
- Other devices signed out when the password changes; reset links valid for 1 hour
- A unique index prevents double booking of the same slot, even with simultaneous clicks
- Invoices keep a copy of the billing name and e-mail, so they stay valid for 10 years even if the account is deleted
- **Automatic GDPR purge** of old appointments (36 months by default)
- Non-destructive database migrations (`npm run db:migrate`), `/api/health` endpoint for monitoring, graceful shutdown, startup warnings when the production configuration is incomplete

## Quick start (local)

Prerequisites: Node.js 20+ and a running MySQL 8 or MariaDB 10.4+.

```bash
npm install
npm run setup      # creates .env, the database, the MySQL user and demo data
npm start          # → http://localhost:3000
```

Demo accounts (development only, recreated on every `db:init`):

| Role | E-mail | Password |
|---|---|---|
| Physiotherapist (admin) | `kine@cabinet.fr` | `MotDePasse123` |
| Patient | `patient@test.fr` | `patient1234` |

Without a Stripe key, purchases are validated without payment (demo mode). Without SMTP, e-mails are printed in the terminal.

## Deployment

The app ships with a `Dockerfile`, a `docker-compose.yml` and a **Caddy** configuration for automatic HTTPS, plus an nginx alternative, a pm2 config and a backup script. Step-by-step guide: [DEPLOIEMENT.md](DEPLOIEMENT.md).

## Security scans

Two scans run on every push and pull request ([workflow](.github/workflows/security.yml)):

- **SAST** with **Semgrep**: reads the source code and fails on any finding that is neither fixed nor justified.
- **DAST** with **OWASP ZAP**: starts a disposable copy of the site on a Docker network without internet access, logs in as a demo patient and attacks it.

```bash
./security/semgrep.sh
./security/zap.sh
```

What they found, what was fixed and what was dismissed: [SECURITE.md](SECURITE.md) (in French).

## Commands

| Command | Purpose |
|---|---|
| `npm run setup` | Full install: `.env`, database + MySQL user, demo data (`-- --reset` to start over) |
| `npm start` / `npm run dev` | Start the site / start with auto-reload |
| `npm run db:init` | **Development only**: recreate all tables + demo data (blocked in production) |
| `npm run db:migrate` | Install the schema if empty, otherwise apply changes without data loss |
| `npm run create-admin -- email "password" First Last` | Create the physiotherapist account or change its password |
| `npm run test-mail -- you@example.com` | Check the SMTP configuration |

## Project layout

```
database/   schema.sql, seed data, demo accounts, migrations
src/
  server.js   Express app, security middleware, routes, graceful shutdown
  config.js   .env loading + production checks
  jobs.js     appointment reminders, GDPR purge
  routes/     auth · programs · orders (Stripe) · appointments · account · admin
  lib/        slots · patients · invoice (PDF) · ics · e-mail templates · mailer · auth
public/     HTML pages, CSS, one script per page; js/admin/ for calendar, patients, management
deploy/     Caddyfile (HTTPS), nginx.conf, backup.sh
```
