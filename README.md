# Plataforma de Reciclaje con Puntos QR - MVP Funcional

Este es el producto mínimo viable (MVP) de una plataforma de reciclaje con sistema de acumulación de puntos mediante códigos QR. La aplicación ha sido desarrollada utilizando una arquitectura moderna Full Stack, totalmente modular y lista para escalar a integraciones físicas con tachos inteligentes equipados con hardware de IoT o visión computacional.

---

## 🚀 Características del MVP

1. **Autenticación Segura (JWT & Bcrypt)**:
   * Registro e inicio de sesión de usuarios.
   * Contraseñas encriptadas en el backend con `bcryptjs`.
   * Sesión persistente mediante tokens JWT (`jsonwebtoken`).

2. **Dashboard de Usuario**:
   * Visualización del total de puntos acumulados.
   * Indicador visual de progreso hacia recompensas.
   * Historial cronológico de reciclajes realizados (más reciente primero).
   * Historial de recompensas canjeadas.

3. **Escáner de Códigos QR**:
   * Acceso nativo a la cámara trasera del dispositivo utilizando la biblioteca `html5-qrcode`.
   * **Modo Simulador / Entrada Manual**: Permite ingresar claves de códigos manualmente (ideal para pruebas en navegadores de escritorio sin webcam).
   * Generación y visualización del código QR de prueba directamente en la interfaz.

4. **Validación en Backend & Transacciones**:
   * Validación automática del código QR contra la base de datos de códigos activos.
   * Suma automática de puntos configurados por código al perfil del usuario.
   * Historial de transacciones de puntos auditables.

5. **Catálogo de Recompensas Canjeables**:
   * Desactivación inteligente de canjes si el saldo de puntos es insuficiente.
   * Descuento automático de puntos al canjear y registro en el historial.

---

## 🛠️ Tecnologías Utilizadas

### Frontend
* **React 19** con **Vite** para compilación ultrarrápida.
* **Tailwind CSS v4** para diseño totalmente responsive con temática ecológica (verde/esmeralda).
* **React Router DOM v6** para el sistema de navegación y protección de rutas.
* **Lucide React** para un conjunto consistente de iconos vectoriales modernos.
* **Motion** (importado de `motion/react`) para micro-animaciones fluidas en transiciones de páginas y apertura de modales.
* **Axios** para peticiones HTTP eficientes con interceptor automático para cabeceras JWT.
* **html5-qrcode** para decodificación en tiempo real de flujos de video de cámaras.

### Backend & Base de Datos
* **Node.js** con **Express.js**.
* **JWT (JSON Web Tokens)** para firma de tokens y seguridad de endpoints.
* **BcryptJS** para hashing seguro de contraseñas de usuario.
* **JSON File DB (SQL-Mimic)**: Para garantizar que el MVP funcione **100% autoejecutable sin configuraciones externas complejas**, implementamos un motor local basado en archivos (`data/db.json`) estructurado bajo un patrón de repositorios relacionales. Esto emula a la perfección el comportamiento de tablas de SQL mientras mantiene la portabilidad del contenedor.
* **Script SQL**: Se incluye `/schema.sql` con el script de definición DDL completo para MySQL solicitado para futuras migraciones.

---

## 📁 Estructura del Proyecto

La estructura de carpetas sigue de forma estricta las directrices de arquitectura de software profesional:

```text
├── /server.ts              # Entrypoint Express + Servidor de activos Vite
├── /schema.sql             # Script SQL de base de datos MySQL (Entregable DDL)
├── /metadata.json          # Metadatos del contenedor y permisos de cámara
├── /package.json           # Dependencias y scripts de construcción
├── /server                 # BACKEND (Arquitectura MVC)
│   ├── /config             # Configuraciones globales y Base de Datos local
│   │   └── db.ts
│   ├── /controllers        # Controladores de negocio (Auth, Scan)
│   │   ├── AuthController.ts
│   │   └── ScanController.ts
│   ├── /middleware         # Interceptores (Autenticación JWT)
│   │   └── auth.ts
│   ├── /models             # Modelos de Acceso a Datos
│   │   ├── User.ts
│   │   ├── QrCode.ts
│   │   └── Historial.ts
│   └── /routes             # Enrutadores Express de la API REST
│       └── api.ts
├── /src                    # FRONTEND (React)
│   ├── /components         # Componentes reutilizables (Escáner QR)
│   │   └── QrScannerComponent.tsx
│   ├── /context            # Proveedores de Estado Global (AuthContext)
│   │   └── AuthContext.tsx
│   ├── /pages              # Pantallas principales de la aplicación
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   └── Register.tsx
│   ├── /services           # Conectores de APIs y servicios (Axios)
│   │   └── api.ts
│   ├── App.tsx             # Enrutador principal y Guards de rutas
│   ├── main.tsx            # Entrypoint de React
│   └── index.css           # Estilos de Tailwind CSS e importación de fuentes
```

---

## 📝 Documentación de la API REST

### 🔒 Rutas Públicas (Autenticación)

#### 1. Registrar Nuevo Usuario
* **Ruta**: `POST /api/auth/registro`
* **Body**:
  ```json
  {
    "nombre": "Juan Pérez",
    "correo": "juan@gmail.com",
    "password": "mi_password_segura"
  }
  ```
* **Respuesta Exitosa (`21 Created`)**:
  ```json
  {
    "success": true,
    "message": "Usuario registrado con éxito.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": 1,
      "nombre": "Juan Pérez",
      "correo": "juan@gmail.com",
      "puntos": 0
    }
  }
  ```

