import fs from "fs"
import path from "path"
import config from "../config.js"

const CATEGORIES = {
  owner:    { icon: "👑", name: "Owner",       desc: "Commands khusus owner" },
  download: { icon: "📥", name: "Downloader",  desc: "Download dari berbagai platform" },
  media:    { icon: "🎨", name: "Media",        desc: "Edit foto, video & audio" },
  group:    { icon: "👥", name: "Group",        desc: "Manage grup WhatsApp" },
  economy:  { icon: "💰", name: "Economy",      desc: "Sistem coin & limit" },
  game:     { icon: "🎮", name: "Game",         desc: "Main game seru" },
  rpg:      { icon: "⚔️", name: "RPG",         desc: "Role playing game" },
  info:     { icon: "ℹ️", name: "Info",        desc: "Informasi bot" },
  tools:    { icon: "🛠️", name: "Tools",       desc: "Berbagai tools" },
  misc:     { icon: "📦", name: "Misc",         desc: "Lain-lain" }
}

// ============ HELPERS ============

function getCategoryCommands(category) {
  const folderPath = path.join('./commands', category)
  if (!fs.existsSync(folderPath)) return []

  const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))
  const commands = []

  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(folderPath, file), 'utf-8')
      const cmdMatch = content.match(/command:\s*\[([^\]]+)\]/)
      const ownerMatch = content.match(/owner:\s*true/)
      const groupMatch = content.match(/group:\s*true/)
      const adminMatch = content.match(/admin:\s*true/)

      if (cmdMatch) {
        const firstName = cmdMatch[1]
          .split(',')[0]
          .trim()
          .replace(/['"]/g, '')

        commands.push({
          name: firstName,
          owner: !!ownerMatch,
          group: !!groupMatch,
          admin: !!adminMatch
        })
      }
    } catch (e) {}
  }

  return commands.sort((a, b) => a.name.localeCompare(b.name))
}

function getTotalCommands() {
  let total = 0
  for (const cat of Object.keys(CATEGORIES)) {
    const fp = path.join('./commands', cat)
    if (fs.existsSync(fp)) {
      total += fs.readdirSync(fp).filter(f => f.endsWith('.js')).length
    }
  }
  return total
}

// Cari media untuk category tertentu
// Urutan: media/<cat>.jpg → media/<cat>.png → media/<cat>.mp4 → media/menu.jpg → media/menu.png → null
function findMedia(category) {
  const mediaDir = './media'
  if (!fs.existsSync(mediaDir)) return { image: null, video: null, audio: null }

  const files = fs.readdirSync(mediaDir)

  const findFile = (names, exts) => {
    for (const name of names) {
      for (const ext of exts) {
        const found = files.find(f => f.toLowerCase() === `${name}.${ext}`)
        if (found) return path.join(mediaDir, found)
      }
    }
    return null
  }

  const imageExts = ['jpg', 'jpeg', 'png', 'webp']
  const videoExts = ['mp4', 'mkv', 'mov']
  const audioExts = ['mp3', 'm4a', 'ogg', 'wav']

  // Cari image: category spesifik dulu, fallback ke menu/default
  const image = findFile([category, 'menu', 'default'], imageExts)
  const video = !image ? findFile([category, 'menu', 'default'], videoExts) : null
  const audio = findFile([category + '-audio', category, 'menu', 'default'], audioExts)

  return { image, video, audio }
}

// Kirim media + text + audio (terpisah)
async function sendWithMedia(conn, chatId, text, category, quotedMsg = null) {
  const media = findMedia(category)

  const msgOptions = quotedMsg ? { quoted: quotedMsg } : {}

  try {
    // Priority 1: Image + caption
    if (media.image) {
      await conn.sendMessage(chatId, {
        image: fs.readFileSync(media.image),
        caption: text
      }, msgOptions)
    }
    // Priority 2: Video + caption
    else if (media.video) {
      await conn.sendMessage(chatId, {
        video: fs.readFileSync(media.video),
        caption: text
      }, msgOptions)
    }
    // Priority 3: Text only
    else {
      await conn.sendMessage(chatId, { text }, msgOptions)
    }

    // Kirim audio terpisah (kalo ada)
    if (media.audio) {
      await conn.sendMessage(chatId, {
        audio: fs.readFileSync(media.audio),
        mimetype: 'audio/mp4',
        ptt: false
      })
    }

  } catch (err) {
    // Fallback text only
    await conn.sendMessage(chatId, { text }, msgOptions)
  }
}

// ============ BUILD MESSAGES ============

