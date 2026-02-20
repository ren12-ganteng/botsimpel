import { getLeaderboard } from "../../lib/economy.js"

export default {
  command: ["leaderboard", "lb", "top"],

  async execute(m, { conn }) {
    const lb = getLeaderboard("coins", 10)

    if (lb.length === 0) {
      return m.reply("📊 Leaderboard masih kosong!")
    }

    let msg = "*🏆 LEADERBOARD*\n\n"

    lb.forEach((user, i) => {
      const medal =
        i === 0 ? "🥇" :
        i === 1 ? "🥈" :
        i === 2 ? "🥉" :
        (i + 1) + "."

      msg += medal + " @" + user.user + "\n"
      msg += "   💎 " + user.coins + " coins | ⚡ " + user.limit + " limit\n\n"
    })

    const mentions = lb.map(u => u.user + "@s.whatsapp.net")

    await conn.sendMessage(m.chat, {
      text: msg,
      mentions
    })
  }
}