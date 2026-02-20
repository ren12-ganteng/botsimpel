import { getUser, canDaily, claimDaily } from "../../lib/economy.js"

export default {
  command: ["daily", "claim"],

  async execute(m) {
    const userId = m.key.participant || m.key.remoteJid
    const check = canDaily(userId)

    if (!check.available) {
      return m.reply("⏱️ Daily sudah di-claim!\n\nCooldown: " + check.cooldown)
    }

    const claimed = claimDaily(userId)
    const userData = getUser(userId)

    return m.reply(
      "✅ *DAILY CLAIMED!*\n\n" +
      "💰 +" + claimed + " coins\n" +
      "💎 Total: " + userData.coins + " coins\n\n" +
      "Come back tomorrow!"
    )
  }
}