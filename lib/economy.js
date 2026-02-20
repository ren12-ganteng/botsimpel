import fs from "fs"
import config from "../config.js"

const ECONOMY_FILE = "./data/economy.json"
const GAME_FILE = "./data/games.json"
const PREMIUM_FILE = "./data/premium.json"

const CONFIG = {
  dailyCoins: 100,
  dailyCooldown: 24 * 60 * 60 * 1000,
  limitPrice: 50,
  gameRewards: {
    susunkata: 20,
    tebakkata: 15,
    tebakangka: 10
  }
}

// ============ PREMIUM (Object format dengan expiry) ============

function loadPremium() {
  if (!fs.existsSync(PREMIUM_FILE)) {
    fs.writeFileSync(PREMIUM_FILE, JSON.stringify({}))
    return {}
  }
  
  const data = JSON.parse(fs.readFileSync(PREMIUM_FILE, 'utf-8'))
  
  // Auto migrate: array lama → object baru
  if (Array.isArray(data)) {
    const now = Date.now()
    const migrated = {}
    
    for (const user of data) {
      if (typeof user === 'string' && user.length > 3) {
        migrated[user] = {
          addedAt: now,
          expiry: now + (30 * 24 * 60 * 60 * 1000),
          duration: 30 * 24 * 60 * 60 * 1000
        }
      }
    }
    
    fs.writeFileSync(PREMIUM_FILE, JSON.stringify(migrated, null, 2))
    return migrated
  }
  
  return data
}

function savePremium(data) {
  fs.writeFileSync(PREMIUM_FILE, JSON.stringify(data, null, 2))
}

export function isPremium(userId) {
  const premiumData = loadPremium()
  const user = userId.split('@')[0].split(':')[0]
  
  if (!premiumData[user]) return false
  
  // Check expiry
  const now = Date.now()
  if (premiumData[user].expiry && now > premiumData[user].expiry) {
    delete premiumData[user]
    savePremium(premiumData)
    return false
  }
  
  return true
}

export function addPremium(userId, duration) {
  const premiumData = loadPremium()
  // Normalize: hapus @lid, @s.whatsapp.net, :device
  const user = userId.split('@')[0].split(':')[0]
  const now = Date.now()
  
  // Default 30 hari kalo ga ada duration
  const ms = duration || (30 * 24 * 60 * 60 * 1000)
  
  premiumData[user] = {
    addedAt: now,
    expiry: now + ms,
    duration: ms
  }
  
  savePremium(premiumData)
  return { success: true, expiry: now + ms }
}

export function removePremium(userId) {
  const premiumData = loadPremium()
  const user = userId.split('@')[0].split(':')[0]
  
  if (!premiumData[user]) return false
  
  delete premiumData[user]
  savePremium(premiumData)
  return true
}

export function getPremiumInfo(userId) {
  const premiumData = loadPremium()
  const user = userId.split('@')[0].split(':')[0]
  
  if (!premiumData[user]) return null
  
  const now = Date.now()
  const timeLeft = premiumData[user].expiry - now
  
  if (timeLeft <= 0) {
    delete premiumData[user]
    savePremium(premiumData)
    return null
  }
  
  return {
    expiry: premiumData[user].expiry,
    timeLeft,
    days: Math.floor(timeLeft / (1000 * 60 * 60 * 24)),
    hours: Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  }
}

export function listPremium() {
  const premiumData = loadPremium()
  const now = Date.now()
  const list = []
  
  for (const [user, data] of Object.entries(premiumData)) {
    const timeLeft = data.expiry - now
    if (timeLeft <= 0) continue
    
    list.push({
      user,
      expiry: data.expiry,
      days: Math.floor(timeLeft / (1000 * 60 * 60 * 24))
    })
  }
  
  return list.sort((a, b) => b.expiry - a.expiry)
}

export function parseDuration(durationStr) {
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
  
  return units[unit] ? value * units[unit] : null
}

// ============ OWNER ============

export function isOwner(userId) {
  return config.owner.includes(userId)
}

export function hasUnlimitedLimit(userId) {
  return isOwner(userId) || isPremium(userId)
}

export function hasUnlimitedCoins(userId) {
  return isOwner(userId) || isPremium(userId)
}

// ============ ECONOMY ============

function loadEconomy() {
  if (!fs.existsSync(ECONOMY_FILE)) {
    fs.writeFileSync(ECONOMY_FILE, JSON.stringify({}))
    return {}
  }
  return JSON.parse(fs.readFileSync(ECONOMY_FILE, 'utf-8'))
}

function saveEconomy(data) {
  fs.writeFileSync(ECONOMY_FILE, JSON.stringify(data, null, 2))
}

export function getUser(userId) {
  const economy = loadEconomy()
  const user = userId.split('@')[0].split(':')[0]
  
  if (!economy[user]) {
    economy[user] = {
      coins: 0,
      limit: 10,
      lastDaily: 0
    }
    saveEconomy(economy)
  }
  
  return economy[user]
}

