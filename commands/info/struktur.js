import fs from "fs"
import path from "path"
import os from "os"

export default {
  command: ["struktur", "files", "tree"],
  owner: false,
  
  async execute(m, { conn, args }) {
    try {
      const rootDir = process.cwd()
      
      let output = `*📁 STRUKTUR BOT*\n\n`
      
      // Root files
      output += `📂 *Root Directory:*\n`
      const rootFiles = fs.readdirSync(rootDir)
      rootFiles.forEach(file => {
        const stats = fs.statSync(path.join(rootDir, file))
        if (stats.isFile()) {
          const size = (stats.size / 1024).toFixed(2)
          output += `  📄 ${file} (${size}KB)\n`
        } else {
          output += `  📁 ${file}/\n`
        }
      })
      
      output += `\n`
      
      // Commands folder
      if (fs.existsSync('./commands')) {
        output += `📂 *Commands (${fs.readdirSync('./commands').length} files):*\n`
        const commands = fs.readdirSync('./commands').filter(f => f.endsWith('.js'))
        commands.forEach(cmd => {
          const stats = fs.statSync(path.join('./commands', cmd))
          const size = (stats.size / 1024).toFixed(2)
          output += `  ⚡ ${cmd} (${size}KB)\n`
        })
        output += `\n`
      }
      
      // Media folder
      if (fs.existsSync('./media')) {
        output += `📂 *Media:*\n`
        const media = fs.readdirSync('./media')
        media.forEach(file => {
          const stats = fs.statSync(path.join('./media', file))
          const size = (stats.size / 1024).toFixed(2)
          const ext = path.extname(file)
          let icon = '📄'
          if (['.jpg', '.png', '.jpeg', '.webp'].includes(ext)) icon = '🖼️'
          if (['.mp3', '.mp4', '.wav'].includes(ext)) icon = '🎵'
          output += `  ${icon} ${file} (${size}KB)\n`
        })
        output += `\n`
      }
      
      // Session folder
      if (fs.existsSync('./session')) {
        const sessionFiles = fs.readdirSync('./session')
        output += `📂 *Session (${sessionFiles.length} files)*\n\n`
      }
      
      // Temp files
      const tempDir = os.tmpdir()
      const tempFiles = fs.readdirSync(tempDir).filter(f => f.startsWith('sticker_') || f.startsWith('temp_'))
      if (tempFiles.length > 0) {
        output += `⚠️ *Temp Files: ${tempFiles.length} files*\n`
        output += `(Sisa file temporary yang belum terhapus)\n\n`
      }
      
      // Bot info
      output += `ℹ️ *Bot Info:*\n`
      output += `  Working Dir: ${rootDir}\n`
      output += `  Node Version: ${process.version}\n`
      output += `  Platform: ${process.platform}\n`
      output += `  Uptime: ${Math.floor(process.uptime())} detik\n`
      
      await m.reply(output)
      
    } catch (error) {
      console.error('Error struktur:', error)
      m.reply(`❌ Gagal baca struktur bot!\n\nError: ${error.message}`)
    }
  }
}
