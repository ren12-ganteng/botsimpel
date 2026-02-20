import axios from "axios"

export default {
  command: ["ss", "screenshot", "ssweb"],
  
  async execute(m, { conn, args }) {
    const url = args[0]
    
    if (!url) {
      return m.reply("*📸 SCREENSHOT WEBSITE*\n\n*Cara pake:*\n.ss <url>\n\n*Contoh:*\n.ss google.com\n.ss https://github.com\n\n*Mode:*\n.ss <url> full - Full page\n.ss <url> mobile - Mobile view\n.ss <url> tablet - Tablet view\n.ss <url> hd - HD quality")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '📸', key: m.key } 
    })

    try {
      let finalUrl = url
      if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
        finalUrl = 'https://' + finalUrl
      }

      let width = 1280
      let height = 720
      let fullPage = false
      let scale = 1

      const mode = args[1]?.toLowerCase()
      
      if (mode === "full" || mode === "fullpage") {
        fullPage = true
      } else if (mode === "mobile" || mode === "phone") {
        width = 360
        height = 640
        scale = 2
      } else if (mode === "tablet" || mode === "ipad") {
        width = 768
        height = 1024
        scale = 2
      } else if (mode === "hd" || mode === "4k") {
        width = 1920
        height = 1080
        scale = 2
      }

      await m.reply("⏳ Taking screenshot...\n\nURL: " + finalUrl + "\nMode: " + (fullPage ? "Full Page" : width + "x" + height))

      const apiUrl = "https://api.lexcode.biz.id/api/tools/ssweb?url=" + encodeURIComponent(finalUrl) + "&width=" + width + "&height=" + height + "&fullPage=" + fullPage + "&scale=" + scale
      
      const res = await axios.get(apiUrl, {
        responseType: 'arraybuffer',
        timeout: 60000
      })
      
      const imageBuffer = Buffer.from(res.data)

      let caption = "✅ Screenshot taken!\n\n"
      caption += "🔗 URL: " + finalUrl + "\n"
      caption += "📐 Size: " + width + "x" + height + "\n"
      caption += "📊 Scale: " + scale + "x"
      
      if (fullPage) {
        caption += "\n📄 Mode: Full Page"
      }

      await conn.sendMessage(m.chat, {
        image: imageBuffer,
        caption: caption
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key } 
      })

    } catch (error) {
      console.error('SS error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      let errorMsg = "❌ Gagal screenshot!\n\n"
      
      if (error.message && error.message.includes('timeout')) {
        errorMsg += "⏱️ Timeout! Website terlalu lama load atau API sibuk.\n\nCoba lagi atau gunakan URL yang lebih ringan."
      } else if (error.code === 'ENOTFOUND') {
        errorMsg += "🔗 URL tidak ditemukan!\n\nCek URL nya bener ga."
      } else if (error.response?.status === 400) {
        errorMsg += "❌ URL tidak valid!\n\nPastikan format URL benar."
      } else {
        errorMsg += "Error: " + (error.message || "Unknown error")
      }
      
      errorMsg += "\n\n*Tips:*\n- Cek URL nya bener\n- Coba website lain\n- Tunggu bentar & coba lagi"

      return m.reply(errorMsg)
    }
  }
}