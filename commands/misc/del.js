export default {
  command: ["del", "delete"],
  owner: false,

  async execute(m, { conn }) {
    try {
      const context = m.message?.extendedTextMessage?.contextInfo

      if (!context?.stanzaId) {
        return m.reply("❌ Reply pesan yang mau dihapus!")
      }

      const key = {
        remoteJid: m.chat,
        fromMe: context.participant
          ? context.participant === conn.user.id
          : context.participant,
        id: context.stanzaId,
        participant: context.participant
      }

      await conn.sendMessage(m.chat, { delete: key })

    } catch (err) {
      console.log(err)
      m.reply("❌ Gagal menghapus pesan!")
    }
  }
}