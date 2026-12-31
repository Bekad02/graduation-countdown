# Graduation Countdown — Dire Dawa University, Software Engineering

Live countdown (days / hours / minutes / seconds) to **Saturday, February 6, 2027, 9:00 AM (Africa/Addis_Ababa)**.
Static single-page site (`index.html`), Telegram Mini App ready, no backend.

To change the date/time: edit `CONFIG.targetISO` at the top of the `<script>` in `index.html`.

## Use in a Telegram group

1. Host this folder (e.g. Vercel) and copy the public URL.
2. **Pin it:** send the link in the group with a message like
   “🎓 Graduation countdown — Dire Dawa University, Software Engineering 👇”, then long-press/right-click the message → **Pin**.
   Anyone tapping the link sees the live countdown; the Share button forwards it to other chats.
3. **Bot menu button (optional, opens inside Telegram):**
   - Talk to [@BotFather](https://t.me/BotFather) → `/newbot` → follow steps, copy the bot token (keep it private).
   - `/mybots` → your bot → **Bot Settings → Menu Button → Configure menu button** → paste the countdown URL, title e.g. “🎓 Countdown”.
   - Add the bot to the group; members tap the menu button to open the countdown as a Mini App.
   - Alternative: BotFather → `/newapp` to register it as a Mini App with a `t.me/yourbot/app` link you can pin.

## Telegram bot (pinned countdown, auto-updated daily)

Serverless functions in `api/` (same Vercel project as the page):
- `api/telegram.js` — webhook: `/countdown`, `/start`, `/help`, `/pin` (group admin: posts + pins countdown)
- `api/update.js` — Vercel Cron daily 03:00 UTC (06:00 EAT) edits the pinned message(s)
- `api/_countdown.js` — shared target date/text/helpers

### Setup
1. Create bot with @BotFather (`/newbot`). Keep the token private — never paste it in chat or commit it.
2. In Vercel → project → Settings → Environment Variables (Production) set:
   `TELEGRAM_BOT_TOKEN` (from BotFather), `TELEGRAM_WEBHOOK_SECRET` (any long random text you invent),
   `CRON_SECRET` (any long random text). Redeploy.
3. Set the webhook (replace placeholders, run locally — do not commit the token):
   `curl "https://api.telegram.org/bot<TOKEN>/setWebhook" -d "url=https://ddu-graduation-countdown.vercel.app/api/telegram" -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>" -d 'allowed_updates=["message","my_chat_member"]'`
4. Add the bot to the group, make it admin with **Pin messages**, send `/pin`.
   The bot replies with `PINNED_MESSAGES=<chatId>:<messageId>` — set that env var in Vercel and redeploy.
   (Multiple groups: comma-separate pairs. Alternative: `CHAT_IDS` + `PINNED_MESSAGE_IDS` parallel lists.)
5. Daily cron then edits the pinned message automatically. Test: open `/api/update` with the cron secret,
   or send `/countdown` in the group.
