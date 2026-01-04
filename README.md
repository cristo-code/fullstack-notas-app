# 📝 App de Gestión de Notas 

Este proyecto es una aplicación de notas completa desarrollada con un enfoque profesional, incluyendo autenticación segura, base de datos en la nube y una interfaz móvil moderna.

## 🚀 Tecnologías Utilizadas

- **Frontend:** React Native (Expo) con TypeScript.
- **Backend:** Hono Framework ejecutado sobre Bun.
- **Base de Datos:** Google Firebase Firestore.
- **Autenticación:** Firebase Auth.

## 🔑 Credenciales de Prueba

Para revisar el funcionamiento de la aplicación sin necesidad de crear una cuenta nueva, puede utilizar los siguientes accesos:

- **Usuario:** `test@test.com`
- **Contraseña:** `123456`

## 📂 Estructura del Proyecto

- `/backend-hono`: Servidor API con validación de tokens de Firebase.
- `/frontend-rn`: Aplicación móvil con navegación protegida y manejo de estados.

## ⚙️ Configuración y Seguridad (Variables de Entorno)

Por motivos de seguridad y mejores prácticas, las **API Keys de Firebase han sido ocultadas** mediante un archivo `.env` que no se incluye en este repositorio. Para ejecutar el proyecto localmente, siga estos pasos:

1.  En la raíz de la carpeta `frontend-rn`, cree un archivo llamado **`.env`**.
2.  Copie el siguiente formato y rellene con sus credenciales de Firebase:

```text
EXPO_PUBLIC_FIREBASE_API_KEY=tu_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=tu_proyecto_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=tu_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=tu_measurement_id

## 🛠️ Cómo ejecutar el proyecto

### Backend
```bash
cd backend-hono
bun install
bun --watch run src/index.ts

### Frontend
```bash
cd frontend-rn
bun install
bun expo start -c --tunnel

En dispositivos moviles descargar la aplicación  Expo Go y escanear
el QR