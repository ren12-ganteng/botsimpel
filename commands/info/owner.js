import config from "../../config.js"

export default {
  command: ["owner"],
  
  async execute(m, { conn, args }) {
    try {
      // Ambil semua owner dari config
      const owners = config.owner || []
      
      if (owners.length === 0) {
        return m.reply("❌ Belum ada owner yang terdaftar di config.js")
      }
      
      let msg = `*👑 OWNER BOT*\n\n`
      
      // Tampilkan semua owner
      owners.forEach((ownerJid, index) => {
        // Extract nomor dari JID (hapus @s.whatsapp.net)
        const number = ownerJid.replace(/@s\.whatsapp\.net/g, '')
        msg += `${index + 1}. wa.me/${number}\n`
      })
      
      msg += `\n_Hubungi owner untuk keperluan bot_`
      
      // Kirim pesan dengan mention owner
      await conn.sendMessage(m.chat, {
        text: msg,
        mentions: owners
      }, { quoted: m })
      
      // Kirim kontak owner (opsional, biar bisa langsung save)
      if (owners.length === 1) {
        const ownerNumber = owners[0].replace(/@s\.whatsapp\.net/g, '')
        
        await conn.sendMessage(m.chat, {
          contacts: {
            displayName: config.ownerName || "Owner",
            contacts: [{
              vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${config.ownerName || "Owner"}\nTEL;type=CELL;type=VOICE;waid=${ownerNumber}:+${ownerNumber}\nEND:VCARD`
            }]
          }
        }, { quoted: m })
      }
      
    } catch (error) {
      console.error('Error owner command:', error)
      m.reply("❌ Gagal menampilkan info owner!")
    }
  }
}
