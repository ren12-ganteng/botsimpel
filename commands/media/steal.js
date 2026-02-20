import fs from "fs"
import path from "path"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

const TMP_DIR = "./tmp"
if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true })
}

export default {
  command: ["take", "steal", "colong"],
  
  async execute(m, { conn, args }) {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    
    if (!quoted?.stickerMessage) {
      return m.reply(`*🥷 STEAL STICKER*

*Cara pake:*
Reply stiker + .take <packname>|<author>

*Contoh:*
Reply stiker + .take MyPack|@username

*Tips:*
- Stiker akan di-repack dengan nama baru
- Metadata lama dihapus`)
    }

    const text = args.join(" ")
    
    if (!text.includes("|")) {
      return m.reply("❌ Format salah!\n\nContoh: .take MyPack|@username")
    }
    
    const [packname, author] = text.split("|").map(t => t.trim())
    
    if (!packname || !author) {
      return m.reply("❌ Packname atau author kosong!")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '⏳', key: m.key } 
    })

    const ts = Date.now()
    const outputFile = path.join(TMP_DIR, `take_${ts}.webp`)

    try {
      // Download stiker
      const stream = await downloadContentFromMessage(quoted.stickerMessage, 'sticker')
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }
      
      // Save tanpa metadata (clean)
      fs.writeFileSync(outputFile, buffer)

      const stickerMsg = await conn.sendMessage(m.chat, {
        sticker: fs.readFileSync(outputFile)
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: stickerMsg.key } 
      })

      fs.unlinkSync(outputFile)

    } catch (error) {
      console.error('Take error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      try {
        if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile)
      } catch {}

      return m.reply("❌ Gagal steal stiker!")
    }
  }
}