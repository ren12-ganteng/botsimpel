import fs from "fs"

export default {
  command: ["addgroup", "addgc", "allowgc"],
  owner: true,
  group: true,
  
  async execute(m, { conn, args }) {
    const from = m.key.remoteJid
    
    const configPath = "./config.js"
    let configContent = fs.readFileSync(configPath, 'utf-8')
    
    if (configContent.includes('"' + from + '"') || configContent.includes("'" + from + "'")) {
      return m.reply("❌ Grup ini udah di allowed list!")
    }
    
    const groupMatch = configContent.match(/allowedGroups:\s*\[([\s\S]*?)\]/m)
    
    if (groupMatch) {
      const currentGroups = groupMatch[1]
      const newGroups = currentGroups.trim() 
        ? currentGroups + ',\n    "' + from + '"'
        : '"' + from + '"'
      
      configContent = configContent.replace(
        /allowedGroups:\s*\[([\s\S]*?)\]/m,
        'allowedGroups: [\n    ' + newGroups + '\n  ]'
      )
      
      fs.writeFileSync(configPath, configContent)
      
      // RELOAD CONFIG
      delete require.cache[require.resolve("../config.js")]
      const newConfig = await import("../config.js?update=" + Date.now())
      global.config = newConfig.default
      
      const meta = await conn.groupMetadata(from)
      
      let msg = "✅ *GROUP ADDED!*\n\n"
      msg += "📱 Group: " + meta.subject + "\n"
      msg += "🆔 ID: " + from + "\n"
      msg += "✅ Status: Allowed\n\n"
      msg += "Bot bisa dipake di grup ini di mode SELF!\n\n"
      msg += "🔄 Config reloaded!\n"
      msg += "✅ Langsung aktif, GA PERLU RESTART!"
      
      return m.reply(msg)
    } else {
      return m.reply("❌ Error parse config!")
    }
  }
}