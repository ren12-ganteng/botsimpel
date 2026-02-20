export default {
  command: ["pler"],
  owner: false,

  async execute(m, { conn, isOwner }) {
    try {
      const context = m.message?.extendedTextMessage?.contextInfo

      if (!context?.stanzaId) {
        return m.reply("❌ Reply pesan yang mau dihapus!")
      }

      const key = {
        remoteJid: m.chat,
        fromMe: context.participant
          ? context.participant === conn.user.id
          : false,
        id: context.stanzaId,
        participant: context.participant
      }

      // 🔥 OWNER MODE (hapus paksa)
      if (isOwner) {
        return await conn.sendMessage(m.chat, { delete: key })
      }

      // ===== MODE NORMAL =====
      if (m.isGroup) {
        const metadata = await conn.groupMetadata(m.chat)
        const admins = metadata.participants
          .filter(p => p.admin)
          .map(p => p.id)

        const isBotAdmin = admins.includes(conn.user.id)
        const isUserAdmin = admins.includes(m.sender)

        if (!isBotAdmin) {
          return m.reply("❌ Bot bukan admin!")
        }

        if (!isUserAdmin) {
          return m.reply("❌ Hanya admin yang bisa hapus pesan orang lain!")
        }
      }

      await conn.sendMessage(m.chat, { delete: key })

    } catch (err) {
      console.log(err)
      m.reply("❌ Gagal menghapus pesan!")
    }
  }
}