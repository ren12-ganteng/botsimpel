import axios from "axios"
import { exec } from "child_process"
import { promisify } from "util"
import fs from "fs"
import path from "path"

const execPromise = promisify(exec)

const TMP_DIR = "./tmp"
if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true })
}

export default {
  command: ["bratvid", "bratvideo"],
  
  async execute(m, { conn, args }) {
    if (args.length === 0) {
      return m.reply("*🟢 BRAT VIDEO STICKER*\n\nKirim text nya!\n\nContoh: .bratvid hello world\n\nMax: 50 karakter")
    }

    const text = args.join(" ")
    
    if (text.length > 50) {
      return m.reply("❌ Text terlalu panjang!\n\nMax: 50 karakter")
    }

    const ts = Date.now()
    const tempGif = path.join(TMP_DIR, "bratvid_" + ts + ".gif")
    const tempWebp = path.join(TMP_DIR, "bratvid_" + ts + ".webp")

    try {
      await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

      const url = "https://brat.siputzx.my.id/gif?text=" + encodeURIComponent(text) + "&delay=500"
      const response = await axios.get(url, { 
        responseType: 'arraybuffer',
        timeout: 30000
      })

      if (!response.data) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
        return m.reply('❌ API tidak memberikan data.')
      }

      fs.writeFileSync(tempGif, Buffer.from(response.data))

      await execPromise(
        "ffmpeg -loglevel error -i \"" + tempGif + "\" -vcodec libwebp -vf \"scale=512:512:force_original_aspect_ratio=decrease,fps=15\" -lossless 0 -compression_level 6 -q:v 50 -loop 0 -preset default -an -vsync 0 \"" + tempWebp + "\"",
        { timeout: 20000 }
      )

      if (!fs.existsSync(tempWebp)) {
        throw new Error("Konversi WebP gagal")
      }

      const webpBuffer = fs.readFileSync(tempWebp)

      const sentMessage = await conn.sendMessage(m.chat, { 
        sticker: webpBuffer
      }, { quoted: m })
      
      await conn.sendMessage(m.chat, { react: { text: '✅', key: sentMessage.key } })

      fs.unlinkSync(tempGif)
      fs.unlinkSync(tempWebp)

    } catch (error) {
      console.error('Bratvid error:', error)
      
      try {
        if (fs.existsSync(tempGif)) fs.unlinkSync(tempGif)
        if (fs.existsSync(tempWebp)) fs.unlinkSync(tempWebp)
      } catch (e) {
        // Ignore
      }
      
      await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
      
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        return m.reply("❌ Timeout! API lagi lambat, coba lagi")
      }
      
      if (error.message && error.message.includes('ffmpeg')) {
        return m.reply("❌ FFmpeg belum terinstall!\n\nInstall:\npkg install ffmpeg")
      }
      
      m.reply("❌ Gagal bikin brat stiker!\n\nCoba:\n1. Text lebih pendek\n2. Tunggu & coba lagi\n3. Install ffmpeg")
    }
  }
}
