import axios from "axios"
import fs from "fs"

export default {
  command: ["getpp", "pp", "profilepic", "ppfull"],
  
  async execute(m, { conn, args }) {
    let target
    
    // Method 1: Mention
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    
    // Method 2: Reply
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    
    // Method 3: Nomor manual (628xxx, +628xxx, atau 628xxx)
    const number = args[0]?.replace(/[^0-9]/g, '')
    
    if (mentioned) {
      target = mentioned
    } else if (quoted) {
      target = quoted
    } else if (number) {
      // Format nomor dengan benar
      let formattedNumber = number
      
      // Jika mulai dengan 0, ganti jadi 62
      if (formattedNumber.startsWith('0')) {
        formattedNumber = '62' + formattedNumber.substring(1)
      }
      
      // Jika belum ada 62, tambahkan
      if (!formattedNumber.startsWith('62')) {
        formattedNumber = '62' + formattedNumber
      }
      
      target = formattedNumber + "@s.whatsapp.net"
    } else {
      // Method 4: Sender sendiri
      target = m.key.participant || m.key.remoteJid
    }
    
    await m.reply("⏳ Mengambil profile picture...")
    
    try {
      let ppUrl
      
      try {
        // Try get HD profile pic (full resolution)
        ppUrl = await conn.profilePictureUrl(target, 'image')
      } catch (err) {
        return m.reply("❌ User ga punya PP atau PP nya private!")
      }
      
      // Download PP in full quality
      const response = await axios.get(ppUrl, { responseType: 'arraybuffer' })
      const buffer = Buffer.from(response.data)
      
      // Get file size
      const sizeInMB = (buffer.length / (1024 * 1024)).toFixed(2)
      
      // Send PP
      await conn.sendMessage(m.chat, {
        image: buffer,
        caption: `*📸 PROFILE PICTURE*\n\n👤 User: @${target.split('@')[0]}\n📊 Size: ${sizeInMB} MB\n🖼️ Full Resolution`,
        mentions: [target]
      })
      
    } catch (error) {
      console.log("GetPP error:", error.message)
      return m.reply("❌ Gagal ambil PP!\n\nError: " + error.message)
    }
  }
}
