const { Client, GatewayIntentBits, ChannelType } = require('discord.js');
const util = require('minecraft-server-util');

const BOT_TOKEN = "YOUR_DISCORD_BOT_TOKEN";
const SERVER_IP = "your.server.ip";
const SERVER_PORT = 25565; // Change if needed
const CATEGORY_ID = "YOUR_CATEGORY_ID";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

let statusChannel = null;
let playerChannel = null;

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  // ---- CATEGORY FETCH ----
  const category = await client.channels.fetch(CATEGORY_ID);
  if (!category || category.type !== ChannelType.GuildCategory) {
    return console.log("Invalid category ID!");
  }

  // ---- CREATE VC: ONLINE/OFFLINE ----
  statusChannel = await category.guild.channels.create({
    name: "Checking...",
    type: ChannelType.GuildVoice,
    parent: CATEGORY_ID,
    permissionOverwrites: [
      {
        id: category.guild.id,
        deny: ["Connect"] // Prevent humans from joining
      }
    ]
  });

  // ---- CREATE VC: PLAYER COUNT ----
  playerChannel = await category.guild.channels.create({
    name: "Players: Loading...",
    type: ChannelType.GuildVoice,
    parent: CATEGORY_ID,
    permissionOverwrites: [
      {
        id: category.guild.id,
        deny: ["Connect"]
      }
    ]
  });

  console.log("Channels created!");

  // ---- RUN STATUS CHECK LOOP ----
  setInterval(updateServerStatus, 30000); // every 30 sec
  updateServerStatus();
});

// ----------- UPDATE FUNCTION -----------
async function updateServerStatus() {
  try {
    const result = await util.status(SERVER_IP, SERVER_PORT);

    // SERVER ONLINE
    await statusChannel.setName(`🟢 Online`);
    await playerChannel.setName(`Players: ${result.players.online}/${result.players.max}`);

    console.log(`Server Online: ${result.players.online} players`);

  } catch (err) {
    // SERVER OFFLINE
    await statusChannel.setName(`🔴 Offline`);
    await playerChannel.setName(`Players: 0/0`);

    console.log("Server Offline");
  }
}

client.login(BOT_TOKEN);
