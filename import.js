const admin = require("firebase-admin");
const fs = require("fs");

// Cargar credenciales del serviceAccountKey.json
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Cargar el archivo respuestas.json
const respuestas = JSON.parse(fs.readFileSync("respuestas.json", "utf8"));

async function subirDatos() {
  for (const item of respuestas) {
    await db.collection("respuestas").doc(item.categoria).set(item);
    console.log(`✅ Subida la categoría: ${item.categoria}`);
  }
  console.log("🚀 Todas las respuestas se han subido correctamente.");
}

subirDatos().catch(console.error);