export function updateUser(userId, data) {
  const economy = loadEconomy()
  const user = userId.split('@')[0].split(':')[0]
  economy[user] = { ...economy[user], ...data }
  saveEconomy(economy)
}

export function addCoins(userId, amount) {
  if (hasUnlimitedCoins(userId)) return Infinity
  
  const userData = getUser(userId)
  userData.coins += amount
  updateUser(userId, userData)
  return userData.coins
}

export function removeCoins(userId, amount) {
  if (hasUnlimitedCoins(userId)) return true
  
  const userData = getUser(userId)
  if (userData.coins < amount) return false
  
  userData.coins -= amount
  updateUser(userId, userData)
  return true
}

export function addLimit(userId, amount) {
  if (hasUnlimitedLimit(userId)) return Infinity
  
  const userData = getUser(userId)
  userData.limit += amount
  updateUser(userId, userData)
  return userData.limit
}

export function useLimit(userId) {
  if (hasUnlimitedLimit(userId)) return true
  
  const userData = getUser(userId)
  if (userData.limit <= 0) return false
  
  userData.limit--
  updateUser(userId, userData)
  return true
}

export function canDaily(userId) {
  const userData = getUser(userId)
  const now = Date.now()
  
  if (now - userData.lastDaily < CONFIG.dailyCooldown) {
    const timeLeft = CONFIG.dailyCooldown - (now - userData.lastDaily)
    const hours = Math.floor(timeLeft / (1000 * 60 * 60))
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))
    return { available: false, cooldown: hours + "h " + minutes + "m" }
  }
  
  return { available: true }
}

export function claimDaily(userId) {
  const userData = getUser(userId)
  userData.lastDaily = Date.now()
  
  if (!hasUnlimitedCoins(userId)) {
    userData.coins += CONFIG.dailyCoins
  }
  
  updateUser(userId, userData)
  return CONFIG.dailyCoins
}

export function buyLimit(userId, amount) {
  const cost = amount * CONFIG.limitPrice
  const userData = getUser(userId)
  
  if (hasUnlimitedLimit(userId)) {
    return { success: false, reason: "Lu udah unlimited limit!" }
  }
  
  if (!hasUnlimitedCoins(userId) && userData.coins < cost) {
    return { success: false, reason: "Coin kurang!" }
  }
  
  if (!hasUnlimitedCoins(userId)) {
    userData.coins -= cost
  }
  
  userData.limit += amount
  updateUser(userId, userData)
  return { success: true, cost, newLimit: userData.limit }
}

export function transfer(fromUserId, toUserId, amount, type = 'coins') {
  const fromUser = getUser(fromUserId)
  const toUser = getUser(toUserId)
  
  if (type === 'coins') {
    if (!hasUnlimitedCoins(fromUserId)) {
      if (fromUser.coins < amount) return { success: false, reason: "Coin kurang!" }
      fromUser.coins -= amount
    }
    if (!hasUnlimitedCoins(toUserId)) {
      toUser.coins += amount
    }
  } else if (type === 'limit') {
    if (!hasUnlimitedLimit(fromUserId)) {
      if (fromUser.limit < amount) return { success: false, reason: "Limit kurang!" }
      fromUser.limit -= amount
    }
    if (!hasUnlimitedLimit(toUserId)) {
      toUser.limit += amount
    }
  } else {
    return { success: false, reason: "Type tidak valid!" }
  }
  
  updateUser(fromUserId, fromUser)
  updateUser(toUserId, toUser)
  return { success: true, fromUser, toUser }
}

// ============ GAMES ============

function loadGames() {
  if (!fs.existsSync(GAME_FILE)) {
    fs.writeFileSync(GAME_FILE, JSON.stringify({}))
    return {}
  }
  return JSON.parse(fs.readFileSync(GAME_FILE, 'utf-8'))
}

function saveGames(data) {
  fs.writeFileSync(GAME_FILE, JSON.stringify(data, null, 2))
}

export function startGame(userId, gameType) {
  const games = loadGames()
  const user = userId.split('@')[0].split(':')[0]
  
  games[user] = {
    type: gameType,
    startTime: Date.now(),
    active: true
  }
  
  saveGames(games)
}

export function endGame(userId, won = false) {
  const games = loadGames()
  const user = userId.split('@')[0].split(':')[0]
  
  if (!games[user] || !games[user].active) return { success: false }
  
  const game = games[user]
  delete games[user]
  saveGames(games)
  
  if (won) {
    const reward = CONFIG.gameRewards[game.type] || 10
    addCoins(userId, reward)
    return { success: true, reward }
  }
  
  return { success: true, reward: 0 }
}

export function getLeaderboard(type = "coins", limit = 10) {
  const economy = loadEconomy()
  
  return Object.entries(economy)
    .sort((a, b) => b[1][type] - a[1][type])
    .slice(0, limit)
    .map(([user, data]) => ({
      user,
      coins: data.coins,
      limit: data.limit
    }))
}

export { CONFIG }
