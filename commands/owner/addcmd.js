import fs from "fs"

export default {
  command: ["addcmd", "createcmd"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const filename = args[0]
    
    if (!filename) {
      return m.reply("*➕ ADD COMMAND*\n\n*Cara pake:*\n1. Kirim/paste script\n2. Reply: .addcmd <category> <nama>\n\n*Contoh:*\n[Kirim script]\n[Reply] .addcmd owner test.js\n[Reply] .addcmd download tiktok2.js\n\n*Categories:*\nowner, download, media, group, economy, game, rpg, info, tools, misc\n\n*Auto overwrite!*")
    }
    
    // Parse category & filename
    let category = "misc"
    let actualFilename = filename
    
    const validCategories = ["owner", "download", "media", "group", "economy", "game", "rpg", "info", "tools", "misc"]
    
    if (args.length >= 2 && validCategories.includes(args[0].toLowerCase())) {
      category = args[0].toLowerCase()
      actualFilename = args[1]
    }
    
    if (!actualFilename.endsWith('.js')) {
      return m.reply("❌ Nama harus pake .js!\n\nContoh: .addcmd owner test.js")
    }
    
    if (actualFilename.includes(' ')) {
      return m.reply("❌ Nama ga boleh ada spasi!\n\nContoh: test-cmd.js")
    }
    
    if (actualFilename !== actualFilename.toLowerCase()) {
      return m.reply("❌ Nama harus lowercase!\n\nContoh: " + actualFilename.toLowerCase())
    }
    
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    
    if (!quoted) {
      return m.reply("❌ Reply pesan yang berisi script!")
    }
    
    const scriptText = quoted.conversation || 
                       quoted.extendedTextMessage?.text ||
                       ""
    
    if (!scriptText) {
      return m.reply("❌ Ga ada text di pesan yang di-reply!")
    }
    
    if (!scriptText.includes('export default')) {
      return m.reply("❌ Script harus pake 'export default'!")
    }
    
    if (!scriptText.includes('command:')) {
      return m.reply("❌ Script harus punya 'command: [...]'!")
    }
    
    if (!scriptText.includes('execute')) {
      return m.reply("❌ Script harus punya function 'execute'!")
    }
    
    // Create category folder if not exists
    const categoryDir = "./commands/" + category
    if (!fs.existsSync(categoryDir)) {
      fs.mkdirSync(categoryDir, { recursive: true })
    }
    
    const filepath = categoryDir + "/" + actualFilename
    const fileExists = fs.existsSync(filepath)
    
    try {
      fs.writeFileSync(filepath, scriptText)
      
      const cmdMatch = scriptText.match(/command:\s*\[([^\]]+)\]/)
      const commands = cmdMatch ? cmdMatch[1].replace(/["']/g, '').split(',').map(c => c.trim()) : []
      
      let msg = ""
      
      if (fileExists) {
        msg += "🔄 *COMMAND UPDATED!*\n\n"
        msg += "✏️ Action: Overwrite\n"
      } else {
        msg += "✅ *COMMAND CREATED!*\n\n"
        msg += "✨ Action: New file\n"
      }
      
      msg += "📂 Category: " + category + "\n"
      msg += "📄 File: " + actualFilename + "\n"
      msg += "📍 Path: commands/" + category + "/" + actualFilename + "\n"
      msg += "⚡ Commands: " + commands.map(c => '.' + c).join(', ') + "\n\n"
      msg += "🔄 Auto-reload aktif!\n"
      msg += "Command langsung bisa dipake!\n\n"
      msg += "Test: " + commands.map(c => '.' + c).join(' atau ')
      
      return m.reply(msg)
      
    } catch (error) {
      return m.reply("❌ Error save file!\n\n" + error.message)
    }
  }
}
