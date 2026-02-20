import fs from "fs"

export default {
  command: ["delgroup", "delgc", "removegc"],
  owner: true,
  group: true,
  
  async execute(m, { conn, args }) {
    const from = m.key.remoteJid
    
    const configPath = "./config.js"
    let configContent = fs.readFileSync(configPath, 'utf-8')
    
    if (!configContent.includes(from)) {
      return m.reply("❌ Grup ini ga ada di allowed list!")
    }
    
    configContent = configContent.replace(
      new RegExp('\\s*["\']' + from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '["\'],?\\n?', 'g'),
      ''
    )
    
    configContent = configContent.replace(/allowedGroups:\s*\[\n\s*\n/g, 'allowedGroups: [\n')
    configContent = configContent.replace(/,\s*\n\s*\]/g, '\n  ]')
    
    fs.writeFileSync(configPath, configContent)
    
    const meta = await conn.groupMetadata(from)
    
    let msg = "✅ *GROUP REMOVED!*\n\n"
    msg += "📱 Group: " + meta.subject + "\n"
    msg += "🆔 ID: " + from + "\n"
    msg += "❌ Status: Not allowed\n\n"
    msg += "Bot ga bisa dipake di grup ini di mode SELF!\n\n"
    msg += "⚠️ Restart bot:\npm2 restart bot"
    
    return m.reply(msg)
  }
}