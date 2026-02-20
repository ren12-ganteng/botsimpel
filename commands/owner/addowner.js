import fs from "fs"

export default {
  command: ["addowner", "addow"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*👑 ADD OWNER*\n\n*Cara pake:*\nMention atau reply user\n\n*Contoh:*\n.addowner @user")
    }
    
    const configPath = "./config.js"
    let configContent = fs.readFileSync(configPath, 'utf-8')
    
    if (configContent.includes('"' + target + '"') || configContent.includes("'" + target + "'")) {
      return m.reply("❌ User udah jadi owner!")
    }
    
    const ownerMatch = configContent.match(/owner:\s*\[([\s\S]*?)\]/m)
    
    if (ownerMatch) {
      const currentOwners = ownerMatch[1]
      const newOwners = currentOwners.trim() 
        ? currentOwners + ',\n    "' + target + '"'
        : '"' + target + '"'
      
      configContent = configContent.replace(
        /owner:\s*\[([\s\S]*?)\]/m,
        'owner: [\n    ' + newOwners + '\n  ]'
      )
      
      fs.writeFileSync(configPath, configContent)
      
      // RELOAD CONFIG (tanpa restart!)
      delete require.cache[require.resolve("../config.js")]
      const newConfig = await import("../config.js?update=" + Date.now())
      
      // Update global config
      global.config = newConfig.default
      
      let msg = "✅ *OWNER ADDED!*\n\n"
      msg += "👤 User: @" + target.split('@')[0] + "\n"
      msg += "👑 Status: OWNER\n"
      msg += "⚡ Limit: Unlimited\n"
      msg += "💎 Coins: Unlimited\n\n"
      msg += "🔄 Config reloaded!\n"
      msg += "✅ Langsung aktif, GA PERLU RESTART!"
      
      await conn.sendMessage(m.chat, {
        text: msg,
        mentions: [target]
      })
    } else {
      return m.reply("❌ Error parse config!")
    }
  }
}