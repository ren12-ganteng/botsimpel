import fs from "fs"
import config from "../../config.js"
import { fileTypeFromBuffer } from "file-type"

const CATEGORIES = {
  owner: { icon: "👑", name: "Owner", desc: "Commands khusus owner" },
  download: { icon: "📥", name: "Downloader", desc: "Download dari berbagai platform(soon)" },
  media: { icon: "🎨", name: "Media Editor", desc: "Edit foto, video & audio" },
  group: { icon: "👥", name: "Group", desc: "khusus group/grup" },
  economy: { icon: "💰", name: "Economy", desc: "Sistem coin & limit" },
  game: { icon: "🎮", name: "Game", desc: "Main game seru" },
  rpg: { icon: "⚔️", name: "RPG", desc: "Role playing game(coming soon)" },
  info: { icon: "ℹ️", name: "Info", desc: "Informasi bot" },
  tools: { icon: "🛠️", name: "Tools", desc: "Berbagai tools" }
}

export default {
  command: ["menu", "help"],
  
  async execute(m, { conn, args }) {
    const category = args[0]?.toLowerCase()
    
    // Show specific category
    if (category && CATEGORIES[category]) {
      const folderPath = "./commands/" + category
      
      if (!fs.existsSync(folderPath)) {
        return m.reply("❌ Kategori ga ada!")
      }
      
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))
      
      let msg = "╭━━━『 *" + CATEGORIES[category].name.toUpperCase() + "* 』\n"
      msg += "┃\n"
      msg += "┃ " + CATEGORIES[category].icon + " " + CATEGORIES[category].desc + "\n"
      msg += "┃\n"
      
      const commands = []
      
      for (const file of files) {
        try {
          const cmd = (await import(`./../${category}/${file}?update=${Date.now()}`)).default
          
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
      
      commands.sort((a, b) => a.name.localeCompare(b.name))
      
      commands.forEach((cmd, i) => {
        msg += "┃ " + (i + 1) + ". " + config.prefix + cmd.name + cmd.tags + "\n"
      })
      
      msg += "┃\n"
      msg += "╰━━━━━━━━━━━━━━━\n\n"
      msg += "*Total:* " + commands.length + " commands"
      
      return sendMenuWithMedia(conn, m.chat, msg, category)
    }
    
    // Show all categories
    let msg = "╭━━━『 *" + config.botName.toUpperCase() + "* 』\n"
    msg += "┃\n"
    msg += "┃ Halo! Selamat datang di\n"
    msg += "┃ " + config.botName + " WhatsApp Bot\n"
    msg += "┃\n"
    msg += "╰━━━━━━━━━━━━━━━\n\n"
    
    msg += "╭━━━『 *📂 CATEGORIES* 』\n"
    msg += "┃\n"
    
    for (const [key, cat] of Object.entries(CATEGORIES)) {
      const folderPath = "./commands/" + key
      
      if (fs.existsSync(folderPath)) {
        const count = fs.readdirSync(folderPath).filter(f => f.endsWith('.js')).length
        msg += "┃ " + cat.icon + " *" + cat.name + "*\n"
        msg += "┃ " + cat.desc + "\n"
        msg += "┃ " + config.prefix + "menu " + key + " (" + count + " cmd)\n"
        msg += "┃\n"
      }
    }
    
    msg += "╰━━━━━━━━━━━━━━━\n\n"
    
    msg += "╭━━━『 *ℹ️ BOT INFO* 』\n"
    msg += "┃\n"
    msg += "┃ 📱 Prefix: " + config.prefix + "\n"
    msg += "┃ 🤖 Mode: " + config.mode + "\n"
    msg += "┃ 👤 Owner: " + config.ownerName + "\n"
    msg += "┃ 📊 Total: " + getTotalCommands() + " commands\n"
    msg += "┃\n"
    msg += "╰━━━━━━━━━━━━━━━\n\n"
    
    msg += "💡 *Usage:*\n"
    msg += config.prefix + "menu <category>\n\n"
    msg += "📝 *Example:*\n"
    msg += config.prefix + "menu download\n"
    msg += config.prefix + "menu owner"
    
    return sendMenuWithMedia(conn, m.chat, msg, "main")
  }
}

