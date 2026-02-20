import { transfer, getUser } from "../../lib/economy.js"

export default {
  command: ["transfer", "tf", "kirim"],
  
  async execute(m, { conn, args }) {
    const userId = m.key.participant || m.key.remoteJid
    
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*💸 TRANSFER*\n\n*Cara pake:*\nMention atau reply user + amount\n\n*Format:*\n.transfer @user <amount> <type>\n.tf @user 100 coins\n.tf @user 5 limit\n\n*Type:*\n- coins (default)\n- limit")
    }
    
    if (target === userId) {
      return m.reply("❌ Ga bisa transfer ke diri sendiri!")
    }
    
    const amount = parseInt(args[0])
    const type = (args[1] || 'coins').toLowerCase()
    
    if (!amount || amount < 1) {
      return m.reply("❌ Amount tidak valid!\n\nContoh:\n.tf @user 100 coins\n.tf @user 5 limit")
    }
    
    if (type !== 'coins' && type !== 'limit') {
      return m.reply("❌ Type harus 'coins' atau 'limit'!")
    }
    
    const fromUser = getUser(userId)
    const toUser = getUser(target)
    
    const result = transfer(userId, target, amount, type)
    
    if (!result.success) {
      return m.reply("❌ " + result.reason)
    }
    
    let msg = "✅ *TRANSFER SUCCESS!*\n\n"
    msg += "From: @" + userId.split('@')[0] + "\n"
    msg += "To: @" + target.split('@')[0] + "\n"
    msg += "Amount: " + amount + " " + type + "\n\n"
    
    if (type === 'coins') {
      msg += "💎 Your coins: " + result.fromUser.coins + "\n"
      msg += "💎 Their coins: " + result.toUser.coins
    } else {
      msg += "⚡ Your limit: " + result.fromUser.limit + "\n"
      msg += "⚡ Their limit: " + result.toUser.limit
    }
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: [userId, target]
    })
  }
}
