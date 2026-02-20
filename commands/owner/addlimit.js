import { addLimit as addLimitToUser, getUser } from "../../lib/economy.js"

export default {
  command: ["addlimit", "givelimit"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*➕ ADD LIMIT*\n\n*Cara pake:*\nMention atau reply user + amount\n\n*Format:*\n.addlimit @user <amount>\n\n*Contoh:*\n.addlimit @user 100")
    }
    
    // Filter args yang bukan mention
    const amount = parseInt(args.find(arg => !arg.startsWith("@") && !isNaN(arg)))
    
    if (!amount || amount < 1) {
      return m.reply("❌ Amount tidak valid!\n\nContoh:\n.addlimit @user 100\n.addlimit 100 (reply user)")
    }
    
    const userData = getUser(target)
    const newLimit = addLimitToUser(target, amount)
    
    let msg = "✅ *LIMIT ADDED!*\n\n"
    msg += "👤 User: @" + target.split('@')[0] + "\n"
    msg += "⚡ Added: +" + amount + " limit\n"
    msg += "⚡ Total: " + newLimit + " limit"
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: [target]
    })
  }
}