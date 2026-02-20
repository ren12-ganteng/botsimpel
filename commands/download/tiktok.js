import axios from "axios"
import * as cheerio from "cheerio"

// API 1: Savetik (primary)
async function savetikDl(url) {
  try {
    if (!url) throw new Error("Link nya mana jir")
    
    const res = await axios.post("https://savetik.co/api/ajaxSearch",
      new URLSearchParams({ q: url, lang: "id" }).toString(),
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
          "Content-Type": "application/x-www-form-urlencoded",
          "X-Requested-With": "XMLHttpRequest",
          Origin: "https://savetik.co",
          Referer: "https://savetik.co/id1",
        },
        timeout: 20000
      }
    )

    const $ = cheerio.load(res.data?.data || "")
    const title = $("h3").first().text().trim() || null
    const cover = $(".image-tik img").attr("src") || $(".thumbnail img").attr("src") || null
    const mp4 = $('.dl-action a:contains("MP4")').not(':contains("HD")').attr("href") || null
    const mp4_hd = $('.dl-action a:contains("HD")').attr("href") || null
    const mp3 = $('.dl-action a:contains("MP3")').attr("href") || null
    const img = $('.photo-list a[href*="snapcdn"]').map((_, e) => $(e).attr("href")).get() || []

    return {
      success: true,
      link: url,
      download: { title, cover, mp4, mp4_hd, mp3, img },
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// API 2: TikWM (backup - supports live photo better)
async function tikwmDl(url) {
  try {
    const res = await axios.post("https://www.tikwm.com/api/", {
      url: url,
      hd: 1
    }, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
        "Content-Type": "application/json"
      },
      timeout: 20000
    })

    if (res.data.code !== 0) {
      throw new Error("API error")
    }

    const data = res.data.data
    
    return {
      success: true,
      download: {
        title: data.title,
        cover: data.cover,
        mp4: data.play,
        mp4_hd: data.hdplay || data.play,
        mp3: data.music,
        img: data.images || []
      }
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

export default {
  command: ["tiktok", "tt", "ttdl"],
  
  async execute(m, { conn, args }) {
    const url = args[0]
    
    if (!url) {
      return m.reply("*📥 TIKTOK DOWNLOADER*\n\n*Cara pake:*\n.tiktok <link>\n\n*Contoh:*\n.tiktok https://vt.tiktok.com/xxx\n\n*Support:*\n✅ Video normal\n✅ Video HD\n✅ Live photo\n✅ Slideshow/foto\n✅ Audio only")
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '⏳', key: m.key } 
    })

    try {
      // Try API 1 (Savetik)
      let result = await savetikDl(url)
      
      // Fallback to API 2 (TikWM) if failed
      if (!result.success) {
        console.log("Savetik failed, trying TikWM...")
        result = await tikwmDl(url)
      }
      
      if (!result.success) {
        throw new Error(result.error || "Semua API gagal!")
      }

      const data = result.download
      
      if (!data.mp4 && !data.mp3 && (!data.img || data.img.length === 0)) {
        throw new Error("Ga ada media yang bisa didownload!")
      }

      let caption = ""
      if (data.title) {
        caption = "*" + data.title + "*\n\n"
      }
      caption += "📥 TikTok Downloader"

      // Priority 1: Video (includes live photo)
      if (data.mp4_hd || data.mp4) {
        const videoUrl = data.mp4_hd || data.mp4
        
        const videoRes = await axios.get(videoUrl, {
          responseType: 'arraybuffer',
          timeout: 30000
        })
        
        const videoBuffer = Buffer.from(videoRes.data)
        
        await conn.sendMessage(m.chat, {
          video: videoBuffer,
          caption: caption
        }, { quoted: m })
        
        await conn.sendMessage(m.chat, { 
          react: { text: '✅', key: m.key } 
        })
        
        return
      }

      // Priority 2: Slideshow/Images
      if (data.img && data.img.length > 0) {
        await m.reply("📸 Slideshow detected! Sending " + data.img.length + " images...")
        
        for (let i = 0; i < data.img.length; i++) {
          const imgUrl = data.img[i]
          
          const imgRes = await axios.get(imgUrl, {
            responseType: 'arraybuffer',
            timeout: 20000
          })
          
          const imgBuffer = Buffer.from(imgRes.data)
          
          await conn.sendMessage(m.chat, {
            image: imgBuffer,
            caption: i === 0 ? caption : ""
          }, { quoted: m })
          
          if (i < data.img.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 1000))
          }
        }
        
        await conn.sendMessage(m.chat, { 
          react: { text: '✅', key: m.key } 
        })
        
        return
      }

      // Priority 3: Audio only
      if (data.mp3) {
        const audioRes = await axios.get(data.mp3, {
          responseType: 'arraybuffer',
          timeout: 20000
        })
        
        const audioBuffer = Buffer.from(audioRes.data)
        
        await conn.sendMessage(m.chat, {
          audio: audioBuffer,
          mimetype: 'audio/mp4',
          ptt: false
        }, { quoted: m })
        
        await conn.sendMessage(m.chat, { 
          react: { text: '✅', key: m.key } 
        })
        
        return
      }

      throw new Error("Ga ada media yang bisa didownload!")

    } catch (error) {
      console.error('TikTok DL error:', error)

      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      let errorMsg = "❌ Gagal download TikTok!\n\n"
      
      if (error.message.includes("timeout")) {
        errorMsg += "⏱️ Timeout! Video terlalu besar atau koneksi lambat."
      } else if (error.message.includes("valid")) {
        errorMsg += "🔗 Link tidak valid! Pastikan link dari TikTok."
      } else {
        errorMsg += "Error: " + error.message
      }
      
      errorMsg += "\n\n*Tips:*\n- Pastikan link dari TikTok\n- Coba link yang lebih pendek\n- Coba lagi nanti"

      return m.reply(errorMsg)
    }
  }
}