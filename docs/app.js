'use strict';

(function () {
  const CHUNK_BYTES = 16 * 1024;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     1. Bilingual dictionary (EN / ES)
     ------------------------------------------------------------------------ */
  const I18N = {
    en: {
      skip: 'Skip to content',
      'nav.sandbox': 'Sandbox',
      'nav.screenshots': 'Screenshots',
      'nav.architecture': 'Architecture',
      'nav.run': 'Run Locally',
      'hero.eyebrow': 'PHP 8.1+ · SQLite · WebRTC DataChannel · SHA-256',
      'hero.title': 'Collective file vault with direct P2P exchange.',
      'hero.lead': 'mini-cloud is a self-hosted private file repository written in plain PHP 8.1+, SQLite, and vanilla JavaScript. Every upload is stored once under its SHA-256 digest and can be sent machine-to-machine over WebRTC in 16 KiB chunks, with no Composer, no build step, and no external signaling server.',
      'hero.ctaDemo': 'Try SHA-256 & P2P Sandbox ↓',
      'hero.ctaCode': 'Inspect Source on GitHub ↗',
      'hero.termLabel': 'quick start · zero configuration',
      'hero.termFoot': 'Creates data/proyecto_saw.sqlite and uploads/ automatically on first request.',
      'spec.runtime': 'Runtime',
      'spec.db': 'Database',
      'spec.storage': 'Storage',
      'spec.p2p': 'P2P Frame',
      'spec.auth': 'Auth',
      'spec.deps': 'Dependencies',
      'spec.depsVal': 'Zero required',
      copy: 'Copy',
      copied: 'Copied',
      'sandbox.title': 'Interactive Vault & WebRTC Signaling Sandbox',
      'sandbox.lead': 'Runs entirely in your browser with real <code>crypto.subtle.digest(\'SHA-256\')</code> hashing. Drop a file (or test with sample payloads) to inspect content-addressed deduplication and step through the <code>senalizar.php</code> SDP/ICE handshake.',
      'vault.panelTitle': 'A · Content-Addressed Storage (carga.php → uploads/<sha256>)',
      'vault.dropTitle': 'Drop any local file here or click to select',
      'vault.dropHint': 'Nothing leaves your device. Digests are computed locally via Web Crypto SHA-256.',
      'vault.sampleDup': 'test duplicate bytes (renamed)',
      'vault.lastDigest': 'Last computed SHA-256 digest',
      'vault.diskPath': 'Disk path (ruta_de_hash)',
      'vault.resultLabel': 'registrar_archivo() outcome',
      'vault.waiting': 'Waiting for file input',
      'table.file': 'Filename (nombre)',
      'table.size': 'Size',
      'table.author': 'Uploaded by',
      'table.action': 'P2P',
      'p2p.panelTitle': 'B · WebRTC P2P Handshake & 16 KiB Chunk Transfer (p2p.js + senalizar.php)',
      'p2p.selectLabel': 'Choose file to send P2P',
      'p2p.run': 'Run Handshake & Send',
      'p2p.step': 'Step Next',
      'p2p.corrupt': 'Simulate Corrupted Chunk',
      'p2p.reset': 'Reset',
      'shots.title': 'Real Application Screenshots',
      'shots.lead': 'Captured directly from a running PHP 8 + SQLite instance. Select any image to inspect full resolution in a native dialog viewer.',
      'shots.inspect': 'Inspect ↗',
      'shots.repoTitle': 'Collective Vault & Online Peers',
      'shots.repoDesc': 'Shared SQLite catalog visible to all signed-in users, multi-file drag-and-drop, and live P2P machine presence.',
      'shots.loginTitle': 'Two-Step Access',
      'shots.loginDesc': 'Password check followed by a 64-hex single-use token (SMTP or local screen fallback) with IP/user lockout.',
      'shots.regTitle': 'Account Creation',
      'shots.regDesc': 'Stores credentials with PHP password_hash() (bcrypt) and PDO prepared statements.',
      'arch.title': 'Architecture, Endpoints & SQLite Schema',
      'arch.lead': 'Every server route is a small, readable PHP script sharing one PDO helper in <code>config.php</code>. No hidden middleware, no ORM, and no external signaling infrastructure.',
      'arch.mapTitle': 'Repository Endpoint & File Map',
      'arch.colFile': 'File',
      'arch.colMethod': 'Interface',
      'arch.colRole': 'Responsibility',
      'map.index': 'Main collective vault UI: upload zone, catalog table, P2P peers, and transfer progress.',
      'map.carga': 'Computes <code>hash_file(\'sha256\')</code>, moves unique blobs to <code>uploads/&lt;hash&gt;</code>, registers row.',
      'map.listar': 'Returns all catalog rows ordered by timestamp and filename.',
      'map.descargar': 'Validates 64-hex hash, streams file with original <code>Content-Disposition</code> and <code>nosniff</code>.',
      'map.borrado': 'Deletes DB record and disk blob only when <code>subido_por === $usuario</code> (HTTP 403 otherwise).',
      'map.senalizar': 'WebRTC mailbox (<code>usuarios</code>, <code>poll</code>, <code>enviar</code>, <code>salir</code>) backed by SQLite/MySQL.',
      'map.guardar': 'Re-verifies SHA-256 of P2P-received files via <code>hash_equals()</code> and propagates into the vault.',
      'map.auth': 'Two-step login: bcrypt verify, 32-byte random token, CSRF <code>hash_equals</code>, 5-user/10-IP lockouts.',
      'map.accounts': 'Account forms, bcrypt account creation, and session teardown.',
      'map.config': 'PDO bootstrap (SQLite default / MySQL via env), auto table DDL, <code>ruta_de_hash()</code>, SMTP reader.',
      'map.assets': 'WebRTC engine (16 KiB chunks, 1 MiB buffer window, SHA-256 check) and repository DOM controller.',
      'arch.schemaTitle': 'Auto-Created SQLite Tables (config.php)',
      'arch.secTitle': 'Security Boundaries',
      'sec.hashTitle': 'Strict Hash Path Resolution',
      'sec.hashBody': '<code>ruta_de_hash()</code> only accepts <code>/^[a-f0-9]{64}$/</code>; filenames are stripped with <code>basename()</code> and served with <code>X-Content-Type-Options: nosniff</code>.',
      'sec.authTitle': 'Two-Step Login & Brute-Force Lockout',
      'sec.authBody': '32-byte single-use token (64 hex chars), CSRF verified via <code>hash_equals()</code>, plus 10-minute lockout after 5 failures per account or 10 per IP.',
      'sec.envTitle': 'Environment-Only Secrets',
      'sec.envBody': 'Database and SMTP credentials live exclusively in environment variables; zero secrets in source code.',
      'run.title': 'Run Locally or on Your LAN',
      'run.lead': 'Requires only PHP 8.1+ with <code>pdo_sqlite</code> and a WebRTC-capable browser. Everything below works out of the box without editing any config file.',
      'run.localHead': 'single command · local or LAN',
      'run.localFoot': 'Test P2P on one machine by opening two different browsers (or an incognito window) with two separate accounts. For production, put Apache or Nginx + PHP-FPM in front.',
      'run.envTitle': 'Optional Environment Variables',
      'run.colDefault': 'Default',
      'run.colPurpose': 'Purpose',
      'env.driver': 'Set to <code>mysql</code> to switch PDO driver.',
      'env.db': 'MySQL PDO DSN and credentials when using MySQL.',
      'env.screenToken': 'On-screen token',
      'env.smtp': 'Optional SMTP account (with PHPMailer in <code>vendor/</code>) to email login tokens.',
      'env.smtpHost': 'STARTTLS host and port for token emails.',
      'footer.credit': 'Software Engineering final project by',
    },
    es: {
      skip: 'Saltar al contenido',
      'nav.sandbox': 'Sandbox',
      'nav.screenshots': 'Capturas',
      'nav.architecture': 'Arquitectura',
      'nav.run': 'Arranque local',
      'hero.eyebrow': 'PHP 8.1+ · SQLite · WebRTC DataChannel · SHA-256',
      'hero.title': 'Repositorio colectivo de archivos con intercambio P2P.',
      'hero.lead': 'mini-cloud es una nube privada escrita en PHP 8.1+ puro, SQLite y JavaScript sin frameworks. Cada archivo se guarda una sola vez bajo su hash SHA-256 y puede viajar directo de máquina a máquina por WebRTC en chunks de 16 KiB, sin Composer, sin paso de compilación y sin servidor de señalización externo.',
      'hero.ctaDemo': 'Probar sandbox SHA-256 y P2P ↓',
      'hero.ctaCode': 'Ver código en GitHub ↗',
      'hero.termLabel': 'inicio rápido · cero configuración',
      'hero.termFoot': 'Crea data/proyecto_saw.sqlite y uploads/ automáticamente en la primera petición.',
      'spec.runtime': 'Motor',
      'spec.db': 'Base de datos',
      'spec.storage': 'Almacenamiento',
      'spec.p2p': 'Trama P2P',
      'spec.auth': 'Acceso',
      'spec.deps': 'Dependencias',
      'spec.depsVal': 'Cero obligatorias',
      copy: 'Copiar',
      copied: 'Copiado',
      'sandbox.title': 'Sandbox interactivo: bóveda SHA-256 y señalización WebRTC',
      'sandbox.lead': 'Corre por completo en tu navegador usando <code>crypto.subtle.digest(\'SHA-256\')</code> real. Arrastra un archivo (o usa los archivos de prueba) para ver la deduplicación por contenido y recorrer paso a paso el handshake SDP/ICE de <code>senalizar.php</code>.',
      'vault.panelTitle': 'A · Almacenamiento por contenido (carga.php → uploads/<sha256>)',
      'vault.dropTitle': 'Arrastra cualquier archivo local aquí o haz clic para elegir',
      'vault.dropHint': 'Nada sale de tu equipo. El resumen SHA-256 se calcula localmente con Web Crypto.',
      'vault.sampleDup': 'probar bytes duplicados (renombrado)',
      'vault.lastDigest': 'Último hash SHA-256 calculado',
      'vault.diskPath': 'Ruta en disco (ruta_de_hash)',
      'vault.resultLabel': 'Resultado de registrar_archivo()',
      'vault.waiting': 'Esperando archivo de entrada',
      'table.file': 'Archivo (nombre)',
      'table.size': 'Tamaño',
      'table.author': 'Subido por',
      'table.action': 'P2P',
      'p2p.panelTitle': 'B · Handshake WebRTC P2P y envío en chunks de 16 KiB (p2p.js + senalizar.php)',
      'p2p.selectLabel': 'Elegir archivo para enviar por P2P',
      'p2p.run': 'Ejecutar handshake y envío',
      'p2p.step': 'Paso siguiente',
      'p2p.corrupt': 'Simular chunk corrupto',
      'p2p.reset': 'Reiniciar',
      'shots.title': 'Capturas reales de la aplicación',
      'shots.lead': 'Tomadas directamente de una instancia local con PHP 8 y SQLite. Pulsa cualquier imagen para verla a resolución completa en un diálogo nativo.',
      'shots.inspect': 'Ampliar ↗',
      'shots.repoTitle': 'Repositorio colectivo y pares en línea',
      'shots.repoDesc': 'Catálogo SQLite compartido para todos los usuarios, subida múltiple con arrastrar y soltar y presencia P2P en vivo.',
      'shots.loginTitle': 'Acceso en dos pasos',
      'shots.loginDesc': 'Verificación de contraseña seguida de un token de un solo uso de 64 hex (por SMTP o en pantalla) con bloqueo por intentos.',
      'shots.regTitle': 'Alta de cuentas',
      'shots.regDesc': 'Guarda contraseñas con password_hash() (bcrypt) y consultas preparadas PDO.',
      'arch.title': 'Arquitectura, endpoints y esquema SQLite',
      'arch.lead': 'Cada ruta del servidor es un archivo PHP breve y legible conectado a un único helper PDO en <code>config.php</code>. Sin ORM, sin frameworks ni infraestructura externa de señalización.',
      'arch.mapTitle': 'Mapa real de endpoints y archivos',
      'arch.colFile': 'Archivo',
      'arch.colMethod': 'Interfaz',
      'arch.colRole': 'Responsabilidad',
      'map.index': 'Interfaz principal del repositorio colectivo: subida, tabla de archivos, pares P2P y barras de progreso.',
      'map.carga': 'Calcula <code>hash_file(\'sha256\')</code>, guarda blobs únicos en <code>uploads/&lt;hash&gt;</code> y registra la fila.',
      'map.listar': 'Devuelve todas las filas del catálogo ordenadas por fecha y nombre.',
      'map.descargar': 'Valida el hash de 64 hex y sirve el archivo con su <code>Content-Disposition</code> original y <code>nosniff</code>.',
      'map.borrado': 'Elimina el registro y el blob solo si <code>subido_por === $usuario</code> (HTTP 403 en otro caso).',
      'map.senalizar': 'Buzón WebRTC (<code>usuarios</code>, <code>poll</code>, <code>enviar</code>, <code>salir</code>) respaldado en SQLite/MySQL.',
      'map.guardar': 'Vuelve a comprobar el SHA-256 recibido por P2P con <code>hash_equals()</code> y lo incorpora al repositorio.',
      'map.auth': 'Login en dos pasos: bcrypt, token aleatorio de 32 bytes, CSRF con <code>hash_equals</code> y bloqueos 5/10.',
      'map.accounts': 'Formularios de acceso, registro con bcrypt y cierre de sesión.',
      'map.config': 'Conexión PDO (SQLite por defecto / MySQL por entorno), creación automática de tablas, <code>ruta_de_hash()</code> y SMTP.',
      'map.assets': 'Motor WebRTC (chunks de 16 KiB, ventana de 1 MiB, verificación SHA-256) y controlador de interfaz.',
      'arch.schemaTitle': 'Tablas SQLite creadas automáticamente (config.php)',
      'arch.secTitle': 'Controles de seguridad',
      'sec.hashTitle': 'Resolución estricta de rutas por hash',
      'sec.hashBody': '<code>ruta_de_hash()</code> solo acepta <code>/^[a-f0-9]{64}$/</code>; el nombre se sanea con <code>basename()</code> y se sirve con <code>X-Content-Type-Options: nosniff</code>.',
      'sec.authTitle': 'Login en dos pasos y límite de intentos',
      'sec.authBody': 'Token de 32 bytes de un solo uso (64 caracteres hex), CSRF con <code>hash_equals()</code> y bloqueo de 10 minutos tras 5 fallos por cuenta o 10 por IP.',
      'sec.envTitle': 'Credenciales solo en variables de entorno',
      'sec.envBody': 'Las credenciales de base de datos y SMTP viven únicamente en el entorno; nunca en el código fuente.',
      'run.title': 'Arranque en local o red local (LAN)',
      'run.lead': 'Solo requiere PHP 8.1+ con <code>pdo_sqlite</code> y un navegador moderno con WebRTC. Todo funciona al instante sin editar archivos de configuración.',
      'run.localHead': 'un solo comando · local o LAN',
      'run.localFoot': 'Prueba el P2P en una sola máquina abriendo dos navegadores distintos (o una ventana de incógnito) con dos cuentas. En producción usa Apache o Nginx con PHP-FPM.',
      'run.envTitle': 'Variables de entorno opcionales',
      'run.colDefault': 'Por defecto',
      'run.colPurpose': 'Propósito',
      'env.driver': 'Define <code>mysql</code> para cambiar el controlador PDO.',
      'env.db': 'DSN PDO y credenciales cuando se usa MySQL.',
      'env.screenToken': 'Token en pantalla',
      'env.smtp': 'Cuenta SMTP opcional (con PHPMailer en <code>vendor/</code>) para enviar el token por correo.',
      'env.smtpHost': 'Servidor y puerto STARTTLS para envío del token.',
      'footer.credit': 'Proyecto final de Ingeniería de Software por',
    },
  };

  let currentLang = localStorage.getItem('mini-cloud:lang') || 'en';
  if (!I18N[currentLang]) currentLang = 'en';

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  function applyLanguage(lang) {
    currentLang = I18N[lang] ? lang : 'en';
    localStorage.setItem('mini-cloud:lang', currentLang);
    document.documentElement.lang = currentLang;

    $$('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val.includes('<code>')) {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    });

    const langBtn = $('#lang-toggle');
    if (langBtn) {
      langBtn.textContent = currentLang === 'en' ? 'ES' : 'EN';
    }
    updateThemeButton();
    renderVault();
  }

  /* ------------------------------------------------------------------------
     2. Theme management (prefers-color-scheme + explicit toggle)
     ------------------------------------------------------------------------ */
  const themeColorMeta = $('#theme-color');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function effectiveTheme() {
    const explicit = document.documentElement.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return systemDark.matches ? 'dark' : 'light';
  }

  function updateThemeButton() {
    const dark = effectiveTheme() === 'dark';
    const btn = $('#theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(dark));
      btn.textContent = dark
        ? (currentLang === 'es' ? 'Claro' : 'Light')
        : (currentLang === 'es' ? 'Oscuro' : 'Dark');
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', dark ? '#141518' : '#f6f5f1');
    }
  }

  function initTheme() {
    const saved = localStorage.getItem('mini-cloud:theme');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }
    updateThemeButton();

    $('#theme-toggle').addEventListener('click', () => {
      const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('mini-cloud:theme', next);
      updateThemeButton();
    });

    systemDark.addEventListener('change', () => {
      if (!document.documentElement.hasAttribute('data-theme')) {
        updateThemeButton();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Toast & Copy helpers
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2200);
  }

  async function copyText(str, btn) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(str);
      } else {
        const ta = document.createElement('textarea');
        ta.value = str;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      if (btn) {
        const orig = btn.textContent;
        btn.textContent = t('copied');
        setTimeout(() => { btn.textContent = orig; }, 1400);
      }
      showToast((currentLang === 'es' ? 'Copiado: ' : 'Copied: ') + str);
    } catch {
      showToast(currentLang === 'es' ? 'No se pudo copiar al portapapeles' : 'Could not copy to clipboard');
    }
  }

  /* ------------------------------------------------------------------------
     4. Real SHA-256 (Web Crypto API + standards-compliant JS fallback)
     ------------------------------------------------------------------------ */
  function bytesToHex(buf) {
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Pure JS FIPS 180-4 SHA-256 fallback only used if crypto.subtle is unavailable (e.g., file://)
  function sha256Fallback(arrayBuffer) {
    const K = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ]);
    const H = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ]);
    const bytes = new Uint8Array(arrayBuffer);
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const msg = new Uint8Array(paddedLen);
    msg.set(bytes);
    msg[bytes.length] = 0x80;
    const view = new DataView(msg.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let off = 0; off < paddedLen; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return Array.from(H, (x) => x.toString(16).padStart(8, '0')).join('');
  }

  async function computeSha256(arrayBuffer) {
    if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === 'function') {
      const digest = await window.crypto.subtle.digest('SHA-256', arrayBuffer);
      return bytesToHex(digest);
    }
    return sha256Fallback(arrayBuffer);
  }

  function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KiB';
    return (n / (1024 * 1024)).toFixed(2) + ' MiB';
  }

  /* ------------------------------------------------------------------------
     5. Part A: Interactive Content-Addressed Vault (SHA-256 + Dedup)
     ------------------------------------------------------------------------ */
  const SAMPLE_PAYLOADS = {
    notes: {
      name: 'architecture-notes.md',
      author: 'lott',
      content: '# mini-cloud architecture\nContent-addressed storage in uploads/<sha256>.\nSignaling over SQLite mailbox senalizar.php.\nChunk size: 16384 bytes (16 KiB).\n'.repeat(180),
    },
    csv: {
      name: 'lab-metrics.csv',
      author: 'ana',
      content: 'timestamp,peer,rtt_ms,chunks,sha256_ok\n2026-10-14T18:01:02Z,lab-02,14.2,24,true\n2026-10-14T18:02:11Z,lab-03,18.7,64,true\n'.repeat(420),
    },
    seed3: {
      name: 'esquema-sqlite.sql',
      author: 'carlos',
      content: 'CREATE TABLE IF NOT EXISTS archivos (hash CHAR(64) PRIMARY KEY, nombre VARCHAR(255) NOT NULL, tamano INT NOT NULL, subido_por VARCHAR(64), fecha DATETIME NOT NULL);\n'.repeat(110),
    },
  };

  const vault = [];
  let dedupCount = 0;
  let lastHighlightHash = null;
  let lastHighlightType = null;

  async function seedVault() {
    const enc = new TextEncoder();
    const initial = [
      { ...SAMPLE_PAYLOADS.notes, fecha: '2026-10-14 18:04:12' },
      { ...SAMPLE_PAYLOADS.csv, fecha: '2026-10-14 18:19:45' },
      { ...SAMPLE_PAYLOADS.seed3, fecha: '2026-10-14 19:02:09' },
    ];
    for (const item of initial) {
      const buf = enc.encode(item.content).buffer;
      const hash = await computeSha256(buf);
      vault.push({
        hash,
        nombre: item.name,
        tamano: buf.byteLength,
        subido_por: item.author,
        fecha: item.fecha,
      });
    }
    renderVault();
    syncP2PFileSelect();
  }

  async function ingestBuffer(name, arrayBuffer, author = 'you (local)') {
    const cleanName = name.split(/[\\/]/).pop() || 'unnamed.bin';
    const hash = await computeSha256(arrayBuffer);
    const existing = vault.find((row) => row.hash === hash);

    $('#digest-value').textContent = hash;
    $('#digest-path').textContent = 'uploads/' + hash;

    const statusEl = $('#digest-status');
    statusEl.className = 'status-tag';

    if (existing) {
      dedupCount += 1;
      lastHighlightHash = hash;
      lastHighlightType = 'dedup';
      statusEl.classList.add('status-tag--warn');
      statusEl.textContent = currentLang === 'es'
        ? `DEDUPLICADO · ya existe como "${existing.nombre}" (0 bytes extra en disco)`
        : `DEDUPLICATED · already stored as "${existing.nombre}" (0 extra disk bytes)`;
      showToast(
        currentLang === 'es'
          ? 'Contenido idéntico detectado: blob reutilizado sin duplicar'
          : 'Identical bytes detected: existing disk blob reused'
      );
    } else {
      const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
      vault.unshift({
        hash,
        nombre: cleanName,
        tamano: arrayBuffer.byteLength,
        subido_por: author,
        fecha: now,
      });
      lastHighlightHash = hash;
      lastHighlightType = 'new';
      statusEl.classList.add('status-tag--ok');
      statusEl.textContent = currentLang === 'es'
        ? `INSERTADO · nuevo blob (${formatBytes(arrayBuffer.byteLength)}) guardado en uploads/`
        : `INSERTED · new blob (${formatBytes(arrayBuffer.byteLength)}) saved to uploads/`;
    }

    renderVault();
    syncP2PFileSelect(hash);
  }

  function renderVault() {
    const tbody = $('#vault-tbody');
    if (!tbody) return;
    tbody.textContent = '';

    for (const row of vault) {
      const tr = document.createElement('tr');
      if (row.hash === lastHighlightHash) {
        tr.classList.add(lastHighlightType === 'dedup' ? 'is-dedup' : 'is-new');
      }

      const tdName = document.createElement('td');
      const strong = document.createElement('strong');
      strong.textContent = row.nombre;
      tdName.appendChild(strong);

      const tdHash = document.createElement('td');
      tdHash.className = 'hash-cell';
      tdHash.title = row.hash;
      tdHash.textContent = row.hash.slice(0, 16) + '…' + row.hash.slice(-8);

      const tdSize = document.createElement('td');
      tdSize.className = 'num-cell';
      tdSize.textContent = formatBytes(row.tamano);

      const tdUser = document.createElement('td');
      tdUser.className = 'num-cell';
      tdUser.textContent = row.subido_por;

      const tdAct = document.createElement('td');
      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = 'btn btn--sm btn--ghost';
      sendBtn.textContent = currentLang === 'es' ? 'Enviar P2P →' : 'Send P2P →';
      sendBtn.addEventListener('click', () => {
        const sel = $('#p2p-file-select');
        if (sel) sel.value = row.hash;
        resetP2P();
        runP2PAuto(false);
        $('#node-a').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      });
      tdAct.appendChild(sendBtn);

      tr.append(tdName, tdHash, tdSize, tdUser, tdAct);
      tbody.appendChild(tr);
    }

    const stats = $('#vault-stats');
    if (stats) {
      stats.textContent = currentLang === 'es'
        ? `${vault.length} filas · ${vault.length} blobs en disco · ${dedupCount} duplicados omitidos`
        : `${vault.length} rows · ${vault.length} disk blobs · ${dedupCount} duplicates skipped`;
    }
  }

  function syncP2PFileSelect(selectHash) {
    const sel = $('#p2p-file-select');
    if (!sel) return;
    const prev = selectHash || sel.value;
    sel.textContent = '';
    for (const row of vault) {
      const opt = document.createElement('option');
      opt.value = row.hash;
      opt.textContent = `${row.nombre} (${formatBytes(row.tamano)})`;
      sel.appendChild(opt);
    }
    if (prev && vault.some((r) => r.hash === prev)) {
      sel.value = prev;
    }
  }

  function initVaultInputs() {
    const drop = $('#dropzone');
    const fileInput = $('#file-input');

    drop.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      fileInput.click();
    });

    drop.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === drop) {
        e.preventDefault();
        fileInput.click();
      }
    });

    drop.addEventListener('dragover', (e) => {
      e.preventDefault();
      drop.classList.add('is-over');
    });

    drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));

    drop.addEventListener('drop', async (e) => {
      e.preventDefault();
      drop.classList.remove('is-over');
      const files = Array.from(e.dataTransfer.files || []);
      for (const f of files) {
        await ingestBuffer(f.name, await f.arrayBuffer());
      }
    });

    fileInput.addEventListener('change', async () => {
      const files = Array.from(fileInput.files || []);
      for (const f of files) {
        await ingestBuffer(f.name, await f.arrayBuffer());
      }
      fileInput.value = '';
    });

    $$('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const key = btn.getAttribute('data-sample');
        const enc = new TextEncoder();
        if (key === 'notes') {
          const unique = SAMPLE_PAYLOADS.notes.content + '\n# edited ' + Date.now();
          await ingestBuffer('architecture-v2.md', enc.encode(unique).buffer);
        } else if (key === 'csv') {
          const unique = SAMPLE_PAYLOADS.csv.content + '2026-10-14T19:30:00Z,lab-05,11.1,16,true\n' + Date.now();
          await ingestBuffer('lab-metrics-run2.csv', enc.encode(unique).buffer);
        } else if (key === 'dup') {
          // Identical bytes to architecture-notes.md, deliberately renamed to prove SHA-256 CAS dedup
          await ingestBuffer('copy-of-architecture-notes.md', enc.encode(SAMPLE_PAYLOADS.notes.content).buffer);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Part B: WebRTC P2P Handshake & 16 KiB Chunk Transfer Simulator
     ------------------------------------------------------------------------ */
  let p2pStep = 0;
  let p2pCorruptMode = false;
  let p2pTimer = null;

  function selectedVaultFile() {
    const hash = $('#p2p-file-select')?.value;
    return vault.find((r) => r.hash === hash) || vault[0];
  }

  function appendLog(line) {
    const log = $('#p2p-log');
    if (!log) return;
    const ts = new Date().toTimeString().slice(0, 8);
    log.textContent += (log.textContent ? '\n' : '') + `[${ts}] ${line}`;
    log.scrollTop = log.scrollHeight;
  }

  function setNodeStates(aCls, aTxt, sCls, sTxt, bCls, bTxt) {
    const map = [
      ['#node-a', '#node-a-state', aCls, aTxt],
      ['#node-s', '#node-s-state', sCls, sTxt],
      ['#node-b', '#node-b-state', bCls, bTxt],
    ];
    for (const [cardSel, txtSel, cls, txt] of map) {
      const card = $(cardSel);
      card.className = 'node-card' + (cls ? ' ' + cls : '');
      $(txtSel).textContent = txt;
    }
  }

  function setStepPills(current, failed) {
    $$('#p2p-steps .step-pill').forEach((el) => {
      const n = Number(el.getAttribute('data-step'));
      el.className = 'step-pill';
      if (failed && n === current) {
        el.classList.add('is-error');
      } else if (n < current) {
        el.classList.add('is-done');
      } else if (n === current) {
        el.classList.add(current === 6 && !failed ? 'is-done' : 'is-active');
      }
    });
  }

  function setProgress(pct, label, stateClass) {
    const fill = $('#p2p-progress-fill');
    const role = $('#p2p-progress-role');
    fill.style.width = pct + '%';
    fill.className = 'progress-fill' + (stateClass ? ' ' + stateClass : '');
    role.setAttribute('aria-valuenow', String(pct));
    $('#p2p-channel-pct').textContent = pct + '%';
    $('#p2p-channel-label').textContent = label;
  }

  function resetP2P() {
    clearTimeout(p2pTimer);
    p2pTimer = null;
    p2pStep = 0;
    p2pCorruptMode = false;
    setNodeStates('', 'idle', '', 'mailbox empty', '', 'online (heartbeat 20s)');
    setStepPills(0, false);
    setProgress(0, 'RTCDataChannel ("archivos") · standby', '');
    $('#p2p-log').textContent = currentLang === 'es'
      ? '// Listo. Elige un archivo y pulsa "Ejecutar handshake y envío" o avanza paso a paso.'
      : '// Ready. Select a file and click "Run Handshake & Send" or step manually.';
  }

  function executeStep(stepNum) {
    const file = selectedVaultFile();
    if (!file) return;
    const totalChunks = Math.max(1, Math.ceil(file.tamano / CHUNK_BYTES));
    const shortHash = file.hash.slice(0, 16);

    if (stepNum === 1) {
      setStepPills(1, false);
      setNodeStates('is-active', 'polling presence', 'is-active', 'SELECT usr FROM presencia (>90s)', 'is-active', 'heartbeat OK');
      setProgress(10, 'Presence discovery · GET senalizar.php?accion=usuarios', '');
      appendLog('Peer A -> GET senalizar.php?accion=usuarios');
      appendLog('senalizar.php -> 200 {"success":true,"usuarios":["lab-workstation"]}');
    } else if (stepNum === 2) {
      setStepPills(2, false);
      setNodeStates('is-active', 'createOffer() + DataChannel("archivos")', 'is-active', 'INSERT INTO senal (tipo="oferta")', '', 'polling every 2000ms');
      setProgress(25, 'SDP Offer stored in SQLite mailbox', '');
      appendLog('Peer A -> pc.createDataChannel("archivos", {ordered:true}); pc.createOffer()');
      appendLog('Peer A -> POST senalizar.php?accion=enviar {"para":"lab-workstation","tipo":"oferta","datos":{"sdp":"v=0..."}}');
    } else if (stepNum === 3) {
      setStepPills(3, false);
      setNodeStates('', 'awaiting SDP answer', 'is-active', 'poll() delivered & deleted row', 'is-active', 'setRemoteDescription → createAnswer()');
      setProgress(42, 'SDP Answer returned via senalizar.php', '');
      appendLog('Peer B -> GET senalizar.php?accion=poll  // reads & deletes pending oferta');
      appendLog('Peer B -> POST senalizar.php?accion=enviar {"para":"lott-laptop","tipo":"respuesta","datos":{"sdp":"v=0..."}}');
    } else if (stepNum === 4) {
      setStepPills(4, false);
      setNodeStates('is-active', 'ICE candidates gathered (STUN)', 'is-active', 'relayed tipo="ice" rows', 'is-active', 'ICE connected · peer-to-peer');
      setProgress(58, 'ICE pair nominated via stun:stun.l.google.com:19302', '');
      appendLog('Peer A <-> senalizar.php <-> Peer B : POST {"tipo":"ice","datos":{"candidate":"candidate:1 1 udp ..."}}');
      appendLog('WebRTC: ICE connection state = connected · direct path established (server out of data path)');
    } else if (stepNum === 5) {
      setStepPills(5, false);
      setNodeStates('is-active', `streaming ${totalChunks} chunks (16 KiB)`, '', 'idle (direct P2P data)', 'is-active', `buffering ${totalChunks} chunks`);
      setProgress(84, `RTCDataChannel ("archivos") [OPEN] · ${totalChunks} × 16 KiB chunks`, '');
      appendLog(`Peer A -> DC.send({"t":"meta","nombre":"${file.nombre}","tamano":${file.tamano},"hash":"${shortHash}...","total":${totalChunks}})`);
      appendLog(`Peer A === [direct WebRTC binary frames: ${totalChunks} chunk(s), bufferedAmount < 1 MiB] ===> Peer B`);
      if (p2pCorruptMode) {
        appendLog('!! Simulated bit-flip injected in chunk #' + Math.max(1, Math.ceil(totalChunks / 2)));
      }
      appendLog('Peer A -> DC.send({"t":"fin"})');
    } else if (stepNum === 6) {
      if (p2pCorruptMode) {
        const fakeBadHash = (file.hash[0] === '0' ? 'f' : '0') + file.hash.slice(1);
        setStepPills(6, true);
        setNodeStates('is-error', 'transfer aborted', 'is-error', 'guardar.php rejected (HTTP 400)', 'is-error', 'SHA-256 mismatch!');
        setProgress(100, 'Integrity check FAILED · blob rejected', 'is-err');
        appendLog(`Peer B -> crypto.subtle.digest("SHA-256", blob) = ${fakeBadHash.slice(0, 16)}... != ${shortHash}...`);
        appendLog('Peer B / guardar.php -> hash_equals($hashEsperado, $hashReal) === false');
        appendLog('HTTP 400 {"success":false,"error":"El archivo no coincide con su hash: transferencia corrupta"}');
      } else {
        setStepPills(6, false);
        setNodeStates('is-done', 'transfer complete', 'is-done', 'guardar.php verified + registered', 'is-done', 'SHA-256 verified · swarm ready');
        setProgress(100, `Verified SHA-256 · registered in SQLite vault (swarm propagated)`, 'is-ok');
        appendLog(`Peer B -> crypto.subtle.digest("SHA-256", blob) === ${shortHash}... (MATCH)`);
        appendLog(`Peer B -> POST guardar.php (file, hash="${shortHash}...", nombre="${file.nombre}")`);
        appendLog('guardar.php -> hash_equals() OK · HTTP 200 {"success":true} · available to all peers');
      }
    }
  }

  function stepNextP2P() {
    clearTimeout(p2pTimer);
    if (p2pStep >= 6) {
      resetP2P();
    }
    p2pStep += 1;
    executeStep(p2pStep);
  }

  function runP2PAuto(corrupt) {
    resetP2P();
    p2pCorruptMode = Boolean(corrupt);
    const delay = reducedMotion ? 120 : 540;
    const tick = () => {
      p2pStep += 1;
      executeStep(p2pStep);
      if (p2pStep < 6) {
        p2pTimer = setTimeout(tick, delay);
      }
    };
    tick();
  }

  function initP2PControls() {
    $('#p2p-run').addEventListener('click', () => runP2PAuto(false));
    $('#p2p-corrupt').addEventListener('click', () => runP2PAuto(true));
    $('#p2p-step').addEventListener('click', () => stepNextP2P());
    $('#p2p-reset').addEventListener('click', () => resetP2P());
    $('#p2p-file-select').addEventListener('change', () => resetP2P());
  }

  /* ------------------------------------------------------------------------
     7. Native <dialog> Screenshot Lightbox
     ------------------------------------------------------------------------ */
  const SHOTS = [
    {
      src: 'capturas/repositorio.png',
      title: 'index.php — Collective Repository',
      alt: 'mini-cloud collective repository showing files and online P2P machines',
      captionEn: 'Shared SQLite vault visible to all authenticated users, drag-and-drop uploader, and live P2P peer presence.',
      captionEs: 'Repositorio colectivo respaldado en SQLite, subida con arrastrar y soltar y panel de máquinas conectadas por P2P.',
    },
    {
      src: 'capturas/login.png',
      title: 'login.php — Two-Step Login',
      alt: 'mini-cloud login screen',
      captionEn: 'First step validates bcrypt hash; second step (verificar.php) requires a 64-hex single-use token plus CSRF check.',
      captionEs: 'El primer paso verifica bcrypt; el segundo paso (verificar.php) exige el token de 64 hex de un solo uso y protección CSRF.',
    },
    {
      src: 'capturas/registro.png',
      title: 'register.php — Account Registration',
      alt: 'mini-cloud account creation screen',
      captionEn: 'Creates accounts in the SQLite/MySQL usuarios table via PDO prepared statements and password_hash().',
      captionEs: 'Crea cuentas en la tabla usuarios mediante sentencias preparadas PDO y password_hash().',
    },
  ];

  let activeShot = 0;

  function initLightbox() {
    const dialog = $('#shot-dialog');
    if (!dialog) return;

    function showShot(idx) {
      activeShot = (idx + SHOTS.length) % SHOTS.length;
      const item = SHOTS[activeShot];
      $('#lightbox-title').textContent = item.title;
      const img = $('#lb-img');
      img.src = item.src;
      img.alt = item.alt;
      $('#lb-caption').textContent = currentLang === 'es' ? item.captionEs : item.captionEn;
    }

    $$('[data-shot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showShot(Number(btn.getAttribute('data-shot')));
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      });
    });

    $('#lb-prev').addEventListener('click', () => showShot(activeShot - 1));
    $('#lb-next').addEventListener('click', () => showShot(activeShot + 1));
    $('#lb-close').addEventListener('click', () => dialog.close());

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });

    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') showShot(activeShot - 1);
      if (e.key === 'ArrowRight') showShot(activeShot + 1);
    });
  }

  /* ------------------------------------------------------------------------
     8. Active navigation state & copy buttons
     ------------------------------------------------------------------------ */
  function initNavAndCopy() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy'), btn));
    });

    $('#lang-toggle').addEventListener('click', () => {
      applyLanguage(currentLang === 'en' ? 'es' : 'en');
    });

    const navLinks = $$('.topnav a');
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = '#' + entry.target.id;
              navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === id ? 'true' : 'false'));
            }
          });
        },
        { rootMargin: '-30% 0px -60% 0px' }
      );
      sections.forEach((s) => io.observe(s));
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  initTheme();
  initNavAndCopy();
  initVaultInputs();
  initP2PControls();
  initLightbox();
  seedVault().then(() => {
    applyLanguage(currentLang);
    resetP2P();
  });
})();
