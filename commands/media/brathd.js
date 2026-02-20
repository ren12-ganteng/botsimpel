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
  command: ["brathd", "brathdsticker"],

  async execute(m, { conn, args }) {
    const text = args.join(" ")
    
    if (!text) {
      return m.reply("*🟢 BRAT HD STICKER*\n\nKirim text!\n\nContoh: .brathd hello world")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '⏳', key: m.key } 
    })

    const ts = Date.now()
    const tempImg = path.join(TMP_DIR, "brathd_" + ts + ".png")
    const tempWebp = path.join(TMP_DIR, "brathd_" + ts + ".webp")

    try {
      const url = "https://api.nexray.web.id/maker/brathd?text=" + encodeURIComponent(text)
      
      const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 30000
      })
      
      const buffer = Buffer.from(res.data)
      
      fs.writeFileSync(tempImg, buffer)

      await execPromise(
        "ffmpeg -loglevel error -i \"" + tempImg + "\" -vcodec libwebp -vf \"scale=512:512:force_original_aspect_ratio=decrease\" -lossless 0 -compression_level 6 -q:v 50 -preset default \"" + tempWebp + "\"",
        { timeout: 20000 }
      )

      if (!fs.existsSync(tempWebp)) {
        throw new Error("Konversi WebP gagal")
      }

      const webpBuffer = fs.readFileSync(tempWebp)

      const sentMessage = await conn.sendMessage(m.chat, {
        sticker: webpBuffer
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: sentMessage.key } 
      })

      fs.unlinkSync(tempImg)
      fs.unlinkSync(tempWebp)

    } catch (error) {
      console.error('BratHD error:', error)

      try {
        if (fs.existsSync(tempImg)) fs.unlinkSync(tempImg)
        if (fs.existsSync(tempWebp)) fs.unlinkSync(tempWebp)
      } catch (e) {
        // Skip
      }

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      if (error.message && error.message.includes('timeout')) {
        return m.reply("❌ Timeout! API lagi lambat.")
      }

      if (error.message && error.message.includes('ffmpeg')) {
        return m.reply("❌ FFmpeg belum terinstall!\n\npkg install ffmpeg")
      }

      return m.reply("❌ Gagal bikin brat HD!")
    }
  }
}