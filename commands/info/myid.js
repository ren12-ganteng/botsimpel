export default {
  command: ["myid", "cekid", "chatinfo"],
  
  async execute(m, { conn, args }) {
    const from = m.key.remoteJid
    const sender = m.key.participant || m.key.remoteJid
    const isGroup = from.endsWith("@g.us")
    
    let msg = "*📋 CHAT INFO*\n\n"
    
    if (isGroup) {
      try {
        const meta = await conn.groupMetadata(from)
        msg += "👥 *Group Info:*\n"
        msg += "📱 Name: " + meta.subject + "\n"
        msg += "🆔 Group ID: `" + from + "`\n"
        msg += "👤 Members: " + meta.participants.length + "\n\n"
      } catch (err) {
        msg += "🆔 Chat ID: `" + from + "`\n\n"
      }
    } else {
      msg += "💬 *Private Chat*\n"
      msg += "🆔 Chat ID: `" + from + "`\n\n"
    }
    
    msg += "👤 *Your Info:*\n"
    msg += "📱 Your Number: `" + sender + "`\n\n"
    
    msg += "*📝 Copy ID di atas untuk:*\n"
    msg += "• Add owner: nomor lu\n"
    msg += "• Add group: group ID\n"
    msg += "• Premium: nomor target"
    
    return m.reply(msg)
  }
}