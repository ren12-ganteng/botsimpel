import fs from "fs"

export default {
  command: ["delowner", "removeowner", "delow"],
  owner: true,
  
  async execute(m, { conn }) {
    try {
      const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
      const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
      const target = mentioned || quoted

      if (!target) {
        return m.reply("*❌ REMOVE OWNER*\n\nReply atau mention user.")
      }

      const sender = m.key.participant || m.key.remoteJid
      if (target === sender) {
        return m.reply("❌ Ga bisa remove diri sendiri!")
      }

      const configPath = "./config.js"
      let configContent = fs.readFileSync(configPath, "utf-8")

      const ownerRegex = /owner\s*:\s*\[([\s\S]*?)\]/m
      const match = configContent.match(ownerRegex)

      if (!match) {
        return m.reply("❌ Owner array tidak ditemukan!")
      }

      let owners = match[1]
        .split(",")
        .map(v => v.trim().replace(/["']/g, ""))
        .filter(v => v.length)

      if (!owners.includes(target)) {
        return m.reply("❌ User bukan owner!")
      }

      owners = owners.filter(v => v !== target)

      const newBlock = owners.length
        ? owners.map(v => `    "${v}"`).join(",\n")
        : ""

      const newConfig = configContent.replace(
        ownerRegex,
        `owner: [\n${newBlock}\n  ]`
      )

      fs.writeFileSync(configPath, newConfig)

      // 🔥 RELOAD CONFIG (ESM SAFE)
      const updated = await import("../config.js?update=" + Date.now())
      global.config = updated.default

      await conn.sendMessage(m.chat, {
        text:
          "✅ *OWNER REMOVED!*\n\n" +
          "👤 User: @" + target.split("@")[0] + "\n\n" +
          "🔄 Config auto reloaded!",
        mentions: [target]
      })

    } catch (err) {
      console.log("DEL OWNER ERROR:", err)
      m.reply("error")
    }
  }
}