import fs from "fs"
import path from "path"

// ===== API DATABASE =====
const API_DATABASE = {
  tiktok: [
    { name: "Tiklydown", url: "https://api.tiklydown.eu.org/api/download?url=" },
    { name: "TikWM", url: "https://api.tikwm.com/api/?url=" },
    { name: "Neoxr", url: "https://api.neoxr.eu/api/tiktok?url=" }
  ],
  instagram: [
    { name: "Neoxr", url: "https://api.neoxr.eu/api/ig?url=" },
    { name: "Agatz", url: "https://api.agatz.xyz/api/instagram?url=" }
  ],
  youtube: [
    { name: "Agatz MP3", url: "https://api.agatz.xyz/api/ytmp3?url=" },
    { name: "Agatz MP4", url: "https://api.agatz.xyz/api/ytmp4?url=" }
  ],
  twitter: [
    { name: "Agatz", url: "https://api.agatz.xyz/api/twitter?url=" }
  ],
  facebook: [
    { name: "Agatz", url: "https://api.agatz.xyz/api/facebook?url=" }
  ],
  ai: [
    { name: "GPT-4", url: "https://api.agatz.xyz/api/gpt4?message=" },
    { name: "Lumin AI", url: "https://luminai.my.id/?text=" }
  ]
}

