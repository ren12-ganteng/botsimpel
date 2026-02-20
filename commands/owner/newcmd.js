export default {
  command: ["newcmd", "nc"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const action = args[0]?.toLowerCase()
    
    if (!action) {
      return m.reply("*⚡ NEW COMMAND*\n\n*CREATE/UPDATE:*\n1. Kirim code\n2. Reply: .newcmd <cat> <nama>\n\n*Categories:*\nowner, download, media, group, economy, game, rpg, info, tools, misc\n\n*VIEW:*\n.newcmd view <cat> <nama>\n\n*DELETE:*\n.newcmd del <cat> <nama>\n\n*TEMPLATE:*\n.newcmd template\n\n*Example:*\n.newcmd owner test.js\n.newcmd view owner test.js")
    }
    
    if (action === "template" || action === "t") {
      const template = `export default {
  command: ["nama", "alias"],
  
  async execute(m, { conn, args }) {
    const text = args.join(" ")
    
    if (!text) {
      return m.reply("Ketik sesuatu!")
    }
    
    return m.reply(text)
  }
}`
      
      return m.reply("*📋 TEMPLATE*\n\nCopy, edit, kirim, reply:\n.newcmd <category> nama.js\n\n```" + template + "```")
    }
    
    if (action === "view" || action === "v") {
      const category = args[1]
      const filename = args[2]
      
      if (!category || !filename) {
        return m.reply("Format: .newcmd view <category> <nama.js>\n\nContoh: .newcmd view owner test.js")
      }
      
      const fs = await import("fs")
      const path = "./commands/" + category + "/" + filename
      
      if (!fs.default.existsSync(path)) {
        return m.reply("❌ File ga ada!")
      }
      
      const content = fs.default.readFileSync(path, 'utf-8')
      
      return m.reply("*📄 " + category + "/" + filename + "*\n\n```" + content + "```")
    }
    
    if (action === "del" || action === "delete" || action === "d") {
      const category = args[1]
      const filename = args[2]
      
      if (!category || !filename) {
        return m.reply("Format: .newcmd del <category> <nama.js>\n\nContoh: .newcmd del owner test.js")
      }
      
      const fs = await import("fs")
      const path = "./commands/" + category + "/" + filename
      
      if (!fs.default.existsSync(path)) {
        return m.reply("❌ File ga ada!")
      }
      
      fs.default.unlinkSync(path)
      
      return m.reply("✅ Deleted: " + category + "/" + filename)
    }
    
    // CREATE/UPDATE
    const category = args[0]
    const filename = args[1]
    
    const validCategories = ["owner", "download", "media", "group", "economy", "game", "rpg", "info", "tools", "misc"]
    
    if (!validCategories.includes(category)) {
      return m.reply("❌ Category tidak valid!\n\nPilihan: owner, download, media, group, economy, game, rpg, info, tools, misc")
    }
    
    if (!filename || !filename.endsWith('.js')) {
      return m.reply("❌ Nama harus .js\n\nContoh: .newcmd owner test.js")
    }
    
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    
    if (!quoted) {
      return m.reply("❌ Reply pesan code!")
    }
    
    const code = quoted.conversation || quoted.extendedTextMessage?.text || ""
    
    if (!code) {
      return m.reply("❌ Ga ada code!")
    }
    
    if (!code.includes('export default') || !code.includes('command:') || !code.includes('execute')) {
      return m.reply("❌ Code ga valid!\n\nHarus ada:\n- export default\n- command: [...]\n- async execute")
    }
    
    const fs = await import("fs")
    
    // Create category folder if not exists
    const categoryDir = "./commands/" + category
    if (!fs.default.existsSync(categoryDir)) {
      fs.default.mkdirSync(categoryDir, { recursive: true })
    }
    
    const path = categoryDir + "/" + filename
    const fileExists = fs.default.existsSync(path)
    
    fs.default.writeFileSync(path, code)
    
    const cmdMatch = code.match(/command:\s*\[([^\]]+)\]/)
    const cmds = cmdMatch ? cmdMatch[1].replace(/["']/g, '').split(',').map(c => '.' + c.trim()).join(', ') : ""
    
    let msg = ""
    
    if (fileExists) {
      msg += "🔄 *UPDATED!*\n\n"
      msg += "✏️ Overwrite\n"
    } else {
      msg += "✅ *CREATED!*\n\n"
      msg += "✨ New file\n"
    }
    
    msg += "📂 " + category + "/" + filename + "\n"
    msg += "⚡ " + cmds + "\n\n"
    msg += "🔄 Auto-reload aktif!"
    
    return m.reply(msg)
  }
}
