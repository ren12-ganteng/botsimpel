import axios from "axios"

export default {
  command: ["getppgc", "ppgc", "gcpp"],
  group: true,
  
  async execute(m, { conn, args }) {
    const from = m.key.remoteJid
    
    await m.reply("⏳ Mengambil profile picture grup...")
    
    try {
      let ppUrl
      
      try {
        ppUrl = await conn.profilePictureUrl(from, 'image')
      } catch (err) {
        return m.reply("❌ Grup ga punya PP!")
      }
      
      const response = await axios.get(ppUrl, { responseType: 'arraybuffer' })
      const buffer = Buffer.from(response.data)
      const sizeInMB = (buffer.length / (1024 * 1024)).toFixed(2)
      
      const meta = await conn.groupMetadata(from)
      
      await conn.sendMessage(m.chat, {
        image: buffer,
        caption: `*📸 GROUP PROFILE PICTURE*\n\n👥 Group: ${meta.subject}\n📊 Size: ${sizeInMB} MB\n🖼️ Full Resolution`
      })
      
    } catch (error) {
      console.log("GetPPGC error:", error.message)
      return m.reply("❌ Gagal ambil PP grup!")
    }
  }
}