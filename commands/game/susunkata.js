import { startGame, endGame } from "../../lib/economy.js"
import fs from "fs"

const GAME_STATE_FILE = "./data/game-susunkata.json"
const TIMEOUT = 60000 // 60 detik

const WORDS = [
  { word: "KOMPUTER", scrambled: "MUKPOTER", hint: "Alat elektronik" },
  { word: "SEKOLAH", scrambled: "KOHALES", hint: "Tempat belajar" },
  { word: "MAKANAN", scrambled: "NANMAKA", hint: "Dimakan" },
  { word: "TELEPON", scrambled: "PENOLTE", hint: "Alat komunikasi" },
  { word: "SEPATU", scrambled: "TUSEPA", hint: "Alas kaki" },
  { word: "BUKU", scrambled: "UKUB", hint: "Dibaca" },
  { word: "MOBIL", scrambled: "LIMBOM", hint: "Kendaraan" },
  { word: "PENSIL", scrambled: "SINPEL", hint: "Alat tulis" },
  { word: "KUCING", scrambled: "GICUNK", hint: "Hewan peliharaan" },
  { word: "MEJA", scrambled: "JAME", hint: "Furniture" },
  { word: "RUMAH", scrambled: "HUMRA", hint: "Tempat tinggal" },
  { word: "GELAS", scrambled: "SALEG", hint: "Wadah minum" }
]

function loadGameState() {
  if (!fs.existsSync(GAME_STATE_FILE)) {
    fs.writeFileSync(GAME_STATE_FILE, JSON.stringify({}))
    return {}
  }
  return JSON.parse(fs.readFileSync(GAME_STATE_FILE, 'utf-8'))
}

function saveGameState(state) {
  fs.writeFileSync(GAME_STATE_FILE, JSON.stringify(state, null, 2))
}

function cleanExpiredGames() {
  const activeGames = loadGameState()
  const now = Date.now()
  let cleaned = false
  
  Object.keys(activeGames).forEach(userId => {
    const game = activeGames[userId]
    const timeElapsed = now - game.startTime
    
    if (timeElapsed > TIMEOUT) {
      delete activeGames[userId]
      cleaned = true
      
      // Silent cleanup, no notification
      endGame(userId, false)
    }
  })
  
  if (cleaned) {
    saveGameState(activeGames)
  }
}

export default {
  command: ["susunkata", "sk"],
  
  async execute(m, { conn, args }) {
    const userId = m.key.participant || m.key.remoteJid
    
    // Silent cleanup dulu
    cleanExpiredGames()
    
    const activeGames = loadGameState()
    const existingGame = activeGames[userId]
    
    if (existingGame) {
      // Check if expired
      const timeElapsed = Date.now() - existingGame.startTime
      
      if (timeElapsed > TIMEOUT) {
        // Game expired - HAPUS SILENT, START BARU
        delete activeGames[userId]
        saveGameState(activeGames)
        endGame(userId, false)
        
        // Langsung start game baru (ga ada peringatan)
        const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)]
        
        activeGames[userId] = {
          word: randomWord.word,
          hint: randomWord.hint,
          scrambled: randomWord.scrambled,
          startTime: Date.now()
        }
        
        saveGameState(activeGames)
        startGame(userId, "susunkata")
        
        return m.reply("*🎮 SUSUN KATA*\n\n" +
          "Susun kata yang benar!\n\n" +
          "📝 Kata: *" + randomWord.scrambled + "*\n" +
          "💡 Hint: " + randomWord.hint + "\n\n" +
          "💰 Reward: 100 coins\n" +
          "⏱️ Waktu: 60 detik\n\n" +
          "Ketik jawaban lu!")
      }
      
      // Game masih aktif
      const answer = args.join(" ").toUpperCase().replace(/\s/g, '')
      
      if (!answer) {
        const timeLeft = Math.ceil((TIMEOUT - timeElapsed) / 1000)
        
        return m.reply("*🎮 GAME AKTIF*\n\n" +
          "📝 Kata: *" + existingGame.scrambled + "*\n" +
          "💡 Hint: " + existingGame.hint + "\n" +
          "⏱️ Sisa: " + timeLeft + " detik\n\n" +
          "Ketik jawaban lu!")
      }
      
      // Check jawaban
      if (answer === existingGame.word) {
        delete activeGames[userId]
        saveGameState(activeGames)
        endGame(userId, true)
        
        return m.reply("✅ *BENAR!*\n\n" +
          "Jawaban: *" + existingGame.word + "*\n" +
          "💰 +100 coins\n\n" +
          "Ketik .balance buat cek coin!\n" +
          "Ketik .susunkata buat main lagi!")
      } else {
        const timeLeft = Math.ceil((TIMEOUT - timeElapsed) / 1000)
        
        return m.reply("❌ *SALAH!*\n\n" +
          "Coba lagi!\n\n" +
          "💡 Hint: " + existingGame.hint + "\n" +
          "📝 Kata: *" + existingGame.scrambled + "*\n" +
          "⏱️ Sisa: " + timeLeft + " detik")
      }
    }
    
    // Start game baru
    const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)]
    
    activeGames[userId] = {
      word: randomWord.word,
      hint: randomWord.hint,
      scrambled: randomWord.scrambled,
      startTime: Date.now()
    }
    
    saveGameState(activeGames)
    startGame(userId, "susunkata")
    
    return m.reply("*🎮 SUSUN KATA*\n\n" +
      "Susun kata yang benar!\n\n" +
      "📝 Kata: *" + randomWord.scrambled + "*\n" +
      "💡 Hint: " + randomWord.hint + "\n\n" +
      "💰 Reward: 100 coins\n" +
      "⏱️ Waktu: 60 detik\n\n" +
      "Ketik jawaban lu!")
  }
}
