import axios from "axios"
import FormData from "form-data"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

async function uploadToCatbox(buffer) {
  const form = new FormData()
  form.append('fileToUpload', buffer, { filename: 'image.jpg' })
  form.append('reqtype', 'fileupload')
  
  const res = await axios.post('https://catbox.moe/user/api.php', form, {
    headers: form.getHeaders(),
    timeout: 30000
  })
  return res.data
}

export default {
  command: ["fakestory", "fstory", "igstory"],
  
  async execute(m, { conn, args }) {
    const username = args.join(" ") || "User"
    
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const mediaMessage = quoted || m.message
    
    const isImage = mediaMessage?.imageMessage
    
    if (!isImage) {
      return m.reply("*📷 FAKE IG STORY*\n\n*Cara pake:*\nKirim foto + .fakestory <nama>\natau reply foto + .fakestory <nama>\n\n*Contoh:*\n.fakestory Misaki\n.fstory Anime Girl")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '📷', key: m.key } 
    })
    
    await m.reply("📷 Creating fake story...\n\n⏱️ Tunggu sebentar...")

    try {
      const stream = await downloadContentFromMessage(mediaMessage.imageMessage, 'image')
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }

      const imageUrl = await uploadToCatbox(buffer)
      
      if (!imageUrl || !imageUrl.startsWith('http')) {
        throw new Error('Gagal upload gambar')
      }

      const apiUrl = "https://api.neoxr.eu/api/igstory?image=" + encodeURIComponent(imageUrl) + "&username=" + encodeURIComponent(username) + "&apikey=Milik-Bot-OurinMD"
      
      const res = await axios.get(apiUrl, {
        timeout: 60000
      })
      
      if (!res.data?.status || !res.data?.data?.url) {
        throw new Error('API error')
      }
      
      const resultUrl = res.data.data.url
      
      const resultRes = await axios.get(resultUrl, {
        responseType: 'arraybuffer',
        timeout: 30000
      })
      
      const resultBuffer = Buffer.from(resultRes.data)

      await conn.sendMessage(m.chat, {
        image: resultBuffer,
        caption: "*📷 FAKE IG STORY*\n\nUsername: " + username
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key } 
      })

    } catch (error) {
      console.error('Fakestory error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      if (error.message && error.message.includes('timeout')) {
        return m.reply("❌ Timeout! Server lagi lambat, coba lagi.")
      }

      if (error.message && error.message.includes('upload')) {
        return m.reply("❌ Gagal upload gambar ke server.")
      }

      return m.reply("❌ Gagal create fake story!\n\nError: " + error.message)
    }
  }
}