async function sendMenuWithMedia(conn, chatId, text, type) {
  const mediaDir = "./media"
  
  if (!fs.existsSync(mediaDir)) {
    return await conn.sendMessage(chatId, { text: text })
  }
  
  // Cari file image (jpg, png, jpeg)
  const imageFiles = fs.readdirSync(mediaDir).filter(f => 
    /\.(jpg|jpeg|png)$/i.test(f)
  )
  
  if (imageFiles.length > 0) {
    const imagePath = mediaDir + "/" + imageFiles[0]
    
    try {
      const imageBuffer = fs.readFileSync(imagePath)
      
      await conn.sendMessage(chatId, {
        image: imageBuffer,
        caption: text
      })
      
      // Cari & kirim audio
      const audioFiles = fs.readdirSync(mediaDir).filter(f => 
        /\.(mp3|m4a|ogg|wav)$/i.test(f)
      )
      
      if (audioFiles.length > 0) {
        const audioPath = mediaDir + "/" + audioFiles[0]
        
        try {
          const audioBuffer = fs.readFileSync(audioPath)
          
          await conn.sendMessage(chatId, {
            audio: audioBuffer,
            mimetype: 'audio/mp4',
            ptt: false
          })
        } catch (err) {
          console.log("Audio error:", err.message)
        }
      }
      
      return
    } catch (err) {
      console.log("Image error:", err.message)
    }
  }
  
  // Cari video (mp4, mkv, avi)
  const videoFiles = fs.readdirSync(mediaDir).filter(f => 
    /\.(mp4|mkv|avi|mov)$/i.test(f)
  )
  
  if (videoFiles.length > 0) {
    const videoPath = mediaDir + "/" + videoFiles[0]
    
    try {
      const videoBuffer = fs.readFileSync(videoPath)
      
      await conn.sendMessage(chatId, {
        video: videoBuffer,
        caption: text
      })
      
      // Cari & kirim audio
      const audioFiles = fs.readdirSync(mediaDir).filter(f => 
        /\.(mp3|m4a|ogg|wav)$/i.test(f)
      )
      
      if (audioFiles.length > 0) {
        const audioPath = mediaDir + "/" + audioFiles[0]
        
        try {
          const audioBuffer = fs.readFileSync(audioPath)
          
          await conn.sendMessage(chatId, {
            audio: audioBuffer,
            mimetype: 'audio/mp4',
            ptt: false
          })
        } catch (err) {
          console.log("Audio error:", err.message)
        }
      }
      
      return
    } catch (err) {
      console.log("Video error:", err.message)
    }
  }
  
  // Audio only
  const audioFiles = fs.readdirSync(mediaDir).filter(f => 
    /\.(mp3|m4a|ogg|wav)$/i.test(f)
  )
  
  if (audioFiles.length > 0) {
    const audioPath = mediaDir + "/" + audioFiles[0]
    
    try {
      await conn.sendMessage(chatId, { text: text })
      
      const audioBuffer = fs.readFileSync(audioPath)
      
      await conn.sendMessage(chatId, {
        audio: audioBuffer,
        mimetype: 'audio/mp4',
        ptt: false
      })
      
      return
    } catch (err) {
      console.log("Audio error:", err.message)
    }
  }
  
  // Fallback text only
  return await conn.sendMessage(chatId, { text: text })
}

function getTotalCommands() {
  let total = 0
  
  for (const key of Object.keys(CATEGORIES)) {
    const folderPath = "./commands/" + key
    
    if (fs.existsSync(folderPath)) {
      total += fs.readdirSync(folderPath).filter(f => f.endsWith('.js')).length
    }
  }
  
  return total
}