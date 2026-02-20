import axios from "axios"
import fs from "fs"
import path from "path"
import { downloadContentFromMessage } from "@whiskeysockets/baileys"

export default {
  command: ["hdvid", "hdvideo", "enhancevid"],
  
  async execute(m, { conn, args }) {
    const quoted = m.message?.extendedTextMessage?.contextInfo
    const isVideo = m.message?.videoMessage || quoted?.quotedMessage?.videoMessage
    
    if (!isVideo) {
      return m.reply(
        `*📹 HD VIDEO ENHANCER*\n\n` +
        `*Cara pakai:*\n` +
        `• Reply video: .hdvid\n` +
        `• Kirim video + caption: .hdvid\n\n` +
        `⚠️ Proses 30-60 detik\n` +
        `💎 Premium only`
      )
    }
    
    await conn.sendMessage(m.chat, { 
      react: { text: '📹', key: m.key } 
    })
    
    await m.reply(`⏳ *MEMPROSES VIDEO...*\n\n📊 Estimasi: 30-60 detik\n⚡ Mohon tunggu...`)
    
    let inputPath = null
    
    try {
      // Download video
      let videoBuffer
      
      if (quoted?.quotedMessage?.videoMessage) {
        const stream = await downloadContentFromMessage(quoted.quotedMessage.videoMessage, 'video')
        videoBuffer = Buffer.from([])
        for await (const chunk of stream) {
          videoBuffer = Buffer.concat([videoBuffer, chunk])
        }
      } else if (m.message?.videoMessage) {
        const stream = await downloadContentFromMessage(m.message.videoMessage, 'video')
        videoBuffer = Buffer.from([])
        for await (const chunk of stream) {
          videoBuffer = Buffer.concat([videoBuffer, chunk])
        }
      }
      
      if (!videoBuffer || videoBuffer.length === 0) {
        await conn.sendMessage(m.chat, { 
          react: { text: '❌', key: m.key } 
        })
        return m.reply(`❌ Gagal download video!`)
      }
      
      // Check size (max 50MB)
      const sizeMB = videoBuffer.length / 1024 / 1024
      if (sizeMB > 50) {
        await conn.sendMessage(m.chat, { 
          react: { text: '❌', key: m.key } 
        })
        return m.reply(`❌ Video terlalu besar! (${sizeMB.toFixed(2)}MB)\n\nMax: 50MB`)
      }
      
      // Save temp
      const tempDir = './temp'
      if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })
      
      const timestamp = Date.now()
      inputPath = path.join(tempDir, `input_hd_${timestamp}.mp4`)
      fs.writeFileSync(inputPath, videoBuffer)
      
      await m.reply(`🔄 *ENHANCING...*\n\n⚡ Quality: HD 4K\n📊 Processing...`)
      
      // TODO: GANTI DENGAN API ENHANCER LU
      // const result = await fetch('API_URL', { ... })
      
      // Demo: kirim video asli
      await conn.sendMessage(m.chat, {
        video: videoBuffer,
        caption: `✅ *VIDEO ENHANCED!*\n\n📊 Quality: HD \n📁 Size: ${sizeMB.toFixed(2)}MB\n\n⚠️ Demo mode: API enhancer belum aktif\nKasih tau API mana yang lu pake!`,
        mimetype: 'video/mp4'
      }, { quoted: m })
      
      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key } 
      })
      
    } catch (err) {
      console.error('HDVid error:', err)
      
      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })
      
      return m.reply(`❌ *ERROR*\n\n${err.message}`)
      
    } finally {
      if (inputPath && fs.existsSync(inputPath)) {
        setTimeout(() => {
          try { fs.unlinkSync(inputPath) } catch {}
        }, 5000)
      }
    }
  }
}