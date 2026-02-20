import config from "../../config.js"

export default {
  command: ["listgroup", "listgc", "grouplist"],
  owner: true,
  
  async execute(m, { conn, args }) {
    if (!config.allowedGroups || config.allowedGroups.length === 0) {
      return m.reply("📋 Belum ada allowed groups")
    }
    
    let msg = "*📱 ALLOWED GROUPS*\n\n"
    msg += "Total: " + config.allowedGroups.length + " groups\n\n"
    
    for (let i = 0; i < config.allowedGroups.length; i++) {
      const groupId = config.allowedGroups[i]
      
      try {
        const meta = await conn.groupMetadata(groupId)
        msg += (i + 1) + ". " + meta.subject + "\n"
        msg += "   ID: " + groupId + "\n\n"
      } catch (err) {
        msg += (i + 1) + ". [Error fetch]\n"
        msg += "   ID: " + groupId + "\n\n"
      }
    }
    
    return m.reply(msg)
  }
}