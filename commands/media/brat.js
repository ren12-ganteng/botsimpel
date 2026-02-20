/**
 * Command: brat
 * Usage:
 *   .brat <teks>
 *   reply pesan + .brat   → pakai teks dari pesan yang di-reply
 *
 * Pake API publik: aqul-brat.hf.space
 * Tidak perlu install apapun selain node-fetch (sudah ada dari spotify)
 */

import fs from "fs"
import path from "path"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

// Buat folder tmp di project
const TMP_DIR = "./tmp"
if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true })
}

export default {
  command: ["brat"],
  description: "Generate stiker gaya brat",
  usage: ".brat <teks>",

  async execute(m, { conn, args }) {
    // Ambil teks dari args atau dari quoted message
    const quotedText =
      m.message?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation ||
      m.message?.extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text

    const text = args.join(" ") || quotedText

    if (!text) {
      return m.reply(
        "❌ Kasih teksnya\n" +
        "Contoh: .brat i am so brat\n" +
        "atau reply pesan + .brat"
      )
    }

    // Kasih reaksi loading
    await conn.sendMessage(m.chat, { 
      react: { text: '⏳', key: m.key } 
    })

    const { default: fetch } = await import("node-fetch")

    const ts      = Date.now()
    const outPng  = path.join(TMP_DIR, `wa_brat_${ts}.png`)
    const outWebp = path.join(TMP_DIR, `wa_brat_${ts}.webp`)

    try {
      // Fetch gambar dari API
      const url = `https://aqul-brat.hf.space?text=${encodeURIComponent(text)}`
      const res = await fetch(url, { timeout: 15000 })

      if (!res.ok) throw new Error(`API error: ${res.status}`)

      const buffer = await res.buffer()
      fs.writeFileSync(outPng, buffer)

      // Convert PNG → WebP stiker via ffmpeg
      await execAsync(
        `ffmpeg -y -i "${outPng}" ` +
        `-vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#8ACE00" ` +
        `-vcodec libwebp -lossless 0 -qscale 80 -preset default -loop 0 -an -vsync 0 "${outWebp}"`,
        { timeout: 20000 }
      )

      if (!fs.existsSync(outWebp)) throw new Error("Konversi webp gagal")

      // Kirim stiker
      const stickerMsg = await conn.sendMessage(m.chat, {
        sticker: fs.readFileSync(outWebp)
      }, { quoted: m })
      
      // Kasih reaksi sukses pada stiker yang dikirim
      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: stickerMsg.key } 
      })

    } catch (err) {
      console.error("[brat error]", err.message)
      
      // Kasih reaksi error
      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      if (err.message?.includes("timeout") || err.message?.includes("ECONNRESET")) {
        return m.reply("❌ API timeout, coba lagi")
      }

      return m.reply(`❌ Gagal: ${err.message?.slice(0, 100)}`)

    } finally {
      try { fs.existsSync(outPng)  && fs.unlinkSync(outPng)  } catch {}
      try { fs.existsSync(outWebp) && fs.unlinkSync(outWebp) } catch {}
    }
  }
}