import { unmuteMember } from "./mute.js"

export default {
  command: ["unmute"],
  admin: true,
  group: true,
  
  async execute(m, { conn, args }) {
    const groupId = m.chat
    
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*🔊 UNMUTE MEMBER*\n\n*Cara pake:*\n.unmute @user\n\nMention atau reply member yang mau di-unmute")
    }

    const success = unmuteMember(groupId, target)
    
    if (success) {
      let msg = "🔊 *MEMBER UNMUTED*\n\n"
      msg += "👤 User: @" + target.split("@")[0] + "\n"
      msg += "\nMember bisa chat lagi!"

      await conn.sendMessage(groupId, {
        text: msg,
        mentions: [target]
      })
    } else {
      return m.reply("❌ Member ini tidak dalam status mute!")
    }
  }
}
