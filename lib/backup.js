import fs from "fs"
import path from "path"
import { exec } from "child_process"
import { promisify } from "util"

const execPromise = promisify(exec)

const BACKUP_DIR = "./backups"
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true })
}

export async function createBackup() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupName = "backup-" + timestamp
  const backupPath = path.join(BACKUP_DIR, backupName)
  
  try {
    await execPromise("mkdir -p \"" + backupPath + "\"")
    
    const items = [
      { src: './data', dest: backupPath + '/data' },
      { src: './config.js', dest: backupPath + '/config.js' }
    ]
    
    for (const item of items) {
      if (fs.existsSync(item.src)) {
        await execPromise("cp -r \"" + item.src + "\" \"" + item.dest + "\"")
      }
    }
    
    await execPromise("tar -czf \"" + backupPath + ".tar.gz\" -C \"" + BACKUP_DIR + "\" \"" + backupName + "\"")
    await execPromise("rm -rf \"" + backupPath + "\"")
    
    const stats = fs.statSync(backupPath + ".tar.gz")
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2)
    
    return {
      success: true,
      file: backupName + ".tar.gz",
      size: sizeMB + "MB",
      path: backupPath + ".tar.gz"
    }
    
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}

export function cleanOldBackups(daysToKeep = 7) {
  const files = fs.readdirSync(BACKUP_DIR).filter(f => f.endsWith('.tar.gz'))
  const now = Date.now()
  const maxAge = daysToKeep * 24 * 60 * 60 * 1000
  
  let deleted = 0
  
  files.forEach(file => {
    const filePath = path.join(BACKUP_DIR, file)
    const stats = fs.statSync(filePath)
    const age = now - stats.mtime.getTime()
    
    if (age > maxAge) {
      fs.unlinkSync(filePath)
      deleted++
    }
  })
  
  return deleted
}

export function listBackups() {
  const files = fs.readdirSync(BACKUP_DIR).filter(f => f.endsWith('.tar.gz'))
  
  return files.map(file => {
    const filePath = path.join(BACKUP_DIR, file)
    const stats = fs.statSync(filePath)
    
    return {
      name: file,
      size: (stats.size / 1024 / 1024).toFixed(2) + "MB",
      date: stats.mtime.toISOString()
    }
  }).sort((a, b) => new Date(b.date) - new Date(a.date))
}

setInterval(async () => {
  const result = await createBackup()
  
  if (result.success) {
    console.log("✅ Auto backup created:", result.file, "(" + result.size + ")")
    
    const deleted = cleanOldBackups(7)
    if (deleted > 0) {
      console.log("🗑️ Cleaned " + deleted + " old backups")
    }
  } else {
    console.error("❌ Auto backup failed:", result.error)
  }
}, 24 * 60 * 60 * 1000)
