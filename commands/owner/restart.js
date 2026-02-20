import { exec } from "child_process"
import { promisify } from "util"

const execPromise = promisify(exec)

export default {
  command: ["restart", "reboot"],
  owner: true,
  
  async execute(m, { conn, args }) {
    try {
      await m.reply("🔄 Bot sedang restart...\n\nTunggu 5-10 detik!")
      
      // Cek apakah pake PM2
      try {
        const { stdout } = await execPromise("pm2 list")
        
        if (stdout.includes("bot") || stdout.includes("index")) {
          // Restart pake PM2
          setTimeout(async () => {
            await execPromise("pm2 restart all")
          }, 2000)
          return
        }
      } catch (err) {
        // PM2 ga installed, pake process.exit
      }
      
      // Kalo ga pake PM2, exit process
      setTimeout(() => {
        process.exit(0)
      }, 2000)
      
    } catch (error) {
      console.error('Error restart:', error)
      m.reply("❌ Gagal restart bot!")
    }
  }
}
