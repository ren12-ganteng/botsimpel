import {
  makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason,
  Browsers
} from "@whiskeysockets/baileys"

import fs from "fs"
import Pino from "pino"
import config from "./config.js"
import qrcode from "qrcode-terminal"
import readline from "readline"

import { logInfo, logError, logCommand, logEvent } from "./lib/logger.js"
import "./lib/backup.js"
import { trackCommand, trackError } from "./lib/metrics.js"
import { checkRateLimit } from "./lib/ratelimit.js"
import { getUser, useLimit, addLimit, hasUnlimitedLimit as economyUnlimited } from "./lib/economy.js"
import { isRegistered, incrementCommand } from "./lib/registration.js"
import { isPremium as checkPremiumExpiry } from "./lib/premium-expiry.js"

let commands = {}
let isReloading = false

global.wizardState = {}

let isMuted, checkAFK, removeAFK

function hasUnlimitedLimit(userId) {
  return config.owner.includes(userId) || checkPremiumExpiry(userId)
}

async function loadFromDir(dir, commandsObj) {
  if (!fs.existsSync(dir)) return
  
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'))
  
  for (const file of files) {
    try {
      const filePath = dir + "/" + file
      const cmd = (await import(`./${filePath}?update=${Date.now()}`)).default
      
      if (!cmd?.command) continue

      for (const name of cmd.command) {
        commandsObj[name] = cmd
      }
      
      if (file === 'mute.js') {
        const muteModule = await import(`./${filePath}?update=${Date.now()}`)
        isMuted = muteModule.isMuted
      }
      
      if (file === 'afk.js') {
        const afkModule = await import(`./${filePath}?update=${Date.now()}`)
        checkAFK = afkModule.checkAFK
        removeAFK = afkModule.removeAFK
      }
      
    } catch (err) {
      console.log(`❌ Error loading ${file}:`, err.message)
    }
  }
}

async function loadCommands() {
  if (isReloading) return
  isReloading = true
  
  const newCommands = {}
  
  await loadFromDir("./commands", newCommands)
  
  const items = fs.readdirSync("./commands")
  
  for (const item of items) {
    const itemPath = "./commands/" + item
    
    if (fs.statSync(itemPath).isDirectory()) {
      await loadFromDir(itemPath, newCommands)
    }
  }
  
  commands = newCommands
  console.log(`✅ Loaded ${Object.keys(commands).length} commands`)
  
  setTimeout(() => {
    isReloading = false
  }, 3000)
}

await loadCommands()

logEvent("BOT_STARTED")
logInfo("Bot initialized with " + Object.keys(commands).length + " commands")

let reloadTimeout = null

function watchFolder(folder) {
  if (!fs.existsSync(folder)) return
  
  fs.watch(folder, async (eventType, filename) => {
    if (filename && filename.endsWith('.js')) {
      console.log(`🔄 Change detected: ${filename}`)
      
      clearTimeout(reloadTimeout)
      reloadTimeout = setTimeout(async () => {
        console.log("📦 Reloading commands...")
        await loadCommands()
      }, 2000)
    }
  })
}

watchFolder('./commands')

const folders = fs.readdirSync("./commands").filter(f => {
  const path = "./commands/" + f
  return fs.statSync(path).isDirectory()
})

for (const folder of folders) {
  watchFolder('./commands/' + folder)
}

let sock = null
let retryCount = 0
const MAX_RETRY = 5

async function connectToWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState("./session")
  const { version } = await fetchLatestBaileysVersion()

  sock = makeWASocket({
    version,
    auth: state,
    logger: Pino({ level: "silent" }),
    browser: Browsers.ubuntu("Chrome"),
    printQRInTerminal: false,
    syncFullHistory: false,
    markOnlineOnConnect: false
  })

  sock.ev.on("creds.update", saveCreds)

// PAIRING CODE - TAMBAH INI
if (!sock.authState.creds.registered) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  })
  
  const question = (text) => new Promise((resolve) => rl.question(text, resolve))
  
  console.log("\n🔐 PAIRING CODE MODE\n")
  const phoneNumber = await question("📱 Enter phone number (628xxx): ")
  
  rl.close()
  
  const code = await sock.requestPairingCode(phoneNumber.trim())
  console.log("\n✅ PAIRING CODE: " + code + "\n")
  console.log("📱 Enter this code in WhatsApp: Linked Devices > Link Device")
}

