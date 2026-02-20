export default {
  command: ["tagme"],
  description: "Tag diri sendiri",
  category: "fun",
  group: true, // khusus grup
  
  async execute(m, { conn, args }) {
    const text = args.join(" ") || "Halo!"

    // Ambil nomor pengirim
    const sender = m.key.participant || m.key.remoteJid

    try {
      await conn.sendMessage(m.chat, {
        text: `@${sender.split("@")[0]} ${text}`,
        mentions: [sender]
      })
    } catch (error) {
      console.error("Error tagme:", error)
      await m.reply("❌ Gagal tag, coba lagi!")
    }
  }
}
