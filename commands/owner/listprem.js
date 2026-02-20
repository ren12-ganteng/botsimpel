import { listPremium } from "../../lib/economy.js"

export default {
  command: ["listprem", "listpremium", "premlist"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const premList = listPremium()
    
    if (premList.length === 0) {
      return m.reply("📋 *PREMIUM USERS*\n\nBelum ada premium users\n\nTambah:\n.addprem @user 30hari")
    }
    
    // Cek format JID sender buat tau format yang dipake (@lid atau @s.whatsapp.net)
    const senderJid = m.key.participant || m.key.remoteJid
    const jidSuffix = senderJid.includes('@lid') ? '@lid' : '@s.whatsapp.net'
    
    let msg = "*⭐ PREMIUM USERS*\n\n"
    msg += "Total: " + premList.length + " users\n\n"
    
    const mentions = []
    
    premList.forEach((user, i) => {
      const expiry = new Date(user.expiry)
      const fullJid = user.user + jidSuffix
      
      mentions.push(fullJid)
      
      msg += (i + 1) + ". @" + user.user + "\n"
      msg += "   ⏰ " + user.days + " hari lagi\n"
      msg += "   📆 " + expiry.toLocaleDateString('id-ID') + " " + expiry.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + "\n\n"
    })
    
    msg += "*Commands:*\n"
    msg += ".addprem @user <durasi>\n"
    msg += ".delprem @user"
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: mentions
    })
  }
}
