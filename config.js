export default {
  // ===== PREFIX =====
  prefix: ".",
  
  // ===== OWNER =====
  // PENTING: Format HARUS @s.whatsapp.net (BUKAN @lid)
  owner: [
    "216806140731453@lid",
    "115500931629182@lid"
  ],
  
  // ===== MODE BOT =====
  // "public"  → Semua orang bisa pake di mana aja
  // "self"    → Cuma allowed groups yang bisa pake
  // "private" → Cuma di private chat (PC), ga bisa di grup
  mode: "public",
  
  // ===== ALLOWED GROUPS =====
  // Kalo mode = "public", cuma grup-grup ini yang bisa pake bot
  allowedGroups: [
    "120363404014194914@g.us",
    "120363422294137790@g.us",
    "120363425786488907@g.us"
  ],
  
  // ===== BOT INFO =====
  botName: "Relz",
  ownerName: "Owner",
  
  // ===== FITUR =====
  autoRead: false,
  autoTyping: true,
  autoRecording: false,
  
  // ===== LIMIT SYSTEM =====
  limit: {
    free: 25,
    premium: 1000
  }
}
