import axios from "axios"

export default {
  command: ["videy", "vdl", "videydownload"],
  
  async execute(m, { conn, args }) {
    const url = args[0]
    
    if (!url) {
      return m.reply("*🎬 VIDEY DOWNLOADER*\n\n*Cara pake:*\n.videy <url>\n\n*Contoh:*\n.videy https://videy.co/v?id=7ZH1ZRIF")
    }
    
    if (!url.match(/videy\.co/i)) {
      return m.reply("❌ URL tidak valid!\n\nGunakan link dari videy.co")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '🎬', key: m.key } 
    })

    try {
      const apiKey = "Milik-Bot-OurinMD"
      const apiUrl = "https://api.neoxr.eu/api/videy?url=" + encodeURIComponent(url) + "&apikey=" + apiKey
      
      const res = await axios.get(apiUrl, {
        timeout: 30000
      })
      
      if (!res.data?.status || !res.data?.data?.url) {
        throw new Error('Gagal mengambil video. Link tidak valid atau expired.')
      }
      
      const videoUrl = res.data.data.url
      
      const videoRes = await axios.get(videoUrl, {
        responseType: 'arraybuffer',
        timeout: 60000
      })
      
      const videoBuffer = Buffer.from(videoRes.data)

      await conn.sendMessage(m.chat, {
        video: videoBuffer,
        caption: "*🎬 VIDEY DOWNLOAD*\n\nVideo berhasil diunduh!"
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key } 
      })

    } catch (error) {
      console.error('Videy error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      if (error.message && error.message.includes('timeout')) {
        return m.reply("❌ Timeout! Video terlalu besar atau koneksi lambat.")
      }

      return m.reply("❌ Gagal download!\n\nError: " + error.message)
    }
  }
}