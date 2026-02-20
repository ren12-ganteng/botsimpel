import fs from "fs"

const AFK_FILE = "./data/afk.json"

if (!fs.existsSync("./data")) {
  fs.mkdirSync("./data", { recursive: true })
}

function loadAFK() {
  if (!fs.existsSync(AFK_FILE)) {
    fs.writeFileSync(AFK_FILE, JSON.stringify({}))
    return {}
  }
  return JSON.parse(fs.readFileSync(AFK_FILE, 'utf-8'))
}

function saveAFK(data) {
  fs.writeFileSync(AFK_FILE, JSON.stringify(data, null, 2))
}

export default {
  command: ["afk"],
  
  async execute(m, { conn, args }) {
    const userId = m.key.participant || m.key.remoteJid
    const reason = args.join(" ") || "AFK"
    
    const afk = loadAFK()
    
    afk[userId] = {
      reason: reason,
      time: Date.now()
    }
    
    saveAFK(afk)

    await m.reply("💤 *AFK MODE ON*\n\nKamu sekarang AFK!\nAlasan: " + reason + "\n\nBot akan auto reply kalo ada yang mention/reply kamu.")
  }
}

// Export fungsi cek AFK
export function checkAFK(userId) {
  const afk = loadAFK()
  return afk[userId] || null
}

export function removeAFK(userId) {
  const afk = loadAFK()
  
  if (afk[userId]) {
    const data = afk[userId]
    delete afk[userId]
    saveAFK(afk)
    return data
  }
  
  return null
}
