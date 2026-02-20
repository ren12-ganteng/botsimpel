export default {
  command: ["template", "cmdtemplate", "maketemplate"],
  owner: true,
  
  async execute(m, { conn, args }) {
    const type = args[0]?.toLowerCase()
    
    if (!type) {
      return m.reply("*📋 COMMAND TEMPLATES*\n\n*Available:*\n1. simple - Command simple\n2. reply - Butuh reply message\n3. args - Butuh arguments\n4. group - Khusus grup\n5. admin - Khusus admin\n6. owner - Khusus owner\n\n*Cara pake:*\n.template <type>\n\n*Contoh:*\n.template simple")
    }
    
    let template = ""
    
    if (type === "simple") {
      template = `export default {
  command: ["halo", "hello"],
  
  async execute(m, { conn, args }) {
    return m.reply("Halo! 👋")
  }
}`
    } else if (type === "reply") {
      template = `export default {
  command: ["quote"],
  
  async execute(m, { conn, args }) {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    
    if (!quoted) {
      return m.reply("❌ Reply pesan!")
    }
    
    const text = quoted.conversation || 
                 quoted.extendedTextMessage?.text ||
                 "No text"
    
    return m.reply("Quoted: " + text)
  }
}`
    } else if (type === "args") {
      template = `export default {
  command: ["say", "echo"],
  
  async execute(m, { conn, args }) {
    const text = args.join(" ")
    
    if (!text) {
      return m.reply("❌ Ketik sesuatu!\\n\\nContoh: .say hello world")
    }
    
    return m.reply(text)
  }
}`
    } else if (type === "group") {
      template = `export default {
  command: ["grouponly"],
  group: true,
  
  async execute(m, { conn, args }) {
    return m.reply("✅ Command ini cuma bisa di grup!")
  }
}`
    } else if (type === "admin") {
      template = `export default {
  command: ["adminonly"],
  admin: true,
  
  async execute(m, { conn, args }) {
    return m.reply("✅ Lu admin! 👑")
  }
}`
    } else if (type === "owner") {
      template = `export default {
  command: ["owneronly"],
  owner: true,
  
  async execute(m, { conn, args }) {
    return m.reply("✅ Lu owner! 👑")
  }
}`
    } else {
      return m.reply("❌ Template tidak ada!\\n\\nPilihan: simple, reply, args, group, admin, owner")
    }
    
    let msg = "*📋 TEMPLATE: " + type.toUpperCase() + "*\n\n"
    msg += "Copy script ini, kirim ke chat, lalu reply dengan:\n"
    msg += ".addcmd nama.js\n\n"
    msg += "```" + template + "```"
    
    return m.reply(msg)
  }
}
