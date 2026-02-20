import fs from "fs"
import config from "../../config.js"

const CATEGORIES = {
  owner: { icon: "👑", name: "Owner", desc: "Commands khusus owner" },
  download: { icon: "📥", name: "Downloader", desc: "Download dari berbagai platform" },
  media: { icon: "🎨", name: "Media Editor", desc: "Edit foto, video & audio" },
  group: { icon: "👥", name: "Group", desc: "Manage grup WhatsApp" },
  economy: { icon: "💰", name: "Economy", desc: "Sistem coin & limit" },
  game: { icon: "🎮", name: "Game", desc: "Main game seru" },
  rpg: { icon: "⚔️", name: "RPG", desc: "Role playing game" },
  info: { icon: "ℹ️", name: "Info", desc: "Informasi bot" },
  tools: { icon: "🛠️", name: "Tools", desc: "Berbagai tools" }
}

export default {
  command: ["allmenu", "allcmd", "listall"],
  
  async execute(m, { conn, args }) {
    let msg = "╭━━━『 *ALL COMMANDS* 』\n"
    msg += "┃\n"
    msg += "┃ 🤖 " + config.botName + "\n"
    msg += "┃ 📱 Prefix: " + config.prefix + "\n"
    msg += "┃\n"
    msg += "╰━━━━━━━━━━━━━━━\n\n"
    
    let totalCommands = 0
    
    for (const [key, cat] of Object.entries(CATEGORIES)) {
      const folderPath = "./commands/" + key
      
      if (!fs.existsSync(folderPath)) continue
      
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))
      
      if (files.length === 0) continue
      
      const commands = []
      
      for (const file of files) {
        try {
          const cmd = (await import(`./../${key}/${file}?update=${Date.now()}`)).default
          
          if (cmd?.command) {
            const cmdName = cmd.command[0]
            const ownerTag = cmd.owner ? " 👑" : ""
            const groupTag = cmd.group ? " 👥" : ""
            const adminTag = cmd.admin ? " 🔒" : ""
            
            commands.push({
              name: cmdName,
              tags: ownerTag + groupTag + adminTag
            })
          }
        } catch (err) {
          // Skip error files
        }
      }
      
      if (commands.length === 0) continue
      
      commands.sort((a, b) => a.name.localeCompare(b.name))
      
      msg += "╭━━━『 *" + cat.icon + " " + cat.name.toUpperCase() + "* 』\n"
      msg += "┃\n"
      
      commands.forEach((cmd, i) => {
        msg += "┃ " + (i + 1) + ". " + config.prefix + cmd.name + cmd.tags + "\n"
      })
      
      msg += "┃\n"
      msg += "╰━━━━━━━━━━━━━━━\n\n"
      
      totalCommands += commands.length
    }
    
    msg += "╭━━━『 *📊 STATISTICS* 』\n"
    msg += "┃\n"
    msg += "┃ 📂 Categories: " + Object.keys(CATEGORIES).length + "\n"
    msg += "┃ ⚡ Total Commands: " + totalCommands + "\n"
    msg += "┃ 👤 Owner: " + config.ownerName + "\n"
    msg += "┃\n"
    msg += "╰━━━━━━━━━━━━━━━\n\n"
    
    msg += "💡 *Usage:*\n"
    msg += config.prefix + "menu <category> - Lihat per kategori\n\n"
    
    msg += "🏷️ *Tags:*\n"
    msg += "👑 = Owner only\n"
    msg += "👥 = Group only\n"
    msg += "🔒 = Admin only"
    
    // Send with media if exists
    return sendAllMenuWithMedia(conn, m.chat, msg)
  }
}

async function sendAllMenuWithMedia(conn, chatId, text) {
  const mediaDir = "./media"
  
  if (!fs.existsSync(mediaDir)) {
    return await conn.sendMessage(chatId, { text: text })
  }
  
  // Cari image
  const imageFiles = fs.readdirSync(mediaDir).filter(f => 
    /\.(jpg|jpeg|png)$/i.test(f) && f.includes('allmenu')
  )
  
  if (imageFiles.length > 0) {
    const imagePath = mediaDir + "/" + imageFiles[0]
    
    try {
      const imageBuffer = fs.readFileSync(imagePath)
      
      await conn.sendMessage(chatId, {
        image: imageBuffer,
        caption: text
      })
      
      return
    } catch (err) {
      console.log("Image error:", err.message)
    }
  }
  
  // Fallback: Cari menu.jpg biasa
  const fallbackImage = fs.readdirSync(mediaDir).filter(f => 
    /\.(jpg|jpeg|png)$/i.test(f)
  )
  
  if (fallbackImage.length > 0) {
    const imagePath = mediaDir + "/" + fallbackImage[0]
    
    try {
      const imageBuffer = fs.readFileSync(imagePath)
      
      await conn.sendMessage(chatId, {
        image: imageBuffer,
        caption: text
      })
      
      return
    } catch (err) {
      console.log("Image error:", err.message)
    }
  }
  
  // Fallback text only
  return await conn.sendMessage(chatId, { text: text })
}