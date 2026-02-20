import { removePremium } from "../../lib/economy.js"

export default {
  command: ["delprem", "delpremium", "removeprem"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*❌ REMOVE PREMIUM*\n\n*Cara pake:*\nMention atau reply user\n\n*Contoh:*\n.delprem @user")
    }
    
    const removed = removePremium(target)
    
    if (!removed) {
      return m.reply("❌ User bukan premium!")
    }
    
    let msg = "✅ *PREMIUM REMOVED!*\n\n"
    msg += "👤 User: @" + target.split('@')[0] + "\n"
    msg += "📊 Status: Regular user\n"
    msg += "⚡ Limit: Normal\n\n"
    msg += "Premium telah dicabut."
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: [target]
    })
  }
}
