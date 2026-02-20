export default {
  command: ["promote", "jadmin", "setadmin"],
  admin: true,
  group: true,

  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted

    if (!target) {
      return m.reply("❌ Tag atau reply user yang mau dijadiin admin!\n\nContoh:\n.promote @user\n[Reply] .promote")
    }

    try {
      const meta = await conn.groupMetadata(m.chat)
      const admins = meta.participants.filter(p => p.admin).map(p => p.id)

      if (admins.includes(target)) {
        return m.reply(`❌ @${target.split('@')[0]} udah jadi admin!`, { mentions: [target] })
      }

      await conn.groupParticipantsUpdate(m.chat, [target], "promote")

      await conn.sendMessage(m.chat, {
        text: `✅ *PROMOTE ADMIN*\n\n👤 @${target.split('@')[0]} sekarang jadi admin!`,
        mentions: [target]
      })

    } catch (err) {
      return m.reply("❌ Gagal promote!\n\nPastiin bot adalah admin grup.")
    }
  }
}