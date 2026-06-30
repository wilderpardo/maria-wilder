/**
 * ============================================================
 *  CONFIGURACIÓN — María & Wilder
 * ============================================================
 *
 *  AQUÍ es el ÚNICO lugar donde tienes que pegar tus claves
 *  reales de Firebase y Cloudinary cuando las tengas.
 *
 *  Mientras los campos de FIREBASE_CONFIG digan "TU_API_KEY_AQUI",
 *  el sitio funciona automáticamente en MODO DEMO: usa datos de
 *  prueba guardados solo en tu navegador (localStorage), para que
 *  puedas ver y probar todo el formulario, el carrusel y el libro
 *  sin necesidad de conectar nada todavía.
 *
 *  PASO A PASO para activar el modo real:
 *
 *  1. Ve a https://console.firebase.google.com → crea un proyecto
 *     → Firestore Database → "Crear base de datos" (modo producción)
 *     → ⚙️ Configuración del proyecto → "Tus apps" → ícono </>
 *     → copia el objeto que te entrega y pégalo abajo en FIREBASE_CONFIG.
 *
 *  2. Ve a https://cloudinary.com/users/register/free → crea cuenta
 *     → copia tu "Cloud name" del Dashboard → pégalo en CLOUDINARY_CLOUD_NAME.
 *     → Settings → Upload → Upload presets → "Add upload preset"
 *       → Signing Mode = "Unsigned" → guarda → copia el nombre del preset
 *       → pégalo en CLOUDINARY_UPLOAD_PRESET.
 *
 *  3. En la consola de Firebase, ve a Firestore Database → pestaña
 *     "Reglas" y pega el contenido del archivo firestore.rules
 *     (incluido en esta entrega) → Publicar.
 *
 *  4. Listo. Recarga la página: el modo demo se desactiva solo y
 *     empieza a usar Firebase + Cloudinary de verdad.
 * ============================================================
 */

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyDdWM-1HEU6fTyfBRXwZG_sBrEnKkCwkrg",
    authDomain: "maria-wilder-historia.firebaseapp.com",
    projectId: "maria-wilder-historia",
    storageBucket: "maria-wilder-historia.firebasestorage.app",
    messagingSenderId: "179936391351",
    appId: "1:179936391351:web:32cdb2217cd23632239d32"
};

const CLOUDINARY_CONFIG = {
  cloudName: "dzjcidzup",
  uploadPreset: "soix7crp"
};

// PIN para poder agregar/editar recuerdos. Pedido por Wilder: 1604.
const ADD_MEMORY_PIN = "1604";

// Nombre de la colección en Firestore donde viven los recuerdos.
const MEMORIES_COLLECTION = "memories";

// Detecta automáticamente si ya conectaste tus claves reales.
const IS_DEMO_MODE = FIREBASE_CONFIG.apiKey === "TU_API_KEY_AQUI";
