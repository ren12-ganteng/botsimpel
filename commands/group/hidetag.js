export default {
  command: ["hidetag", "ht"],
  group: true,
  admin: true,

  async execute(m, { conn, args }) {
    if (!m.metadata) {
      m.metadata = await conn.groupMetadata(m.chat)
    }

    const participants = m.metadata.participants
    const mentions = participants.map(p => p.id)

    let text = args.join(" ")

    // kalau reply pesan
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage

    if (!text && !quoted) {
      return m.reply("kasih teks atau reply pesan dulu jir")
    }

    try {
      if (quoted) {
        await conn.sendMessage(m.chat, {
          forward: {
            key: {
              remoteJid: m.chat,
              fromMe: false,
              id: m.message.extendedTextMessage.contextInfo.stanzaId,
              participant: m.message.extendedTextMessage.contextInfo.participant
            },
            message: quoted
          },
          mentions
        })
      } else {
        await conn.sendMessage(m.chat, {
          text,
          mentions
        })
      }
    } catch (err) {
      console.log(err)
      m.reply("error jir")
    }
  }
}