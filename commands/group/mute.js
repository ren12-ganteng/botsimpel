import fs from "fs"

const MUTE_FILE = "./data/muted.json"

if (!fs.existsSync("./data")) {
  fs.mkdirSync("./data", { recursive: true })
}

function loadMuted() {
  if (!fs.existsSync(MUTE_FILE)) {
    fs.writeFileSync(MUTE_FILE, JSON.stringify({}))
    return {}
  }
  return JSON.parse(fs.readFileSync(MUTE_FILE, 'utf-8'))
}

function saveMuted(data) {
  fs.writeFileSync(MUTE_FILE, JSON.stringify(data, null, 2))
}

export default {
  command: ["mute", "tempmute"],
  admin: true,
  group: true,
  
  async execute(m, { conn, args }) {
    const groupId = m.chat
    
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted
    
    if (!target) {
      return m.reply("*🔇 MUTE MEMBER*\n\n*Cara pake:*\nReply pesan member + .mute <durasi>\natau\n.mute @mention <durasi>\n\n*Format durasi:*\n5m = 5 menit\n1h = 1 jam\n2d = 2 hari\npermanent = selamanya\n\n*Contoh:*\n.mute 30m\n.mute permanent\n.mute @user 1h")
    }

    const senderJid = m.key.participant || m.key.remoteJid
    if (target === senderJid) {
      return m.reply("❌ Ga bisa mute diri sendiri!")
    }

    // Parse durasi - ambil dari args yang bukan mention
    const durationArg = args.find(arg => !arg.startsWith("@"))?.toLowerCase()
    
    if (!durationArg) {
      return m.reply("❌ Kasih durasi!\n\nContoh:\n.mute 30m\n.mute 1h\n.mute permanent")
    }
    
    let duration = 0
    let isPermanent = false
    
    if (durationArg === "permanent" || durationArg === "perm") {
      isPermanent = true
    } else {
      const match = durationArg.match(/^(\d+)(m|h|d)$/)
      
      if (!match) {
        return m.reply("❌ Format durasi salah!\n\n*Contoh yang benar:*\n5m (5 menit)\n1h (1 jam)\n2d (2 hari)\npermanent\n\n*Yang salah:*\n5 menit ❌\n1 jam ❌\n2 hari ❌")
      }
      
      const value = parseInt(match[1])
      const unit = match[2]
      
      if (unit === "m") {
        duration = value * 60 * 1000
      } else if (unit === "h") {
        duration = value * 60 * 60 * 1000
      } else if (unit === "d") {
        duration = value * 24 * 60 * 60 * 1000
      }
    }

    const muted = loadMuted()
    
    if (!muted[groupId]) {
      muted[groupId] = {}
    }
    
    const now = Date.now()
    const until = isPermanent ? null : now + duration
    
    muted[groupId][target] = {
      until: until,
      permanent: isPermanent,
      by: senderJid,
      at: now
    }
    
    saveMuted(muted)

    let msg = "🔇 *MEMBER MUTED*\n\n"
    msg += "👤 User: @" + target.split("@")[0] + "\n"
    
    if (isPermanent) {
      msg += "⏰ Durasi: Permanent\n"
    } else {
      msg += "⏰ Durasi: " + durationArg + "\n"
      const untilDate = new Date(until)
      msg += "📅 Sampai: " + untilDate.toLocaleString("id-ID") + "\n"
    }
    
    msg += "\nPesan member ini akan otomatis dihapus!"

    await conn.sendMessage(groupId, {
      text: msg,
      mentions: [target]
    })
  }
}

export function isMuted(groupId, userId) {
  const muted = loadMuted()
  
  if (!muted[groupId] || !muted[groupId][userId]) {
    return false
  }
  
  const muteData = muted[groupId][userId]
  
  if (muteData.permanent) {
    return true
  }
  
  if (muteData.until && Date.now() < muteData.until) {
    return true
  }
  
  delete muted[groupId][userId]
  saveMuted(muted)
  
  return false
}

export function unmuteMember(groupId, userId) {
  const muted = loadMuted()
  
  if (muted[groupId] && muted[groupId][userId]) {
    delete muted[groupId][userId]
    saveMuted(muted)
    return true
  }
  
  return false
}