require("dotenv").config();
const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeInMemoryStore,
  jidDecode,
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const qrcode = require("qrcode-terminal");
const { handleMessage } = require("./handler");
const path = require("path");
const fs = require("fs");

// Auth session directory
const SESSION_DIR = process.env.SESSION_DIR || "./session";

// Logger
const logger = pino({
  level: process.env.LOG_LEVEL || "silent",
});

// In-memory store
const store = makeInMemoryStore({ logger });

async function connectToWhatsApp() {
  // Ensure session dir exists
  if (!fs.existsSync(SESSION_DIR)) {
    fs.mkdirSync(SESSION_DIR, { recursive: true });
  }

  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  const { version } = await fetchLatestBaileysVersion();

  console.log(`🤖 WA Chatbot - Groq AI`);
  console.log(`📦 Baileys Version: ${version.join(".")}`);
  console.log(`🔗 Menghubungkan ke WhatsApp...`);

  const sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    auth: state,
    browser: ["WA Chatbot", "Chrome", "1.0.0"],
    getMessage: async (key) => {
      if (store) {
        const msg = await store.loadMessage(key.remoteJid, key.id);
        return msg?.message || undefined;
      }
      return { conversation: "hello" };
    },
  });

  store?.bind(sock.ev);

  // Handle QR Code
  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("\n📱 Scan QR Code berikut dengan WhatsApp Anda:\n");
      qrcode.generate(qr, { small: true });
      console.log("\n⏳ Menunggu scan QR Code...\n");
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;

      console.log(
        "❌ Koneksi terputus:",
        lastDisconnect?.error?.message || "Unknown error"
      );

      if (shouldReconnect) {
        console.log("🔄 Mencoba reconnect...");
        setTimeout(connectToWhatsApp, 3000);
      } else {
        console.log("🚪 Logged out. Hapus folder session dan restart.");
      }
    }

    if (connection === "open") {
      console.log("✅ Berhasil terhubung ke WhatsApp!");
      console.log(`📞 Nomor: ${sock.user?.id}`);
      console.log("🤖 Bot siap menerima pesan!\n");
    }
  });

  // Save credentials
  sock.ev.on("creds.update", saveCreds);

  // Handle incoming messages
  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      if (!msg.message) continue;
      if (msg.key.fromMe) continue; // Abaikan pesan dari bot sendiri

      try {
        await handleMessage(sock, msg);
      } catch (error) {
        console.error("❌ Error handling message:", error);
      }
    }
  });

  return sock;
}

// Start bot
connectToWhatsApp().catch((err) => {
  console.error("❌ Fatal error:", err);
  process.exit(1);
});

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n👋 Bot dimatikan...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n👋 Bot dimatikan...");
  process.exit(0);
});
