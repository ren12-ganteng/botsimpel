import fs from "fs"

const USER_FILE = "./data/users.json"

function loadUsers() {
  if (!fs.existsSync(USER_FILE)) {
    fs.writeFileSync(USER_FILE, JSON.stringify({}))
    return {}
  }
  return JSON.parse(fs.readFileSync(USER_FILE, 'utf-8'))
}

function saveUsers(data) {
  fs.writeFileSync(USER_FILE, JSON.stringify(data, null, 2))
}

export function isRegistered(userId) {
  const users = loadUsers()
  const user = userId.split('@')[0]
  return !!users[user]
}

export function registerUser(userId, name = "User") {
  const users = loadUsers()
  const user = userId.split('@')[0]
  
  if (users[user]) {
    return { success: false, reason: "Udah terdaftar!" }
  }
  
  users[user] = {
    name: name,
    registeredAt: Date.now(),
    totalCommands: 0
  }
  
  saveUsers(users)
  
  return { success: true, data: users[user] }
}

export function getUser(userId) {
  const users = loadUsers()
  const user = userId.split('@')[0]
  return users[user] || null
}

export function incrementCommand(userId) {
  const users = loadUsers()
  const user = userId.split('@')[0]
  
  if (users[user]) {
    users[user].totalCommands = (users[user].totalCommands || 0) + 1
    saveUsers(users)
  }
}

export function getTotalUsers() {
  const users = loadUsers()
  return Object.keys(users).length
}
