import fs from "fs"

const METRICS_FILE = "./data/metrics.json"

function loadMetrics() {
  if (!fs.existsSync(METRICS_FILE)) {
    const initial = {
      commands: {},
      users: {},
      errors: {},
      totalCommands: 0,
      totalErrors: 0,
      startTime: Date.now()
    }
    fs.writeFileSync(METRICS_FILE, JSON.stringify(initial, null, 2))
    return initial
  }
  
  return JSON.parse(fs.readFileSync(METRICS_FILE, 'utf-8'))
}

function saveMetrics(data) {
  fs.writeFileSync(METRICS_FILE, JSON.stringify(data, null, 2))
}

export function trackCommand(command, user, success = true) {
  const metrics = loadMetrics()
  
  if (!metrics.commands[command]) {
    metrics.commands[command] = { total: 0, success: 0, failed: 0 }
  }
  
  metrics.commands[command].total++
  if (success) {
    metrics.commands[command].success++
  } else {
    metrics.commands[command].failed++
  }
  
  const userId = user.split('@')[0]
  if (!metrics.users[userId]) {
    metrics.users[userId] = 0
  }
  metrics.users[userId]++
  
  metrics.totalCommands++
  
  saveMetrics(metrics)
}

export function trackError(error, context = null) {
  const metrics = loadMetrics()
  
  const errorKey = error.message || "Unknown"
  if (!metrics.errors[errorKey]) {
    metrics.errors[errorKey] = 0
  }
  metrics.errors[errorKey]++
  metrics.totalErrors++
  
  saveMetrics(metrics)
}

export function getStats() {
  const metrics = loadMetrics()
  
  const topCommands = Object.entries(metrics.commands)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 10)
    .map(([cmd, data]) => ({
      command: cmd,
      total: data.total,
      success: data.success,
      failed: data.failed
    }))
  
  const topUsers = Object.entries(metrics.users)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([user, count]) => ({ user, count }))
  
  const topErrors = Object.entries(metrics.errors)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([error, count]) => ({ error, count }))
  
  const uptime = Date.now() - metrics.startTime
  const uptimeDays = Math.floor(uptime / (1000 * 60 * 60 * 24))
  const uptimeHours = Math.floor((uptime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  
  return {
    totalCommands: metrics.totalCommands,
    totalErrors: metrics.totalErrors,
    totalUsers: Object.keys(metrics.users).length,
    uptime: uptimeDays + "d " + uptimeHours + "h",
    topCommands,
    topUsers,
    topErrors
  }
}

export function resetMetrics() {
  const initial = {
    commands: {},
    users: {},
    errors: {},
    totalCommands: 0,
    totalErrors: 0,
    startTime: Date.now()
  }
  saveMetrics(initial)
}
