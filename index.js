const {Client,GatewayIntentBits,Partials,REST,Routes,SlashCommandBuilder,PermissionFlagsBits,EmbedBuilder,ChannelType}=require("discord.js");
const fs=require("node:fs"),path=require("node:path");
const TOKEN=process.env.DISCORD_TOKEN,CLIENT_ID=process.env.CLIENT_ID,GUILD_ID=process.env.GUILD_ID||null;
if(!TOKEN||!CLIENT_ID){console.error("Missing DISCORD_TOKEN or CLIENT_ID.");process.exit(1);}
const DATA=path.join(process.cwd(),"dream-bot-data.json");
const defaults=()=>({welcome:null,logs:null,rules:"Be respectful. No spam, harassment, or harmful content. Follow Discord's rules.",automod:true,invites:true,words:[]});
let db={guilds:{}};
try{if(fs.existsSync(DATA))db=JSON.parse(fs.readFileSync(DATA,"utf8"));}catch(e){console.error("Settings load failed:",e.message);}
const cfg=id=>db.guilds[id]||(db.guilds[id]=defaults());
const save=()=>{try{fs.writeFileSync(DATA,JSON.stringify(db,null,2));}catch(e){console.error("Settings save failed:",e.message);}};
const mod=m=>m.permissions.has(PermissionFlagsBits.ManageGuild)||m.permissions.has(PermissionFlagsBits.Administrator);
async function log(g,text){const c=cfg(g.id);if(!c.logs)return;const ch=g.channels.cache.get(c.logs);if(ch?.isTextBased())try{await ch.send({embeds:[new EmbedBuilder().setColor(0x5865f2).setDescription(text).setTimestamp()]});}catch(e){console.error(e.message);}}
const command=new SlashCommandBuilder().setName("dream").setDescription("All Dream Bot management and automatic moderation")
.addSubcommand(s=>s.setName("help").setDescription("Show all features"))
.addSubcommand(s=>s.setName("setup").setDescription("Configure automatic features").addChannelOption(o=>o.setName("welcome").setDescription("Welcome channel").addChannelTypes(ChannelType.GuildText)).addChannelOption(o=>o.setName("logs").setDescription("Moderation log channel").addChannelTypes(ChannelType.GuildText)).addBooleanOption(o=>o.setName("automod").setDescription("Enable automatic moderation")).addBooleanOption(o=>o.setName("invites").setDescription("Filter Discord invite links")))
.addSubcommand(s=>s.setName("rules").setDescription("Show server rules"))
.addSubcommand(s=>s.setName("setrules").setDescription("Change server rules").addStringOption(o=>o.setName("text").setDescription("Rules text").setRequired(true).setMaxLength(1800)))
.addSubcommand(s=>s.setName("warn").setDescription("Warn a member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("kick").setDescription("Kick a member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("ban").setDescription("Ban a member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("timeout").setDescription("Timeout a member").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("Minutes, 1 to 10080").setRequired(true).setMinValue(1).setMaxValue(10080)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)))
.addSubcommand(s=>s.setName("clear").setDescription("Delete up to 100 recent messages").addIntegerOption(o=>o.setName("amount").setDescription("Amount").setRequired(true).setMinValue(1).setMaxValue(100)))
.addSubcommand(s=>s.setName("filterword").setDescription("Manage automatic word filter").addStringOption(o=>o.setName("action").setDescription("Add or remove").setRequired(true).addChoices({name:"Add",value:"add"},{name:"Remove",value:"remove"})).addStringOption(o=>o.setName("word").setDescription("Word").setRequired(true).setMaxLength(50)));
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages,GatewayIntentBits.MessageContent],partials:[Partials.Channel]});
const recent=new Map();
client.once("ready",()=>console.log("Dream Bot online as "+client.user.tag));
client.on("guildMemberAdd",async m=>{const c=cfg(m.guild.id);if(!c.welcome)return;const ch=m.guild.channels.cache.get(c.welcome);if(ch?.isTextBased())try{await ch.send("Welcome "+m.toString()+" to **"+m.guild.name+"**! Please read the rules.");}catch(e){console.error(e.message);}});
client.on("messageCreate",async m=>{
 if(!m.guild||m.author.bot)return;const c=cfg(m.guild.id);if(!c.automod)return;const text=m.content||"",low=text.toLowerCase();
 const word=c.words.find(w=>w&&low.includes(w.toLowerCase()));
 const invite=c.invites&&/(?:https?:\\/\\/)?(?:www\\.)?(?:discord\\.gg|discord(?:app)?\\.com\\/invite)\\/[a-z0-9-]+/i.test(text);
 if(word||invite){try{await m.delete();await log(m.guild,"Auto-filter removed a message by "+m.author.tag+" ("+(word?"filtered word":"invite link")+").");}catch(e){console.error("Filter failed:",e.message);}return;}
 const now=Date.now(),key=m.guild.id+":"+m.author.id,arr=(recent.get(key)||[]).filter(t=>now-t<5000);arr.push(now);recent.set(key,arr);
 if(arr.length>=5){recent.delete(key);try{const member=await m.guild.members.fetch(m.author.id);if(member.moderatable){await member.timeout(60000,"Automatic anti-spam");await log(m.guild,"Auto anti-spam timed out "+m.author.tag+" for repeated messages.");}}catch(e){console.error("Anti-spam failed:",e.message);}return;}
 if(m.mentions.users.size>=5||m.mentions.everyone){try{await m.delete();const member=await m.guild.members.fetch(m.author.id);if(member.moderatable)await member.timeout(60000,"Automatic mass-mention protection");await log(m.guild,"Auto protection removed mass-mention message from "+m.author.tag+".");}catch(e){console.error("Mention filter failed:",e.message);}}
});
client.on("interactionCreate",async i=>{
 if(!i.isChatInputCommand()||i.commandName!=="dream")return;
 if(!i.guild)return i.reply({content:"Use this command inside a server.",ephemeral:true});
 const sub=i.options.getSubcommand(),c=cfg(i.guild.id),admin=["setup","setrules","warn","kick","ban","timeout","clear","filterword"].includes(sub);
 if(admin&&!mod(i.member))return i.reply({content:"You need Manage Server permission.",ephemeral:true});
 try{
  if(sub==="help")return i.reply({ephemeral:true,embeds:[new EmbedBuilder().setColor(0x5865f2).setTitle("Dream Bot").setDescription("Everything is under one command: /dream.").addFields({name:"Setup",value:"/dream setup, /dream rules, /dream setrules"},{name:"Moderation",value:"/dream warn, kick, ban, timeout, clear"},{name:"Automatic",value:"Welcome messages, anti-spam, mass-mention protection, invite filtering, custom word filter."})]});
  if(sub==="setup"){const w=i.options.getChannel("welcome"),l=i.options.getChannel("logs"),a=i.options.getBoolean("automod"),v=i.options.getBoolean("invites");if(w)c.welcome=w.id;if(l)c.logs=l.id;if(a!==null)c.automod=a;if(v!==null)c.invites=v;save();return i.reply({ephemeral:true,content:"Saved. Welcome: "+(c.welcome?"<#"+c.welcome+">":"not set")+" | Logs: "+(c.logs?"<#"+c.logs+">":"not set")+" | AutoMod: "+(c.automod?"ON":"OFF")+" | Invite filter: "+(c.invites?"ON":"OFF")});}
  if(sub==="rules")return i.reply({embeds:[new EmbedBuilder().setColor(0x5865f2).setTitle(i.guild.name+" — Rules").setDescription(c.rules)]});
  if(sub==="setrules"){c.rules=i.options.getString("text",true);save();return i.reply({ephemeral:true,content:"Rules updated."});}
  if(sub==="filterword"){const action=i.options.getString("action",true),word=i.options.getString("word",true).trim().toLowerCase();if(word.length<2)return i.reply({ephemeral:true,content:"Enter at least 2 characters."});if(action==="add"&&!c.words.includes(word))c.words.push(word);if(action==="remove")c.words=c.words.filter(x=>x!==word);save();return i.reply({ephemeral:true,content:action==="add"?"Word added to automatic filter.":"Word removed from automatic filter."});}
  const user=i.options.getUser("member");
  if(sub==="warn"){const reason=i.options.getString("reason")||"No reason provided";await log(i.guild,"Warning: "+user.tag+" — "+reason+" (by "+i.user.tag+").");return i.reply({ephemeral:true,content:"Warning recorded for "+user.tag+"."});}
  if(["kick","ban","timeout"].includes(sub)){const m=await i.guild.members.fetch(user.id);if(m.id===i.user.id||m.id===client.user.id)return i.reply({ephemeral:true,content:"You cannot moderate yourself or the bot."});if(sub==="kick"&&!m.kickable||sub==="ban"&&!m.bannable||sub==="timeout"&&!m.moderatable)return i.reply({ephemeral:true,content:"I cannot moderate this member. Check my permissions and role position."});const reason=i.options.getString("reason")||"No reason provided";if(sub==="kick")await m.kick(reason);if(sub==="ban")await m.ban({reason});if(sub==="timeout")await m.timeout(i.options.getInteger("minutes",true)*60000,reason);await log(i.guild,sub.toUpperCase()+": "+user.tag+" — "+reason+" (by "+i.user.tag+").");return i.reply({ephemeral:true,content:user.tag+" was "+(sub==="timeout"?"timed out":sub==="kick"?"kicked":"banned")+"."});}
  if(sub==="clear"){const n=i.options.getInteger("amount",true),deleted=await i.channel.bulkDelete(n,true);return i.reply({ephemeral:true,content:"Deleted "+deleted.size+" recent messages. Messages older than 14 days cannot be bulk-deleted."});}
 }catch(e){console.error("Command error:",e);const msg={content:"Action failed. Check the bot's permissions and role position.",ephemeral:true};if(i.replied||i.deferred)await i.followUp(msg);else await i.reply(msg);}
});
async function start(){const rest=new REST({version:"10"}).setToken(TOKEN);const route=GUILD_ID?Routes.applicationGuildCommands(CLIENT_ID,GUILD_ID):Routes.applicationCommands(CLIENT_ID);await rest.put(route,{body:[command.toJSON()]});console.log("Registered /dream command.");await client.login(TOKEN);}
start().catch(e=>{console.error("Startup failed:",e);process.exit(1);});
