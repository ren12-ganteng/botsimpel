import { exec } from "child_process"
import { promisify } from "util"
import fs from "fs"
import path from "path"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

const execPromise = promisify(exec)

// Buat folder tmp di project
const TMP_DIR = "./tmp"
if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true })
}

export default {
  command: ["stiker", "sticker", "s"],
  
  async execute(m, { conn, args }) {
    // Cek apakah ada media yang di-reply atau dikirim langsung
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const mediaMessage = quoted || m.message
    
    // Deteksi tipe media
    const isImage = mediaMessage?.imageMessage
    const isVideo = mediaMessage?.videoMessage
    const isGif = mediaMessage?.videoMessage?.gifPlayback
    
    if (!isImage && !isVideo) {
      return m.reply(`*🎨 STIKER MAKER*

*Cara pake:*
1. Kirim foto dengan caption .stiker
2. Reply foto/video dengan .stiker
3. Reply video/gif dengan .stiker

*Support:*
✅ Foto (JPG, PNG)
✅ Video (max 10 detik)
✅ GIF

*Tips:*
- Video/GIF jadi stiker animasi
- Foto jadi stiker static`)
    }

    const ts = Date.now()
    const tempInput = path.join(TMP_DIR, `sticker_input_${ts}`)
    const tempWebp = path.join(TMP_DIR, `sticker_${ts}.webp`)

    try {
      // Kasih reaksi loading
      await conn.sendMessage(m.chat, { 
        react: { text: '⏳', key: m.key } 
      })

      // Download media menggunakan Baileys
      let stream
      let mediaType
      
      if (isImage) {
        stream = await downloadContentFromMessage(mediaMessage.imageMessage, 'image')
        mediaType = 'image'
      } else {
        stream = await downloadContentFromMessage(mediaMessage.videoMessage, 'video')
        mediaType = 'video'
      }
      
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }
      
      // Tentukan ekstensi file
      const ext = mediaType === 'image' ? '.jpg' : '.mp4'
      const inputFile = tempInput + ext
      
      fs.writeFileSync(inputFile, buffer)

      // Convert ke WebP
      if (mediaType === 'image') {
        // Foto → Stiker static
        await execPromise(
          `ffmpeg -loglevel error -i "${inputFile}" -vf "scale=512:512:force_original_aspect_ratio=decrease" -vcodec libwebp -lossless 0 -compression_level 6 -q:v 50 -preset default "${tempWebp}"`,
          { 
            timeout: 20000,
            maxBuffer: 1024 * 1024 * 10
          }
        )
      } else {
        // Video/GIF → Stiker animasi
        // Cek durasi video
        try {
          const { stdout } = await execPromise(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputFile}"`)
          const duration = parseFloat(stdout)
          
          if (duration > 10) {
            fs.unlinkSync(inputFile)
            await conn.sendMessage(m.chat, { 
              react: { text: '❌', key: m.key } 
            })
            return m.reply("❌ Video terlalu panjang!\n\nMax: 10 detik")
          }
        } catch (err) {
          // Skip duration check jika error
        }
        
        // Convert video/gif ke stiker animasi
        await execPromise(
          `ffmpeg -loglevel error -i "${inputFile}" -vf "scale=512:512:force_original_aspect_ratio=decrease,fps=15" -vcodec libwebp -lossless 0 -compression_level 6 -q:v 50 -loop 0 -preset default -an -vsync 0 "${tempWebp}"`,
          { 
            timeout: 30000,
            maxBuffer: 1024 * 1024 * 10
          }
        )
      }

      // Baca file WebP
      if (!fs.existsSync(tempWebp)) {
        throw new Error("Gagal convert ke stiker")
      }
      
      const webpBuffer = fs.readFileSync(tempWebp)
      
      // Cek size (max 1MB untuk stiker WA)
      const sizeMB = webpBuffer.length / 1024 / 1024
      if (sizeMB > 1) {
        fs.unlinkSync(inputFile)
        fs.unlinkSync(tempWebp)
        await conn.sendMessage(m.chat, { 
          react: { text: '❌', key: m.key } 
        })
        return m.reply(`❌ Stiker terlalu besar! (${sizeMB.toFixed(2)}MB)\n\nMax: 1MB\n\nTips: Pake video/foto yang lebih kecil`)
      }

      // Kirim sebagai stiker
      const stickerMsg = await conn.sendMessage(m.chat, {
        sticker: webpBuffer
      }, { quoted: m })
      
      // Kasih reaksi sukses
      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: stickerMsg.key } 
      })

      // Hapus file temp
      fs.unlinkSync(inputFile)
      fs.unlinkSync(tempWebp)

    } catch (error) {
      console.error('Error stiker:', error)

      // Kasih reaksi error
      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      // Hapus file temp kalo ada
      try {
        if (fs.existsSync(tempInput + '.jpg')) fs.unlinkSync(tempInput + '.jpg')
        if (fs.existsSync(tempInput + '.mp4')) fs.unlinkSync(tempInput + '.mp4')
        if (fs.existsSync(tempWebp)) fs.unlinkSync(tempWebp)
      } catch {}

      if (error.message.includes('ffmpeg') || error.message.includes('ffprobe')) {
        return m.reply("❌ FFmpeg belum terinstall!\n\nInstall:\npkg install ffmpeg")
      }
      
      if (error.message.includes('timeout')) {
        return m.reply("❌ Timeout! Video/foto terlalu besar")
      }

      m.reply(`❌ Gagal bikin stiker!

Pastikan:
1. Kirim/reply foto atau video
2. Video max 10 detik
3. FFmpeg terinstall
4. File tidak corrupt`)
    }
  }
}