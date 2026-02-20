import fs from "fs"

export default {
  command: ["setmode", "mode", "changemode"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const mode = args[0]?.toLowerCase()
    
    if (!mode) {
      const configPath = "./config.js"
      const configContent = fs.readFileSync(configPath, 'utf-8')
      const currentMode = configContent.match(/mode:\s*["'](\w+)["']/)?.[1] || "unknown"
      
      let msg = "*🤖 BOT MODE*\n\n"
      msg += "📊 Current: *" + currentMode.toUpperCase() + "*\n\n"
      msg += "*Modes:*\n"
      msg += "• public - Semua orang\n"
      msg += "• self - Allowed groups only\n"
      msg += "• private - Private chat only\n\n"
      msg += "*Ganti:*\n.setmode <mode>"
      
      return m.reply(msg)
    }
    
    const validModes = ['public', 'self', 'private']
    
    if (!validModes.includes(mode)) {
      return m.reply("❌ Mode tidak valid!\n\nPilihan: public, self, private")
    }
    
    const configPath = "./config.js"
    let configContent = fs.readFileSync(configPath, 'utf-8')
    
    configContent = configContent.replace(
      /mode:\s*["']\w+["']/,
      'mode: "' + mode + '"'
    )
    
    fs.writeFileSync(configPath, configContent)
    
    // RELOAD CONFIG
    delete require.cache[require.resolve("../config.js")]
    const newConfig = await import("../config.js?update=" + Date.now())
    global.config = newConfig.default
    
    let msg = "✅ *MODE CHANGED!*\n\n"
    msg += "📊 Mode: *" + mode.toUpperCase() + "*\n\n"
    
    if (mode === 'public') {
      msg += "✅ Semua orang bisa pake"
    } else if (mode === 'self') {
      msg += "✅ Cuma allowed groups"
    } else if (mode === 'private') {
      msg += "✅ Cuma private chat"
    }
    
    msg += "\n\n🔄 Config reloaded!\n"
    msg += "✅ Langsung aktif, GA PERLU RESTART!"
    
    return m.reply(msg)
  }
}