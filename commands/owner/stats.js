import { getStats } from "../../lib/metrics.js"

export default {
  command: ["stats", "metrics", "statistics"],
  owner: true,
  
  async execute(m, { conn, args }) {
    try {
      const stats = getStats()
      
      let msg = "*📊 BOT STATISTICS*\n\n"
      
      msg += "*📈 Overview:*\n"
      msg += "Total Commands: " + stats.totalCommands + "\n"
      msg += "Total Errors: " + stats.totalErrors + "\n"
      msg += "Total Users: " + stats.totalUsers + "\n"
      msg += "Uptime: " + stats.uptime + "\n\n"
      
      msg += "*🔥 Top Commands:*\n"
      stats.topCommands.slice(0, 5).forEach((cmd, i) => {
        msg += (i + 1) + ". " + cmd.command + " (" + cmd.total + "x)\n"
      })
      msg += "\n"
      
      msg += "*👥 Top Users:*\n"
      stats.topUsers.slice(0, 5).forEach((user, i) => {
        msg += (i + 1) + ". @" + user.user + " (" + user.count + "x)\n"
      })
      msg += "\n"
      
      if (stats.topErrors.length > 0) {
        msg += "*❌ Top Errors:*\n"
        stats.topErrors.slice(0, 3).forEach((err, i) => {
          msg += (i + 1) + ". " + err.error.substring(0, 30) + " (" + err.count + "x)\n"
        })
      }
      
      const mentions = stats.topUsers.slice(0, 5).map(u => u.user + "@s.whatsapp.net")
      
      await conn.sendMessage(m.chat, {
        text: msg,
        mentions: mentions
      })
      
    } catch (error) {
      console.error('Stats error:', error)
      return m.reply("❌ Gagal get stats!")
    }
  }
}
