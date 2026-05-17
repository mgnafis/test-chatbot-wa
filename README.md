# 🤖 WA Chatbot - Groq AI

Chatbot WhatsApp bertenaga **Groq AI** dengan model LLaMA, siap deploy ke **Railway**.

## ✨ Fitur

- 💬 Chat AI dengan Groq (LLaMA, Mixtral, Gemma)
- 🧠 Memori percakapan per pengguna
- 👥 Support grup (respond saat di-mention)
- ⚡ Indikator mengetik
- 🔄 Auto reconnect
- 📝 Perintah built-in (/start, /help, /clear, /info)

## 🚀 Cara Deploy ke Railway

### 1. Persiapan

**Dapatkan Groq API Key:**
1. Daftar/login di [console.groq.com](https://console.groq.com)
2. Buat API key baru di menu **API Keys**
3. Salin API key tersebut

### 2. Deploy ke Railway

#### Opsi A: Via GitHub (Recommended)
1. Push kode ini ke repository GitHub
2. Buka [railway.app](https://railway.app) dan login
3. Klik **New Project** → **Deploy from GitHub repo**
4. Pilih repository ini
5. Railway akan otomatis detect Dockerfile

#### Opsi B: Via Railway CLI
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### 3. Set Environment Variables di Railway

Di dashboard Railway, masuk ke project → **Variables**, tambahkan:

| Variable | Nilai | Keterangan |
|----------|-------|------------|
| `GROQ_API_KEY` | `your_key_here` | **WAJIB** - API key Groq |
| `GROQ_MODEL` | `llama-3.1-8b-instant` | Model AI yang dipakai |
| `BOT_NAME` | `Assistant` | Nama bot |
| `SYSTEM_PROMPT` | *(opsional)* | Instruksi kepribadian bot |
| `MAX_HISTORY` | `10` | Memori percakapan |
| `MAX_TOKENS` | `1024` | Panjang respons |
| `TEMPERATURE` | `0.7` | Kreativitas AI (0-2) |

### 4. Scan QR Code

1. Setelah deploy, buka **Logs** di Railway
2. Akan muncul QR Code di terminal
3. Buka WhatsApp → **Linked Devices** → **Link a Device**
4. Scan QR Code tersebut
5. Bot siap digunakan! ✅

> **Penting:** Tambahkan Volume di Railway untuk menyimpan session agar tidak perlu scan ulang saat restart.
> Railway Dashboard → **Add Volume** → Mount path: `/app/session`

## 💻 Menjalankan Lokal

```bash
# Clone / ekstrak project
cd wa-chatbot

# Install dependencies
npm install

# Copy dan edit konfigurasi
cp .env.example .env
# Edit .env, isi GROQ_API_KEY dengan key Anda

# Jalankan bot
npm start
```

## 📱 Perintah Bot

| Perintah | Fungsi |
|----------|--------|
| `/start` | Pesan sambutan |
| `/help` | Tampilkan bantuan |
| `/clear` | Hapus riwayat chat |
| `/info` | Informasi bot |

## 🤖 Model Groq Tersedia

| Model | Kecepatan | Kemampuan |
|-------|-----------|-----------|
| `llama-3.1-8b-instant` | ⚡ Sangat Cepat | Baik untuk chat umum |
| `llama-3.1-70b-versatile` | 🔄 Cepat | Lebih pintar, analisis kompleks |
| `mixtral-8x7b-32768` | 🔄 Cepat | Context panjang |
| `gemma2-9b-it` | ⚡ Cepat | Efisien |

## 👥 Penggunaan di Grup

Bot hanya merespons di grup jika:
- Di-**mention** (`@nama_bot`)
- Menggunakan **perintah** (`/start`, dll)
- Membalas (**quote**) pesan bot

## ⚠️ Catatan Penting

- Session WhatsApp tersimpan di folder `session/` - **jangan dihapus**
- Gunakan **Railway Volume** agar session tidak hilang saat redeploy
- Satu instance bot = satu nomor WhatsApp
- Jangan gunakan nomor WhatsApp utama, gunakan nomor khusus

## 📄 Lisensi

MIT License - Bebas digunakan dan dimodifikasi.
