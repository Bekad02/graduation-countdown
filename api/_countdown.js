// Shared countdown + Telegram helpers (underscore file = not a route).
const TARGET_ISO = '2027-02-06T09:00:00+03:00'; // Sat Feb 6 2027, 9:00 AM EAT
const PAGE_URL = 'https://ddu-graduation-countdown.vercel.app';

function parts(now = new Date()) {
  const diff = new Date(TARGET_ISO) - now;
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

function countdownText(now = new Date()) {
  const p = parts(now);
  if (!p) {
    return '🎓🎉 <b>Graduation Day is here!</b>\n' +
      'Dire Dawa University · Software Engineering\nእንኳን ደስ አለዎት! Congratulations, Graduates! 🎉';
  }
  return [
    '🎓 <b>Graduation Countdown</b>',
    'Dire Dawa University · Software Engineering',
    'የምረቃ ቀን ቆጠራ · ድሬዳዋ ዩኒቨርሲቲ',
    '',
    `⏳ <b>${p.days}</b> days · <b>${p.hours}</b> hours · <b>${p.minutes}</b> minutes · <b>${p.seconds}</b> seconds`,
    '',
    '📅 Saturday, February 6, 2027 · 9:00 AM',
  ].join('\n');
}

function keyboard() {
  return { inline_keyboard: [[{ text: '🎓 Open live countdown', url: PAGE_URL }]] };
}

async function tg(method, payload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN not set');
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload || {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) {
    const err = new Error(data.description || `Telegram ${method} failed (${res.status})`);
    err.telegram = data;
    throw err;
  }
  return data.result;
}

async function sendCountdown(chatId, extra = {}) {
  return tg('sendMessage', {
    chat_id: chatId, text: countdownText(), parse_mode: 'HTML',
    reply_markup: keyboard(), ...extra,
  });
}

// PINNED_MESSAGES="chatId:messageId,chatId2:messageId2" (preferred)
// or parallel CHAT_IDS="id1,id2" + PINNED_MESSAGE_IDS="msg1,msg2"
function pinnedTargets() {
  const out = [];
  for (const pair of (process.env.PINNED_MESSAGES || '').split(',')) {
    const [chatId, messageId] = pair.trim().split(':');
    if (chatId && messageId) out.push({ chatId: chatId.trim(), messageId: Number(messageId) });
  }
  const chats = (process.env.CHAT_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const msgs = (process.env.PINNED_MESSAGE_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
  chats.forEach((chatId, i) => {
    if (msgs[i]) out.push({ chatId, messageId: Number(msgs[i]) });
  });
  return out;
}

module.exports = { TARGET_ISO, PAGE_URL, parts, countdownText, keyboard, tg, sendCountdown, pinnedTargets };
