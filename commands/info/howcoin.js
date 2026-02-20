export default {
  command: ["howcoin", "tutorialcoin", "caracoin"],
  
  async execute(m, { conn, args }) {
    let msg = "*💰 CARA DAPETIN COIN*\n\n"
    msg += "*🎯 METHOD 1: DAILY CLAIM*\n"
    msg += "Ketik: .daily\n"
    msg += "Reward: 100 coins\n"
    msg += "Cooldown: 24 jam\n"
    msg += "Tips: Claim tiap hari!\n\n"
    
    msg += "*🎮 METHOD 2: MAIN GAME*\n"
    msg += "Ketik: .susunkata\n"
    msg += "Reward: 20 coins (kalo menang)\n"
    msg += "Cooldown: 5 menit\n"
    msg += "Tips: Main berkali-kali!\n\n"
    
    msg += "*💸 METHOD 3: TRANSFER*\n"
    msg += "Minta temen transfer:\n"
    msg += ".transfer @kamu 100 coins\n"
    msg += "Reward: Tergantung temen\n\n"
    
    msg += "*🎁 METHOD 4: OWNER KASIH*\n"
    msg += "Owner bisa kasih coins:\n"
    msg += ".addcoins @user 1000\n"
    msg += "(Kalo owner baik hati)\n\n"
    
    msg += "*📊 CEK BALANCE:*\n"
    msg += ".balance atau .coin\n\n"
    
    msg += "*💡 TIPS:*\n"
    msg += "• Claim .daily tiap hari = 100 coins\n"
    msg += "• Main .susunkata 5x = 100 coins\n"
    msg += "• Dalam 1 hari bisa dapet 200+ coins!\n"
    msg += "• 1000 coins = 20 limit (.shop limit 20)"
    
    return m.reply(msg)
  }
}