// ===== WIZARD HANDLER =====
export async function handleWizard(m, conn, text) {
  const from = m.chat
  const wizard = global.wizardState[from]
  
  if (!wizard) return false
  
  // Step 1: Pilih kategori
  if (wizard.step === 1) {
    const choice = parseInt(text.trim())
    
    if (![1, 2, 3, 4].includes(choice)) {
      await conn.sendMessage(from, { 
        text: "❌ Pilih angka 1-4 aja!" 
      })
      return true
    }
    
    const categories = {
      1: { name: 'general', owner: false, admin: false, group: false },
      2: { name: 'owner', owner: true, admin: false, group: false },
      3: { name: 'admin', owner: false, admin: true, group: false },
      4: { name: 'group', owner: false, admin: false, group: true }
    }
    
    wizard.data.category = categories[choice]
    wizard.step = 2
    
    await conn.sendMessage(from, { 
      text: `✅ Kategori: *${wizard.data.category.name}*

*🧙 Step 2/6*

Apa yang command ini lakukan?
Tulis deskripsi singkat.

Contoh: "Download video dari Instagram"` 
    })
    return true
  }
  
  // Step 2: Deskripsi
  if (wizard.step === 2) {
    wizard.data.description = text.trim()
    wizard.step = 3
    
    await conn.sendMessage(from, { 
      text: `✅ Deskripsi saved!

*🧙 Step 3/6*

Command ini butuh argument/parameter ga?

1. Ya (misal: link, text, dll)
2. Tidak (langsung execute)

Reply dengan angka (1/2)` 
    })
    return true
  }
  
  // Step 3: Arguments
  if (wizard.step === 3) {
    const choice = parseInt(text.trim())
    
    if (![1, 2].includes(choice)) {
      await conn.sendMessage(from, { 
        text: "❌ Pilih 1 atau 2!" 
      })
      return true
    }
    
    wizard.data.needArgs = choice === 1
    wizard.step = 4
    
    if (wizard.data.needArgs) {
      await conn.sendMessage(from, { 
        text: `*🧙 Step 4/6*

Apa yang harus user kirim?

Contoh:
- "link Instagram"
- "text untuk stiker"
- "nomor target"

Tulis contoh usage:` 
      })
    } else {
      wizard.step = 5
      await conn.sendMessage(from, { 
        text: `*🧙 Step 5/6*

Pilih template code:

1. Simple Reply - Bot reply text aja
2. Download/API - Fetch data dari API
3. Media Handler - Handle foto/video/stiker
4. Advanced - Code custom sendiri

Reply dengan angka (1-4)` 
      })
    }
    return true
  }
  
  // Step 4: Usage example
  if (wizard.step === 4) {
    wizard.data.usage = text.trim()
    wizard.step = 5
    
    await conn.sendMessage(from, { 
      text: `*🧙 Step 5/6*

Pilih template code:

1. Simple Reply - Bot reply text aja
2. Download/API - Fetch data dari API
3. Media Handler - Handle foto/video/stiker
4. Advanced - Code custom sendiri

Reply dengan angka (1-4)` 
    })
    return true
  }
  
  // Step 5: Template type
  if (wizard.step === 5) {
    const choice = parseInt(text.trim())
    
    if (![1, 2, 3, 4].includes(choice)) {
      await conn.sendMessage(from, { 
        text: "❌ Pilih angka 1-4!" 
      })
      return true
    }
    
    wizard.data.templateType = choice
    
    // Kalo pilih Download/API, tanya API mana
    if (choice === 2) {
      wizard.step = 6
      
      let apiList = `*🧙 Step 6/6 - PILIH API*

Pilih API yang mau dipake:

*DOWNLOADER:*
1. TikTok
2. Instagram
3. YouTube
4. Twitter
5. Facebook

*AI:*
6. ChatGPT/AI

*CUSTOM:*
7. Custom API (tulis sendiri)

Reply dengan angka (1-7)`
      
      await conn.sendMessage(from, { 
        text: apiList 
      })
      return true
    } else {
      // Langsung generate kalo bukan API
      return await generateCode(wizard, conn, from)
    }
  }
  
  // Step 6: Pilih API (khusus template Download)
  if (wizard.step === 6) {
    const choice = parseInt(text.trim())
    
    if (![1, 2, 3, 4, 5, 6, 7].includes(choice)) {
      await conn.sendMessage(from, { 
        text: "❌ Pilih angka 1-7!" 
      })
      return true
    }
    
    const apiChoices = {
      1: 'tiktok',
      2: 'instagram',
      3: 'youtube',
      4: 'twitter',
      5: 'facebook',
      6: 'ai',
      7: 'custom'
    }
    
    wizard.data.apiType = apiChoices[choice]
    
    // Kalo custom, tanya URL
    if (choice === 7) {
      await conn.sendMessage(from, { 
        text: `*CUSTOM API*

Tulis URL API nya:

Contoh:
https://api.example.com/download?url=

*Note:* Pake {URL} buat placeholder link` 
      })
      wizard.step = 7
      return true
    }
    
    // Generate code langsung
    return await generateCode(wizard, conn, from)
  }
  
  // Step 7: Custom API URL
  if (wizard.step === 7) {
    wizard.data.customAPI = text.trim()
    return await generateCode(wizard, conn, from)
  }
  
  return false
}

