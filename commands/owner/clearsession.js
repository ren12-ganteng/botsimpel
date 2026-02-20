import fs from "fs"
import path from "path"

export default {
  command: ["clearsessions", "clearsession", "cleancache"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const sessionsPath = path.join(process.cwd(), 'session')
    
    if (!fs.existsSync(sessionsPath)) {
      return m.reply(`❌ Folder session tidak ditemukan!`)
    }
    
    await conn.sendMessage(m.chat, { 
      react: { text: '🗑️', key: m.key } 
    })
    
    try {
      const files = fs.readdirSync(sessionsPath)
      const now = Date.now()
      const oneDayAgo = now - (24 * 60 * 60 * 1000) // 24 jam
      
      let deleted = 0
      let kept = 0
      let important = 0
      
      for (const file of files) {
        const filePath = path.join(sessionsPath, file)
        
        // KEEP: File penting (ga boleh dihapus!)
        const importantFiles = [
          'creds.json',           // Credentials (PENTING!)
          'app-state-sync-key',   // Sync keys (ACTIVE)
          'pre-key',              // Pre keys (ACTIVE)
          'sender-key',           // Sender keys (ACTIVE)
          'session-'              // Session files (ACTIVE)
        ]
        
        // Check if important
        const isImportant = importantFiles.some(imp => file.includes(imp))
        
        if (isImportant) {
          important++
          continue
        }
        
        try {
          const stat = fs.statSync(filePath)
          
          // DELETE: File lama (>24 jam ga dipake)
          const fileAge = now - stat.mtimeMs
          
          if (fileAge > oneDayAgo) {
            // File lama, hapus!
            if (stat.isDirectory()) {
              fs.rmSync(filePath, { recursive: true, force: true })
            } else {
              fs.unlinkSync(filePath)
            }
            deleted++
          } else {
            // File baru, keep
            kept++
          }
          
        } catch (err) {
          // Skip error files
        }
      }
      
      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key } 
      })
      
      let msg = "╭┈┈⬡「 🗑️ *SMART CLEAN* 」\n"
      msg += "┃\n"
      msg += "┃ 🗑️ Deleted: *" + deleted + "* files\n"
      msg += "┃    (old cache, >24 hours)\n"
      msg += "┃\n"
      msg += "┃ ✅ Kept: *" + kept + "* files\n"
      msg += "┃    (recent files, <24 hours)\n"
      msg += "┃\n"
      msg += "┃ 🔒 Protected: *" + important + "* files\n"
      msg += "┃    (creds, keys, sessions)\n"
      msg += "┃\n"
      msg += "╰┈┈⬡\n\n"
      msg += "✅ Cache lama dibersihkan!\n"
      msg += "✅ File penting tetap aman!\n"
      msg += "✅ Bot tetap connected!\n\n"
      msg += "> No restart needed!"
      
      return m.reply(msg)
      
    } catch (error) {
      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })
      
      return m.reply(`❌ *ERROR*\n\n> ${error.message}`)
    }
  }
}