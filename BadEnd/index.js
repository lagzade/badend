const { Telegraf } = require('telegraf');
const express = require('express');
const fs = require('fs-extra');
const path = require('path');

const botToken = '7513532423:AAGNP4VXsHUjb1H9aRzb_W54fYg83hwio-E'; // ←←← اینجا توکن باتت رو از @BotFather بذار
const bot = new Telegraf(botToken);

const app = express();
app.use(express.json());

// فولدر users و log
const usersDir = path.join(__dirname, 'users');
fs.ensureDirSync(usersDir);
const logFile = path.join(__dirname, 'log.txt');

function log(message) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(logFile, `[${timestamp}] ${message}\n`);
}

function getUserFile(userId) {
  return path.join(usersDir, `${userId}.json`);
}

function saveUserData(userId, data) {
  const file = getUserFile(userId);
  fs.writeJsonSync(file, data, { spaces: 2 });
  log(`ذخیره شد - کاربر ${userId}: ${JSON.stringify(data)}`);
}

function loadUserData(userId) {
  const file = getUserFile(userId);
  if (fs.existsSync(file)) return fs.readJsonSync(file);
  return { score: 0, multiplier: 1, coins: 0 };
}

// دریافت داده از مینی اپ (وقتی sendData می‌فرستی)
bot.on('web_app_data', (ctx) => {
  try {
    const userId = ctx.from.id;
    const rawData = ctx.webAppData.data;
    const data = JSON.parse(rawData);

    let userData = loadUserData(userId);

    if (data.action === 'save_score') {
      userData.score = data.score || userData.score;
      userData.coins = data.coins || userData.coins;
      saveUserData(userId, userData);
      ctx.reply(`امتیازت ذخیره شد: ${userData.score.toLocaleString()} 🪙`);
    }
  } catch (error) {
    log(`خطا در web_app_data: ${error.message}`);
  }
});

// دستور /start
bot.command('start', (ctx) => {
  ctx.reply('به بازی سکه جمع‌کن خوش اومدی! 🎮', {
    reply_markup: {
      keyboard: [
        [{ 
          text: '🎮 بازی رو باز کن', 
          web_app: { url: 'https://lagzade.github.io/lagnazade/' } // ←←← اینجا آدرس GitHub Pages بازی‌ت رو بذار
        }]
      ],
      resize_keyboard: true
    }
  });
});

// صفحه اصلی برای چک زنده بودن سرور
app.get('/', (req, res) => {
  res.send('بات زنده‌ست و آماده‌ست! 🚀');
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`سرور روی پورت ${port} ران شد`);
});

// راه‌اندازی بات با webhook (Fly.io خودش هندل می‌کنه)
bot.launch();