import fs from "fs"
import path from "path"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

const TMP_DIR = "./tmp"
if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true })
}

function addMetadataToWebP(inputPath, outputPath, packname, author) {
  const exifData = {
    "sticker-pack-id": "com.github.bot.sticker",
    "sticker-pack-name": packname,
    "sticker-pack-publisher": author || ""
  }
  
  const exifStr = JSON.stringify(exifData)
  const webpData = fs.readFileSync(inputPath)
  
  const exifChunk = Buffer.from([
    0x45, 0x58, 0x49, 0x46
  ])
  
  const exifContent = Buffer.from(exifStr, 'utf-8')
  const finalBuffer = Buffer.concat([webpData, exifChunk, exifContent])
  
  fs.writeFileSync(outputPath, finalBuffer)
}

export default {
  command: ["swm", "setwm"],
  
  async execute(m, { conn, args }) {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    
    if (!quoted?.stickerMessage) {
      return m.reply("*💧 SET WATERMARK*\n\nReply stiker + .swm <packname>\natau .swm <packname>|<author>\n\nContoh:\n.swm Ren\n.swm RenBot|@ren")
    }

    const text = args.join(" ")
    
    if (!text) {
      return m.reply("❌ Kasih pack name!\n\nContoh: .swm Ren")
    }
    
    let packname, author
    
    if (text.includes("|")) {
      const parts = text.split("|")
      packname = parts[0].trim()
      author = parts[1].trim()
    } else {
      packname = text.trim()
      author = ""
    }
    
    if (!packname) {
      return m.reply("❌ Pack name kosong!")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '⏳', key: m.key } 
    })

    const ts = Date.now()
    const inputFile = path.join(TMP_DIR, "swm_in_" + ts + ".webp")
    const outputFile = path.join(TMP_DIR, "swm_out_" + ts + ".webp")

    try {
      const stream = await downloadContentFromMessage(quoted.stickerMessage, 'sticker')
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }
      
      fs.writeFileSync(inputFile, buffer)

      addMetadataToWebP(inputFile, outputFile, packname, author)

      const stickerBuffer = fs.readFileSync(outputFile)

      const stickerMsg = await conn.sendMessage(m.chat, {
        sticker: stickerBuffer
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: stickerMsg.key } 
      })

      let msg = "✅ Watermark set!\n\n📦 Pack: " + packname
      if (author) {
        msg += "\n✍️ Author: " + author
      }
      
      await m.reply(msg)

      fs.unlinkSync(inputFile)
      fs.unlinkSync(outputFile)

    } catch (error) {
      console.error('SWM error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      try {
        if (fs.existsSync(inputFile)) fs.unlinkSync(inputFile)
        if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile)
      } catch (e) {
        // Skip
      }

      return m.reply("❌ Gagal set watermark!")
    }
  }
}