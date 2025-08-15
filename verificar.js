// verificar.js
const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function verificarDatos() {
  const coleccion = db.collection("respuestas");
  const snapshot = await coleccion.get();

  if (snapshot.empty) {
    console.log("❌ No hay documentos en la colección 'respuestas'.");
    return;
  }

  console.log(`✅ Se encontraron ${snapshot.size} documentos:`);
  snapshot.forEach(doc => {
    console.log(`📄 ID: ${doc.id}`, doc.data());
  });
}

verificarDatos().catch(console.error);
