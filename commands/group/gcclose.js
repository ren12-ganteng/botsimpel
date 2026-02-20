export default {
  command: ["close", "gcclose"],
  group: true,
  admin: true,
  
  async execute(m, { conn, args }) {
    try {
      // Tutup grup (hanya admin yang bisa kirim pesan)
      await conn.groupSettingUpdate(m.chat, 'announcement')
      
      await m.reply("✅ Grup berhasil ditutup!\n\nSekarang hanya admin yang bisa kirim pesan.")
      
    } catch (error) {
      console.error('Error close grup:', error)
      m.reply("❌ Gagal tutup grup!\n\nPastikan bot adalah admin.")
    }
  }
}