sock.ev.on("connection.update", async (update) => {
  // ... rest
})

  sock.ev.on("connection.update", async (update) => {
    const { connection, qr, lastDisconnect } = update

    if (qr) {
      console.log("\n🔐 Scan QR Code:\n")
      qrcode.generate(qr, { small: true })
    }

    if (connection === "close") {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      
      console.log("❌ Connection closed:", lastDisconnect?.error?.output?.statusCode)
      
      if (shouldReconnect) {
        if (retryCount < MAX_RETRY) {
          retryCount++
          console.log(`🔄 Reconnecting... (${retryCount}/${MAX_RETRY})`)
          
          await new Promise(resolve => setTimeout(resolve, 5000))
          connectToWhatsApp()
        } else {
          console.log("❌ Max retry reached.")
          process.exit(1)
        }
      } else {
        console.log("❌ Logged out.")
        process.exit(0)
      }
    }

    if (connection === "open") {
      console.log("✅ Bot connected!")
      logEvent("BOT_CONNECTED")
      retryCount = 0
    }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0]
    if (!m.message) return
    if (m.key.remoteJid === "status@broadcast") return

    // SKIP OLD MESSAGES (5 minutes)
    const messageTimestamp = m.messageTimestamp
    const now = Math.floor(Date.now() / 1000)
    const messageAge = now - messageTimestamp
    
    if (messageAge > 300) {
      console.log(`⏭️ Skip old: ${Math.floor(messageAge / 60)} min`)
      return
    }

    const from = m.key.remoteJid
    const isGroup = from.endsWith("@g.us")

    const text =
      m.message.conversation ||
      m.message.extendedTextMessage?.text ||
      ""

    const senderJid = m.key.participant || m.key.remoteJid
    const isOwner = config.owner.includes(senderJid)
    // DEBUG LOG - TAMBAH INI
   // console.log(`📨 From: ${from.substring(0, 20)}...`)
   // console.log(`📊 Mode: ${config.mode}`)
    //console.log(`👥 Group: ${isGroup}`)
   // if (isGroup) {
   // console.log(`✅ Allowed: ${config.allowedGroups.includes(from)}`)
//}
    //console.log(`👑 Owner: ${isOwner}`)
// SAMPAI SINI
    m.chat = from
    m.text = text
    m.reply = (t) => sock.sendMessage(from, { text: t }).catch(() => {})

    if (isGroup && !isOwner && isMuted) {
      if (isMuted(from, senderJid)) {
        try {
          await sock.sendMessage(from, { delete: m.key })
        } catch (err) {
          console.log("Delete error:", err.message)
        }
        return
      }
    }

    if (checkAFK) {
      const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
      const quotedParticipant = m.message?.extendedTextMessage?.contextInfo?.participant
      
      if (mentioned.length > 0 || quotedParticipant) {
        const targets = [...mentioned]
        if (quotedParticipant) targets.push(quotedParticipant)
        
        for (const target of targets) {
          const afkData = checkAFK(target)
          if (afkData) {
            const duration = Date.now() - afkData.time
            const minutes = Math.floor(duration / 60000)
            
            await sock.sendMessage(from, { 
              text: "💤 User sedang AFK\n\nAlasan: " + afkData.reason + "\nSejak: " + (minutes < 1 ? "Baru saja" : minutes + " menit yang lalu"),
              mentions: [target]
            }, { quoted: m })
            
            break
          }
        }
      }
    }

    if (removeAFK && text) {
      const afkData = checkAFK ? checkAFK(senderJid) : null
      if (afkData) {
        const removed = removeAFK(senderJid)
        if (removed) {
          const duration = Date.now() - removed.time
          const minutes = Math.floor(duration / 60000)
          
          await sock.sendMessage(from, { 
            text: "👋 Welcome back!\n\nAFK selama " + (minutes < 1 ? "<1 menit" : minutes + " menit")
          }, { quoted: m })
        }
      }
    }

    if (global.wizardState[from] && isOwner && text && !text.startsWith(config.prefix)) {
      try {
        const { handleWizard } = await import(`./handlers/wizard.js?update=${Date.now()}`)
        const handled = await handleWizard(m, sock, text)
        
        if (handled) return
      } catch (err) {
        console.log("Wizard error:", err.message)
        delete global.wizardState[from]
        return
      }
    }

    if (!text.startsWith(config.prefix)) {
      const gameStateFile = "./data/game-susunkata.json"
      
      if (fs.existsSync(gameStateFile)) {
        try {
          const gameState = JSON.parse(fs.readFileSync(gameStateFile, 'utf-8'))
          
          if (gameState[senderJid]) {
            const susunKataCmd = commands['susunkata'] || commands['sk']
            
            if (susunKataCmd) {
              const args = text.split(' ')
              await susunKataCmd.execute(m, { conn: sock, args })
              return
            }
          }
        } catch (err) {
          // Ignore
        }
      }
      
      return
    }
  if (!text.startsWith(config.prefix)) {
  // game handler
  return
}

// SELF MODE CHECK - TAMBAH INI
  if (!isOwner && config.mode === "self" && isGroup) {
  if (!config.allowedGroups.includes(from)) {
    return
  }
}

if (!isOwner && config.mode === "private" && isGroup) {
   return
}
// SAMPAI SINI

    const args = text.slice(config.prefix.length).trim().split(/ +/)
    const cmdName = args.shift()?.toLowerCase()
    const cmd = commands[cmdName]
    if (!cmd) return

    const freeCommands = [
  'register', 'daftar', 'reg',
  'balance', 'bal', 'coin', 'coins',
  'daily', 'claim',
  'menu', 'help', 'allmenu'
]

// OWNER BYPASS - Owner ga perlu daftar!
if (isOwner) {
  // Owner skip semua check, langsung execute
  logCommand(senderJid, cmdName, args, true)
  trackCommand(cmdName, senderJid, true)
  
  try {
    await cmd.execute(m, { conn: sock, args })
    logInfo("Command: " + cmdName + " by Owner")
  } catch (e) {
    console.log("Error:", e.message)
    m.reply("error")
  }
  
  return // STOP disini, ga lanjut ke check lain
}
    // REGISTRATION CHECK
  //  if (!isOwner && !freeCommands.includes(cmdName) && !isRegistered(senderJid)) {
  //    return m.reply("❌ *BELUM TERDAFTAR!*\n\n📝 Daftar dulu baru bisa pake bot\n\nKetik: .register <nama>\n\nContoh:\n.register Ren")
   // }

    // LIMIT CHECK
    if (!isOwner && !freeCommands.includes(cmdName)) {
      const userData = getUser(senderJid)
      
      if (!hasUnlimitedLimit(senderJid) && userData.limit <= 0) {
        return m.reply("❌ *LIMIT HABIS!*\n\n💎 Coin: " + userData.coins + "\n⚡ Limit: " + userData.limit + "\n\n*Dapetin coin:*\n.daily - 100 coins\n.susunkata - +20 coins\n\n*Beli limit:*\n.shop limit 5")
      }
      
      const used = useLimit(senderJid)
      if (!used) {
        return m.reply("❌ Limit habis!")
      }
    }

    // RATE LIMIT CHECK
    if (!isOwner && !freeCommands.includes(cmdName)) {
      const rateLimit = checkRateLimit(senderJid, cmdName)
      
      if (rateLimit.limited) {
        logCommand(senderJid, cmdName, args, false)
        
        if (!freeCommands.includes(cmdName) && !hasUnlimitedLimit(senderJid)) {
          addLimit(senderJid, 1)
        }
        
        return m.reply("🚫 Rate limit!\n\nRetry in " + rateLimit.retryAfter + "s\n(Limit dikembalikan)")
      }
    }

    // MODE CHECK
    if (!isOwner) {
      if (config.mode === "self") {
        if (isGroup && !config.allowedGroups.includes(from)) return
      }

      if (config.mode === "private" && isGroup) return
    }

    // GROUP CHECK
    if (cmd.group && !isGroup) {
      if (!freeCommands.includes(cmdName) && !hasUnlimitedLimit(senderJid)) {
        addLimit(senderJid, 1)
      }
      return m.reply("khusus grup\n(Limit dikembalikan)")
    }

    // ADMIN CHECK
    if (cmd.admin) {
      if (!isGroup) {
        if (!freeCommands.includes(cmdName) && !hasUnlimitedLimit(senderJid)) {
          addLimit(senderJid, 1)
        }
        return m.reply("khusus grup\n(Limit dikembalikan)")
      }

      try {
        const meta = await sock.groupMetadata(from)
        const admins = meta.participants.filter(p => p.admin).map(p => p.id)

        if (!admins.includes(senderJid)) {
          if (!freeCommands.includes(cmdName) && !hasUnlimitedLimit(senderJid)) {
            addLimit(senderJid, 1)
          }
          return m.reply("lu bukan admin\n(Limit dikembalikan)")
        }

        m.metadata = meta
      } catch (err) {
        if (!freeCommands.includes(cmdName) && !hasUnlimitedLimit(senderJid)) {
          addLimit(senderJid, 1)
        }
        return m.reply("Error cek admin\n(Limit dikembalikan)")
      }
    }

    // OWNER CHECK
    if (cmd.owner && !isOwner) {
      if (!freeCommands.includes(cmdName) && !hasUnlimitedLimit(senderJid)) {
        addLimit(senderJid, 1)
      }
      return m.reply("owner only\n(Limit dikembalikan)")
    }

    // LOG & TRACK
    logCommand(senderJid, cmdName, args, true)
    trackCommand(cmdName, senderJid, true)

    // EXECUTE COMMAND
    try {
      await cmd.execute(m, { conn: sock, args })
      
      logInfo("Command: " + cmdName + " by " + senderJid.split('@')[0])
      
      // INCREMENT USER ACTIVITY
      if (isRegistered(senderJid)) {
        incrementCommand(senderJid)
      }
      
    } catch (e) {
      console.log("Error:", e.message)
      
      logError("Command: " + cmdName, e)
      trackError(e, { command: cmdName, user: senderJid })
      trackCommand(cmdName, senderJid, false)
      
      if (!isOwner && !freeCommands.includes(cmdName) && !hasUnlimitedLimit(senderJid)) {
        addLimit(senderJid, 1)
        m.reply("error\n(Limit dikembalikan)")
      } else {
        m.reply("error")
      }
    }
  })
}

connectToWhatsApp()
