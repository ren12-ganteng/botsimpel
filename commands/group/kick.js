export default {
  command: ["kick", "remove", "keluarin"],
  admin: true,
  group: true,

  async execute(m, { conn, args }) {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
    const quoted = m.message?.extendedTextMessage?.contextInfo?.participant
    
    // Support kick multiple (mention banyak)
    let targets = [...mentioned]
    if (quoted && !targets.includes(quoted)) targets.push(quoted)

    if (targets.length === 0) {
      return m.reply("❌ Tag atau reply user yang mau dikick!\n\nContoh:\n.kick @user\n.kick @user1 @user2\n[Reply] .kick")
    }

    try {
      const meta = await conn.groupMetadata(m.chat)
      const admins = meta.participants.filter(p => p.admin).map(p => p.id)
      const botId = conn.user.id.replace(/:.*@/, '@')

      let success = []
      let failed = []

      for (const target of targets) {
        // Jangan kick diri sendiri
        if (target === botId) {
          failed.push({ user: target, reason: "itu bot sendiri!" })
          continue
        }

        // Jangan kick admin
        if (admins.includes(target)) {
          failed.push({ user: target, reason: "dia admin!" })
          continue
        }

        try {
          await conn.groupParticipantsUpdate(m.chat, [target], "remove")
          success.push(target)
        } catch (err) {
          failed.push({ user: target, reason: "gagal" })
        }
      }

      let msg = ""

      if (success.length > 0) {
        msg += `✅ *KICKED!*\n\n`
        msg += success.map(u => `👤 @${u.split('@')[0]}`).join('\n')
        msg += "\n\nSudah dikeluarkan dari grup!"
      }

      if (failed.length > 0) {
        if (msg) msg += "\n\n"
        msg += `❌ *GAGAL:*\n`
        msg += failed.map(f => `• @${f.user.split('@')[0]} - ${f.reason}`).join('\n')
      }

      await conn.sendMessage(m.chat, {
        text: msg,
        mentions: [...success, ...failed.map(f => f.user)]
      })

    } catch (err) {
      return m.reply("❌ Gagal kick!\n\nPastiin bot adalah admin grup.")
    }
  }
}