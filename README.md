<div align="center">

# ☁️ mini-cloud

**A tiny self-hosted cloud and WebRTC P2P file vault in plain PHP + SQLite.**  
Upload once, grab it from any machine, or beam it straight browser-to-browser without handing your files to a tech giant.

[![Version](https://img.shields.io/badge/Version-1.0.0-111827?style=flat-square)](https://github.com/Lott-Campuzano/mini-cloud/releases/tag/v1.0.0)
[![PHP](https://img.shields.io/badge/PHP-8.1%2B-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net/)
[![SQLite](https://img.shields.io/badge/SQLite-Default-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![WebRTC](https://img.shields.io/badge/WebRTC-P2P-333333?style=flat-square&logo=webrtc&logoColor=white)](https://webrtc.org/)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

**English** · [Español](docs/README.es.md)

<img src="docs/capturas/repositorio.png" alt="mini-cloud collective repository with files and connected peers" width="900">

</div>

---

## What is this?

**mini-cloud** is what happens when you just want to move files between computers without installing Nextcloud, Docker Compose stacks, or 900 MB of npm packages. It's a plain PHP 8 server, a SQLite database (or MySQL if you insist), and a vanilla JS frontend that turns every open browser tab into a WebRTC peer. No frameworks, no Composer, no build step.

## What it does

### Shared content-addressed vault
- **One shared pool:** Every logged-in user sees the full file list, who uploaded what, and when.
- **SHA-256 deduplication:** Files live in `uploads/` named after their SHA-256 hash. Upload the exact same meme twice and it still only takes up disk space once.
- **Zero setup:** SQLite (`data/`) and `uploads/` create themselves on the first request.
- **Owner-only delete:** Anyone can download (served with `X-Content-Type-Options: nosniff` and the original filename), only the uploader can delete.

### Browser-to-browser WebRTC P2P
- **Direct transfers:** Files fly over an `RTCDataChannel` in **16 KiB chunks** with flow control (max 1 MiB in flight) and a live progress bar, bypassing the server.
- **Checked twice:** The receiving browser verifies the SHA-256 hash after reassembly, and `guardar.php` checks it again before registering the file.
- **Swarm effect:** Once a peer receives a file, it lands in the shared catalog so other machines can pull it too.
- **No external signaling server:** Presence heartbeats (every 20 s), SDP offers, and ICE candidates all pass through `senalizar.php` using the same database.

### Accounts & security basics
- `password_hash` (bcrypt) plus **two-step login** (password + one-time 64-hex token sent via SMTP if configured, or printed on screen for local use).
- CSRF tokens, prepared SQL statements everywhere, and rate limits (5 failed logins per user / 10 per IP trigger a 10-minute cooldown).
- Secrets live in environment variables only, never hardcoded.

## Screenshots

| Sign In | Register |
| :---: | :---: |
| <img src="docs/capturas/login.png" alt="Login screen" width="380"> | <img src="docs/capturas/registro.png" alt="Registration screen" width="380"> |

## How it actually works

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

## Run it in 10 seconds

You just need **PHP 8.1+** with `pdo_sqlite` (or `pdo_mysql`) and a normal browser with WebRTC:

```bash
git clone https://github.com/Lott-Campuzano/mini-cloud.git
cd mini-cloud
php -S localhost:8000
```

Open `http://localhost:8000/`. Want to share across your LAN? Run `php -S 0.0.0.0:8000` and open `http://<your-ip>:8000/` on the other machines. To test P2P on one laptop, just open a second browser or an incognito tab with another account.

## Files

```text
mini-cloud/
├── index.php        # Main UI: list, upload, download, delete, P2P
├── login.php        # Login + 2-step token check (verificar.php / process.php)
├── register.php     # Account signup (sign.php)
├── config.php       # PDO config, auto-schema & helpers
├── carga.php        # SHA-256 upload handler
├── descargar.php    # Hash-based download with original filename
├── borrado.php      # Owner-only delete
├── guardar.php      # Verifies & stores incoming P2P transfers
├── senalizar.php    # WebRTC SDP/ICE signaling & online peers
└── assets/          # Vanilla JS (app.js, p2p.js) & CSS
```

## License

MIT © 2026 [Lott Campuzano](https://github.com/Lott-Campuzano) (Software Engineering final project).
