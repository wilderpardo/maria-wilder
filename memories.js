/**
 * ============================================================
 *  memories.js — Capa de datos de los recuerdos
 * ============================================================
 *  Expone siempre las mismas funciones sin importar si estamos
 *  en MODO DEMO (localStorage) o MODO REAL (Firebase + Cloudinary):
 *
 *    MemoriesAPI.subscribe(callback)   → escucha cambios en vivo
 *    MemoriesAPI.addMemory(data)       → guarda un recuerdo nuevo
 *    MemoriesAPI.uploadImage(file)     → sube una foto, devuelve URL
 *    MemoriesAPI.checkPin(pin)         → valida el PIN de acceso
 * ============================================================
 */

const MemoriesAPI = (() => {

  /* ---------- Datos semilla (se usan SOLO la primera vez, en
     modo demo, para que el carrusel no se vea vacío) ---------- */
  const SEED_MEMORIES = [
    {
      id: "seed-1",
      order: 1,
      title: "NUESTRO ENCUENTRO",
      caption: "Nuestro PRIMER ENCUENTRO",
      coverImage: "",
      blocks: [
        { type: "paragraph", text: "Había una vez una feria llena de colores, música y risas. En medio de toda la alegría estaba Maria Jose Barreto, una joven con el alma llena de ritmo. Ella tenía la piel blanca como la luna y una melena negra, larga y muy crespa que se movía con cada uno de sus pasos. Maria Jose amaba la música rock, por eso siempre vestía con un estilo genial y llevaba unas medias de malla muy largas que la hacían ver única." },
        { type: "paragraph", text: "Maria Jose no estaba sola; su hermana Silvia siempre la acompañaba. Juntas habían preparado una mesa llena de tesoros mágicos: manillas tejidas con hilos de colores y aretes que brillaban como pequeñas estrellas. De repente, unas nubes traviesas taparon el sol y una lluvia suave empezó a caer." },
        { type: "paragraph", text: "Cerca de allí caminaba Daniel, un estudiante de ingeniería que siempre llevaba un cuaderno para dibujar sus inventos. Cuando pasó frente al puesto de las hermanas, sus ojos amarillo-verdosos empezaron a brillar al ver a Maria Jose. Fue como si el sol hubiera salido de repente solo para ellos dos." },
        { type: "paragraph", text: "La lluvia paró y el cielo se llenó de un color naranja precioso. Daniel y Maria Jose se despidieron con la promesa de verse muy pronto. Aquella feria bajo la lluvia fue el escenario de su primer encuentro, el inicio de una historia llena de música, inventos y mucho amor." }
      ],
      createdAt: 1
    },
    {
      id: "seed-2",
      order: 2,
      title: "DESPEDIDA",
      caption: "Nuestro primer adiós",
      coverImage: "",
      blocks: [
        { type: "paragraph", text: "El aire en la terminal siempre se siente distinto, cargado de una mezcla de despedidas y nuevos comienzos. Yo solo sentía el peso de los meses que se venían encima, un tiempo que se antojaba eterno y del que intentaba huir, aferrándome a la idea de quedarme, de no soltarte nunca." },
        { type: "paragraph", text: "Cuando mis ojos te buscaron entre el bullicio y finalmente te encontré, mi alma se iluminó de una forma que no sabía posible. Comprendí una verdad absoluta: habías sido tú todo el tiempo, la mujer que mi vida había estado esperando." },
        { type: "paragraph", text: "Sentir tu compañía mientras esperábamos la hora de partir fue un regalo que no merecía y que no olvidaré. Te vi despedirnos, vi cómo el destino nos obligaba a tomar rumbos distintos, pero me quedé con la certeza de que mi norte ya tenía nombre." },
        { type: "paragraph", text: "Hoy, la melancolía es una sombra que me acompaña en este lugar lejano, pero es una sombra cálida. Cuento los días, los minutos, con la ansiedad de quien sabe que el regreso tiene un único propósito: que seas tú la primera luz que vea mis ojos cuando finalmente vuelva a casa." }
      ],
      createdAt: 2
    }
  ];

  const DEMO_KEY = "mw_demo_memories";

  /* =========================================================
     MODO DEMO (localStorage)
     ========================================================= */
  function demoLoad() {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_KEY, JSON.stringify(SEED_MEMORIES));
      return [...SEED_MEMORIES];
    }
    try { return JSON.parse(raw); } catch { return [...SEED_MEMORIES]; }
  }

  function demoSave(list) {
    localStorage.setItem(DEMO_KEY, JSON.stringify(list));
  }

  function demoSubscribe(callback) {
    callback(demoLoad());
    // Escucha cambios hechos en OTRAS pestañas del mismo navegador
    window.addEventListener("storage", (e) => {
      if (e.key === DEMO_KEY) callback(demoLoad());
    });
  }

  async function demoAddMemory(data) {
    const list = demoLoad();
    const newItem = {
      id: "local-" + Date.now(),
      order: Date.now(),
      createdAt: Date.now(),
      ...data
    };
    list.push(newItem);
    demoSave(list);
    // Notificamos manualmente en esta misma pestaña (el evento "storage"
    // solo dispara en OTRAS pestañas, no en la que hizo el cambio)
    demoLoad();
    if (MemoriesAPI._onChangeCallback) MemoriesAPI._onChangeCallback(list);
    return newItem;
  }

  async function demoUploadImage(file) {
    // En modo demo convertimos la imagen a base64 y la guardamos tal cual,
    // simulando lo que haría Cloudinary (en real, sube y devuelve una URL).
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* =========================================================
     MODO REAL (Firebase + Cloudinary)
     ========================================================= */
  let firestoreDb = null;

  function initFirebaseIfNeeded() {
    if (firestoreDb || typeof firebase === "undefined") return;
    firebase.initializeApp(FIREBASE_CONFIG);
    firestoreDb = firebase.firestore();
  }

  function realSubscribe(callback) {
    initFirebaseIfNeeded();
    firestoreDb.collection(MEMORIES_COLLECTION)
      .orderBy("order", "asc")
      .onSnapshot((snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(list);
      }, (err) => {
        console.error("Error escuchando Firestore:", err);
      });
  }

  // Debe coincidir EXACTAMENTE con el valor esperado en firestore.rules
  function pinToToken(pin) {
    return `mw-${pin}-ok`;
  }

  async function realAddMemory(data) {
    initFirebaseIfNeeded();
    const docData = {
      ...data,
      accessToken: pinToToken(ADD_MEMORY_PIN),
      order: Date.now(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    const ref = await firestoreDb.collection(MEMORIES_COLLECTION).add(docData);
    return { id: ref.id, ...docData };
  }

  async function realUploadImage(file) {
    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
    // Nota: la compresión/optimización (q_auto, f_auto, límite de ancho) NO se
    // manda aquí — Cloudinary bloquea ese parámetro en uploads "unsigned" por
    // seguridad. Se configura directamente en el Upload Preset (ver guía).

    const res = await fetch(url, { method: "POST", body: formData });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Respuesta de Cloudinary:", errText);
      throw new Error("Error subiendo imagen a Cloudinary");
    }
    const json = await res.json();
    return json.secure_url;
  }

  /* =========================================================
     INTERFAZ PÚBLICA (elige demo o real automáticamente)
     ========================================================= */
  return {
    _onChangeCallback: null,

    subscribe(callback) {
      this._onChangeCallback = callback;
      if (IS_DEMO_MODE) {
        demoSubscribe(callback);
      } else {
        realSubscribe(callback);
      }
    },

    async addMemory(data) {
      return IS_DEMO_MODE ? demoAddMemory(data) : realAddMemory(data);
    },

    async uploadImage(file) {
      return IS_DEMO_MODE ? demoUploadImage(file) : realUploadImage(file);
    },

    checkPin(pin) {
      return pin === ADD_MEMORY_PIN;
    },

    isDemoMode() {
      return IS_DEMO_MODE;
    }
  };
})();