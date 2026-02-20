import fs from "fs"
import path from "path"

const CATEGORIES = [
  'owner', 'download', 'media', 'group', 
  'economy', 'game', 'rpg', 'info', 'tools', 'misc'
]

export default {
  command: ["delcmd", "deletecmd", "rmcmd"],
  owner: true,
  
  async execute(m, { conn, args }) {
    // .delcmd <filename> atau .delcmd <category> <filename>
    
    if (!args[0]) {
      let msg = "*🗑️ DELETE COMMAND*\n\n"
      msg += "*Format:*\n"
      msg += ".delcmd <nama>\n"
      msg += ".delcmd <category> <nama>\n\n"
      msg += "*Contoh:*\n"
      msg += ".delcmd test\n"
      msg += ".delcmd owner test\n\n"
      msg += "*Categories:*\n"
      msg += CATEGORIES.join(", ")
      return m.reply(msg)
    }
    
    let category = null
    let filename = args[0]
    
    // Cek apakah args[0] adalah category
    if (CATEGORIES.includes(args[0]) && args[1]) {
      category = args[0]
      filename = args[1]
    }
    
    // Pastikan ada .js
    if (!filename.endsWith('.js')) filename += '.js'
    
    // Cari file
    let foundPath = null
    
    if (category) {
      // Cari di category tertentu
      const p = path.join('./commands', category, filename)
      if (fs.existsSync(p)) foundPath = p
    } else {
      // Cari di semua folder
      // Root commands
      const rootPath = path.join('./commands', filename)
      if (fs.existsSync(rootPath)) {
        foundPath = rootPath
      } else {
        // Search semua subfolder
        for (const cat of CATEGORIES) {
          const p = path.join('./commands', cat, filename)
          if (fs.existsSync(p)) {
            foundPath = p
            category = cat
            break
          }
        }
      }
    }
    
    if (!foundPath) {
      return m.reply(`❌ File *${filename}* tidak ditemukan!\n\nPake .listcmd untuk lihat semua command`)
    }
    
    // Hapus file
    try {
      fs.unlinkSync(foundPath)
      
      let msg = "✅ *COMMAND DELETED!*\n\n"
      msg += "🗑️ File: *" + filename + "*\n"
      msg += "📁 Path: " + foundPath + "\n"
      msg += "📂 Category: " + (category || "root") + "\n\n"
      msg += "🔄 Auto reload aktif!"
      
      return m.reply(msg)
    } catch (err) {
      return m.reply(`❌ Gagal hapus!\n\nError: ${err.message}`)
    }
  }
}