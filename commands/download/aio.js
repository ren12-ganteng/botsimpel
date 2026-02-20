import axios from "axios"
import * as cheerio from "cheerio"

function generateHash(url, key) {
  const base64Url = Buffer.from(url).toString("base64")
  const base64Key = Buffer.from(key).toString("base64")
  return `${base64Url}${url.length + 1000}${base64Key}`
}

function isValidUrl(link) {
  try {
    new URL(link)
    return true
  } catch {
    return false
  }
}

async function aio(link) {
  const homepage = await axios.get("https://anydownloader.com/en")
  const $ = cheerio.load(homepage.data)

  const token = $('input[name="token"]').val()
  if (!token) throw new Error("token tidak ditemukan")

  const form = new URLSearchParams({
    url: link,
    token,
    hash: generateHash(link, "api")
  })

  const res = await axios.post(
    "https://anydownloader.com/wp-json/api/download/",
    form.toString(),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      }
    }
  )

  return res.data
}

export default {
  command: ["aio", "anydl"],
  category: "downloader",

  async execute(m, { conn, args }) {
    if (!args[0]) return m.reply("masukin linknya")

    if (!isValidUrl(args[0])) {
      return m.reply("link ga valid")
    }

    m.reply("tunggu bentar...")

    try {
      const result = await aio(args[0])

      const url =
        result?.data?.url ||
        result?.data?.video ||
        null

      if (!url) return m.reply("link download ga ketemu")

      await conn.sendMessage(m.chat, {
        video: { url },
        caption: "nih hasilnya"
      }, { quoted: m })

    } catch (e) {
      m.reply("gagal ambil video")
    }
  }
}