import { initializeApp } from "firebase/app";
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// --- TUS CLAVES DE FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyCLF4W8CgO91Du-v9MisR6OAOpleEckv4s",
  authDomain: "mi-app-finanzas-912b8.firebaseapp.com",
  projectId: "mi-app-finanzas-912b8",
  storageBucket: "mi-app-finanzas-912b8.firebasestorage.app",
  messagingSenderId: "866490675265",
  appId: "1:866490675265:web:68fc399ec38c069f2f96c0"
};

// 1. Inicializar la App
const app = initializeApp(firebaseConfig);

// 2. Inicializar la Base de Datos con MODO OFFLINE MODERNO
// Esto activa la caché local y permite tener la app abierta en varias pestañas
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

// 3. Inicializar resto de servicios
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage };