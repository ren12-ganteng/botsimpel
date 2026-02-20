import { downloadMediaMessage } from "@whiskeysockets/baileys"
import { writeFile, unlink } from "fs/promises"
import axios from "axios"
import FormData from "form-data"
import fs from "fs"

export default {
  command: ["hd", "enhance", "remini"],
  
  async execute(m, { conn }) {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const msg = quoted || m.message

    const imageMessage = msg?.imageMessage

    if (!imageMessage) {
      return m.reply("kirim/reply gambar dengan caption .hd")
    }

    try {
      m.reply("⏳ lagi enhance gambar...")

      // download image
      const buffer = await downloadMediaMessage(
        { message: msg },
        "buffer",
        {}
      )

      const inputPath = `./temp_${Date.now()}.jpg`
      await writeFile(inputPath, buffer)

      // upload ke API
      const form = new FormData()
      form.append("image", fs.createReadStream(inputPath))

      const response = await axios.post(
        "https://api.remini.ai/api/enhance",
        form,
        {
          headers: form.getHeaders(),
          responseType: "arraybuffer"
        }
      )

      // kirim hasil
      await conn.sendMessage(m.chat, {
        image: Buffer.from(response.data),
        caption: "✅ enhanced"
      })

      await unlink(inputPath)

    } catch (e) {
      console.error(e)
      
      // fallback ke basic enhance pake ffmpeg
      try {
        const inputPath = `./temp_${Date.now()}.jpg`
        const outputPath = `./hd_${Date.now()}.jpg`
        
        const buffer = await downloadMediaMessage(
          { message: msg },
          "buffer",
          {}
        )
        
        await writeFile(inputPath, buffer)
        
        const { exec } = require("child_process")
        const { promisify } = require("util")
        const execPromise = promisify(exec)
        
        await execPromise(
          `ffmpeg -i ${inputPath} -vf "unsharp=5:5:1.5:5:5:0.0" -q:v 1 ${outputPath}`
        )
        
        const enhanced = await fs.promises.readFile(outputPath)
        
        await conn.sendMessage(m.chat, {
          image: enhanced,
          caption: "✅ basic enhance (API error)"
        })
        
        await unlink(inputPath)
        await unlink(outputPath)
        
      } catch (e2) {
        m.reply("gagal enhance jir")
      }
    }
  }
}