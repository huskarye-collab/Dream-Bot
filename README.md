# Dream Bot

Discord server management using one main slash command: \`/dream\`.

## Commands
- \`/dream help\` — feature guide
- \`/dream setup\` — welcome channel, logs, automatic moderation and invite filter
- \`/dream rules\` and \`/dream setrules\` — view/change server rules
- \`/dream warn\`, \`/dream kick\`, \`/dream ban\`, \`/dream timeout\` — moderation
- \`/dream clear\` — delete up to 100 recent messages
- \`/dream filterword\` — manage automatic word filtering

## Automatic features
- Welcome messages for new members after a welcome channel is configured
- Anti-spam: five messages within five seconds triggers a short timeout
- Mass-mention protection
- Optional Discord invite-link filter
- Custom word filter
- Moderation logs after a log channel is configured

## Railway setup
1. Connect this repository to a Railway service.
2. Add \`DISCORD_TOKEN\` and \`CLIENT_ID\` in Railway Variables. Optionally add \`GUILD_ID\` for instant test-server command updates.
3. Deploy with \`npm start\`.
4. Invite the bot with the \`bot\` and \`applications.commands\` scopes.
5. Enable **Server Members Intent** and **Message Content Intent** in Discord Developer Portal.
6. Give the bot View Channels, Send Messages, Read Message History, Manage Messages, Moderate Members, Kick Members and Ban Members. Put its role above members it should moderate.

Run \`/dream setup\` in your server to select welcome and log channels. Never put your bot token in GitHub or chat; add it only as a Railway variable.

Settings are stored in \`dream-bot-data.json\`. Attach a Railway persistent volume if settings should survive redeployments.
