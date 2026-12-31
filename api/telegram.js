// Telegram webhook: /start, /countdown, /pin, /help
const { tg, sendCountdown, countdownText, PAGE_URL } = require('./_countdown');

async function isAdmin(chatId, userId) {
  try {
    const m = await tg('getChatMember', { chat_id: chatId, user_id: userId });
    return m.status === 'creator' || m.status === 'administrator';
  } catch { return false; }
}

async function handlePin(msg) {
  const chatId = msg.chat.id;
  if (msg.chat.type === 'private') {
    return tg('sendMessage', { chat_id: chatId, parse_mode: 'HTML',
      text: 'Add me to your graduation group, make me admin (Pin messages), then send /pin there. 🎓' });
  }
  if (!(await isAdmin(chatId, msg.from.id))) {
    return tg('sendMessage', { chat_id: chatId, reply_to_message_id: msg.message_id,
      text: 'Only a group admin can use /pin.' });
  }
  const sent = await sendCountdown(chatId);
  await tg('pinChatMessage', { chat_id: chatId, message_id: sent.message_id, disable_notification: true });
  // No database: report ids so they can be saved in Vercel env for daily edits.
  await tg('sendMessage', { chat_id: chatId, parse_mode: 'HTML',
    text: '📌 Pinned! For automatic daily updates, set this in Vercel → Settings → Environment Variables, then redeploy:\n' +
      `<code>PINNED_MESSAGES=${chatId}:${sent.message_id}</code>` });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(200).json({ ok: true, service: 'graduation-countdown-bot' });
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.status(401).json({ ok: false });
  }
  try {
    const update = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

    // Bot added to a group
    const mcm = update.my_chat_member;
    if (mcm && ['member', 'administrator'].includes(mcm.new_chat_member?.status)
        && ['left', 'kicked'].includes(mcm.old_chat_member?.status)) {
      await tg('sendMessage', { chat_id: mcm.chat.id, parse_mode: 'HTML',
        text: '🎓 <b>DDU Graduation Countdown</b> is here!\n' +
          '• /countdown — time left\n• /pin — admin: post + pin the countdown (updates daily)\n' +
          `Live page: ${PAGE_URL}` });
      return res.status(200).json({ ok: true });
    }

    const msg = update.message;
    const text = (msg?.text || '').trim();
    if (!msg || !text.startsWith('/')) return res.status(200).json({ ok: true });
    const cmd = text.split(/\s+/)[0].split('@')[0].toLowerCase();
    const chatId = msg.chat.id;

    if (cmd === '/countdown' || cmd === '/start') {
      await sendCountdown(chatId);
    } else if (cmd === '/pin') {
      await handlePin(msg);
    } else if (cmd === '/help') {
      await tg('sendMessage', { chat_id: chatId, parse_mode: 'HTML',
        text: '🎓 <b>Commands</b>\n/countdown — days/hours/minutes/seconds left\n' +
          '/pin — group admin: pin the countdown message\n' + countdownText() });
    }
  } catch (e) {
    console.error('telegram webhook error:', e.message);
    // Always 200 so Telegram does not retry-storm.
  }
  return res.status(200).json({ ok: true });
};
