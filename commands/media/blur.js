import { exec } from "child_process"
import { promisify } from "util"
import fs from "fs"
import path from "path"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

const execPromise = promisify(exec)

const TMP_DIR = "./tmp"
if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true })
}

export default {
  command: ["blur", "blurimg"],
  
  async execute(m, { conn, args }) {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const mediaMessage = quoted || m.message
    
    if (!mediaMessage?.imageMessage) {
      return m.reply("*🌫️ BLUR IMAGE*\n\nKirim foto + .blur\natau reply foto + .blur\n\nOptional: .blur <level>\nLevel: 1-50 (default: 10)")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '⏳', key: m.key } 
    })

    const blurLevel = parseInt(args[0]) || 10
    const level = Math.min(Math.max(blurLevel, 1), 50)

    const ts = Date.now()
    const inputFile = path.join(TMP_DIR, "blur_input_" + ts + ".jpg")
    const outputFile = path.join(TMP_DIR, "blur_output_" + ts + ".jpg")

    try {
      const stream = await downloadContentFromMessage(mediaMessage.imageMessage, 'image')
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }
      
      fs.writeFileSync(inputFile, buffer)

      await execPromise(
        "ffmpeg -loglevel error -i \"" + inputFile + "\" -vf \"boxblur=" + level + ":" + level + "\" \"" + outputFile + "\"",
        { timeout: 20000 }
      )

      if (!fs.existsSync(outputFile)) {
        throw new Error("Blur failed")
      }

      const imageBuffer = fs.readFileSync(outputFile)

      await conn.sendMessage(m.chat, {
        image: imageBuffer,
        caption: "✅ Blurred (level: " + level + ")"
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key } 
      })

      fs.unlinkSync(inputFile)
      fs.unlinkSync(outputFile)

    } catch (error) {
      console.error('Blur error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      try {
        if (fs.existsSync(inputFile)) fs.unlinkSync(inputFile)
        if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile)
      } catch (e) {
        // ignore
      }

      if (error.message && error.message.includes('ffmpeg')) {
        return m.reply("❌ FFmpeg not installed!\n\nInstall: pkg install ffmpeg")
      }

      return m.reply("❌ Gagal blur foto!")
    }
  }
}