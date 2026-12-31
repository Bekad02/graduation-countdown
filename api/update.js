// Daily cron (06:00 EAT = 03:00 UTC): edit pinned countdown messages.
const { tg, sendCountdown, countdownText, keyboard, pinnedTargets } = require('./_countdown');

module.exports = async (req, res) => {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }
  const targets = pinnedTargets();
  if (!targets.length) {
    return res.status(200).json({ ok: true, updated: 0,
      note: 'No PINNED_MESSAGES / CHAT_IDS+PINNED_MESSAGE_IDS env set yet. Send /pin in the group first.' });
  }
  const results = [];
  for (const { chatId, messageId } of targets) {
    try {
      await tg('editMessageText', { chat_id: chatId, message_id: messageId,
        text: countdownText(), parse_mode: 'HTML', reply_markup: keyboard() });
      results.push({ chatId, messageId, status: 'edited' });
    } catch (e) {
      if (/message is not modified/i.test(e.message)) {
        results.push({ chatId, messageId, status: 'unchanged' });
      } else {
        // Pinned message deleted/uneditable: post + pin a fresh one, log new ids.
        try {
          const sent = await sendCountdown(chatId);
          await tg('pinChatMessage', { chat_id: chatId, message_id: sent.message_id, disable_notification: true });
          console.log(`Re-pinned in ${chatId}: update PINNED_MESSAGES to ${chatId}:${sent.message_id}`);
          results.push({ chatId, messageId, status: 're-pinned', newMessageId: sent.message_id });
        } catch (e2) {
          results.push({ chatId, messageId, status: 'failed', error: e2.message });
        }
      }
    }
  }
  return res.status(200).json({ ok: true, updated: results.length, results });
};