#### 2. Iniciar Sesión
* **Ruta**: `POST /api/auth/login`
* **Body**:
  ```json
  {
    "correo": "juan@gmail.com",
    "password": "mi_password_segura"
  }
  ```
* **Respuesta Exitosa (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Inicio de sesión exitoso.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": 1,
      "nombre": "Juan Pérez",
      "correo": "juan@gmail.com",
      "puntos": 0
    }
  }
  ```

---

### 🛡️ Rutas Protegidas (Requieren Cabecera `Authorization: Bearer <token>`)

#### 3. Obtener Datos del Perfil
* **Ruta**: `GET /api/auth/perfil`
* **Respuesta Exitosa (`200 OK`)**:
  ```json
  {
    "success": true,
    "usuario": {
      "id": 1,
      "nombre": "Juan Pérez",
      "correo": "juan@gmail.com",
      "puntos": 12
    }
  }
  ```

#### 4. Escanear / Enviar Código QR
* **Ruta**: `POST /api/scan`
* **Body**:
  ```json
  {
    "codigo": "RECICLAJE-001"
  }
  ```
* **Respuesta Exitosa (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Has ganado 2 puntos por reciclar.",
    "pointsEarned": 2,
    "totalPoints": 14
  }
  ```
* **Respuesta para Código Inválido (`400 Bad Request`)**:
  ```json
  {
    "success": false,
    "message": "Código QR inválido."
  }
  ```

#### 5. Obtener Historial de Actividades
* **Ruta**: `GET /api/historial`
* **Respuesta Exitosa (`200 OK`)**:
  ```json
  {
    "success": true,
    "historial": [
      {
        "id": 1,
        "usuario_id": 1,
        "qr_id": 1,
        "codigo_qr": "RECICLAJE-001",
        "puntos": 2,
        "fecha": "2026-07-13T17:15:20.000Z"
      }
    ],
    "canjes": []
  }
  ```

#### 6. Canjear Recompensa
* **Ruta**: `POST /api/recompensas/canjear`
* **Body**:
  ```json
  {
    "recompensaNombre": "Entrada Bosque de Pómac",
    "costo": 30
  }
  ```
* **Respuesta Exitosa (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Recompensa canjeada correctamente.",
    "totalPoints": 2
  }
  ```

---

## 🧪 Cómo Probar el Flujo Completo de Usuario

Sigue estos sencillos pasos para validar la funcionalidad del MVP:

1. **Crear una Cuenta**:
   * Abre la plataforma y haz clic en **"Regístrate aquí"**.
   * Ingresa tu nombre, correo y una contraseña (mínimo 6 caracteres).
   * Al registrarte, serás redirigido automáticamente al **Dashboard**. Verás que inicias con **0 puntos** acumulados.

2. **Ver Código de Demostración**:
   * En la tarjeta principal de bienvenida, presiona el botón **"Ver QR de prueba (RECICLAJE-001)"**.
   * Se abrirá un modal mostrando la información del código estático y un diseño representativo. Copia la clave `RECICLAJE-001` (o mantenla en mente).

3. **Escanear y Ganar Puntos**:
   * Presiona el botón verde de **"Escanear código QR"**.
   * Se abrirá el modal de la cámara. Si estás en una computadora o no tienes webcam activa, haz clic en **"Ingresar código manualmente"**.
   * Escribe o selecciona `RECICLAJE-001` y presiona **"Enviar Código"**.
   * Aparecerá un banner de éxito verde indicando: *"¡Código validado! Has ganado 2 puntos por reciclar."*
   * Verás que tus puntos acumulados aumentan instantáneamente de 0 a **2 PTS**, y el historial de reciclajes muestra el nuevo registro ordenado cronológicamente.
   * Repite esta operación varias veces hasta superar los **30 puntos** para probar la siguiente funcionalidad.

4. **Canjear Recompensas**:
   * Busca la tarjeta de la recompensa **"Entrada Bosque de Pómac"** (Costo: 30 PTS).
   * Notarás que mientras tengas menos de 30 puntos, el botón de **"Canjear"** aparece deshabilitado de forma segura.
   * Cuando acumules 30 o más puntos (tras escanear el QR 15 veces), el botón se activará automáticamente con un estilo verde llamativo.
   * Presiona **"Canjear"**. Verás un banner confirmando: *"Recompensa canjeada correctamente."*
   * Tu saldo de puntos se reducirá exactamente en 30, y aparecerá un nuevo registro con signo negativo en la tabla de **"Recompensas Canjeadas"** (ej: *-30 PTS*).

---

## 🛠️ Instrucciones de Instalación y Ejecución

Si deseas clonar y ejecutar el proyecto de forma local fuera de AI Studio, sigue estas instrucciones:

### Requisitos Previos
* **Node.js** (Versión 18 o superior recomendada)
* **npm** o **yarn**

### Instalación de Dependencias
Ejecuta el siguiente comando en la raíz del proyecto para descargar e instalar todos los módulos necesarios:
```bash
npm install
```

### Ejecutar en Modo Desarrollo
Para levantar el servidor Express y el middleware de Vite simultáneamente en el puerto local 3000:
```bash
npm run dev
```
Luego, abre tu navegador y visita [http://localhost:3000](http://localhost:3000).

### Compilar para Producción
Para construir los archivos estáticos de React optimizados en la carpeta `/dist` y empaquetar el servidor de Node en un archivo único CommonJS de Node (`/dist/server.cjs`):
```bash
npm run build
```

### Ejecutar en Producción
Para iniciar el servidor compilado de nivel de producción de forma independiente:
```bash
npm run start
```
