import fs from "fs"
import path from "path"

const CATEGORIES = [
  'owner', 'download', 'media', 'group',
  'economy', 'game', 'rpg', 'info', 'tools', 'misc'
]

export default {
  command: ["listcmd", "listcommand", "cmdlist"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const filter = args[0]?.toLowerCase()
    
    // Cek apakah filter adalah category
    const isCategory = CATEGORIES.includes(filter)
    
    let msg = "*📋 COMMAND LIST*\n\n"
    let totalFiles = 0
    
    // Kalo filter = category tertentu
    if (isCategory) {
      const folderPath = path.join('./commands', filter)
      
      if (!fs.existsSync(folderPath)) {
        return m.reply(`❌ Folder *${filter}* tidak ada!`)
      }
      
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))
      
      msg = `*📋 LIST: ${filter.toUpperCase()}*\n\n`
      msg += `📁 Path: commands/${filter}/\n`
      msg += `📊 Total: ${files.length} files\n\n`
      
      files.sort().forEach((file, i) => {
        msg += `${i + 1}. ${file}\n`
      })
      
      msg += `\n*Delete:* .delcmd ${filter} <nama>`
      
      return m.reply(msg)
    }
    
    // Kalo filter = search by name
    if (filter && !isCategory) {
      msg = `*🔍 SEARCH: "${filter}"*\n\n`
      const found = []
      
      // Search di root
      const rootPath = './commands'
      if (fs.existsSync(rootPath)) {
        const rootFiles = fs.readdirSync(rootPath)
          .filter(f => f.endsWith('.js') && f.includes(filter))
        
        rootFiles.forEach(f => found.push({ file: f, path: 'commands/' + f }))
      }
      
      // Search di semua subfolder
      for (const cat of CATEGORIES) {
        const folderPath = path.join('./commands', cat)
        if (!fs.existsSync(folderPath)) continue
        
        const files = fs.readdirSync(folderPath)
          .filter(f => f.endsWith('.js') && f.includes(filter))
        
        files.forEach(f => found.push({ 
          file: f, 
          path: `commands/${cat}/${f}`,
          category: cat
        }))
      }
      
      if (found.length === 0) {
        return m.reply(`❌ Tidak ada command yang mengandung *"${filter}"*`)
      }
      
      msg += `📊 Found: ${found.length} files\n\n`
      found.forEach((f, i) => {
        msg += `${i + 1}. ${f.file}\n`
        msg += `   📁 ${f.path}\n`
      })
      
      msg += `\n*Delete:* .delcmd <nama>`
      
      return m.reply(msg)
    }
    
    // Tampilkan semua (default)
    // Root commands
    const rootFiles = fs.readdirSync('./commands')
      .filter(f => f.endsWith('.js'))
    
    if (rootFiles.length > 0) {
      msg += `*📁 ROOT (${rootFiles.length}):*\n`
      rootFiles.sort().forEach(f => msg += `• ${f}\n`)
      msg += "\n"
      totalFiles += rootFiles.length
    }
    
    // Per category
    for (const cat of CATEGORIES) {
      const folderPath = path.join('./commands', cat)
      if (!fs.existsSync(folderPath)) continue
      
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))
      if (files.length === 0) continue
      
      msg += `*📂 ${cat.toUpperCase()} (${files.length}):*\n`
      files.sort().forEach(f => msg += `• ${f}\n`)
      msg += "\n"
      totalFiles += files.length
    }
    
    msg += `*📊 Total: ${totalFiles} files*\n\n`
    msg += "*Filter:*\n"
    msg += ".listcmd owner → list per category\n"
    msg += ".listcmd tiktok → search by name"
    
    // Kalo terlalu panjang, kirim sebagai file
    if (msg.length > 4000) {
      const shortMsg = `*📋 COMMAND LIST*\n\n📊 Total: ${totalFiles} files\n\n`
        + CATEGORIES.map(cat => {
          const fp = path.join('./commands', cat)
          if (!fs.existsSync(fp)) return null
          const count = fs.readdirSync(fp).filter(f => f.endsWith('.js')).length
          return count > 0 ? `📂 ${cat}: ${count} files` : null
        }).filter(Boolean).join('\n')
        + `\n\n*Filter:*\n.listcmd <category> → detail\n.listcmd <nama> → search`
      
      return m.reply(shortMsg)
    }
    
    return m.reply(msg)
  }
}