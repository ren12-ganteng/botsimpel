import fs from "fs"

export default {
  command: ["fixpremium", "migratepremium"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const premiumFile = "./data/premium.json"
    
    if (!fs.existsSync(premiumFile)) {
      return m.reply("❌ File premium.json tidak ada!")
    }
    
    let data = JSON.parse(fs.readFileSync(premiumFile, 'utf-8'))
    
    // Check if it's array (old format)
    if (Array.isArray(data)) {
      let msg = "*🔄 MIGRATION NEEDED!*\n\n"
      msg += "❌ Premium format lama terdeteksi!\n"
      msg += "📋 Old data (array): " + JSON.stringify(data) + "\n\n"
      
      if (args[0] === "confirm") {
        // Migrate to new format
        const newData = {}
        
        // Convert array to object with default 30 days
        for (const userId of data) {
          if (typeof userId === 'string' && userId.length > 0) {
            const now = Date.now()
            const thirtyDays = 30 * 24 * 60 * 60 * 1000
            
            newData[userId] = {
              addedAt: now,
              expiry: now + thirtyDays,
              duration: thirtyDays
            }
          }
        }
        
        // Backup old file
        fs.writeFileSync(premiumFile + ".backup", JSON.stringify(data))
        
        // Save new format
        fs.writeFileSync(premiumFile, JSON.stringify(newData, null, 2))
        
        let result = "✅ *MIGRATION SUCCESS!*\n\n"
        result += "📁 Backup: premium.json.backup\n"
        result += "📝 New format: premium.json\n"
        result += "👥 Migrated: " + Object.keys(newData).length + " users\n\n"
        result += "⏰ Default: 30 hari dari sekarang\n\n"
        result += "🔄 Restart bot:\npm2 restart bot"
        
        return m.reply(result)
      }
      
      msg += "⚠️ *Action:*\n"
      msg += "Konfirm migrasi: .fixpremium confirm\n\n"
      msg += "Data akan diconvert ke format baru dengan expiry 30 hari"
      
      return m.reply(msg)
    }
    
    // Already new format (object)
    let msg = "✅ *FORMAT CORRECT!*\n\n"
    msg += "📝 Premium sudah pake format baru (object)\n"
    msg += "👥 Total users: " + Object.keys(data).length + "\n\n"
    
    for (const [user, info] of Object.entries(data)) {
      const expiry = new Date(info.expiry)
      const timeLeft = info.expiry - Date.now()
      const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24))
      
      msg += "• " + user + "\n"
      msg += "  ⏰ " + days + " hari\n"
      msg += "  📆 " + expiry.toLocaleDateString() + "\n\n"
    }
    
    return m.reply(msg)
  }
}