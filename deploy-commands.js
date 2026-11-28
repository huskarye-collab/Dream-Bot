const {REST,Routes,SlashCommandBuilder,ChannelType}=require("discord.js");
const TOKEN=process.env.DISCORD_TOKEN,CLIENT_ID=process.env.CLIENT_ID,GUILD_ID=process.env.GUILD_ID||null;
if(!TOKEN||!CLIENT_ID){console.error("Set DISCORD_TOKEN and CLIENT_ID.");process.exit(1);}
const c=new SlashCommandBuilder().setName("dream").setDescription("Dream Bot management")
.addSubcommand(s=>s.setName("help").setDescription("Show features"))
.addSubcommand(s=>s.setName("dashboard").setDescription("Open website"))
.addSubcommand(s=>s.setName("setup").setDescription("Configure auto protection").addChannelOption(o=>o.setName("welcome").setDescription("Welcome channel").addChannelTypes(ChannelType.GuildText)).addChannelOption(o=>o.setName("logs").setDescription("Log channel").addChannelTypes(ChannelType.GuildText)).addBooleanOption(o=>o.setName("automod").setDescription("Auto moderation")).addBooleanOption(o=>o.setName("invites").setDescription("Invite filter")))
.addSubcommand(s=>s.setName("welcome").setDescription("Set welcome message").addChannelOption(o=>o.setName("channel").setDescription("Channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption(o=>o.setName("message").setDescription("Use {user}, {server}, {count}").setMaxLength(1500)))
.addSubcommand(s=>s.setName("goodbye").setDescription("Set goodbye message").addChannelOption(o=>o.setName("channel").setDescription("Channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption(o=>o.setName("message").setDescription("Use {user}, {server}, {count}").setMaxLength(1500)))
.addSubcommand(s=>s.setName("banmessage").setDescription("Set ban announcement").addChannelOption(o=>o.setName("channel").setDescription("Channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption(o=>o.setName("message").setDescription("Use {user}, {server}, {count}").setMaxLength(1500)))
.addSubcommand(s=>s.setName("mentionreply").setDescription("Toggle bot mention replies").addBooleanOption(o=>o.setName("enabled").setDescription("Enable").setRequired(true)))
.addSubcommand(s=>s.setName("rules").setDescription("Show rules"))
.addSubcommand(s=>s.setName("setrules").setDescription("Set rules").addStringOption(o=>o.setName("text").setDescription("Rules").setRequired(true).setMaxLength(1800)))
.addSubcommand(s=>s.setName("warn").setDescription("Warn member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("kick").setDescription("Kick member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("ban").setDescription("Ban member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("timeout").setDescription("Timeout member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("Minutes").setRequired(true).setMinValue(1).setMaxValue(10080)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("clear").setDescription("Clear recent messages").addIntegerOption(o=>o.setName("amount").setDescription("Amount").setRequired(true).setMinValue(1).setMaxValue(100)))
.addSubcommand(s=>s.setName("filterword").setDescription("Manage word filter").addStringOption(o=>o.setName("action").setDescription("Add or remove").setRequired(true).addChoices({name:"Add",value:"add"},{name:"Remove",value:"remove"})).addStringOption(o=>o.setName("word").setDescription("Word").setRequired(true).setMaxLength(50)));
const route=GUILD_ID?Routes.applicationGuildCommands(CLIENT_ID,GUILD_ID):Routes.applicationCommands(CLIENT_ID);
new REST({version:"10"}).setToken(TOKEN).put(route,{body:[c.toJSON()]}).then(()=>console.log("Registered /dream.")).catch(e=>{console.error(e);process.exit(1);});
