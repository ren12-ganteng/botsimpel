import { exec } from "child_process"
import { promisify } from "util"
import fs from "fs"
import path from "path"
import { tmpdir } from "os"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

const execPromise = promisify(exec)

export default {
  command: ["toimg", "toimage", "topng"],
  
  async execute(m, { conn, args }) {
    // Cek apakah reply ke stiker
    const quoted = m.message?.extendedTextMessage?.contextInfo
    if (!quoted || !quoted.quotedMessage?.stickerMessage) {
      return m.reply("Reply stiker nya dong!\n\nContoh: reply stiker terus ketik .toimg")
    }

    const ts = Date.now()
    const tempWebp = path.join(tmpdir(), `sticker_${ts}.webp`)
    const tempPng = path.join(tmpdir(), `sticker_${ts}.png`)

    try {
      await m.reply("⏳ Tunggu bentar, lagi convert stiker ke gambar...")

      // Download stiker menggunakan Baileys
      const stream = await downloadContentFromMessage(quoted.quotedMessage.stickerMessage, 'sticker')
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }
      
      fs.writeFileSync(tempWebp, buffer)

      // Convert WebP ke PNG pake ffmpeg (ambil frame pertama)
      await execPromise(`ffmpeg -loglevel error -i "${tempWebp}" -vframes 1 "${tempPng}"`, {
        timeout: 20000,
        maxBuffer: 1024 * 1024 * 10
      })

      // Baca file PNG
      const pngBuffer = fs.readFileSync(tempPng)

      // Kirim sebagai image
      await conn.sendMessage(m.chat, {
        image: pngBuffer,
        caption: "✅ Stiker → Gambar"
      }, { quoted: m })

      // Hapus file temp
      fs.unlinkSync(tempWebp)
      fs.unlinkSync(tempPng)

    } catch (error) {
      console.error('Error toimg:', error)

      // Hapus file temp kalo ada
      if (fs.existsSync(tempWebp)) fs.unlinkSync(tempWebp)
      if (fs.existsSync(tempPng)) fs.unlinkSync(tempPng)

      if (error.message.includes('ffmpeg')) {
        return m.reply("❌ FFmpeg belum terinstall!\n\nInstall dulu:\npkg install ffmpeg")
      }

      m.reply("❌ Gagal convert stiker ke gambar!\n\nPastikan:\n1. Reply ke stiker\n2. FFmpeg terinstall")
    }
  }
}
