import config from "../../config.js"

export default {
  command: ["mode"],
  owner: true,

  async execute(m, { args }) {
    if (!args[0]) {
      return m.reply(
        `mode sekarang: ${config.mode}\n\npilih:\npublic\nself\nprivate`
      )
    }

    const input = args[0].toLowerCase()

    if (!["public", "self", "private"].includes(input)) {
      return m.reply("pilih: public / self / private")
    }

    config.mode = input

    m.reply(`mode berhasil diganti ke *${input}*`)
  }
}