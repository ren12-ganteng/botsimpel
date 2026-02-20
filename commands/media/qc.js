import axios from "axios"

export default {
  command: ["qc", "quotely"],
  description: "Buat quote chat aesthetic",
  category: "maker",
  
  async execute(m, { conn, args }) {
    const text = args.join(" ")

    // Validasi input
    if (!text) {
      return m.reply(
        `❌ *CARA PENGGUNAAN:*\n\n` +
        `📝 .qc <teks>\n\n` +
        `*Contoh:*\n` +
        `.qc hello world\n` +
        `.qc ini quote keren\n\n` +
        `💡 _Tips: Balas pesan orang lain dengan .qc untuk bikin quote dari chat mereka!_`
      )
    }

    // Validasi panjang text
    if (text.length > 500) {
      return m.reply("❌ *Error:* Teks terlalu panjang! Maksimal 500 karakter.")
    }

    await m.reply("⏳ _Generating quote..._")

    try {
      // Ambil info pengirim
      const sender = m.key.participant || m.key.remoteJid
      const pushname = m.pushName || "User"

      // Get profile picture
      let ppUrl
      try {
        ppUrl = await conn.profilePictureUrl(sender, "image")
      } catch {
        // Fallback ke default avatar jika PP tidak ada
        ppUrl = "https://i.ibb.co/3Fh9V6p/avatar-contact.png"
      }

      // Payload untuk API
      const payload = {
        type: "quote",
        format: "png",
        backgroundColor: "#1b1429",
        width: 512,
        height: 768,
        scale: 2,
        messages: [
          {
            entities: [],
            avatar: true,
            from: {
              id: 1,
              name: pushname,
              photo: {
                url: ppUrl
              }
            },
            text: text,
            replyMessage: {}
          }
        ]
      }

      // Request ke API Quotly
      const response = await axios.post(
        "https://quotly.netorare.codes/generate",
        payload,
        {
          headers: { "Content-Type": "application/json" },
          timeout: 60000
        }
      )

      // Get image dari response
      const buffer = Buffer.from(response.data.result.image, "base64")

      // Kirim sebagai sticker
      await conn.sendMessage(m.chat, {
        sticker: buffer
      }, { quoted: m })

    } catch (error) {
      console.error("Error qc:", error)

      // Kirim pesan error
      let errorMessage = "❌ *Gagal generate quote!*\n\n"

      if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        errorMessage += "⏱️ Request timeout. API terlalu lama merespon.\n"
      } else if (error.response) {
        errorMessage += `📡 Status: ${error.response.status}\n`
        errorMessage += `💬 Error: ${error.response.statusText}\n`
      } else if (error.message) {
        errorMessage += `💬 Error: ${error.message}\n`
      } else {
        errorMessage += "💬 Terjadi kesalahan tidak diketahui.\n"
      }

      errorMessage += "\n_Silakan coba lagi nanti._"

      await m.reply(errorMessage)
    }
  }
}
