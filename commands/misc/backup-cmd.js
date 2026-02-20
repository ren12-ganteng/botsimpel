import { createBackup, listBackups, cleanOldBackups } from "../../lib/backup.js"

export default {
  command: ["backup", "createbackup"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const action = args[0]?.toLowerCase()
    
    if (action === "list") {
      const backups = listBackups()
      
      if (backups.length === 0) {
        return m.reply("📦 Belum ada backup")
      }
      
      let msg = "*📦 BACKUP LIST*\n\n"
      backups.forEach((b, i) => {
        msg += (i + 1) + ". " + b.name + "\n"
        msg += "   Size: " + b.size + "\n"
        msg += "   Date: " + new Date(b.date).toLocaleString('id-ID') + "\n\n"
      })
      
      return m.reply(msg)
    }
    
    if (action === "clean") {
      const deleted = cleanOldBackups(7)
      return m.reply("🗑️ Cleaned " + deleted + " old backups (>7 days)")
    }
    
    await m.reply("📦 Creating backup...")
    
    try {
      const result = await createBackup()
      
      if (result.success) {
        return m.reply("✅ Backup created!\n\nFile: " + result.file + "\nSize: " + result.size + "\n\nLocation: ./backups/")
      } else {
        return m.reply("❌ Backup failed!\n\n" + result.error)
      }
    } catch (error) {
      return m.reply("❌ Error: " + error.message)
    }
  }
}
