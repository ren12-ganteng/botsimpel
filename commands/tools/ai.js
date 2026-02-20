import axios from "axios"

export default {
  command: ["ai", "gpt", "chatgpt", "openai"],
  
  async execute(m, { conn, args }) {
    const quotedText =
      m.message?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation ||
      m.message?.extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text

    const question = args.join(" ") || quotedText

    if (!question) {
      return m.reply(`*🤖 AI CHATBOT*

*Cara pake:*
.ai <pertanyaan>

*Contoh:*
.ai Apa itu JavaScript?
.ai Buatin puisi tentang cinta

*Tips:*
Reply pesan + .ai`)
    }

    await conn.sendMessage(m.chat, { 
      react: { text: '🤖', key: m.key } 
    })

    try {
      let response
      
      try {
        const api1 = `https://widipe.com/openai=${encodeURIComponent(question)}`
        response = await axios.get(api1, { 
          timeout: 30000,
          headers: {
            'User-Agent': 'Mozilla/5.0'
          }
        })
        
        if (response.data && response.data.result) {
          const answer = response.data.result
          
          await conn.sendMessage(m.chat, { 
            react: { text: '✅', key: m.key } 
          })
          
          return m.reply(`*🤖 AI Answer:*\n\n${answer}`)
        }
      } catch (err) {
        console.log("API 1 failed, trying API 2...")
      }

      try {
        const api2 = `https://api.rifza.my.id/api/ai/chatgpt=${encodeURIComponent(question)}`
        response = await axios.get(api2, { 
          timeout: 30000,
          headers: {
            'User-Agent': 'Mozilla/5.0'
          }
        })
        
        if (response.data && response.data.data && response.data.data.response) {
          const answer = response.data.data.response
          
          await conn.sendMessage(m.chat, { 
            react: { text: '✅', key: m.key } 
          })
          
          return m.reply(`*🤖 AI Answer:*\n\n${answer}`)
        }
      } catch (err) {
        console.log("API 2 failed, trying API 3...")
      }

      try {
        const api3 = `https://api.ryzendesu.vip/api/ai/chatgpt=${encodeURIComponent(question)}`
        response = await axios.get(api3, { 
          timeout: 30000
        })
        
        if (response.data && response.data.result) {
          const answer = response.data.result
          
          await conn.sendMessage(m.chat, { 
            react: { text: '✅', key: m.key } 
          })
          
          return m.reply(`*🤖 AI Answer:*\n\n${answer}`)
        }
      } catch (err) {
        console.log("All APIs failed")
      }

      throw new Error("All APIs failed")

    } catch (error) {
      console.error('AI error:', error.message)
      
      await conn.sendMessage(m.chat, { 
        react: { text: '❌', key: m.key } 
      })

      if (error.message && error.message.includes('timeout')) {
        return m.reply("❌ Timeout! AI lagi sibuk, coba lagi nanti.")
      }

      return m.reply("❌ Gagal dapetin jawaban AI!\n\nCoba lagi dalam beberapa saat!")
    }
  }
}