# Dream Bot

Discord server management bot with a web dashboard and automatic event messages.

## One main command
Use /dream:
- help and dashboard
- setup
- welcome, goodbye, banmessage
- mentionreply (optional bot mention response)
- rules and setrules
- warn, kick, ban, timeout, clear, filterword

## Automatic features
- When Dream Bot joins a server, it posts a setup greeting in the system channel or a suitable text channel.
- Welcome message when a member joins.
- Goodbye message when a member leaves.
- Ban announcement when a member is banned.
- Optional reply when a user mentions Dream Bot.
- Anti-spam, mass-mention protection, invite filtering and custom word filtering.

Message placeholders: {user}, {server}, {count}.

## Railway deployment
1. Connect this repository to Railway. Start command: npm start.
2. Add variables: DISCORD_TOKEN, CLIENT_ID, DISCORD_CLIENT_SECRET, SESSION_SECRET, BASE_URL. GUILD_ID is optional for fast command updates in one test server.
3. In Discord Developer Portal OAuth2 settings, add redirect URL: BASE_URL/auth/callback.
4. Enable Server Members Intent and Message Content Intent.
5. Invite with bot and applications.commands scopes. Give the bot the permissions it needs.
6. Redeploy and open BASE_URL, or use /dream dashboard.

The dashboard uses Discord OAuth. Only users with Manage Server or Administrator permission can manage servers where the bot is installed. Settings are stored in dream-bot-data.json; attach a Railway persistent volume to preserve them between redeployments. Never put tokens or client secrets in GitHub or chat.
