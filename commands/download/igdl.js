/**
 * Command: igdl / ig
 * Usage: .igdl <URL Instagram>
 *
 * Support: foto, video, reels, carousel (kirim semua foto)
 * Pake yt-dlp — install: pkg install yt-dlp
 */

import { exec, execFile } from "child_process"
import { promisify } from "util"
import fs from "fs"
import path from "path"
import { tmpdir } from "os"

const execAsync     = promisify(exec)
const execFileAsync = promisify(execFile)

export default {
  command: ["igdl", "ig", "instagram"],
  description: "Download foto/video Instagram",
  usage: ".igdl <URL Instagram>",

  async execute(m, { conn, args }) {
    const url = args[0]

    if (!url || !url.includes("instagram.com")) {
      return m.reply(
        "❌ Kasih URL Instagram\n" +
        "Contoh:\n" +
        "• .igdl https://www.instagram.com/p/xxx\n" +
        "• .igdl https://www.instagram.com/reel/xxx"
      )
    }

    await m.reply("⏳ Download Instagram...")

    const ts          = Date.now()
    const outDir      = path.join(tmpdir(), `wa_ig_${ts}`)
    const outTemplate = path.join(outDir, "%(autonumber)s.%(ext)s")

    fs.mkdirSync(outDir, { recursive: true })

    try {
      // --write-info-json untuk ambil metadata
      // -o dengan autonumber supaya carousel semua ke-download
      await execFileAsync("yt-dlp", [
        "--no-playlist",
        "-o", outTemplate,
        "--no-warnings",
        url
      ], { timeout: 120000 })

      // Ambil semua file yang ter-download
      const files = fs.readdirSync(outDir)
        .filter(f => !f.endsWith(".json") && !f.endsWith(".part"))
        .map(f => path.join(outDir, f))
        .sort()

      if (!files.length) throw new Error("Tidak ada file yang ter-download")

      await m.reply(`✅ Ketemu ${files.length} media, ngirim...`)

      for (const file of files) {
        const ext  = path.extname(file).toLowerCase()
        const isVid = [".mp4", ".mov", ".webm", ".mkv"].includes(ext)
        const stat  = fs.statSync(file)

        if (stat.size > 60 * 1024 * 1024) {
          await m.reply(`⚠️ Satu file terlalu besar (>60MB), diskip`)
          continue
        }

        if (isVid) {
          await conn.sendMessage(m.chat, {
            video: fs.readFileSync(file),
            mimetype: "video/mp4",
            caption: "📸 Instagram"
          }, { quoted: m })
        } else {
          await conn.sendMessage(m.chat, {
            image: fs.readFileSync(file),
            caption: "📸 Instagram"
          }, { quoted: m })
        }
      }

    } catch (err) {
      console.error("[igdl error]", err.message)

      if (err.message?.includes("login") || err.message?.includes("private")) {
        return m.reply("❌ Akun private atau butuh login")
      }
      if (err.message?.includes("404") || err.message?.includes("not found")) {
        return m.reply("❌ Postingan tidak ditemukan / sudah dihapus")
      }

      return m.reply(`❌ Gagal: ${err.message?.split("\n").find(l => l.includes("ERROR:"))?.slice(0, 150) || err.message?.slice(0, 150)}`)

    } finally {
      // Cleanup semua file temp
      try {
        for (const f of fs.readdirSync(outDir)) {
          fs.unlinkSync(path.join(outDir, f))
        }
        fs.rmdirSync(outDir)
      } catch {}
    }
  }
}
