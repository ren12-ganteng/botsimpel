import fs from "fs"
import path from "path"
import { tmpdir } from "os"
import { exec } from "child_process"
import { promisify } from "util"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

const execAsync = promisify(exec)

export default {
  command: ["tovid", "tovideo", "tomp4"],
  
  async execute(m, { conn, args }) {
    // Cek apakah reply ke stiker
    const quoted = m.message?.extendedTextMessage?.contextInfo
    if (!quoted || !quoted.quotedMessage?.stickerMessage) {
      return m.reply("Reply stiker nya dong!\n\nContoh: reply stiker terus ketik .tovid")
    }

    const ts = Date.now()
    const inWebp = path.join(tmpdir(), `sticker_${ts}.webp`)
    const outMp4 = path.join(tmpdir(), `sticker_${ts}.mp4`)

    try {
      await m.reply("⏳ Sedang konversi stiker ke video...")

      // Download stiker menggunakan Baileys
      const stream = await downloadContentFromMessage(quoted.quotedMessage.stickerMessage, 'sticker')
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }
      
      fs.writeFileSync(inWebp, buffer)

      // Convert langsung tanpa cek animasi (biar lebih simple)
      // Suppress FFmpeg logs dengan -loglevel error
      await execAsync(
        `ffmpeg -loglevel error -y -i "${inWebp}" -vf "scale=512:512:force_original_aspect_ratio=decrease,fps=15,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black" -c:v libx264 -pix_fmt yuv420p -movflags +faststart -t 10 "${outMp4}"`,
        { 
          timeout: 30000,
          maxBuffer: 1024 * 1024 * 10 // 10MB buffer (increase dari default 1MB)
        }
      )

      if (!fs.existsSync(outMp4) || fs.statSync(outMp4).size === 0) {
        throw new Error("Konversi gagal, file output kosong")
      }

      // Kirim MP4
      await conn.sendMessage(m.chat, {
        video: fs.readFileSync(outMp4),
        mimetype: "video/mp4",
        caption: "🎞️ Stiker → Video",
        gifPlayback: true
      }, { quoted: m })

    } catch (e) {
      console.error("TOVID ERROR:", e.message)
      
      if (e.message.includes('ffmpeg') && !e.message.includes('maxBuffer')) {
        return m.reply("❌ FFmpeg belum terinstall!\n\nInstall dulu:\npkg install ffmpeg")
      }
      
      if (e.message.includes('timeout')) {
        return m.reply("❌ Timeout! Stiker terlalu besar atau kompleks")
      }
      
      m.reply(`❌ Gagal convert ke video!\n\nPastikan:\n1. Reply ke stiker\n2. Stiker tidak corrupt\n3. FFmpeg terinstall`)
    } finally {
      try { fs.unlinkSync(inWebp) } catch {}
      try { fs.unlinkSync(outMp4) } catch {}
    }
  }
}
