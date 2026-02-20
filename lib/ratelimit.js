import fs from "fs"

const RATE_LIMIT_FILE = "./data/ratelimit.json"

const LIMITS = {
  perUser: 20,
  perUserWindow: 60 * 1000,
  perCommand: 5,
  perCommandWindow: 30 * 1000,
  global: 100,
  globalWindow: 60 * 1000
}

function loadLimits() {
  if (!fs.existsSync(RATE_LIMIT_FILE)) {
    const initial = {
      users: {},
      commands: {},
      global: []
    }
    fs.writeFileSync(RATE_LIMIT_FILE, JSON.stringify(initial))
    return initial
  }
  
  return JSON.parse(fs.readFileSync(RATE_LIMIT_FILE, 'utf-8'))
}

function saveLimits(data) {
  fs.writeFileSync(RATE_LIMIT_FILE, JSON.stringify(data))
}

function cleanOldEntries(arr, window) {
  const now = Date.now()
  return arr.filter(time => now - time < window)
}

export function checkRateLimit(user, command) {
  const limits = loadLimits()
  const now = Date.now()
  
  const userId = user.split('@')[0]
  const key = userId + ":" + command
  
  if (!limits.users[userId]) {
    limits.users[userId] = []
  }
  if (!limits.commands[key]) {
    limits.commands[key] = []
  }
  
  limits.users[userId] = cleanOldEntries(limits.users[userId], LIMITS.perUserWindow)
  limits.commands[key] = cleanOldEntries(limits.commands[key], LIMITS.perCommandWindow)
  limits.global = cleanOldEntries(limits.global, LIMITS.globalWindow)
  
  if (limits.users[userId].length >= LIMITS.perUser) {
    return {
      limited: true,
      reason: "User rate limit exceeded",
      retryAfter: Math.ceil((limits.users[userId][0] + LIMITS.perUserWindow - now) / 1000)
    }
  }
  
  if (limits.commands[key].length >= LIMITS.perCommand) {
    return {
      limited: true,
      reason: "Command rate limit exceeded",
      retryAfter: Math.ceil((limits.commands[key][0] + LIMITS.perCommandWindow - now) / 1000)
    }
  }
  
  if (limits.global.length >= LIMITS.global) {
    return {
      limited: true,
      reason: "Global rate limit exceeded",
      retryAfter: Math.ceil((limits.global[0] + LIMITS.globalWindow - now) / 1000)
    }
  }
  
  limits.users[userId].push(now)
  limits.commands[key].push(now)
  limits.global.push(now)
  
  saveLimits(limits)
  
  return { limited: false }
}

export function getRateLimitStats(user) {
  const limits = loadLimits()
  const userId = user.split('@')[0]
  
  if (!limits.users[userId]) {
    return {
      used: 0,
      limit: LIMITS.perUser,
      remaining: LIMITS.perUser
    }
  }
  
  limits.users[userId] = cleanOldEntries(limits.users[userId], LIMITS.perUserWindow)
  
  return {
    used: limits.users[userId].length,
    limit: LIMITS.perUser,
    remaining: LIMITS.perUser - limits.users[userId].length
  }
}

export function resetRateLimit(user = null) {
  const limits = loadLimits()
  
  if (user) {
    const userId = user.split('@')[0]
    delete limits.users[userId]
    
    Object.keys(limits.commands).forEach(key => {
      if (key.startsWith(userId + ":")) {
        delete limits.commands[key]
      }
    })
  } else {
    limits.users = {}
    limits.commands = {}
    limits.global = []
  }
  
  saveLimits(limits)
}
