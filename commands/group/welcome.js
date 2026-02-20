import fs from "fs"

const dbPath = "./database/welcome.json"
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify({}))
}

export default {
  command: ["welcome"],
  group: true,
  admin: true,

  async execute(m, { args }) {
    const data = JSON.parse(fs.readFileSync(dbPath))
    const option = args[0]

    if (!option) {
      return m.reply("pakai:\n.welcome on\n.welcome off")
    }

    if (option === "on") {
      data[m.chat] = true
      fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
      return m.reply("✅ welcome diaktifkan di grup ini")
    }

    if (option === "off") {
      delete data[m.chat]
      fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
      return m.reply("❌ welcome dimatikan di grup ini")
    }

    m.reply("pilih on / off")
  }
}