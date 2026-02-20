import fs from "fs"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

const CATEGORIES = [
  'menu', 'allmenu', 'owner', 'download', 'media',
  'group', 'economy', 'game', 'rpg', 'info', 'tools', 'misc'
]

const MEDIA_DIR = "./media"

function ensureMediaDir() {
  if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true })
  }
}

function getMediaStatus(category) {
  const base = `${MEDIA_DIR}/${category}`
  
  const image = ['jpg', 'jpeg', 'png', 'webp'].find(ext => fs.existsSync(`${base}.${ext}`))
  const video = !image && ['mp4', 'mkv', 'mov'].find(ext => fs.existsSync(`${base}.${ext}`))
  const audio = ['mp3', 'm4a', 'ogg'].find(ext => 
    fs.existsSync(`${base}-audio.${ext}`) || fs.existsSync(`${base}.${ext}`)
  )
  
  return {
    image: image ? `${base}.${image}` : null,
    video: video ? `${base}.${video}` : null,
    audio: audio 
      ? (fs.existsSync(`${base}-audio.${audio}`) ? `${base}-audio.${audio}` : `${base}.${audio}`)
      : null
  }
}

function formatSize(bytes) {
  return (bytes / 1024 / 1024).toFixed(2) + "MB"
}

async function downloadMedia(quotedMsg, type) {
  const stream = await downloadContentFromMessage(quotedMsg, type)
  let buffer = Buffer.from([])
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk])
  }
  return buffer
}

