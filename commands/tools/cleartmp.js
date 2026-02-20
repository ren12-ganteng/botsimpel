import fs from "fs"
import path from "path"

export default {
  command: ["cleartmp", "cleancache", "deltmp"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const TMP_DIR = "./tmp"
    
    // Pastikan folder tmp ada
    if (!fs.existsSync(TMP_DIR)) {
      return m.reply("✅ Folder tmp kosong (belum ada)")
    }
    
    try {
      const files = fs.readdirSync(TMP_DIR)
      
      if (files.length === 0) {
        return m.reply("✅ Folder tmp sudah bersih!")
      }
      
      // Hitung total size
      let totalSize = 0
      let fileCount = 0
      
      files.forEach(file => {
        const filePath = path.join(TMP_DIR, file)
        try {
          const stats = fs.statSync(filePath)
          totalSize += stats.size
          fileCount++
          
          // Hapus file
          fs.unlinkSync(filePath)
        } catch (err) {
          console.log(`Skip ${file}:`, err.message)
        }
      })
      
      const sizeMB = (totalSize / 1024 / 1024).toFixed(2)
      
      return m.reply(`✅ *TMP FOLDER CLEANED!*

🗑️ Deleted: ${fileCount} files
💾 Freed: ${sizeMB}MB

Folder: ./tmp/`)
      
    } catch (error) {
      console.error('Error clear tmp:', error)
      return m.reply("❌ Gagal clear tmp folder!")
    }
  }
}