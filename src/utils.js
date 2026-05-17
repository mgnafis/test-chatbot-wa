/**
 * Dapatkan teks dari berbagai tipe pesan WhatsApp
 */
function getMessageText(msg) {
  const message = msg.message;
  if (!message) return null;

  // Teks biasa
  if (message.conversation) return message.conversation;

  // Extended text (dengan mention, link preview, dll)
  if (message.extendedTextMessage?.text) {
    return message.extendedTextMessage.text;
  }

  // Image dengan caption
  if (message.imageMessage?.caption) return message.imageMessage.caption;

  // Video dengan caption
  if (message.videoMessage?.caption) return message.videoMessage.caption;

  // Dokumen dengan caption
  if (message.documentMessage?.caption) return message.documentMessage.caption;

  // Ephemeral message
  if (message.ephemeralMessage?.message?.conversation) {
    return message.ephemeralMessage.message.conversation;
  }

  if (message.ephemeralMessage?.message?.extendedTextMessage?.text) {
    return message.ephemeralMessage.message.extendedTextMessage.text;
  }

  // View once
  if (message.viewOnceMessage?.message?.imageMessage?.caption) {
    return message.viewOnceMessage.message.imageMessage.caption;
  }

  return null;
}

/**
 * Kirim pesan teks
 */
async function sendMessage(sock, jid, text, quotedMsg = null) {
  const options = {};

  if (quotedMsg) {
    options.quoted = quotedMsg;
  }

  await sock.sendMessage(jid, { text }, options);
}

/**
 * Tampilkan indikator mengetik
 */
async function sendTyping(sock, jid, duration = 2000) {
  try {
    await sock.sendPresenceUpdate("composing", jid);
    await new Promise((resolve) => setTimeout(resolve, duration));
    await sock.sendPresenceUpdate("paused", jid);
  } catch (error) {
    // Abaikan error presence update
  }
}

/**
 * Format nomor telepon
 */
function formatPhone(jid) {
  return jid.replace(/@.+/, "").replace(/:\d+$/, "");
}

/**
 * Cek apakah JID adalah grup
 */
function isGroup(jid) {
  return jid.endsWith("@g.us");
}

module.exports = {
  getMessageText,
  sendMessage,
  sendTyping,
  formatPhone,
  isGroup,
};
