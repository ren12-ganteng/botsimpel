/**
 * Command: tagall
 * Usage:
 *   .tagall            → tag semua dengan pesan default
 *   .tagall <pesan>    → tag semua dengan pesan custom
 *
 * Admin only, grup only
 */

export default {
  command: ["tagall", "mentionall", "everyone"],
  description: "Tag semua member grup",
  usage: ".tagall <pesan opsional>",
  group: true,
  admin: true,

  async execute(m, { conn, args }) {
    const meta    = m.metadata  // sudah diset di index.js karena admin: true
    const members = meta.participants.map(p => p.id)
    const pesan   = args.join(" ") || "📢 *Perhatian semua member!*"

    // Buat teks mention: @nomorhp untuk setiap member
    const mentionText = members
      .map(jid => `@${jid.split("@")[0]}`)
      .join(" ")

    const text = `${pesan}\n\n${mentionText}`

    await conn.sendMessage(m.chat, {
      text,
      mentions: members
    })
  }
}
