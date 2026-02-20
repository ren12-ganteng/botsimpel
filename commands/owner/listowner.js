import config from "../../config.js"

export default {
  command: ["listowner", "ownerlist", "owners"],
  owner: true,
  
  async execute(m, { conn, args }) {
    if (!config.owner || config.owner.length === 0) {
      return m.reply("📋 Belum ada owner")
    }
    
    let msg = "*👑 OWNER LIST*\n\n"
    msg += "Total: " + config.owner.length + " owners\n\n"
    
    config.owner.forEach((owner, i) => {
      const num = owner.split('@')[0]
      msg += (i + 1) + ". @" + num + "\n"
    })
    
    await conn.sendMessage(m.chat, {
      text: msg,
      mentions: config.owner
    })
  }
}