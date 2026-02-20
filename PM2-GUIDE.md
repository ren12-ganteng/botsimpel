# SETUP PM2 - AUTO RESTART BOT

## ⚡ Kenapa Pake PM2?
- ✅ Auto restart kalo bot crash
- ✅ Bot jalan di background
- ✅ Command `.restart` beneran work
- ✅ Logs management
- ✅ Auto start on boot

---

## 📦 CARA INSTALL PM2

### Opsi 1: Pake Script Otomatis
```bash
cd ~/botsimpel
chmod +x setup-pm2.sh
./setup-pm2.sh
```

### Opsi 2: Manual Step by Step
```bash
# 1. Install PM2
npm install -g pm2

# 2. Start bot dengan PM2
pm2 start index.js --name "bot"

# 3. Save config
pm2 save

# 4. Setup auto-start on boot (opsional)
pm2 startup
```

---

## 🎮 PM2 COMMANDS

### Basic Commands
```bash
pm2 list          # Liat status semua process
pm2 logs          # Liat logs real-time
pm2 logs --lines 100  # Liat 100 baris terakhir
pm2 restart all   # Restart semua process
pm2 stop all      # Stop semua process
pm2 delete all    # Hapus dari PM2
```

### Monitoring
```bash
pm2 monit         # Monitor CPU & Memory usage
pm2 show bot      # Detail info bot
```

### Logs
```bash
pm2 logs bot      # Logs bot
pm2 flush         # Clear logs
```

---

## 🔄 CARA RESTART BOT

### Dari WhatsApp:
```
.restart
```

### Dari Terminal:
```bash
pm2 restart bot
# atau
pm2 restart all
```

---

## 🚀 CARA JALAN BOT

### Setelah setup PM2:
```bash
# Start
pm2 start bot

# Stop
pm2 stop bot

# Restart
pm2 restart bot

# Delete (hapus dari PM2)
pm2 delete bot
```

### Tanpa PM2 (cara lama):
```bash
npm start
```

---

## ⚠️ TROUBLESHOOTING

### Bot ga restart otomatis?
```bash
# Cek status PM2
pm2 list

# Restart PM2
pm2 restart all

# Re-install PM2
npm install -g pm2
```

### Command .restart ga work?
```bash
# Pastikan bot jalan pake PM2
pm2 list

# Kalo ga ada, start pake PM2
pm2 start index.js --name bot
```

### Bot crash terus?
```bash
# Liat error logs
pm2 logs bot --lines 50

# Restart
pm2 restart bot
```

---

## 💡 TIPS

1. **Always use PM2** - Bot ga bakal mati kalo crash
2. **Check logs** - Pake `pm2 logs` buat debug
3. **Save config** - Jangan lupa `pm2 save` setelah changes
4. **Monitor usage** - Pake `pm2 monit` buat liat resource

---

## 🎯 QUICK START

```bash
# Install PM2
npm install -g pm2

# Start bot
pm2 start index.js --name bot

# Save
pm2 save

# Done! Bot jalan di background
```

Sekarang command `.restart` bakal work! 🔥
