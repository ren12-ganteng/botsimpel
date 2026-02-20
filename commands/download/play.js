/**
 * Command: play
 * Usage: .play <judul lagu / URL youtube>
 *
 * Pake yt-dlp binary (bukan ytdl-core) karena:
 * - ytdl-core sering 403 di Termux / ARM
 * - yt-dlp diupdate rutin, lebih tahan bot-detection YouTube
 *
 * Install yt-dlp di Termux:
 *   pkg install yt-dlp
 *   (atau: pip install yt-dlp)
 *
 * Tidak perlu npm package tambahan selain yang sudah ada.
 */

import { exec, execFile } from "child_process"
import { promisify } from "util"
import fs from "fs"
import path from "path"
import { tmpdir } from "os"

const execAsync = promisify(exec)
const execFileAsync = promisify(execFile)

// Cek yt-dlp tersedia
async function checkYtDlp() {
  try {
    await execAsync("yt-dlp --version")
    return true
  } catch {
    return false
  }
}

export default {
  command: ["play", "yt", "ytplay"],
  description: "Play audio dari YouTube",
  usage: ".play <judul / URL>",

  async execute(m, { conn, args }) {
    if (!args.length)
      return m.reply(
        "❌ Kasih judul atau URL YouTube\nContoh: .play Linkin Park Numb"
      )

    // Cek yt-dlp
    const ytdlpOk = await checkYtDlp()
    if (!ytdlpOk) {
      return m.reply(
        "❌ yt-dlp belum diinstall\n\n" +
        "Install dulu di Termux:\n" +
        "  pkg install yt-dlp\n" +
        "atau:\n" +
        "  pip install yt-dlp"
      )
    }

    await m.reply("🔍 Nyari dulu...")

    const query = args.join(" ")
    const isUrl =
      query.includes("youtube.com/watch") || query.includes("youtu.be/")

    // Kalau bukan URL, ubah jadi search query
    const target = isUrl ? query : `ytsearch1:${query}`

    const timestamp = Date.now()
    const outTemplate = path.join(tmpdir(), `wa_yt_${timestamp}.%(ext)s`)
    const outMp3 = path.join(tmpdir(), `wa_yt_${timestamp}.mp3`)

    try {
      // Step 1: Ambil info dulu (json) tanpa download
      const { stdout: infoRaw } = await execAsync(
        `yt-dlp --no-playlist --dump-json "${target.replace(/"/g, '\\"')}"`,
        { timeout: 30000 }
      )

      // yt-dlp bisa return multiple lines kalau playlist, ambil line pertama
      const info = JSON.parse(infoRaw.trim().split("\n")[0])

      const title    = info.title    || "Unknown"
      const duration = info.duration || 0
      const uploader = info.uploader || "Unknown"
      const views    = Number(info.view_count || 0).toLocaleString("id-ID")

      // Cek durasi maks 10 menit
      if (duration > 6000) {
        return m.reply(
          `❌ Video terlalu panjang (${Math.floor(duration / 60)} menit)\n` +
          `Maks 10 menit bro`
        )
      }

      await m.reply(
        `🎵 *${title}*\n` +
        `👤 ${uploader}\n` +
        `⏱ ${formatDuration(duration)}\n` +
        `👁 ${views} views\n\n` +
        `⏳ Download audio...`
      )

      // Step 2: Download sebagai mp3
      await execFileAsync("yt-dlp", [
        "--no-playlist",
        "-x",
        "--audio-format", "mp3",
        "--audio-quality", "5",        // medium quality, cukup buat WA
        "-o", outTemplate,
        "--user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
        isUrl ? query : `ytsearch1:${query}`
      ], { timeout: 120000 })

      // Pastikan file ada
      if (!fs.existsSync(outMp3)) {
        throw new Error("File output tidak ditemukan setelah download")
      }

      // Kirim audio
      await conn.sendMessage(m.chat, {
        audio: fs.readFileSync(outMp3),
        mimetype: "audio/mpeg",
        ptt: false,   // ganti true kalau mau jadi voice note
        fileName: `${sanitize(title)}.mp3`,
      })

      // Cleanup
      try { fs.unlinkSync(outMp3) } catch {}

    } catch (err) {
      console.error("[play error]", err.message)
      try { if (fs.existsSync(outMp3)) fs.unlinkSync(outMp3) } catch {}

      if (err.message?.includes("Video unavailable")) {
        return m.reply("❌ Video ga tersedia / private")
      }
      if (err.message?.includes("Sign in")) {
        return m.reply("❌ Video butuh login (age-restricted)")
      }
      if (err.message?.includes("timeout")) {
        return m.reply("❌ Timeout — koneksi lambat atau video terlalu besar")
      }

      return m.reply(`❌ Gagal: ${err.message?.slice(0, 120)}`)
    }
  }
}

function formatDuration(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

function sanitize(name) {
  return (name || "audio")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 60)
}