function buildMainMenu() {
  const p = config.prefix

  let msg = `╭━━━『 *${config.botName.toUpperCase()}* 』\n`
  msg += `┃\n`
  msg += `┃ 👋 Halo! Selamat datang\n`
  msg += `┃ 🤖 ${config.botName} WhatsApp Bot\n`
  msg += `┃\n`
  msg += `╰━━━━━━━━━━━━━━━\n\n`

  msg += `╭━━━『 *📂 CATEGORIES* 』\n`
  msg += `┃\n`

  for (const [key, cat] of Object.entries(CATEGORIES)) {
    const fp = path.join('./commands', key)
    if (!fs.existsSync(fp)) continue

    const count = fs.readdirSync(fp).filter(f => f.endsWith('.js')).length
    if (count === 0) continue

    msg += `┃ ${cat.icon} *${cat.name}*\n`
    msg += `┃ ${cat.desc}\n`
    msg += `┃ ${p}menu ${key} ┊ ${count} cmd\n`
    msg += `┃\n`
  }

  msg += `╰━━━━━━━━━━━━━━━\n\n`

  msg += `╭━━━『 *ℹ️ INFO* 』\n`
  msg += `┃\n`
  msg += `┃ 📱 Prefix: ${p}\n`
  msg += `┃ 🤖 Mode: ${config.mode}\n`
  msg += `┃ 👤 Owner: ${config.ownerName}\n`
  msg += `┃ 📊 Total: ${getTotalCommands()} commands\n`
  msg += `┃\n`
  msg += `╰━━━━━━━━━━━━━━━\n\n`

  msg += `💡 *Ketik:*\n`
  msg += `${p}menu <kategori> - Detail kategori\n`
  msg += `${p}allmenu - Semua command\n\n`
  msg += `🏷️ *Tags:* 👑 Owner · 👥 Group · 🔒 Admin`

  return msg
}

function buildCategoryMenu(category) {
  const cat = CATEGORIES[category]
  const commands = getCategoryCommands(category)
  const p = config.prefix

  if (commands.length === 0) {
    return `❌ Kategori *${category}* kosong!`
  }

  let msg = `╭━━━『 *${cat.icon} ${cat.name.toUpperCase()}* 』\n`
  msg += `┃\n`
  msg += `┃ ${cat.desc}\n`
  msg += `┃ 📊 Total: ${commands.length} commands\n`
  msg += `┃\n`

  commands.forEach((cmd, i) => {
    const tags = (cmd.owner ? ' 👑' : '') + (cmd.group ? ' 👥' : '') + (cmd.admin ? ' 🔒' : '')
    msg += `┃ ${i + 1}. ${p}${cmd.name}${tags}\n`
  })

  msg += `┃\n`
  msg += `╰━━━━━━━━━━━━━━━\n\n`
  msg += `🏷️ *Tags:* 👑 Owner · 👥 Group · 🔒 Admin\n`
  msg += `🔙 ${p}menu - Kembali ke main menu`

  return msg
}

function buildAllMenu() {
  const p = config.prefix

  let msg = `╭━━━『 *ALL COMMANDS* 』\n`
  msg += `┃\n`
  msg += `┃ 🤖 ${config.botName}\n`
  msg += `┃ 📊 Total: ${getTotalCommands()} commands\n`
  msg += `┃\n`
  msg += `╰━━━━━━━━━━━━━━━\n\n`

  for (const [key, cat] of Object.entries(CATEGORIES)) {
    const commands = getCategoryCommands(key)
    if (commands.length === 0) continue

    msg += `╭━━━『 *${cat.icon} ${cat.name.toUpperCase()}* 』\n`
    msg += `┃\n`

    commands.forEach((cmd, i) => {
      const tags = (cmd.owner ? ' 👑' : '') + (cmd.group ? ' 👥' : '') + (cmd.admin ? ' 🔒' : '')
      msg += `┃ ${i + 1}. ${p}${cmd.name}${tags}\n`
    })

    msg += `┃\n`
    msg += `╰━━━━━━━━━━━━━━━\n\n`
  }

  msg += `🏷️ *Tags:* 👑 Owner · 👥 Group · 🔒 Admin`

  return msg
}

// ============ EXPORT ============

export default {
  command: ["menu", "help", "allmenu", "allcmd"],

  async execute(m, { conn, args }) {
    const input = args[0]?.toLowerCase()

    // .allmenu / .allcmd → show semua command
    const cmdName = m.text?.slice(config.prefix.length).trim().split(' ')[0]?.toLowerCase()
    if (cmdName === 'allmenu' || cmdName === 'allcmd' || input === 'all') {
      const text = buildAllMenu()
      return await sendWithMedia(conn, m.chat, text, 'allmenu', m)
    }

    // .menu <category> → show category
    if (input && CATEGORIES[input]) {
      const text = buildCategoryMenu(input)
      return await sendWithMedia(conn, m.chat, text, input, m)
    }

    // .menu → main menu
    const text = buildMainMenu()
    return await sendWithMedia(conn, m.chat, text, 'menu', m)
  }
}
