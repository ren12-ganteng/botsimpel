export default {
  command: ["add", "addmember", "invite"],
  admin: true,
  group: true,

  async execute(m, { conn, args }) {
    if (!args[0]) {
      return m.reply("❌ Masukkan nomor yang mau di-add!\n\nContoh:\n.add 628xxx\n.add 628xxx 628yyy (multiple)\n\n⚠️ Format: 628xxx (tanpa + atau 0 di depan)")
    }

    // Support multiple nomor
    const numbers = args.map(n => {
      let num = n.replace(/[^0-9]/g, '')
      if (num.startsWith('0')) num = '62' + num.slice(1)
      if (!num.startsWith('62')) num = '62' + num
      return num + '@s.whatsapp.net'
    })

    try {
      const results = await conn.groupParticipantsUpdate(m.chat, numbers, "add")

      let success = []
      let failed = []

      for (const result of results) {
        const num = result.jid || result
        const status = result.status

        if (status === "200" || status === 200) {
          success.push(num)
        } else if (status === "403") {
          failed.push({ user: num, reason: "privacy setting (ga bisa di-add)" })
        } else if (status === "408") {
          failed.push({ user: num, reason: "nomor tidak terdaftar di WA" })
        } else if (status === "409") {
          failed.push({ user: num, reason: "udah ada di grup" })
        } else {
          failed.push({ user: num, reason: "gagal (status: " + status + ")" })
        }
      }

      let msg = ""

      if (success.length > 0) {
        msg += `✅ *BERHASIL DI-ADD!*\n\n`
        msg += success.map(u => `👤 @${u.split('@')[0]}`).join('\n')
        msg += "\n\nSelamat datang di grup!"
      }

      if (failed.length > 0) {
        if (msg) msg += "\n\n"
        msg += `❌ *GAGAL:*\n`
        msg += failed.map(f => `• ${f.user.split('@')[0]} - ${f.reason}`).join('\n')
      }

      await conn.sendMessage(m.chat, {
        text: msg,
        mentions: success
      })

    } catch (err) {
      return m.reply("❌ Gagal add member!\n\nPastiin bot adalah admin grup.\nError: " + err.message)
    }
  }
}