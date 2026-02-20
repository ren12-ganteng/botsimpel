import { addPremium, parseDuration } from "../../lib/economy.js"

export default {
  command: ["addprem", "addpremium"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*⭐ ADD PREMIUM*\n\n*Cara pake:*\nMention/reply user + durasi\n\n*Format:*\n.addprem @user <durasi>\n\n*Durasi:*\n10menit, 5jam, 7hari, 1bulan, 1tahun\n\n*Contoh:*\n.addprem @user 30hari")
    }
    
    const durationStr = args.find(arg => !arg.startsWith("@"))
    
    if (!durationStr) {
      return m.reply("❌ Durasi tidak ada!\n\n*Format:*\n.addprem @user 30hari\n\n*Pilihan:*\n10menit, 5jam, 7hari, 1bulan, 1tahun")
    }
    
    const duration = parseDuration(durationStr)
    
    if (!duration) {
      return m.reply("❌ Format durasi salah!\n\n*Format yang benar:*\n10menit, 5jam, 7hari, 1bulan, 1tahun\n\n*Contoh:*\n.addprem @user 30hari")
    }
    
    const result = addPremium(target, duration)
    
    const days = Math.floor(duration / (1000 * 60 * 60 * 24))
    const hours = Math.floor((duration % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const expiryDate = new Date(result.expiry)
    
    let msg = "✅ *PREMIUM ADDED!*\n\n"
    msg += "👤 User: @" + target.split('@')[0] + "\n"
    msg += "⭐ Status: Premium\n"
    msg += "⏰ Duration: " + durationStr + "\n"
    
    if (days > 0) {
      msg += "📅 Days: " + days + " hari"
      if (hours > 0) msg += " " + hours + " jam"
      msg += "\n"
    } else if (hours > 0) {
      msg += "⏱️ Hours: " + hours + " jam\n"
    }
    
    msg += "📆 Expire: " + expiryDate.toLocaleString() + "\n\n"
    msg += "⚡ Limit: Unlimited\n"
    msg += "💎 Coins: Unlimited"
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: [target]
    })
  }
}
