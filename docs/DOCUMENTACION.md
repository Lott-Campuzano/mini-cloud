# mini-cloud — Documentación completa (Getting Started → Problemas y soluciones)

> Guía de autoservicio para desplegar **mini-cloud** en local o red LAN, configurar SQLite/MySQL y SMTP opcional, usar el almacén SHA-256 y la transferencia P2P por WebRTC, y resolver fallos sin soporte externo.

- **Sitio demostrativo:** <https://lott-campuzano.github.io/mini-cloud/>
- **Página de ayuda interactiva:** <https://lott-campuzano.github.io/mini-cloud/ayuda.html>
- **Repositorio:** <https://github.com/Lott-Campuzano/mini-cloud>
- **Licencia:** MIT · Versión `v1.0.0`

---

## 1. Descripción y arquitectura

**mini-cloud** es una bóveda colectiva de archivos autoalojada escrita en **PHP 8.1+ puro**, **SQLite** (con soporte opcional de **MySQL**) y **JavaScript vanilla** (sin Composer obligatorio ni paso de build). Cada archivo se almacena una sola vez bajo su hash **SHA-256** (`uploads/<sha256>`) y puede intercambiarse máquina a máquina por **WebRTC DataChannel** en bloques de **16 KiB**.

```text
mini-cloud/
├── config.php              # Conexión PDO única (SQLite/MySQL), auto-creación de tablas y sesión
├── register.php / login.php / verificar.php / logout.php
├── carga.php / guardar.php / listar.php / descargar.php / borrado.php
├── senalizar.php           # Señalización WebRTC SDP/ICE sin servidor externo
├── assets/                 # Estilos y cliente JS (incluyendo p2p.js)
├── data/proyecto_saw.sqlite# Base de datos SQLite creada automáticamente en el primer uso
├── uploads/                # Archivos deduplicados por hash SHA-256 (creada automáticamente)
└── docs/
    ├── index.html          # Demo interactiva SHA-256 & WebRTC
    ├── ayuda.html          # Centro de ayuda interactivo (autoservicio)
    ├── DOCUMENTACION.md    # Este manual completo
    └── styles.css / app.js
```

Tablas auto-creadas por `config.php`: `archivos`, `usuarios`, `ips_bloqueadas`, `presencia` y `senal`.

---

## 2. Getting Started (Inicio rápido)

### Requisitos

- **PHP 8.1+** con extensión `pdo_sqlite` habilitada (o `pdo_mysql` si usas MySQL).
- Navegador moderno con soporte **WebRTC** y `crypto.subtle` (Chrome, Firefox, Edge, Safari).
- **Opcional:** Composer + `phpmailer/phpmailer` únicamente si deseas enviar tokens de inicio de sesión por correo SMTP.

### Arranque local (cero configuración)

```bash
# 1. Clonar el repositorio
git clone https://github.com/Lott-Campuzano/mini-cloud.git
cd mini-cloud

# 2. Arrancar el servidor integrado de PHP (solo local)
php -S localhost:8080

# O exponer en tu red LAN para probar P2P entre dos equipos
php -S 0.0.0.0:8080
```

Abre `http://localhost:8080` en tu navegador. En la primera petición, `config.php` creará `data/proyecto_saw.sqlite` y `uploads/`.

### Verificar que arrancó bien

```bash
php -v
php -m | grep -i pdo_sqlite
```

Para probar transferencia P2P en una sola computadora, abre dos navegadores distintos (o una ventana normal y una privada) con dos cuentas diferentes.

---

## 3. Configuración opcional (variables de entorno)

Si no defines ninguna variable, mini-cloud funciona con **SQLite** y muestra el **token de acceso en pantalla** (modo local).

| Variable | Valor por defecto | Propósito |
| --- | --- | --- |
| `SAW_DB_DRIVER` | `sqlite` | Cambia a `mysql` para usar MySQL/MariaDB por PDO |
| `SAW_DB_DSN` | `data/proyecto_saw.sqlite` | DSN PDO cuando `SAW_DB_DRIVER=mysql` |
| `SAW_DB_USER` / `SAW_DB_PASS` | — | Credenciales de conexión MySQL |
| `SAW_SMTP_USER` / `SAW_SMTP_PASS` | — | Credenciales SMTP para envío real de tokens |
| `SAW_SMTP_HOST` / `SAW_SMTP_PORT` | `smtp.gmail.com:587` | Servidor y puerto STARTTLS |

> **Seguridad:** No subas contraseñas SMTP ni credenciales de MySQL al repositorio; expórtalas solo en el entorno del servidor.

---

## 4. Guía de uso diario

1. **Registro y login en dos pasos:** crea tu cuenta en `register.php`, inicia sesión en `login.php` y confirma el token de 32 bytes (64 hex) en `verificar.php` (mostrado en pantalla si no hay SMTP).
2. **Carga deduplicada:** sube uno o varios archivos; `carga.php` calcula su SHA-256 y evita duplicar bytes idénticos en `uploads/`.
3. **Descarga y borrado:** `descargar.php` sirve archivos sanitizando el nombre con `basename()` y cabecera `X-Content-Type-Options: nosniff`.
4. **Envío P2P:** selecciona un usuario en línea (`presencia`), ejecuta el handshake SDP/ICE mediante `senalizar.php` y envía bloques de 16 KiB verificados con SHA-256.

---

## 5. Problemas comunes y soluciones (sin necesidad de soporte)

