<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/icon-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/icon-light.svg">
  <img src="docs/icon-light.svg" alt="Mini Cloud" width="160">
</picture>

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

1. **Upload**: `carga.php` hashes the file with SHA-256, stores unique content in `uploads/<hash>`, and writes the row into `archivos`.
2. **Presence**: each open tab sends a 20 s heartbeat to `senalizar.php?accion=usuarios`; active peers appear online.
3. **P2P Send**: clicking *Send P2P* fetches the blob and negotiates an `RTCDataChannel` via SDP offers, answers, and ICE candidates stored in the `senal` table.
4. **Receive & Propagate**: the receiver reconstructs chunks, checks SHA-256, and submits to `guardar.php`, which verifies the hash again and adds the file to the collective catalog.

### Quick Start

Requirements: **PHP 8.1+** with `pdo_sqlite` (or `pdo_mysql`) and a modern WebRTC browser.

```bash
git clone https://github.com/Lott-Campuzano/mini-cloud.git
cd mini-cloud
php -S localhost:8080
```

Open <http://localhost:8080/> — SQLite (`data/proyecto_saw.sqlite`) and `uploads/` are created automatically on first request.

To share across your local network:

```bash
php -S 0.0.0.0:8080
```

> `php -S` is intended for local/LAN development. Use Apache or Nginx with PHP-FPM in production.

To test P2P on a single computer, open two different browsers (or an incognito window) signed into two different accounts and send a file between them.

### Project Structure

```text
mini-cloud/
├── index.php          Collective vault UI: list, upload, download, delete, P2P
├── login.php          Sign-in form
├── register.php       Registration form
├── verificar.php      Step 2: single-use access token verification
├── process.php        Two-step login handler, CSRF, and lockout limits
├── sign.php           Account creation endpoint
├── config.php         Config, PDO bootstrap, auto DDL tables, helpers
├── carga.php          Upload handler: SHA-256 CAS storage + DB insert
├── listar.php         Full catalog JSON endpoint
├── descargar.php      Download by SHA-256 hash with original filename
├── borrado.php        Owner-only delete endpoint
├── guardar.php        Double-verified registration of P2P-received files
├── senalizar.php      WebRTC SDP/ICE signaling mailbox & peer presence
├── logout.php         Session teardown
├── assets/
│   ├── app.js         Vault UI controller
│   └── p2p.js         WebRTC engine (16 KiB chunks, SHA-256, swarm)
├── docs/              Static GitHub Pages demo site + real screenshots
├── data/              SQLite database (auto-created, gitignored)
└── uploads/           Hash-named file blobs (auto-created, gitignored)
```

### Configuration (Optional)

Everything is optional: with no env vars set, mini-cloud runs on SQLite and displays login tokens on screen.

| Variable | Purpose | Default |
|---|---|---|
| `SAW_DB_DRIVER` | `sqlite` or `mysql` | `sqlite` |
| `SAW_DB_DSN` | PDO DSN for MySQL | `mysql:host=localhost;dbname=mi_base;charset=utf8mb4` |
| `SAW_DB_USER` | MySQL username | `user` |
| `SAW_DB_PASS` | MySQL password | `pass` |
| `SAW_SMTP_USER` | Email address for sending login tokens | *(on-screen token)* |
| `SAW_SMTP_PASS` | SMTP password or app password | — |
| `SAW_SMTP_HOST` | SMTP host | `smtp.gmail.com` |
| `SAW_SMTP_PORT` | SMTP STARTTLS port | `587` |

For email delivery, install PHPMailer in `vendor/` (`composer require phpmailer/phpmailer`). If absent, mini-cloud automatically falls back to local on-screen token mode.

### Limitations & Notes

- `php -S` is not a production web server.
- WebRTC uses Google's public STUN server (`stun:stun.l.google.com:19302`); strict symmetric NATs may require a self-hosted TURN server.
- Before initiating a P2P push, the sender downloads the file from the server; direct peer traffic starts right after.
- No automatic storage quotas or expiration cleanup yet.
- Designed for a single server instance (the database acts as the signaling mailbox).

### Documentation & Help

- **Full manual (Getting Started → Troubleshooting):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Interactive Help page:** <https://lott-campuzano.github.io/mini-cloud/ayuda.html>
- **Contact (only official channels):**
  - Open a GitHub Issue: <https://github.com/Lott-Campuzano/mini-cloud/issues/new>
  - Email: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)

### License

