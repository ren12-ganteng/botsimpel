/**
 * Command: spotify
 * Usage:
 *   .spotify <judul lagu>
 *   .spotify <spotify track URL>
 *
 * Cara kerja:
 *  1. Search via iTunes Search API (publik, gratis, no key) → dapat track info
 *  2. Untuk URL Spotify → scrape metadata via oEmbed endpoint (resmi, publik)
 *  3. Preview audio 30 detik dari iTunes (lebih reliable dari Spotify)
 *
 * Tidak perlu API key apapun.
 * Install: npm install node-fetch
 */

const ITUNES_SEARCH   = "https://itunes.apple.com/search"
const SPOTIFY_OEMBED  = "https://open.spotify.com/oembed"

export default {
  command: ["spotify", "sp", "sptfy"],
  description: "Cari info & preview lagu (data dari iTunes + Spotify)",
  usage: ".spotify <judul / URL Spotify>",

  async execute(m, { conn, args }) {
    if (!args.length) {
      return m.reply(
        "❌ Kasih judul atau link Spotify\n" +
        "Contoh:\n" +
        "• .spotify Bohemian Rhapsody\n" +
        "• .spotify https://open.spotify.com/track/xxx"
      )
    }

    await m.reply("🔍 Nyari...")

    const input  = args.join(" ")
    const isSpotifyUrl = input.startsWith("https://open.spotify.com/")

    try {
      let track = null

      if (isSpotifyUrl) {
        // Ambil metadata dari Spotify oEmbed (resmi & public, no auth)
        track = await fetchFromSpotifyOEmbed(input)
        // oEmbed hanya kasih judul & thumbnail, search iTunes buat preview
        if (track) {
          const itunesData = await searchItunes(track.title)
          if (itunesData) {
            track.previewUrl   = itunesData.previewUrl
            track.artist       = track.artist || itunesData.artist
            track.album        = itunesData.album
            track.duration     = itunesData.duration
            track.releaseDate  = itunesData.releaseDate
            track.popularity   = null
          }
        }
      } else {
        // Search via iTunes API
        track = await searchItunes(input)
      }

      if (!track) return m.reply("❌ Lagu ga ketemu bro")

      // Format pesan info
      const popularityLine = track.popularity != null
        ? `🔥 *Popularitas:* ${track.popularity}/100\n` : ""

      const info =
        `🎵 *${track.title}*\n` +
        `👤 *Artis:* ${track.artist}\n` +
        `💿 *Album:* ${track.album || "-"}\n` +
        `📅 *Rilis:* ${track.releaseDate || "-"}\n` +
        `⏱ *Durasi:* ${track.duration || "-"}\n` +
        popularityLine +
        (track.spotifyUrl ? `🟢 Spotify: ${track.spotifyUrl}` : "") +
        (track.itunesUrl  ? `🎵 iTunes: ${track.itunesUrl}` : "")

      // Kirim thumbnail + info
      if (track.thumbnailUrl) {
        try {
          await conn.sendMessage(m.chat, {
            image: { url: track.thumbnailUrl },
            caption: info
          })
        } catch {
          await m.reply(info)
        }
      } else {
        await m.reply(info)
      }

      // Kirim preview 30 detik kalau ada
      if (track.previewUrl) {
        await m.reply("⏳ Ngirim preview 30 detik...")
        try {
          await conn.sendMessage(m.chat, {
            audio: { url: track.previewUrl },
            mimetype: "audio/mpeg",
            ptt: false,
            fileName: `${sanitize(track.title)}_preview.mp3`
          })
        } catch (audioErr) {
          console.error("[spotify audio]", audioErr.message)
          await m.reply("⚠️ Gagal kirim audio preview")
        }
      } else {
        await m.reply("ℹ️ Preview audio tidak tersedia untuk lagu ini")
      }

    } catch (err) {
      console.error("[spotify error]", err.message)
      m.reply("❌ Error: " + err.message?.slice(0, 100))
    }
  }
}

// ─────────────────────────────────────────────────────────
// Spotify oEmbed — resmi, publik, tanpa auth
// Hanya dapat: title, author_name, thumbnail_url
// ─────────────────────────────────────────────────────────
async function fetchFromSpotifyOEmbed(spotifyUrl) {
  const { default: fetch } = await import("node-fetch")

  const url = `${SPOTIFY_OEMBED}?url=${encodeURIComponent(spotifyUrl)}&format=json`
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    timeout: 10000
  })

  if (!res.ok) throw new Error(`Spotify oEmbed error: ${res.status}`)

  const data = await res.json()

  return {
    title:        data.title || "Unknown",
    artist:       data.author_name || "Unknown",
    album:        null,
    releaseDate:  null,
    duration:     null,
    thumbnailUrl: data.thumbnail_url || null,
    previewUrl:   null,
    spotifyUrl,
    itunesUrl:    null,
  }
}

// ─────────────────────────────────────────────────────────
// iTunes Search API — completely public, no key needed
// ─────────────────────────────────────────────────────────
async function searchItunes(query) {
  const { default: fetch } = await import("node-fetch")

  const url = `${ITUNES_SEARCH}?term=${encodeURIComponent(query)}&entity=song&limit=1&country=ID`
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    timeout: 10000
  })

  if (!res.ok) throw new Error(`iTunes API error: ${res.status}`)

  const data = await res.json()
  const item = data.results?.[0]
  if (!item) return null

  // iTunes thumbnail: default 100x100, minta yang 600x600
  const thumb = (item.artworkUrl100 || "").replace("100x100", "600x600")

  return {
    title:        item.trackName || "Unknown",
    artist:       item.artistName || "Unknown",
    album:        item.collectionName || "-",
    releaseDate:  item.releaseDate?.split("T")[0] || "-",
    duration:     formatMs(item.trackTimeMillis || 0),
    thumbnailUrl: thumb || null,
    previewUrl:   item.previewUrl || null,   // URL audio 30 detik dari Apple
    spotifyUrl:   null,
    itunesUrl:    item.trackViewUrl || null,
  }
}

// ─────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────
function formatMs(ms) {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

function sanitize(name) {
  return (name || "audio")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 60)
}