export default {
  command: ["setmenu", "gantimennu"],
  owner: true,

  async execute(m, { conn, args }) {
    ensureMediaDir()

    const mode = args[0]?.toLowerCase()
    const target = args[1]?.toLowerCase() || 'menu'
    const p = "."

    // ===== NO ARGS = HELP =====
    if (!mode) {
      let msg = "*🎨 SET MENU MEDIA*\n\n"
      msg += "*Format:*\n"
      msg += `${p}setmenu <tipe> [kategori]\n\n`
      msg += "*Tipe:*\n"
      msg += `• foto - Set foto\n`
      msg += `• video - Set video\n`
      msg += `• audio - Set audio\n`
      msg += `• hapus - Hapus media\n`
      msg += `• cek - Cek semua media\n\n`
      msg += "*Kategori (opsional):*\n"
      msg += CATEGORIES.join(", ") + "\n\n"
      msg += "*Contoh:*\n"
      msg += `${p}setmenu foto → set foto utama\n`
      msg += `${p}setmenu foto owner → set foto .menu owner\n`
      msg += `${p}setmenu audio download → set audio .menu download\n`
      msg += `${p}setmenu hapus owner → hapus semua media owner\n`
      msg += `${p}setmenu cek → cek semua media\n`
      msg += `${p}setmenu cek owner → cek media owner`
      return m.reply(msg)
    }

    // ===== CEK =====
    if (mode === "cek" || mode === "check" || mode === "status") {
      // Cek semua categories
      if (!args[1]) {
        let msg = "*📂 SEMUA MENU MEDIA*\n\n"
        
        for (const cat of CATEGORIES) {
          const status = getMediaStatus(cat)
          const hasAny = status.image || status.video || status.audio
          if (!hasAny) continue
          
          msg += `*${cat.toUpperCase()}:*\n`
          if (status.image) {
            msg += `  🖼️ Foto: ✅ ${formatSize(fs.statSync(status.image).size)}\n`
          }
          if (status.video) {
            msg += `  🎥 Video: ✅ ${formatSize(fs.statSync(status.video).size)}\n`
          }
          if (status.audio) {
            msg += `  🎵 Audio: ✅ ${formatSize(fs.statSync(status.audio).size)}\n`
          }
          msg += "\n"
        }
        
        if (msg === "*📂 SEMUA MENU MEDIA*\n\n") {
          msg += "❌ Belum ada media!\n\n"
          msg += `Upload dengan:\n`
          msg += `${p}setmenu foto → untuk menu utama\n`
          msg += `${p}setmenu foto owner → untuk menu owner`
        }
        
        return m.reply(msg)
      }

      // Cek specific category
      const cat = args[1]?.toLowerCase() || 'menu'
      const status = getMediaStatus(cat)
      
      let msg = `*📂 MEDIA: ${cat.toUpperCase()}*\n\n`
      msg += `🖼️ Foto: ${status.image ? '✅ ' + formatSize(fs.statSync(status.image).size) : '❌ Tidak ada'}\n`
      msg += `🎥 Video: ${status.video ? '✅ ' + formatSize(fs.statSync(status.video).size) : '❌ Tidak ada'}\n`
      msg += `🎵 Audio: ${status.audio ? '✅ ' + formatSize(fs.statSync(status.audio).size) : '❌ Tidak ada'}\n\n`
      msg += `📁 Path: ${MEDIA_DIR}/${cat}.*\n\n`
      
      if (!status.image && !status.video && !status.audio) {
        msg += `💡 Belum ada media!\n`
        msg += `Fallback ke: menu.jpg / menu.mp3`
      }
      
      return m.reply(msg)
    }

    // ===== HAPUS =====
    if (mode === "hapus" || mode === "delete" || mode === "del") {
      const cat = args[1]?.toLowerCase()
      const tipe = args[2]?.toLowerCase()
      
      if (!cat) {
        return m.reply(`❌ Format: ${p}setmenu hapus <kategori> [foto/video/audio]\n\nContoh:\n${p}setmenu hapus owner\n${p}setmenu hapus owner foto`)
      }
      
      const status = getMediaStatus(cat)
      let deleted = []
      
      const hapusByType = (type) => {
        const path = status[type]
        if (path && fs.existsSync(path)) {
          fs.unlinkSync(path)
          deleted.push(type)
        }
      }
      
      if (tipe === 'foto' || tipe === 'image') {
        hapusByType('image')
      } else if (tipe === 'video') {
        hapusByType('video')
      } else if (tipe === 'audio') {
        hapusByType('audio')
      } else {
        // Hapus semua
        hapusByType('image')
        hapusByType('video')
        hapusByType('audio')
      }
      
      if (deleted.length === 0) {
        return m.reply(`❌ Tidak ada media *${cat}* yang bisa dihapus!`)
      }
      
      return m.reply(`✅ *MEDIA DIHAPUS!*\n\n📂 Category: ${cat}\n🗑️ Dihapus: ${deleted.join(', ')}\n\nFallback ke menu.jpg / menu.mp3`)
    }

    // ===== SET FOTO =====
    if (mode === "foto" || mode === "image" || mode === "gambar") {
      const cat = CATEGORIES.includes(target) ? target : 'menu'
      const quoted = m.message?.extendedTextMessage?.contextInfo
      
      if (!quoted?.quotedMessage?.imageMessage) {
        return m.reply(`❌ Reply foto nya!\n\nContoh: reply foto → ${p}setmenu foto ${cat !== 'menu' ? cat : ''}`)
      }

      await m.reply(`⏳ Downloading foto untuk *${cat}*...`)

      try {
        const buffer = await downloadMedia(quoted.quotedMessage.imageMessage, 'image')
        const sizeMB = buffer.length / 1024 / 1024
        
        if (sizeMB > 10) {
          return m.reply(`❌ Foto terlalu besar! (${sizeMB.toFixed(2)}MB)\nMax: 10MB`)
        }

        // Hapus foto lama
        for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
          const old = `${MEDIA_DIR}/${cat}.${ext}`
          if (fs.existsSync(old)) fs.unlinkSync(old)
        }
        // Hapus video lama juga (prioritas foto)
        for (const ext of ['mp4', 'mkv', 'mov']) {
          const old = `${MEDIA_DIR}/${cat}.${ext}`
          if (fs.existsSync(old)) fs.unlinkSync(old)
        }

        fs.writeFileSync(`${MEDIA_DIR}/${cat}.jpg`, buffer)

        let msg = `✅ *FOTO DIUPDATE!*\n\n`
        msg += `📂 Category: *${cat}*\n`
        msg += `📊 Size: ${sizeMB.toFixed(2)}MB\n`
        msg += `📁 Path: media/${cat}.jpg\n\n`
        msg += cat === 'menu' 
          ? `💡 Dipakai sebagai fallback semua kategori!\n${p}menu buat cek`
          : `💡 Dipakai saat: ${p}menu ${cat}\n${p}menu ${cat} buat cek`

        return m.reply(msg)
      } catch (err) {
        return m.reply(`❌ Gagal download foto!\nError: ${err.message}`)
      }
    }

    // ===== SET VIDEO =====
    if (mode === "video" || mode === "vid") {
      const cat = CATEGORIES.includes(target) ? target : 'menu'
      const quoted = m.message?.extendedTextMessage?.contextInfo
      
      if (!quoted?.quotedMessage?.videoMessage) {
        return m.reply(`❌ Reply video nya!\n\nContoh: reply video → ${p}setmenu video ${cat !== 'menu' ? cat : ''}`)
      }

      await m.reply(`⏳ Downloading video untuk *${cat}*...`)

      try {
        const buffer = await downloadMedia(quoted.quotedMessage.videoMessage, 'video')
        const sizeMB = buffer.length / 1024 / 1024
        
        if (sizeMB > 50) {
          return m.reply(`❌ Video terlalu besar! (${sizeMB.toFixed(2)}MB)\nMax: 50MB`)
        }

        // Hapus video lama
        for (const ext of ['mp4', 'mkv', 'mov']) {
          const old = `${MEDIA_DIR}/${cat}.${ext}`
          if (fs.existsSync(old)) fs.unlinkSync(old)
        }

        fs.writeFileSync(`${MEDIA_DIR}/${cat}.mp4`, buffer)

        let msg = `✅ *VIDEO DIUPDATE!*\n\n`
        msg += `📂 Category: *${cat}*\n`
        msg += `📊 Size: ${sizeMB.toFixed(2)}MB\n`
        msg += `📁 Path: media/${cat}.mp4\n\n`
        msg += `⚠️ Video hanya dipakai jika tidak ada foto!\n\n`
        msg += cat === 'menu'
          ? `${p}menu buat cek`
          : `${p}menu ${cat} buat cek`

        return m.reply(msg)
      } catch (err) {
        return m.reply(`❌ Gagal download video!\nError: ${err.message}`)
      }
    }

    // ===== SET AUDIO =====
    if (mode === "audio" || mode === "sound" || mode === "musik") {
      const cat = CATEGORIES.includes(target) ? target : 'menu'
      const quoted = m.message?.extendedTextMessage?.contextInfo
      
      if (!quoted?.quotedMessage?.audioMessage) {
        return m.reply(`❌ Reply audio nya!\n\nContoh: reply audio → ${p}setmenu audio ${cat !== 'menu' ? cat : ''}`)
      }

      await m.reply(`⏳ Downloading audio untuk *${cat}*...`)

      try {
        const buffer = await downloadMedia(quoted.quotedMessage.audioMessage, 'audio')
        const sizeMB = buffer.length / 1024 / 1024
        
        if (sizeMB > 10) {
          return m.reply(`❌ Audio terlalu besar! (${sizeMB.toFixed(2)}MB)\nMax: 10MB`)
        }

        // Hapus audio lama
        for (const ext of ['mp3', 'm4a', 'ogg', 'wav']) {
          const old1 = `${MEDIA_DIR}/${cat}.${ext}`
          const old2 = `${MEDIA_DIR}/${cat}-audio.${ext}`
          if (fs.existsSync(old1)) fs.unlinkSync(old1)
          if (fs.existsSync(old2)) fs.unlinkSync(old2)
        }

        fs.writeFileSync(`${MEDIA_DIR}/${cat}.mp3`, buffer)

        let msg = `✅ *AUDIO DIUPDATE!*\n\n`
        msg += `📂 Category: *${cat}*\n`
        msg += `📊 Size: ${sizeMB.toFixed(2)}MB\n`
        msg += `📁 Path: media/${cat}.mp3\n\n`
        msg += cat === 'menu'
          ? `💡 Dipakai sebagai fallback audio semua kategori!\n${p}menu buat cek`
          : `💡 Dipakai saat: ${p}menu ${cat}\n${p}menu ${cat} buat cek`

        return m.reply(msg)
      } catch (err) {
        return m.reply(`❌ Gagal download audio!\nError: ${err.message}`)
      }
    }

    return m.reply(`❌ Mode tidak dikenal!\n\nKetik ${p}setmenu buat help`)
  }
}
