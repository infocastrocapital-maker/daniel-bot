const express = require("express");
const bodyParser = require("body-parser");
const admin = require("firebase-admin");
const axios = require("axios");
require("dotenv").config();

// 🔹 Inicializar Firebase
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.GOOGLE_PROJECT_ID,
    clientEmail: process.env.GOOGLE_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  }),
});

//		const serviceAccount = require("./serviceAccountKey.json");

//		admin.initializeApp({
  //		credential: admin.credential.cert(serviceAccount)
// 		});

const db = admin.firestore();

// 🔹 Inicializar servidor Express
const app = express();
app.use(bodyParser.json());

// 🔹 Variables de entorno (en .env)
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN; // Tu token temporal de Meta
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID; // ID número de teléfono Meta

// 📩 Endpoint para recibir mensajes de WhatsApp
app.post("/webhook", async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const messages = changes?.value?.messages;

    if (messages && messages[0]) {
      const from = messages[0].from; // Número del usuario
      const text = messages[0].text?.body?.toLowerCase();

      console.log(`📩 Mensaje recibido: ${text} de ${from}`);

      // 🔹 Buscar respuesta en Firebase
      const doc = await db.collection("respuestas").doc("inicio").get();

      if (doc.exists) {
        const mensaje = doc.data().mensaje || "No tengo respuesta para eso 😅";
        await enviarMensajeWhatsApp(from, mensaje);
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("❌ Error en webhook:", error);
    res.sendStatus(500);
  }
});

// 📤 Función para enviar mensajes a WhatsApp
async function enviarMensajeWhatsApp(to, body) {
  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to,
        text: { body }
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log(`✅ Mensaje enviado a ${to}`);
  } catch (error) {
    console.error("❌ Error enviando mensaje:", error.response?.data || error);
  }
}

// 🔹 Endpoint de verificación de Meta
app.get("/webhook", (req, res) => {
  const VERIFY_TOKEN = "mibottoken";
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token && mode === "subscribe" && token === VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

app.listen(3000, () => {
  console.log("🚀 Servidor de Daniel-bot corriendo en puerto 3000");
});
