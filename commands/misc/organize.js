import fs from "fs"
import path from "path"

const CATEGORIES = {
  owner: [
    "addowner.js", "delowner.js", "listowner.js",
    "addgroup.js", "delgroup.js", "listgroup.js",
    "addprem.js", "delprem.js", "listprem.js",
    "addlimit.js", "addcoins.js",
    "setmode.js", "mode.js",
    "restart.js", "backup.js",
    "addcmd.js", "newcmd.js", "delcmd.js", "listcmd.js", "template.js",
    "cleanup.js", "stats.js"
  ],
  
  download: [
    "tiktok.js", "ttlive.js", "ttmp3.js", "ttslide.js",
    "igdl.js", "igstory.js",
    "fbdl.js", "videy.js",
    "play.js", "spotify.js",
    "pinterest.js", "aio.js"
  ],
  
  media: [
    "stiker.js", "steal.js", "swm.js",
    "toimg.js", "tovid.js",
    "brat.js", "brathd.js", "bratvid.js",
    "qc.js", "iqc.js",
    "blur.js", "hd.js",
    "ss.js", "fakestory.js"
  ],
  
  group: [
    "add.js", "kick.js",
    "gcopen.js", "gcclose.js",
    "hidetag.js", "tagall.js", "tagme.js",
    "mute.js", "unmute.js",
    "welcome.js"
  ],
  
  economy: [
    "balance.js", "daily.js",
    "shop.js", "transfer.js",
    "leaderboard.js", "buylimit.js"
  ],
  
  game: [
    "susunkata.js",
    "apakah.js", "akankah.js"
  ],
  
  rpg: [
    "rpgstart.js", "profile.js",
    "hunt.js", "heal.js",
    "rpgshop.js", "use.js",
    "rpglb.js"
  ],
  
  info: [
    "menu.js", "setmenu.js",
    "ping.js", "owner.js",
    "myid.js", "cekid.js",
    "struktur.js", "howcoin.js"
  ],
  
  tools: [
    "ai.js",
    "afk.js",
    "checktmp.js", "cleartmp.js",
    "editfile.js", "creator.js", "cmdgen.js"
  ]
}

export default {
  command: ["organize", "sortcmd", "orgcmd"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const action = args[0]?.toLowerCase()
    
    if (action !== "confirm") {
      let msg = "*📁 ORGANIZE COMMANDS*\n\n"
      msg += "*Struktur baru:*\n"
      msg += "commands/\n"
      
      for (const [category, files] of Object.entries(CATEGORIES)) {
        msg += "├── " + category + "/ (" + files.length + " files)\n"
      }
      
      msg += "└── misc/ (sisanya)\n\n"
      
      msg += "*Categories:*\n"
      msg += "• owner - Owner commands\n"
      msg += "• download - Downloader\n"
      msg += "• media - Image/video processing\n"
      msg += "• group - Group management\n"
      msg += "• economy - Coin & limit\n"
      msg += "• game - Fun games\n"
      msg += "• rpg - RPG system\n"
      msg += "• info - Info commands\n"
      msg += "• tools - Utilities\n\n"
      
      msg += "*Konfirm:*\n.organize confirm"
      
      return m.reply(msg)
    }
    
    try {
      let moved = {}
      let errors = []
      
      // Create folders
      for (const category of Object.keys(CATEGORIES)) {
        const dir = "./commands/" + category
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true })
        }
        moved[category] = []
      }
      
      // Create misc folder
      const miscDir = "./commands/misc"
      if (!fs.existsSync(miscDir)) {
        fs.mkdirSync(miscDir, { recursive: true })
      }
      moved.misc = []
      
      // Move files
      const allFiles = fs.readdirSync("./commands").filter(f => 
        f.endsWith('.js') && 
        !fs.statSync("./commands/" + f).isDirectory()
      )
      
      for (const file of allFiles) {
        let categoryFound = false
        
        for (const [category, files] of Object.entries(CATEGORIES)) {
          if (files.includes(file)) {
            try {
              const oldPath = "./commands/" + file
              const newPath = "./commands/" + category + "/" + file
              
              fs.renameSync(oldPath, newPath)
              moved[category].push(file)
              categoryFound = true
              break
            } catch (err) {
              errors.push(file + ": " + err.message)
            }
          }
        }
        
        // Move to misc if not categorized
        if (!categoryFound) {
          try {
            const oldPath = "./commands/" + file
            const newPath = "./commands/misc/" + file
            
            fs.renameSync(oldPath, newPath)
            moved.misc.push(file)
          } catch (err) {
            errors.push(file + ": " + err.message)
          }
        }
      }
      
      let result = "*✅ ORGANIZE COMPLETE!*\n\n"
      
      for (const [category, files] of Object.entries(moved)) {
        if (files.length > 0) {
          result += "*" + category + "/* (" + files.length + "):\n"
          files.slice(0, 5).forEach(f => result += "✅ " + f + "\n")
          if (files.length > 5) {
            result += "... +" + (files.length - 5) + " more\n"
          }
          result += "\n"
        }
      }
      
      if (errors.length > 0) {
        result += "*Errors:*\n"
        errors.forEach(e => result += "❌ " + e + "\n")
      }
      
      result += "\n⚠️ *IMPORTANT:*\n"
      result += "Restart bot biar commands ke-load:\n"
      result += "pm2 restart bot"
      
      return m.reply(result)
      
    } catch (error) {
      return m.reply("❌ Error: " + error.message)
    }
  }
}