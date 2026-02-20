import axios from "axios";

export default {
  command: ["pin", "pinterest"],
  category: "search",

  async execute(m, { conn, args }) {
    if (!args.length) {
      return m.reply("masukin query dulu");
    }

    const query = args.join(" ");
    const api = "https://api.lexcode.biz.id/api/search/pinterest?q=" + encodeURIComponent(query);

    try {
      m.reply("nyari dulu...");

      const res = await axios.get(api);
      const data = res.data;

      if (!data || !data.result || !data.result.length) {
        return m.reply("ga nemu hasil");
      }

      const random = data.result[Math.floor(Math.random() * data.result.length)];

      await conn.sendMessage(m.chat, {
        image: { url: random },
        caption: "hasil pinterest: " + query
      }, { quoted: m });

    } catch (e) {
      console.log(e);
      m.reply("error ambil data");
    }
  }
};