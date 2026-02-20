import { getUser, buyLimit } from "../../lib/economy.js"

export default {
  command: ["shop", "store"],
  
  async execute(m, { conn, args }) {
    const userId = m.key.participant || m.key.remoteJid
    const userData = getUser(userId)
    
    const action = args[0]?.toLowerCase()
    
    if (!action) {
      let msg = "*🏪 SHOP*\n\n"
      msg += "💎 Your coins: " + userData.coins + "\n"
      msg += "⚡ Your limit: " + userData.limit + "\n\n"
      msg += "*📦 Items:*\n"
      msg += "⚡ Limit - 50 coins/limit\n\n"
      msg += "*📝 Commands:*\n"
      msg += ".shop limit <amount> - Beli limit\n\n"
      msg += "*Contoh:*\n"
      msg += ".shop limit 5\n"
      msg += "(Beli 5 limit = 250 coins)"
      
      return m.reply(msg)
    }
    
    if (action === "limit") {
      const amount = parseInt(args[1])
      
      if (!amount || amount < 1) {
        return m.reply("❌ Jumlah tidak valid!\n\nContoh: .shop limit 5")
      }
      
      const cost = amount * 50
      
      if (userData.coins < cost) {
        const needed = cost - userData.coins
        return m.reply("❌ Coin kurang!\n\n💎 Coin lu: " + userData.coins + "\n💰 Butuh: " + cost + "\n📉 Kurang: " + needed + "\n\nMain game buat dapetin coin!")
      }
      
      const result = buyLimit(userId, amount)
      
      if (!result.success) {
        return m.reply("❌ " + result.reason)
      }
      
      return m.reply("✅ *PURCHASE SUCCESS!*\n\n⚡ +" + amount + " limit\n💰 -" + result.cost + " coins\n\n⚡ Total limit: " + result.newLimit + "\n💎 Sisa coins: " + userData.coins)
    }
    
    return m.reply("❌ Item tidak ada!\n\nKetik .shop buat liat items")
  }
}
