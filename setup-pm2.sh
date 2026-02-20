#!/bin/bash

echo "🔧 SETUP PM2 FOR AUTO-RESTART"
echo ""

# Install PM2
echo "📦 Installing PM2..."
npm install -g pm2

# Stop existing bot
echo "🛑 Stopping existing processes..."
pm2 delete all 2>/dev/null || true

# Start bot dengan PM2
echo "🚀 Starting bot with PM2..."
pm2 start index.js --name "whatsapp-bot"

# Save PM2 config
echo "💾 Saving PM2 config..."
pm2 save

# Setup PM2 startup (auto start on boot)
echo "⚙️ Setting up PM2 startup..."
pm2 startup

echo ""
echo "✅ SETUP COMPLETE!"
echo ""
echo "📋 PM2 Commands:"
echo "  pm2 list          - Liat status bot"
echo "  pm2 restart all   - Restart bot"
echo "  pm2 logs          - Liat logs"
echo "  pm2 stop all      - Stop bot"
echo "  pm2 delete all    - Delete bot dari PM2"
echo ""
echo "🎉 Bot sekarang bisa auto-restart!"
echo "   Ketik .restart di WA buat restart bot"
