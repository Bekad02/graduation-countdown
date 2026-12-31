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