Distributed under the **MIT License**. See [LICENSE](LICENSE). Built by [Lott Campuzano](https://github.com/Lott-Campuzano).

---

<a id="español"></a>
## Español

Proyecto final de la materia de **Ingeniería de Software**.
Sitio demostrativo interactivo: **<https://lott-campuzano.github.io/mini-cloud/>**

### ¿Qué es mini-cloud?

mini-cloud es una nube privada mínima: un servidor PHP con una base de datos y una carpeta de archivos, más un cliente web que convierte a cada navegador en un nodo de la red. Los archivos viven de forma permanente en el repositorio (visibles para todos los usuarios) y, además, pueden viajar **directo de una máquina a otra** por WebRTC, en chunks y con verificación de integridad, al estilo de un cliente torrent.

No necesita frameworks, ni Composer obligatorio, ni servicios externos: con PHP 8 arranca en segundos.

### Funciones principales

#### Repositorio colectivo con permanencia
- **Un solo repositorio para todos**: cada usuario autenticado ve la lista completa de archivos, quién los subió y cuándo.
- **Permanencia real**: el catálogo vive en la base de datos, no en el navegador. Al cambiar de equipo o cerrar sesión, todo sigue ahí.
- **Almacenamiento por contenido (content-addressed)**: cada archivo se guarda en `uploads/` con su hash **SHA-256** como nombre. Si dos personas suben el mismo contenido, solo existe una copia en disco.
- **Subida múltiple** arrastrando y soltando o con el selector de archivos, con avisos de progreso y errores.
- **Descarga por hash con el nombre original** del archivo.
- **Borrado seguro**: únicamente quien subió un archivo puede eliminarlo.
- **Cero configuración**: SQLite se crea sola en `data/` al primer arranque y `uploads/` se genera automáticamente.

#### Intercambio P2P tipo torrent (WebRTC)
- **Envío directo entre máquinas**: el archivo se transmite por un `RTCDataChannel`, sin pasar por el servidor.
- **Transferencias en chunks de 16 KiB** con control de flujo (máximo 1 MiB en vuelo) y barra de progreso en tiempo real.
- **Verificación SHA-256 doble**: el receptor comprueba el hash al reconstruir el archivo y el servidor lo vuelve a comprobar en `guardar.php` antes de aceptarlo.
- **Efecto swarm**: el archivo recibido se registra en el repositorio y desde ese momento cualquier máquina puede descargarlo o reenviarlo.
- **Panel de máquinas conectadas**: presencia con latidos cada 20 s; al elegir «enviar P2P» se muestra el destino disponible.
- **Señalización sin servicios extra**: las ofertas SDP y los candidatos ICE viajan por `senalizar.php`, un buzón respaldado en la propia base de datos.

#### Cuentas y seguridad
- Registro con `password_hash` (bcrypt) y login en **dos pasos**: contraseña + token de un solo uso de 64 caracteres hexadecimales.
- El token se envía por **correo SMTP** si configuras las variables de entorno; si no, se muestra en pantalla para uso local.
- **Protección CSRF** en el paso de verificación y **consultas preparadas** en todas las operaciones con la base de datos.
- **Límite de intentos**: 5 fallos por usuario y 10 por IP, con bloqueo automático de 10 minutos.
- Rutas y nombres saneados: los archivos solo se resuelven a partir de un hash SHA-256 válido y la descarga se sirve con `X-Content-Type-Options: nosniff`.
- Credenciales **solo por variables de entorno**, nunca en el código.

### Puesta en marcha

Requisitos: **PHP 8.1+** con `pdo_sqlite` (o `pdo_mysql`) y sesiones habilitadas, más un navegador moderno con WebRTC.

```bash
git clone https://github.com/Lott-Campuzano/mini-cloud.git
cd mini-cloud
php -S localhost:8080
```

Abre <http://localhost:8080/>: la base de datos SQLite y la carpeta de archivos se crean solas en el primer arranque.

Para compartir entre máquinas de la red local:

```bash
php -S 0.0.0.0:8080
```

Y en las demás abre `http://IP-DE-LA-MAQUINA:8080/`, cada una con su propio usuario.

#### Probar el P2P en una sola computadora
Abre la aplicación en dos navegadores distintos (por ejemplo Chrome y Safari, o una ventana de incógnito) e inicia sesión con usuarios diferentes. Se verán en «Máquinas conectadas»; envía un archivo por P2P y comprueba que el receptor lo recibe y lo registra.

### Configuración con MySQL y correo SMTP

```bash
export SAW_DB_DRIVER=mysql
export SAW_DB_DSN='mysql:host=localhost;dbname=mini_cloud;charset=utf8mb4'
export SAW_DB_USER=mini_cloud
export SAW_DB_PASS='una-contraseña-segura'
export SAW_SMTP_USER='tu-correo@ejemplo.com'
export SAW_SMTP_PASS='contraseña-de-aplicación'

php -S 0.0.0.0:8080
```

Para el correo, instala PHPMailer en `vendor/` con Composer (`composer require phpmailer/phpmailer`). Si no está disponible, mini-cloud vuelve automáticamente al modo local.

### Novedades de la versión 1.0.0

- Primera versión estable del repositorio colectivo con permanencia en base de datos.
- Intercambio P2P por WebRTC con chunks de 16 KiB, control de flujo y verificación SHA-256.
- Presencia de máquinas y señalización sin servicios externos.
- Login en dos pasos con token por correo o en pantalla, CSRF y bloqueo por intentos.
- Almacenamiento content-addressed con deduplicación automática.
- SQLite sin configuración y soporte opcional de MySQL.

### Roadmap

- [ ] Cuotas de almacenamiento y caducidad de archivos.
- [ ] Servidor TURN propio para redes restrictivas.
- [ ] Carpetas, etiquetas y búsqueda.
- [ ] Pruebas automatizadas del flujo de login y de la API.
- [ ] Contenedor Docker de un solo comando.

### Documentación y Ayuda

- **Manual completo (Getting Started → Problemas y soluciones):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Página de ayuda interactiva:** <https://lott-campuzano.github.io/mini-cloud/ayuda.html>
- **Contacto (únicos medios oficiales):**
  - Abrir un Issue en GitHub: <https://github.com/Lott-Campuzano/mini-cloud/issues/new>
  - Correo electrónico: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)

### Licencia

Distribuido bajo la licencia **MIT**. Consulta [LICENSE](LICENSE). Hecho por [Lott Campuzano](https://github.com/Lott-Campuzano).
