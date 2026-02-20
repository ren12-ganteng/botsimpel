import os from "os"

export default {
  command: ["ping", "Relz", "y"],
  async execute(m, { conn }) {
    const start = Date.now()

    // kirim pesan awal
    const sent = await conn.sendMessage(m.chat, {
      text: "🔄 ngecek status bot..."
    })

    const latency = Date.now() - start

    // uptime
    const uptimeSec = process.uptime()
    const jam = Math.floor(uptimeSec / 3600)
    const menit = Math.floor((uptimeSec % 3600) / 60)
    const detik = Math.floor(uptimeSec % 60)

    // RAM usage
    const used = process.memoryUsage().rss / 1024 / 1024
    const total = os.totalmem() / 1024 / 1024

    let status
    if (latency < 300) status = "🟢 cepet"
    else if (latency < 700) status = "🟡 normal"
    else status = "🔴 lemot"

    const teks = `
📡 *STATUS BOT*
⏱ latency : ${latency} ms
⚡ respon  : ${status}

⏳ uptime  : ${jam}j ${menit}m ${detik}s
💾 RAM     : ${used.toFixed(1)} MB / ${total.toFixed(0)} MB
🤖 status  : online
    `.trim()

    // EDIT PESAN (1 chat doang)
    await conn.sendMessage(
      m.chat,
      { text: teks, edit: sent.key }
    )
  }
}