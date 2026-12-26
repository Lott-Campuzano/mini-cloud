<div align="center">

# ☁️ mini-cloud

**Minimalist self-hosted private cloud: collective file repository with SHA-256 content-addressed storage and browser-to-browser WebRTC P2P transfers.**

[![Version](https://img.shields.io/badge/Version-1.0.0-111827?style=flat-square)](https://github.com/Lott-Campuzano/mini-cloud/releases/tag/v1.0.0)
[![PHP](https://img.shields.io/badge/PHP-8.1%2B-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net/)
[![SQLite](https://img.shields.io/badge/SQLite-Default-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![WebRTC](https://img.shields.io/badge/WebRTC-P2P-333333?style=flat-square&logo=webrtc&logoColor=white)](https://webrtc.org/)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

**English** · [Español](docs/README.es.md)

<img src="docs/capturas/repositorio.png" alt="mini-cloud collective repository with files and connected peers" width="900">

</div>

---

## What is mini-cloud?

**mini-cloud** is a zero-framework private cloud: a lightweight PHP server backed by SQLite (or MySQL) plus a vanilla JavaScript web client that turns every browser into a P2P node. Files persist permanently in a shared repository and can also travel **directly peer-to-peer over WebRTC** in 16 KiB chunks with end-to-end SHA-256 verification — no third-party cloud, no Composer required, and zero frontend build steps.

## Key Features

### Collective Content-Addressed Repository
- **Shared persistent catalog:** Every authenticated user sees all files, uploaders, and timestamps across devices and sessions.
- **SHA-256 deduplication:** Files are stored in `uploads/` by their SHA-256 digest — duplicate uploads never consume extra disk space.
- **Zero configuration:** SQLite (`data/`) and `uploads/` initialize automatically on first run.
- **Safe deletion:** Only the original uploader can delete a file; downloads serve with `X-Content-Type-Options: nosniff` and original filenames.

### Torrent-Style WebRTC P2P Exchange
- **Direct browser-to-browser transfer:** Streams chunks of **16 KiB** over `RTCDataChannel` with flow control (max 1 MiB in flight) and live progress bars.
- **Double SHA-256 integrity check:** Verified both on the receiving browser and again server-side in `guardar.php`.
- **Swarm persistence:** Received files register in the shared repository so any connected peer can download or relay them.
- **Zero-dependency signaling:** Presence heartbeats (every 20 s), SDP offers, and ICE candidates run through `senalizar.php` using the app's own database.

### Security & Authentication
- `password_hash` (bcrypt) + **two-step login** (password + one-time 64-hex token via SMTP or local screen display).
- CSRF protection, prepared SQL statements everywhere, and rate limiting (5 failures per user / 10 per IP with 10-minute lockout).
- All credentials supplied strictly through environment variables.

## Screenshots

| Sign In | Register |
| :---: | :---: |
| <img src="docs/capturas/login.png" alt="Login screen" width="380"> | <img src="docs/capturas/registro.png" alt="Registration screen" width="380"> |

## Architecture

```mermaid
flowchart LR
  subgraph A["Peer A · Browser"]
    UI1["app.js + p2p.js"]
  end
  subgraph B["Peer B · Browser"]
    UI2["app.js + p2p.js"]
  end
  subgraph S["PHP Server"]
    API["index.php · JSON API"]
    DB[("SQLite / MySQL")]
    FS["uploads/ (SHA-256)"]
  end

  UI1 <-->|"SDP · ICE"| API
  UI2 <-->|"SDP · ICE"| API
  API --- DB
  API --- FS
  UI1 == "WebRTC DataChannel · 16 KiB chunks" ==> UI2
```

## Quick Start

**Requirements:** PHP **8.1+** with `pdo_sqlite` (or `pdo_mysql`) and a modern WebRTC browser.

```bash
git clone https://github.com/Lott-Campuzano/mini-cloud.git
cd mini-cloud
php -S localhost:8000
```

Open `http://localhost:8000/` (or bind `php -S 0.0.0.0:8000` to share across devices on your LAN). To test P2P on a single computer, open two different browsers or an incognito window with two accounts and click **Send P2P**.

## Project Structure

```text
mini-cloud/
├── index.php        # Collective repository UI (list, upload, download, P2P)
├── login.php        # Login & 2-step token verification (verificar.php / process.php)
├── register.php     # Account creation (sign.php)
├── config.php       # PDO setup, schema auto-init & helpers
├── carga.php        # SHA-256 content-addressed upload handler
├── descargar.php    # Safe hash-based file download
├── borrado.php      # Owner-only deletion
├── guardar.php      # Server-side verification & registration of P2P transfers
├── senalizar.php    # WebRTC SDP/ICE signaling & peer presence
└── assets/          # Vanilla JS (app.js, p2p.js) & responsive CSS
```

## License

MIT © 2026 [Lott Campuzano](https://github.com/Lott-Campuzano) — Software Engineering Capstone Project.
