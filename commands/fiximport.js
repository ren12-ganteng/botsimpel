import fs from "fs"
import path from "path"

export default {
  command: ["fiximport", "fixpath"],
  owner: true,
  
  async execute(m, { conn, args }) {
    if (args[0] !== "confirm") {
      return m.reply("*🔧 FIX IMPORT PATHS*\n\n*Problem:*\nSetelah organize, import path jadi salah\n\n*Fix:*\n../lib/ → ../../lib/\n../config.js → ../../config.js\n\n*Konfirm:*\n.fiximport confirm")
    }
    
    let fixed = []
    let errors = []
    
    const folders = ["owner", "download", "media", "group", "economy", "game", "rpg", "info", "tools", "misc"]
    
    for (const folder of folders) {
      const folderPath = "./commands/" + folder
      
      if (!fs.existsSync(folderPath)) continue
      
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))
      
      for (const file of files) {
        const filePath = folderPath + "/" + file
        
        try {
          let content = fs.readFileSync(filePath, 'utf-8')
          let changed = false
          
          // Fix lib imports
          if (content.includes('from "../lib/')) {
            content = content.replace(/from ["']\.\.\/lib\//g, 'from "../../lib/')
            changed = true
          }
          
          // Fix config imports
          if (content.includes('from "../config.js"')) {
            content = content.replace(/from ["']\.\.\/config\.js["']/g, 'from "../../config.js"')
            changed = true
          }
          
          if (changed) {
            fs.writeFileSync(filePath, content)
            fixed.push(folder + "/" + file)
          }
          
        } catch (err) {
          errors.push(file + ": " + err.message)
        }
      }
    }
    
    let msg = "*✅ FIX COMPLETE!*\n\n"
    
    if (fixed.length > 0) {
      msg += "*Fixed (" + fixed.length + "):*\n"
      fixed.forEach(f => msg += "✅ " + f + "\n")
      msg += "\n"
    } else {
      msg += "✅ No files to fix\n\n"
    }
    
    if (errors.length > 0) {
      msg += "*Errors:*\n"
      errors.forEach(e => msg += "❌ " + e + "\n")
      msg += "\n"
    }
    
    msg += "🔄 Restart bot:\npm2 restart bot"
    
    return m.reply(msg)
  }
}
