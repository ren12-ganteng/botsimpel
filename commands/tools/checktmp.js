import fs from "fs"
import path from "path"

export default {
  command: ["checktmp", "tmpstatus", "listtmp"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const TMP_DIR = "./tmp"
    
    if (!fs.existsSync(TMP_DIR)) {
      return m.reply("📂 Folder tmp belum ada\n\nAkan dibuat otomatis saat pertama kali pake command yang butuh temp file.")
    }
    
    try {
      const files = fs.readdirSync(TMP_DIR)
      
      if (files.length === 0) {
        return m.reply("✅ *TMP FOLDER*\n\nStatus: Kosong\nLocation: ./tmp/")
      }
      
      let totalSize = 0
      let fileList = []
      
      files.forEach(file => {
        const filePath = path.join(TMP_DIR, file)
        try {
          const stats = fs.statSync(filePath)
          totalSize += stats.size
          
          const sizeMB = (stats.size / 1024 / 1024).toFixed(2)
          fileList.push(`  ${file} (${sizeMB}MB)`)
        } catch (err) {
          fileList.push(`  ${file} (error)`)
        }
      })
      
      const totalMB = (totalSize / 1024 / 1024).toFixed(2)
      
      let msg = `*📂 TMP FOLDER STATUS*

📁 Location: ./tmp/
📊 Files: ${files.length}
💾 Total Size: ${totalMB}MB

*Files:*
${fileList.slice(0, 20).join('\n')}
${fileList.length > 20 ? `\n... dan ${fileList.length - 20} files lainnya` : ''}

*Clean up:*
.cleartmp - Hapus semua temp files`
      
      return m.reply(msg)
      
    } catch (error) {
      console.error('Error check tmp:', error)
      return m.reply("❌ Gagal cek tmp folder!")
    }
  }
}