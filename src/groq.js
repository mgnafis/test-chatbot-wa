const Groq = require("groq-sdk");

// Inisialisasi Groq client
let groqClient = null;

function getGroqClient() {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY tidak ditemukan di environment variables!");
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

/**
 * Dapatkan respons dari Groq AI
 * @param {string} systemPrompt - System prompt untuk bot
 * @param {Array} history - Riwayat percakapan
 * @returns {Promise<string>} - Respons dari AI
 */
async function getGroqResponse(systemPrompt, history) {
  const client = getGroqClient();

  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
  const maxTokens = parseInt(process.env.MAX_TOKENS) || 1024;
  const temperature = parseFloat(process.env.TEMPERATURE) || 0.7;

  const messages = [
    {
      role: "system",
      content: systemPrompt,
    },
    ...history,
  ];

  const completion = await client.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
    stream: false,
  });

  const response = completion.choices[0]?.message?.content;

  if (!response) {
    throw new Error("Tidak ada respons dari Groq API");
  }

  return response.trim();
}

module.exports = { getGroqResponse };
