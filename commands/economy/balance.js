import { getUser, hasUnlimitedLimit, hasUnlimitedCoins, isPremium, isOwner } from "../../lib/economy.js"

export default {
  command: ["balance", "bal", "coin", "coins"],
  
  async execute(m, { conn, args }) {
    const userId = m.key.participant || m.key.remoteJid
    const userData = getUser(userId)
    const unlimitedLimit = hasUnlimitedLimit(userId)
    const unlimitedCoins = hasUnlimitedCoins(userId)
    const premium = isPremium(userId)
    const owner = isOwner(userId)
    
    let msg = "*💰 YOUR BALANCE*\n\n"
    msg += "👤 User: @" + userId.split('@')[0] + "\n"
    
    if (owner) {
      msg += "👑 Status: OWNER\n"
    } else if (premium) {
      msg += "⭐ Status: PREMIUM\n"
    } else {
      msg += "📊 Status: Regular\n"
    }
    
    msg += "\n"
    
    if (unlimitedCoins) {
      msg += "💎 Coins: ∞ UNLIMITED\n"
    } else {
      msg += "💎 Coins: " + userData.coins + "\n"
    }
    
    if (unlimitedLimit) {
      msg += "⚡ Limit: ∞ UNLIMITED\n"
    } else {
      msg += "⚡ Limit: " + userData.limit + "\n"
    }
    
    msg += "\n*📝 Commands:*\n"
    msg += ".daily - Claim 100 coins\n"
    
    if (!unlimitedLimit) {
      msg += ".shop limit <amount> - Beli limit\n"
    }
    
    msg += ".transfer - Transfer coin/limit\n"
    msg += ".susunkata - Main game (+20 coins)"
    
    if (unlimitedCoins && unlimitedLimit) {
      msg += "\n\n🎉 *VIP MODE ACTIVE!*\n"
      msg += "Unlimited coins & limit!"
    }
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: [userId]
    })
  }
}
