/**
 * Command: fbdl / fb
 * Usage: .fbdl <URL Facebook>
 *
 * Support: video publik Facebook & Reels
 * Pake yt-dlp — install: pkg install yt-dlp
 *
 * Note: video private/butuh login tidak bisa didownload
 */

import { exec, execFile } from "child_process"
import { promisify } from "util"
import fs from "fs"
import path from "path"
import { tmpdir } from "os"

const execAsync     = promisify(exec)
const execFileAsync = promisify(execFile)

export default {
  command: ["fbdl", "fb", "facebook"],
  description: "Download video Facebook",
  usage: ".fbdl <URL Facebook>",

  async execute(m, { conn, args }) {
    const url = args[0]

    const isFb =
      url?.includes("facebook.com") ||
      url?.includes("fb.com") ||
      url?.includes("fb.watch")

    if (!url || !isFb) {
      return m.reply(
        "❌ Kasih URL Facebook\n" +
        "Contoh: .fbdl https://www.facebook.com/watch?v=xxx\n" +
        "atau: .fbdl https://fb.watch/xxx"
      )
    }

    await m.reply("⏳ Download Facebook video...")

    const ts          = Date.now()
    const outTemplate = path.join(tmpdir(), `wa_fb_${ts}.%(ext)s`)
    const outMp4      = path.join(tmpdir(), `wa_fb_${ts}.mp4`)

    try {
      // Ambil info dulu
      const { stdout: infoRaw } = await execAsync(
        `yt-dlp --no-playlist --dump-json "${url}"`,
        { timeout: 30000 }
      )
      const info     = JSON.parse(infoRaw.trim().split("\n")[0])
      const title    = info.title    || "Facebook Video"
      const uploader = info.uploader || "Unknown"
      const duration = info.duration || 0

      await m.reply(
        `📘 *${title.slice(0, 80)}*\n` +
        `👤 ${uploader}\n` +
        `⏱ ${fmt(duration)}\n\n` +
        `⏳ Ngirim...`
      )

      // Download best mp4
      await execFileAsync("yt-dlp", [
        "--no-playlist",
        "-f", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
        "--merge-output-format", "mp4",
        "--no-warnings",
        "-o", outTemplate,
        url
      ], { timeout: 120000 })

      if (!fs.existsSync(outMp4)) throw new Error("File tidak ditemukan setelah download")

      const stat = fs.statSync(outMp4)
      if (stat.size > 60 * 1024 * 1024) {
        return m.reply("❌ Video terlalu besar (>60MB)")
      }

      await conn.sendMessage(m.chat, {
        video: fs.readFileSync(outMp4),
        mimetype: "video/mp4",
        caption: `📘 ${title.slice(0, 100)}\n👤 ${uploader}`,
        fileName: `facebook_${ts}.mp4`
      }, { quoted: m })

    } catch (err) {
      console.error("[fbdl error]", err.message)

      if (err.message?.includes("login") || err.message?.includes("private")) {
        return m.reply("❌ Video private atau butuh login Facebook")
      }
      if (err.message?.includes("404") || err.message?.includes("not found")) {
        return m.reply("❌ Video tidak ditemukan / sudah dihapus")
      }

      const errLine = err.message?.split("\n").find(l => l.includes("ERROR:"))
      return m.reply(`❌ Gagal: ${errLine?.slice(0, 150) || err.message?.slice(0, 150)}`)

    } finally {
      try { if (fs.existsSync(outMp4)) fs.unlinkSync(outMp4) } catch {}
    }
  }
}

function fmt(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`
}
