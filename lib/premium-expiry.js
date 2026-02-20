import fs from "fs"

const PREMIUM_FILE = "./data/premium.json"

function loadPremium() {
  if (!fs.existsSync(PREMIUM_FILE)) {
    fs.writeFileSync(PREMIUM_FILE, JSON.stringify({}))
    return {}
  }
  return JSON.parse(fs.readFileSync(PREMIUM_FILE, 'utf-8'))
}

function savePremium(data) {
  fs.writeFileSync(PREMIUM_FILE, JSON.stringify(data, null, 2))
}

export function isPremium(userId) {
  const premium = loadPremium()
  const user = userId.split('@')[0]
  
  if (!premium[user]) return false
  
  // Check expiry
  const now = Date.now()
  if (premium[user].expiry && now > premium[user].expiry) {
    // Expired, remove
    delete premium[user]
    savePremium(premium)
    return false
  }
  
  return true
}

export function addPremium(userId, duration) {
  const premium = loadPremium()
  const user = userId.split('@')[0]
  
  const now = Date.now()
  const expiry = now + duration
  
  premium[user] = {
    addedAt: now,
    expiry: expiry,
    duration: duration
  }
  
  savePremium(premium)
  
  return { success: true, expiry: expiry }
}

export function removePremium(userId) {
  const premium = loadPremium()
  const user = userId.split('@')[0]
  
  if (!premium[user]) {
    return { success: false, reason: "User bukan premium!" }
  }
  
  delete premium[user]
  savePremium(premium)
  
  return { success: true }
}

export function getPremiumInfo(userId) {
  const premium = loadPremium()
  const user = userId.split('@')[0]
  
  if (!premium[user]) return null
  
  const now = Date.now()
  const timeLeft = premium[user].expiry - now
  
  if (timeLeft <= 0) {
    delete premium[user]
    savePremium(premium)
    return null
  }
  
  const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24))
  const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  
  return {
    expiry: premium[user].expiry,
    timeLeft: timeLeft,
    days: days,
    hours: hours
  }
}

export function parseDuration(durationStr) {
  // Format: 10hari, 5jam, 30menit, 1bulan
  const match = durationStr.match(/(\d+)(hari|jam|menit|bulan|tahun)/i)
  
  if (!match) return null
  
  const value = parseInt(match[1])
  const unit = match[2].toLowerCase()
  
  const units = {
    'menit': 60 * 1000,
    'jam': 60 * 60 * 1000,
    'hari': 24 * 60 * 60 * 1000,
    'bulan': 30 * 24 * 60 * 60 * 1000,
    'tahun': 365 * 24 * 60 * 60 * 1000
  }
  
  if (!units[unit]) return null
  
  return value * units[unit]
}

export function listPremium() {
  const premium = loadPremium()
  const now = Date.now()
  const list = []
  
  for (const [user, data] of Object.entries(premium)) {
    const timeLeft = data.expiry - now
    
    if (timeLeft <= 0) continue
    
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24))
    
    list.push({
      user: user,
      expiry: data.expiry,
      days: days
    })
  }
  
  return list.sort((a, b) => b.expiry - a.expiry)
}
