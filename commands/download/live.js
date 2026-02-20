import axios from "axios"
import * as cheerio from "cheerio"

async function savetikDl(url) {
  const res = await axios.post(
    "https://savetik.co/api/ajaxSearch",
    new URLSearchParams({ q: url, lang: "id" }).toString(),
    {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Content-Type": "application/x-www-form-urlencoded",
        "X-Requested-With": "XMLHttpRequest",
        Origin: "https://savetik.co",
        Referer: "https://savetik.co/id1",
      },
    }
  )

  const $ = cheerio.load(res.data?.data || "")

  return {
    title: $("h3").first().text().trim() || null,
    mp4: $('a:contains("MP4")').attr("href") || null,
    mp3: $('a:contains("MP3")').attr("href") || null,
    img: $('a[href*=".jpg"], a[href*=".jpeg"], a[href*=".png"], a[href*=".webp"]')
      .map((_, e) => $(e).attr("href"))
      .get(),
  }
}

export default {
  command: ["live", "ttlive"],

  async execute(m, { conn, args }) {
    const url = args[0]
    if (!url) return m.reply("Contoh:\n.live <link tiktok photo mode>")

    await conn.sendMessage(m.chat, {
      react: { text: "⏳", key: m.key },
    })

    try {
      const data = await savetikDl(url)

      if (!data.img.length && !data.mp4)
        throw new Error("Ini bukan Photo Mode atau tidak tersedia!")

      let caption = data.title ? `*${data.title}*\n\n` : ""
      caption += "📸 TikTok Photo Mode"

      // PRIORITAS: Kirim versi slide (foto asli)
      if (data.img.length > 0) {
        for (let i = 0; i < data.img.length; i++) {
          const imgRes = await axios.get(data.img[i], {
            responseType: "arraybuffer",
          })

          await conn.sendMessage(
            m.chat,
            {
              image: Buffer.from(imgRes.data),
              caption: i === 0 ? caption : "",
            },
            { quoted: m }
          )

          if (i < data.img.length - 1)
            await new Promise(r => setTimeout(r, 700))
        }
      }

      // Kalau user mau versi video bisa tambahin arg nanti
      // Kirim sound kalau ada
      if (data.mp3) {
        const audioRes = await axios.get(data.mp3, {
          responseType: "arraybuffer",
        })

        await conn.sendMessage(
          m.chat,
          {
            audio: Buffer.from(audioRes.data),
            mimetype: "audio/mpeg",
          },
          { quoted: m }
        )
      }

      await conn.sendMessage(m.chat, {
        react: { text: "✅", key: m.key },
      })

    } catch (err) {
      await conn.sendMessage(m.chat, {
        react: { text: "❌", key: m.key },
      })

      m.reply("Gagal ambil Photo Mode:\n" + err.message)
    }
  },
}