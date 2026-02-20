import { exec } from "child_process"
import { promisify } from "util"
import { unlink, readFile } from "fs/promises"
import fs from "fs"
import path from "path"

const execPromise = promisify(exec)

export default {
  command: ["igs", "igstory"],
  
  async execute(m, { conn, args }) {
    const url = args[0]
    
    if (!url) {
      return m.reply("penggunaan: .igs <link story>\ncontoh: .igs https://instagram.com/stories/username/...")
    }

    if (!url.includes("instagram.com")) {
      return m.reply("link harus dari instagram jir")
    }

    const timestamp = Date.now()
    const outputTemplate = `./story_${timestamp}.%(ext)s`

    try {
      m.reply("⏳ lagi download story...")

      // download pake yt-dlp dengan format terbaik
      await execPromise(
        `yt-dlp -f "best" -o "${outputTemplate}" "${url}"`,
        { timeout: 60000 }
      )

      // cari file yang baru ke-download
      const prefix = `story_${timestamp}`
      const files = fs.readdirSync("./").filter(f => f.startsWith(prefix))
      
      if (files.length === 0) {
        return m.reply("gagal download, link mungkin expired atau salah")
      }

      const downloadedFile = files[0]
      const ext = path.extname(downloadedFile).toLowerCase()
      
      // detect tipe media
      const videoExts = [".mp4", ".mov", ".avi", ".mkv", ".webm"]
      const isVideo = videoExts.includes(ext)

      // baca file
      const media = await readFile(downloadedFile)

      // kirim sesuai tipe
      if (isVideo) {
        await conn.sendMessage(m.chat, {
          video: media,
          caption: "✅ Instagram Story"
        })
      } else {
        await conn.sendMessage(m.chat, {
          image: media,
          caption: "✅ Instagram Story"
        })
      }

      // hapus file temp
      await unlink(downloadedFile)

    } catch (e) {
      console.error(e)
      
      // coba bersihin file temp kalo ada
      try {
        const prefix = `story_${timestamp}`
        const files = fs.readdirSync("./").filter(f => f.startsWith(prefix))
        for (const file of files) {
          await unlink(file)
        }
      } catch {}
      
      m.reply("gagal download story jir\npastiin:\n- link bener\n- story belum expired (24 jam)\n- ga private")
    }
  }
}