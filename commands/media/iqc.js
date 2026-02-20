import axios from "axios"

export default {
  command: ["iqc", "iqchat", "iphonechat"],
  
  async execute(m, { conn, args }) {
    const text = args.join(" ")
    
    if (!text) {
      return m.reply("*📱 iPHONE CHAT*\n\nKirim text!\n\nContoh: .iqc Hai cantik")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '📱', key: m.key } 
    })

    try {
      const now = new Date()
      const time = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0')
      const chatTime = now.getHours().toString().padStart(2, '0') + ":" + (now.getMinutes() - 5).toString().padStart(2, '0')
      
      const apiKey = "Milik-Bot-OurinMD"
      const url = "https://api.neoxr.eu/api/iqc?text=" + encodeURIComponent(text) + "&time=" + encodeURIComponent(time) + "&chat_time=" + encodeURIComponent(chatTime) + "&apikey=" + apiKey
      
      const res = await axios.get(url, { 
        timeout: 60000
      })
      
      if (!res.data?.status || !res.data?.data?.url) {
        throw new Error('API error')
      }
      
      const imageUrl = res.data.data.url
      
      const imageRes = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 30000
      })
      
      const imageBuffer = Buffer.from(imageRes.data)

      await conn.sendMessage(m.chat, {
        image: imageBuffer,
        caption: "*📱 iPHONE CHAT*\n\n" + text
      }, { quoted: m })

      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key } 
      })

    } catch (error) {
      console.error('IQC error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      if (error.message && error.message.includes('timeout')) {
        return m.reply("❌ Timeout! Coba lagi.")
      }

      return m.reply("❌ Gagal generate!")
    }
  }
}