export default {
  command: ["demote", "deladmin", "rmadmin"],
  admin: true,
  group: true,

  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    const target = mentioned || quoted

    if (!target) {
      return m.reply("❌ Tag atau reply user yang mau di-demote!\n\nContoh:\n.demote @user\n[Reply] .demote")
    }

    try {
      const meta = await conn.groupMetadata(m.chat)
      const admins = meta.participants.filter(p => p.admin).map(p => p.id)

      if (!admins.includes(target)) {
        return m.reply(`❌ @${target.split('@')[0]} bukan admin!`, { mentions: [target] })
      }

      await conn.groupParticipantsUpdate(m.chat, [target], "demote")

      await conn.sendMessage(m.chat, {
        text: `✅ *DEMOTE ADMIN*\n\n👤 @${target.split('@')[0]} udah dicopot dari admin!`,
        mentions: [target]
      })

    } catch (err) {
      return m.reply("❌ Gagal demote!\n\nPastiin bot adalah admin grup.")
    }
  }
}