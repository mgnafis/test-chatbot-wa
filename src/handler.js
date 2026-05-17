const { getGroqResponse } = require("./groq");
const { getMessageText, sendMessage, sendTyping } = require("./utils");

// Simpan riwayat percakapan per pengguna (in-memory)
const conversationHistory = new Map();

// Konfigurasi
const MAX_HISTORY = parseInt(process.env.MAX_HISTORY) || 10;
const BOT_NAME = process.env.BOT_NAME || "Assistant";
const SYSTEM_PROMPT =
  process.env.SYSTEM_PROMPT ||
  `Kamu adalah ${BOT_NAME}, asisten AI yang ramah dan helpful. 
Kamu berbicara dalam Bahasa Indonesia secara default, kecuali pengguna berbicara dalam bahasa lain.
Berikan jawaban yang singkat, jelas, dan bermanfaat.
Jika ditanya tentang identitasmu, kamu adalah ${BOT_NAME} yang ditenagai oleh Groq AI.`;

// Commands
const COMMANDS = {
  "/start": (sock, jid) => {
    const msg = `👋 Halo! Saya *${BOT_NAME}*, asisten AI yang siap membantu Anda!\n\n*Cara penggunaan:*\nKirim pesan apa saja dan saya akan menjawabnya.\n\n*Perintah tersedia:*\n• /start - Pesan sambutan\n• /help - Bantuan\n• /clear - Hapus riwayat chat\n• /info - Informasi bot\n\n💬 Silakan mulai bertanya!`;
    return sendMessage(sock, jid, msg);
  },
  "/help": (sock, jid) => {
    const msg = `🤖 *Bantuan ${BOT_NAME}*\n\n*Perintah:*\n• /start - Pesan sambutan\n• /help - Tampilkan bantuan ini\n• /clear - Hapus riwayat percakapan\n• /info - Info bot\n\n*Tips:*\n• Kirim pesan teks untuk bertanya apa saja\n• Bot mengingat konteks percakapan\n• Gunakan /clear untuk memulai percakapan baru\n\n_Powered by Groq AI_ ⚡`;
    return sendMessage(sock, jid, msg);
  },
  "/clear": (sock, jid, senderJid) => {
    conversationHistory.delete(senderJid);
    const msg = `🗑️ Riwayat percakapan telah dihapus.\nSilakan mulai percakapan baru!`;
    return sendMessage(sock, jid, msg);
  },
  "/info": (sock, jid) => {
    const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
    const msg = `ℹ️ *Informasi Bot*\n\n🤖 Nama: ${BOT_NAME}\n⚡ AI Engine: Groq\n🧠 Model: ${model}\n💬 Max History: ${MAX_HISTORY} pesan\n\n_Bot WhatsApp bertenaga Groq AI_`;
    return sendMessage(sock, jid, msg);
  },
};

async function handleMessage(sock, msg) {
  const jid = msg.key.remoteJid;
  const senderJid = msg.key.participant || jid;
  const isGroup = jid.endsWith("@g.us");

  // Dapatkan teks pesan
  const text = getMessageText(msg);
  if (!text || text.trim() === "") return;

  const trimmedText = text.trim();

  // Log pesan masuk
  console.log(`📨 Pesan dari ${senderJid} ${isGroup ? "(grup)" : ""}: ${trimmedText.substring(0, 100)}`);

  // Cek apakah pesan di grup (hanya respond jika di-mention atau pakai command)
  if (isGroup) {
    const botNumber = sock.user?.id?.replace(/:.*@/, "@");
    const isMentioned =
      msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.includes(
        botNumber
      );
    const isCommand = trimmedText.startsWith("/");
    const isQuotedBot =
      msg.message?.extendedTextMessage?.contextInfo?.participant === botNumber;

    if (!isMentioned && !isCommand && !isQuotedBot) {
      return; // Abaikan pesan grup yang tidak mention bot
    }
  }

  // Handle commands
  if (trimmedText.startsWith("/")) {
    const command = trimmedText.split(" ")[0].toLowerCase();
    if (COMMANDS[command]) {
      await COMMANDS[command](sock, jid, senderJid);
      return;
    }
  }

  // Tampilkan status mengetik
  await sendTyping(sock, jid);

  // Dapatkan atau inisialisasi history percakapan
  if (!conversationHistory.has(senderJid)) {
    conversationHistory.set(senderJid, []);
  }

  const history = conversationHistory.get(senderJid);

  // Tambahkan pesan user ke history
  history.push({
    role: "user",
    content: trimmedText,
  });

  // Batasi history
  while (history.length > MAX_HISTORY * 2) {
    history.shift();
  }

  try {
    // Dapatkan respons dari Groq
    const response = await getGroqResponse(SYSTEM_PROMPT, history);

    // Tambahkan respons ke history
    history.push({
      role: "assistant",
      content: response,
    });

    // Kirim respons
    await sendMessage(sock, jid, response, msg);

    console.log(`✅ Respons terkirim ke ${senderJid}`);
  } catch (error) {
    console.error("❌ Error Groq API:", error.message);

    let errorMsg =
      "⚠️ Maaf, terjadi kesalahan saat memproses permintaan Anda. Silakan coba lagi.";

    if (error.message?.includes("API key")) {
      errorMsg = "⚠️ Konfigurasi API tidak valid. Hubungi administrator.";
    } else if (error.message?.includes("rate limit")) {
      errorMsg = "⚠️ Batas permintaan tercapai. Silakan coba beberapa saat lagi.";
    }

    await sendMessage(sock, jid, errorMsg, msg);
  }
}

module.exports = { handleMessage };
