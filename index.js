const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys");

const P = require("pino");
const qrcode = require("qrcode-terminal");

const BOT_NAME = "Portal Pengaduan dan Aspirasi Yonif TP 953/Harimau Rawa";

const sessions = new Map();

function menuUtama() {
  return `*🇮🇩 SELAMAT DATANG DI PORTAL PENGADUAN DAN ASPIRASI MASYARAKAT
YONIF TP 953/HARIMAU RAWA 🇮🇩*

Portal ini merupakan sarana komunikasi masyarakat untuk menyampaikan laporan, pengaduan, informasi, serta aspirasi. Kami akan menerima dan menindaklanjutinya sesuai ketentuan yang berlaku.

*Apakah ada yang bisa kami bantu?*

Silakan pilih layanan yang Anda perlukan:

*MENU*

1️⃣ 🚨 KEADAAN DARURAT
2️⃣ 🛡️ PENGAWASAN ANGGOTA
3️⃣ 🤝 SINERGI DAN ASPIRASI

Ketik *1*, *2*, atau *3* untuk memilih layanan.
Ketik *MENU* kapan saja untuk kembali ke menu utama.`;
}

function detailLayanan(pilihan) {
  if (pilihan === "1") {
    return `🚨 *KEADAAN DARURAT*

Anda memilih layanan Keadaan Darurat.

Silakan sampaikan informasi secara singkat dan jelas dengan mencantumkan:

• Nama pelapor
• Lokasi kejadian
• Waktu kejadian
• Jenis kejadian
• Uraian singkat kejadian
• Nomor yang dapat dihubungi
• Foto atau video pendukung, apabila ada

Jika kondisi membutuhkan penanganan segera, mohon jelaskan keadaan yang sedang terjadi dan lokasi secara lengkap.

Terima kasih atas informasi yang disampaikan.

Ketik *MENU* untuk kembali ke menu utama.`;
  }

  if (pilihan === "2") {
    return `🛡️ *PENGAWASAN ANGGOTA*

Anda memilih layanan Pengawasan Anggota.

Silakan sampaikan laporan atau pengaduan secara jelas dengan mencantumkan:

• Nama pelapor
• Waktu dan lokasi kejadian
• Nama atau identitas anggota, apabila diketahui
• Uraian kejadian
• Bukti pendukung, apabila ada
• Nomor yang dapat dihubungi

Mohon menyampaikan informasi berdasarkan fakta dan kejadian yang diketahui agar dapat dilakukan verifikasi dan tindak lanjut sesuai ketentuan yang berlaku.

Terima kasih atas kepedulian dan partisipasi Anda.

Ketik *MENU* untuk kembali ke menu utama.`;
  }

  if (pilihan === "3") {
    return `🤝 *SINERGI DAN ASPIRASI*

Anda memilih layanan Sinergi dan Aspirasi.

Silakan sampaikan:

• Nama
• Asal/instansi/kelompok masyarakat, apabila ada
• Maksud atau tujuan penyampaian
• Saran, masukan, aspirasi, informasi, atau usulan kerja sama
• Nomor yang dapat dihubungi

Sampaikan aspirasi dan masukan Anda secara jelas, santun, dan konstruktif.

Terima kasih atas partisipasi dan dukungan Anda dalam membangun sinergi antara Yonif TP 953/Harimau Rawa dengan masyarakat.

Ketik *MENU* untuk kembali ke menu utama.`;
  }

  return null;
}

function normalisasi(text) {
  return (text || "").trim().toLowerCase();
}

function tipeLayanan(pilihan) {
  return {
    "1": "🚨 KEADAAN DARURAT",
    "2": "🛡️ PENGAWASAN ANGGOTA",
    "3": "🤝 SINERGI DAN ASPIRASI"
  }[pilihan];
}

async function mulaiBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: P({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["Portal Pengaduan 953", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log("\nSCAN QR BERIKUT DENGAN WHATSAPP:\n");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "open") {
      console.log(`\n✅ ${BOT_NAME} aktif.`);
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      const reconnect = code !== DisconnectReason.loggedOut;

      console.log("Koneksi terputus.", reconnect ? "Mencoba menyambung kembali..." : "Silakan login ulang.");

      if (reconnect) {
        setTimeout(mulaiBot, 3000);
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg?.message || msg.key.fromMe) return;

    const jid = msg.key.remoteJid;
    if (!jid || jid === "status@broadcast") return;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      msg.message.imageMessage?.caption ||
      msg.message.videoMessage?.caption ||
      "";

    const input = normalisasi(text);

    // Menu utama
    if (["menu", "0", "start", "halo", "hai", "hi"].includes(input)) {
      sessions.delete(jid);
      await sock.sendMessage(jid, { text: menuUtama() });
      return;
    }

    // Pilihan layanan
    if (["1", "2", "3"].includes(input)) {
      sessions.set(jid, {
        layanan: input,
        tahap: "menunggu_laporan"
      });

      await sock.sendMessage(jid, {
        text: detailLayanan(input) +
          "\n\n📩 *Silakan kirim laporan/informasi Anda pada pesan berikutnya.*"
      });
      return;
    }

    const sesi = sessions.get(jid);

    // Menerima laporan setelah memilih layanan
    if (sesi?.tahap === "menunggu_laporan") {
      const layanan = tipeLayanan(sesi.layanan);

      await sock.sendMessage(jid, {
        text: `✅ *LAPORAN TELAH DITERIMA*

Layanan: ${layanan}

Terima kasih. Informasi Anda telah diterima dan akan ditindaklanjuti sesuai ketentuan yang berlaku.

Apabila ada bukti pendukung, seperti foto atau video, silakan kirimkan setelah pesan ini.

Ketik *MENU* untuk kembali ke menu utama.`
      });

      // Setelah laporan pertama, tetap tandai sesi agar bukti media berikutnya dapat diterima.
      sesi.tahap = "bukti";
      sessions.set(jid, sesi);
      return;
    }

    // Menerima foto/video sebagai bukti pendukung
    if (
      sesi?.tahap === "bukti" &&
      (msg.message.imageMessage || msg.message.videoMessage || msg.message.documentMessage)
    ) {
      await sock.sendMessage(jid, {
        text: `📎 *BUKTI PENDUKUNG DITERIMA*

Bukti pendukung untuk layanan ${tipeLayanan(sesi.layanan)} telah diterima.

Terima kasih atas informasi yang disampaikan.

Ketik *MENU* untuk kembali ke menu utama.`
      });
      return;
    }

    // Jika belum memilih menu
    await sock.sendMessage(jid, {
      text: `Mohon pilih layanan terlebih dahulu dengan mengetik:

1️⃣ 🚨 Keadaan Darurat
2️⃣ 🛡️ Pengawasan Anggota
3️⃣ 🤝 Sinergi dan Aspirasi

Ketik *MENU* untuk menampilkan menu utama.`
    });
  });
}

mulaiBot().catch((err) => {
  console.error("❌ Bot mengalami kesalahan:", err);
  process.exit(1);
});
