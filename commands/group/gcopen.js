export default {
  command: ["open", "gcopen"],
  group: true,
  admin: true,
  
  async execute(m, { conn, args }) {
    try {
      // Buka grup (semua member bisa kirim pesan)
      await conn.groupSettingUpdate(m.chat, 'not_announcement')
      
      await m.reply("✅ Grup berhasil dibuka!\n\nSekarang semua member bisa kirim pesan.")
      
    } catch (error) {
      console.error('Error open grup:', error)
      m.reply("❌ Gagal buka grup!\n\nPastikan bot adalah admin.")
    }
  }
}
