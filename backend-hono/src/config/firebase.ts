import admin from 'firebase-admin';

// Reemplaza 'TU_LLAVE_SECRETA.json' con el nombre EXACTO del archivo JSON que descargaste
import serviceAccount from './fullstack-notas-app-firebase-adminsdk-fbsvc-c16a57696e.json' with { type: "json" };

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
    });
}

export const adminAuth = admin.auth();
export const firestoreDB = admin.firestore(); 