### 1. Error `could not find driver` o falla SQLite al abrir `index.php`
- **Causa:** La extensión `pdo_sqlite` no está instalada o habilitada en tu PHP.
- **Solución:**
  1. Comprueba con `php -m | grep -i sqlite`.
  2. En Ubuntu/Debian instala `sudo apt-get install php-sqlite3`.
  3. Reinicia `php -S localhost:8080` (o Apache/PHP-FPM).
- **Verificación:** `data/proyecto_saw.sqlite` se crea automáticamente sin errores HTTP 500.

### 2. No se crean archivos en `data/` o `uploads/` (permisos)
- **Causa:** El usuario que ejecuta PHP no tiene permisos de escritura sobre `data/` o `uploads/`.
- **Solución:**
  1. En Linux/macOS, verifica permisos con `ls -ld data uploads`.
  2. Otorga escritura al usuario del servidor web (ej. `chmod 775 data uploads`).
- **Verificación:** Subir un archivo pequeño registra una nueva fila y crea el archivo hash en `uploads/`.

### 3. Cuenta o IP bloqueada durante 10 minutos al iniciar sesión
- **Causa:** Protección anti-fuerza bruta: 5 intentos fallidos por cuenta o 10 por IP activan un bloqueo temporal de 10 minutos (`ips_bloqueadas`).
- **Solución:**
  1. Espera 10 minutos a que expire `bloqueado_hasta`.
  2. En un entorno estrictamente local de pruebas, verifica que estés usando el token más reciente de un solo uso.
- **Verificación:** Puedes volver a iniciar sesión con tu token actualizado.

### 4. El token no llega por correo electrónico
- **Causa:** No están definidas `SAW_SMTP_USER`/`SAW_SMTP_PASS` o falta `phpmailer/phpmailer` en `vendor/`.
- **Solución:**
  1. En modo local, lee el token directamente en pantalla.
  2. Para habilitar correo real, instala `composer require phpmailer/phpmailer` y define las variables `SAW_SMTP_*`.
- **Verificación:** Al iniciar sesión, el token se entrega al correo o se muestra en modo local sin error fatal.

### 5. La transferencia P2P por WebRTC se queda conectando
- **Causa:** Red corporativa/NAT restrictivo sin servidor TURN, o ambos clientes usan la misma sesión de navegador.
- **Solución:**
  1. Prueba con dos navegadores distintos o ventana incógnito y dos usuarios diferentes.
  2. En redes LAN domésticas, usa `php -S 0.0.0.0:8080` y accede con la IP LAN del host.
  3. En redes con NAT simétrico, usa la descarga directa desde la bóveda colectiva.
- **Verificación:** La tabla `senal` intercambia oferta/respuesta y el canal pasa a estado abierto.

### 6. `crypto.subtle` no está disponible al probar la demo o hash P2P
- **Causa:** `Web Crypto API` solo funciona en contextos seguros (`https://` o `http://localhost`).
- **Solución:** Abre la app desde `http://localhost:8080` o detrás de HTTPS en producción (Nginx/Apache con TLS).
- **Verificación:** El navegador permite calcular SHA-256 sin errores en la consola.

### 7. Archivos muy grandes fallan al subir
- **Causa:** Límites por defecto de PHP (`upload_max_filesize` y `post_max_size`).
- **Solución:** Arranca el servidor ajustando límites locales: `php -d upload_max_filesize=64M -d post_max_size=64M -S localhost:8080`.
- **Verificación:** `carga.php` completa la subida y devuelve JSON con `success: true`.

### 8. Error de conexión al cambiar a MySQL (`SAW_DB_DRIVER=mysql`)
- **Causa:** DSN incorrecto, extensión `pdo_mysql` ausente o credenciales inválidas.
- **Solución:**
  1. Confirma `php -m | grep -i pdo_mysql`.
  2. Verifica `SAW_DB_DSN` (ej. `mysql:host=127.0.0.1;dbname=mini_cloud;charset=utf8mb4`).
  3. Prueba volver a `sqlite` desactivando `SAW_DB_DRIVER` para aislar el fallo.
- **Verificación:** `config.php` inicializa las 5 tablas automáticamente en la base seleccionada.

### Checklist de autodiagnóstico (5 pasos)
1. ¿Ejecutas PHP 8.1+ con `pdo_sqlite` (o `pdo_mysql`)?
2. ¿Tienes permisos de escritura en `data/` y `uploads/`?
3. ¿Accedes mediante `http://localhost:8080` o `https://`?
4. ¿Usas dos cuentas distintas en navegadores separados para pruebas P2P?
5. ¿Revisaste los logs de la terminal donde corre `php -S`?

### Reinicio limpio en entorno local
Para empezar de cero en local (¡respalda antes si tienes archivos reales!):
1. Detén el servidor PHP (`Ctrl + C`).
2. Mueve `data/proyecto_saw.sqlite` y `uploads/` a una carpeta de respaldo.
3. Arranca `php -S localhost:8080` y recarga la página; las tablas y carpetas se recrean limpias.

---

## 6. Contacto oficial (únicos medios)

| Canal | Enlace / Dirección | Qué incluir |
| --- | --- | --- |
| **GitHub Issue** | <https://github.com/Lott-Campuzano/mini-cloud/issues/new> | Versión de PHP (`php -v`), driver (`sqlite`/`mysql`), navegador y error exacto de terminal/consola |
| **Correo electrónico** | [lott-campuzano@proton.me](mailto:lott-campuzano@proton.me) | Asunto `[mini-cloud] ...` y pasos para reproducirlo (sin enviar contraseñas SMTP/BD) |

---

Hecho con <3 por [Lott Campuzano](https://lott-campuzano.vercel.app/)
