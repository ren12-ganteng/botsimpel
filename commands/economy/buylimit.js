import { buyLimit, getUser } from "../../lib/economy.js"

export default {
  command: ["buylimit", "belilimit"],

  async execute(m, { args }) {
    const amount = parseInt(args[0])

    if (!amount || amount < 1) {
      return m.reply(
        "*🛒 BUY LIMIT*\n\n" +
        "*Harga:* 50 coins = 1 limit\n\n" +
        "*Cara pake:*\n" +
        ".buylimit <jumlah>\n\n" +
        "*Contoh:*\n" +
        ".buylimit 5\n" +
        "(Beli 5 limit = 250 coins)"
      )
    }

    const userId = m.key.participant || m.key.remoteJid
    const result = buyLimit(userId, amount)

    if (!result.success) {
      const userData = getUser(userId)
      const needed = (amount * 50) - userData.coins

      return m.reply(
        "❌ " + result.reason + "\n\n" +
        "💎 Coin lu: " + userData.coins + "\n" +
        "💰 Butuh: " + (amount * 50) + " coins\n" +
        "📉 Kurang: " + needed + " coins\n\n" +
        "Main game buat dapetin coin!"
      )
    }

    return m.reply(
      "✅ *LIMIT PURCHASED!*\n\n" +
      "⚡ +" + amount + " limit\n" +
      "💰 -" + result.cost + " coins\n" +
      "⚡ Total limit: " + result.newLimit + "\n\n" +
      "Sekarang bisa pake " + amount + " command lagi!"
    )
  }
}