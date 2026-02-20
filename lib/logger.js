import fs from "fs"
import path from "path"

const LOG_DIR = "./logs"
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true })
}

function getLogFile(type) {
  const date = new Date().toISOString().split('T')[0]
  return path.join(LOG_DIR, type + "-" + date + ".log")
}

function formatLog(level, message, data = null) {
  const timestamp = new Date().toISOString()
  let log = "[" + timestamp + "] [" + level + "] " + message
  
  if (data) {
    log += " | " + JSON.stringify(data)
  }
  
  return log + "\n"
}

export function logInfo(message, data = null) {
  const log = formatLog("INFO", message, data)
  console.log(log.trim())
  fs.appendFileSync(getLogFile("info"), log)
}

export function logError(message, error = null) {
  const errorData = error ? {
    message: error.message,
    stack: error.stack?.split('\n').slice(0, 3).join(' ')
  } : null
  
  const log = formatLog("ERROR", message, errorData)
  console.error(log.trim())
  fs.appendFileSync(getLogFile("error"), log)
}

export function logCommand(user, command, args, success = true) {
  const data = {
    user: user.split('@')[0],
    command: command,
    args: args.join(' '),
    success: success
  }
  
  const log = formatLog("COMMAND", command, data)
  fs.appendFileSync(getLogFile("command"), log)
}

export function logEvent(event, data = null) {
  const log = formatLog("EVENT", event, data)
  fs.appendFileSync(getLogFile("event"), log)
}

export function getLogs(type = "info", lines = 50) {
  const file = getLogFile(type)
  
  if (!fs.existsSync(file)) {
    return []
  }
  
  const content = fs.readFileSync(file, 'utf-8')
  const allLines = content.split('\n').filter(l => l.trim())
  
  return allLines.slice(-lines)
}

export function cleanOldLogs(daysToKeep = 7) {
  const files = fs.readdirSync(LOG_DIR)
  const now = Date.now()
  const maxAge = daysToKeep * 24 * 60 * 60 * 1000
  
  let deleted = 0
  
  files.forEach(file => {
    const filePath = path.join(LOG_DIR, file)
    const stats = fs.statSync(filePath)
    const age = now - stats.mtime.getTime()
    
    if (age > maxAge) {
      fs.unlinkSync(filePath)
      deleted++
    }
  })
  
  return deleted
}