// ===== GENERATE CODE FUNCTION =====
async function generateCode(wizard, conn, from) {
  const cmdName = wizard.cmdName
  const data = wizard.data
  
  let code = ""
  
  // Template 1: Simple Reply
  if (data.templateType === 1) {
    code = `export default {
  command: ["${cmdName}"],${data.category.owner ? '\n  owner: true,' : ''}${data.category.admin ? '\n  admin: true,' : ''}${data.category.group ? '\n  group: true,' : ''}
  
  async execute(m, { conn, args }) {
    ${data.needArgs ? `if (args.length === 0) {
      return m.reply("Kirim ${data.usage}!\\n\\nContoh: .${cmdName} ${data.usage}")
    }
    
    const input = args.join(" ")
    ` : ''}
    // ${data.description}
    await m.reply("✅ Command ${cmdName} berhasil!")
  }
}
`
  }
  
  // Template 2: Download/API
  if (data.templateType === 2) {
    let apiUrl = ""
    let apiName = ""
    
    if (data.apiType === 'custom') {
      apiUrl = data.customAPI
      apiName = "Custom API"
    } else {
      const apis = API_DATABASE[data.apiType]
      if (apis && apis.length > 0) {
        apiUrl = apis[0].url
        apiName = apis[0].name
      }
    }
    
    code = `import axios from "axios"

export default {
  command: ["${cmdName}"],${data.category.owner ? '\n  owner: true,' : ''}${data.category.admin ? '\n  admin: true,' : ''}${data.category.group ? '\n  group: true,' : ''}
  
  async execute(m, { conn, args }) {
    if (args.length === 0) {
      return m.reply("Kirim ${data.usage}!\\n\\nContoh: .${cmdName} ${data.usage}")
    }

    const url = args[0]
    
    await m.reply("⏳ Tunggu bentar...")

    try {
      // API: ${apiName}
      const api = \`${apiUrl}\${encodeURIComponent(url)}\`
      const response = await axios.get(api, { 
        timeout: 20000 
      })
      
      const data = response.data
      
      // TODO: Process response & kirim hasil
      // console.log(data)
      
      await m.reply("✅ Berhasil!")
      
    } catch (error) {
      console.error(error)
      m.reply("❌ Gagal! Coba lagi nanti")
    }
  }
}
`
  }
  
  // Template 3: Media Handler
  if (data.templateType === 3) {
    code = `import { downloadContentFromMessage } from "@whiskeysockets/baileys"

export default {
  command: ["${cmdName}"],${data.category.owner ? '\n  owner: true,' : ''}${data.category.admin ? '\n  admin: true,' : ''}${data.category.group ? '\n  group: true,' : ''}
  
  async execute(m, { conn, args }) {
    const quoted = m.message?.extendedTextMessage?.contextInfo
    if (!quoted?.quotedMessage?.imageMessage) {
      return m.reply("Reply gambar nya!\\n\\nContoh: reply foto terus ketik .${cmdName}")
    }

    await m.reply("⏳ Processing...")

    try {
      // Download media
      const stream = await downloadContentFromMessage(quoted.quotedMessage.imageMessage, 'image')
      let buffer = Buffer.from([])
      
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
      }

      // TODO: Process buffer & kirim hasil
      await m.reply("✅ Done!")
      
    } catch (error) {
      console.error(error)
      m.reply("❌ Gagal process media!")
    }
  }
}
`
  }
  
  // Template 4: Advanced
  if (data.templateType === 4) {
    code = `export default {
  command: ["${cmdName}"],${data.category.owner ? '\n  owner: true,' : ''}${data.category.admin ? '\n  admin: true,' : ''}${data.category.group ? '\n  group: true,' : ''}
  
  async execute(m, { conn, args }) {
    // ${data.description}
    
    try {
      // TODO: Custom logic disini
      
      await m.reply("✅ Success!")
    } catch (error) {
      console.error(error)
      m.reply("❌ Error!")
    }
  }
}
`
  }
  
  // Save file
  const filename = `${cmdName}.js`
  const filePath = path.join("./commands", filename)
  
  if (fs.existsSync(filePath)) {
    delete global.wizardState[from]
    await conn.sendMessage(from, { 
      text: `⚠️ File ${filename} sudah ada!

Command creation dibatalkan.
Pake .creator view ${filename} buat lihat.` 
    })
    return true
  }
  
  fs.writeFileSync(filePath, code)
  
  // Clear wizard state
  delete global.wizardState[from]
  
  let summary = `🎉 *WIZARD COMPLETE!*

✅ File created: *${filename}*
📝 Command: *.${cmdName}*
📂 Category: ${data.category.name}
📋 Description: ${data.description}`

  if (data.templateType === 2 && data.apiType) {
    summary += `\n🌐 API: ${data.apiType === 'custom' ? 'Custom' : data.apiType.toUpperCase()}`
  }

  summary += `\n\n\`\`\`javascript
${code}
\`\`\`

Command siap dipake! Auto-reload akan handle.`
  
  await conn.sendMessage(from, { text: summary })
  return true
}
