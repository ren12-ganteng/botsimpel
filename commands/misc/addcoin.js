import { addCoins, getUser } from "../../lib/economy.js"

export default {
  command: ["addcoins", "givecoins", "addcoin"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*💰 ADD COINS*\n\n*Cara pake:*\nMention atau reply user + amount\n\n*Contoh:*\n.addcoins @user 1000")
    }
    
    const amount = parseInt(args.find(arg => !arg.startsWith("@") && !isNaN(arg)))
    
    if (!amount || amount < 1) {
      return m.reply("❌ Amount tidak valid!\n\nContoh:\n.addcoins @user 1000\n.addcoins 1000 (reply user)")
    }
    
    const userData = getUser(target)
    const newCoins = addCoins(target, amount)
    
    let msg = "✅ *COINS ADDED!*\n\n"
    msg += "👤 User: @" + target.split('@')[0] + "\n"
    msg += "💰 Added: +" + amount + " coins\n"
    msg += "💎 Total: " + newCoins + " coins"
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: [target]
    })
  }
}
