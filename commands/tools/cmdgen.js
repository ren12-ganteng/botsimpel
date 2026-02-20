import fs from "fs"
import path from "path"

export default {
  command: ["cmdgen", "createcmd"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const subCommand = args[0]?.toLowerCase()
    
    if (!subCommand) {
      return m.reply(`*COMMAND GENERATOR*

📝 *Create Command:*
.cmdgen create <nama> <text>
Contoh: .cmdgen create ping Pong!

🎯 *Create dengan Kategori:*
.cmdgen owner <nama> <text>
.cmdgen admin <nama> <text>
.cmdgen group <nama> <text>

✏️ *Edit Command:*
.cmdgen edit <nama> <text baru>

🗑️ *Delete Command:*
.cmdgen delete <nama>

📋 *List Custom Commands:*
.cmdgen list`)
    }

    const commandsPath = "./commands"

    // CREATE BASIC COMMAND
    if (subCommand === "create") {
      const cmdName = args[1]?.toLowerCase()
      const text = args.slice(2).join(" ")
      
      if (!cmdName || !text) {
        return m.reply("❌ Format salah!\n\nContoh: .cmdgen create ping Pong!")
      }
      
      const filePath = path.join(commandsPath, `${cmdName}.js`)
      
      if (fs.existsSync(filePath)) {
        return m.reply(`❌ Command .${cmdName} sudah ada!\n\nPake .cmdgen edit ${cmdName} <text> buat edit`)
      }
      
      const template = `export default {
  command: ["${cmdName}"],
  
  async execute(m, { conn, args }) {
    await m.reply("${text.replace(/"/g, '\\"')}")
  }
}
`
      
      fs.writeFileSync(filePath, template)
      return m.reply(`✅ Command .${cmdName} berhasil dibuat!

File: ${cmdName}.js
Response: ${text}

Restart bot buat apply command baru!`)
    }

    // CREATE OWNER COMMAND
    if (subCommand === "owner") {
      const cmdName = args[1]?.toLowerCase()
      const text = args.slice(2).join(" ")
      
      if (!cmdName || !text) {
        return m.reply("❌ Format salah!\n\nContoh: .cmdgen owner broadcast Halo semua!")
      }
      
      const filePath = path.join(commandsPath, `${cmdName}.js`)
      
      if (fs.existsSync(filePath)) {
        return m.reply(`❌ Command .${cmdName} sudah ada!`)
      }
      
      const template = `export default {
  command: ["${cmdName}"],
  owner: true,
  
  async execute(m, { conn, args }) {
    await m.reply("${text.replace(/"/g, '\\"')}")
  }
}
`
      
      fs.writeFileSync(filePath, template)
      return m.reply(`✅ Owner command .${cmdName} berhasil dibuat!

File: ${cmdName}.js
Type: OWNER ONLY
Response: ${text}

Restart bot buat apply!`)
    }

    // CREATE ADMIN COMMAND
    if (subCommand === "admin") {
      const cmdName = args[1]?.toLowerCase()
      const text = args.slice(2).join(" ")
      
      if (!cmdName || !text) {
        return m.reply("❌ Format salah!\n\nContoh: .cmdgen admin warn Jangan spam!")
      }
      
      const filePath = path.join(commandsPath, `${cmdName}.js`)
      
      if (fs.existsSync(filePath)) {
        return m.reply(`❌ Command .${cmdName} sudah ada!`)
      }
      
      const template = `export default {
  command: ["${cmdName}"],
  admin: true,
  
  async execute(m, { conn, args }) {
    await m.reply("${text.replace(/"/g, '\\"')}")
  }
}
`
      
      fs.writeFileSync(filePath, template)
      return m.reply(`✅ Admin command .${cmdName} berhasil dibuat!

File: ${cmdName}.js
Type: ADMIN ONLY
Response: ${text}

Restart bot buat apply!`)
    }

    // CREATE GROUP COMMAND
    if (subCommand === "group") {
      const cmdName = args[1]?.toLowerCase()
      const text = args.slice(2).join(" ")
      
      if (!cmdName || !text) {
        return m.reply("❌ Format salah!\n\nContoh: .cmdgen group rules Baca rules grup!")
      }
      
      const filePath = path.join(commandsPath, `${cmdName}.js`)
      
      if (fs.existsSync(filePath)) {
        return m.reply(`❌ Command .${cmdName} sudah ada!`)
      }
      
      const template = `export default {
  command: ["${cmdName}"],
  group: true,
  
  async execute(m, { conn, args }) {
    await m.reply("${text.replace(/"/g, '\\"')}")
  }
}
`
      
      fs.writeFileSync(filePath, template)
      return m.reply(`✅ Group command .${cmdName} berhasil dibuat!

File: ${cmdName}.js
Type: GROUP ONLY
Response: ${text}

Restart bot buat apply!`)
    }

    // EDIT COMMAND
    if (subCommand === "edit") {
      const cmdName = args[1]?.toLowerCase()
      const newText = args.slice(2).join(" ")
      
      if (!cmdName || !newText) {
        return m.reply("❌ Format salah!\n\nContoh: .cmdgen edit ping Pong pong!")
      }
      
      const filePath = path.join(commandsPath, `${cmdName}.js`)
      
      if (!fs.existsSync(filePath)) {
        return m.reply(`❌ Command .${cmdName} tidak ditemukan!`)
      }
      
      // Baca file lama
      let fileContent = fs.readFileSync(filePath, 'utf-8')
      
      // Replace text di m.reply
      const regex = /await m\.reply\("(.+?)"\)/
      if (regex.test(fileContent)) {
        fileContent = fileContent.replace(regex, `await m.reply("${newText.replace(/"/g, '\\"')}")`)
        fs.writeFileSync(filePath, fileContent)
        
        return m.reply(`✅ Command .${cmdName} berhasil diedit!

Response baru: ${newText}

Restart bot buat apply!`)
      } else {
        return m.reply(`❌ Command .${cmdName} tidak bisa diedit (format tidak support)`)
      }
    }

    // DELETE COMMAND
    if (subCommand === "delete" || subCommand === "del") {
      const cmdName = args[1]?.toLowerCase()
      
      if (!cmdName) {
        return m.reply("❌ Format salah!\n\nContoh: .cmdgen delete ping")
      }
      
      const filePath = path.join(commandsPath, `${cmdName}.js`)
      
      if (!fs.existsSync(filePath)) {
        return m.reply(`❌ Command .${cmdName} tidak ditemukan!`)
      }
      
      // Cek apakah command core (jangan bisa dihapus)
      const coreCommands = ['menu', 'help', 'owner', 'cmdgen', 'createcmd', 'addcmd']
      if (coreCommands.includes(cmdName)) {
        return m.reply(`❌ Command .${cmdName} adalah core command, tidak bisa dihapus!`)
      }
      
      fs.unlinkSync(filePath)
      return m.reply(`✅ Command .${cmdName} berhasil dihapus!

File ${cmdName}.js sudah dihapus.

Restart bot buat apply!`)
    }

    // LIST CUSTOM COMMANDS
    if (subCommand === "list") {
      const files = fs.readdirSync(commandsPath)
      const customCmds = []
      
      for (const file of files) {
        if (!file.endsWith('.js')) continue
        
        try {
          const content = fs.readFileSync(path.join(commandsPath, file), 'utf-8')
          
          // Cek apakah custom command (simple check)
          if (content.includes('await m.reply')) {
            const cmdMatch = content.match(/command: \["(.+?)"\]/)
            const typeMatch = content.match(/(owner|admin|group): true/)
            
            if (cmdMatch) {
              const name = cmdMatch[1]
              const type = typeMatch ? typeMatch[1].toUpperCase() : 'GENERAL'
              customCmds.push(`  .${name} (${type})`)
            }
          }
        } catch (e) {
          // Skip kalo error baca file
        }
      }
      
      if (customCmds.length === 0) {
        return m.reply("📋 Belum ada custom command.\n\nBuat dengan: .cmdgen create <nama> <text>")
      }
      
      return m.reply(`*CUSTOM COMMANDS*\n\n${customCmds.join('\n')}\n\nTotal: ${customCmds.length} command`)
    }

    return m.reply("❌ Subcommand tidak dikenal!\n\nPake: .cmdgen (tanpa parameter) buat liat help")
  }
}
