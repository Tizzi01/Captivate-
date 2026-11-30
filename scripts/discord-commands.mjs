// Registers the /takeover, /reply and /timeout slash commands with Discord.
// Run once after creating the Discord application, and again only if the
// commands change:
//
//   node --env-file=.env.local scripts/discord-commands.mjs
//
// Needs DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN in .env.local. Neither is
// needed on Vercel; the site only uses DISCORD_PUBLIC_KEY.

const appId = process.env.DISCORD_APPLICATION_ID;
const token = process.env.DISCORD_BOT_TOKEN;
if (!appId || !token) {
  console.error("Set DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN in .env.local first.");
  process.exit(1);
}

const STRING = 3;
const INTEGER = 4;
const chat = {
  type: STRING,
  name: "chat",
  description: "The chat id, the code in backticks at the start of a log line",
  required: true,
};

const commands = [
  {
    name: "takeover",
    description: "Answer a visitor yourself instead of the bot",
    options: [
      chat,
      {
        type: STRING,
        name: "mode",
        description: "on (default) or off to hand them back to the bot",
        choices: [
          { name: "on", value: "on" },
          { name: "off", value: "off" },
        ],
      },
    ],
  },
  {
    name: "reply",
    description: "Send a message to a visitor as the bot",
    options: [
      chat,
      { type: STRING, name: "message", description: "What to say", required: true, max_length: 600 },
    ],
  },
  {
    name: "timeout",
    description: "Bar an IP from the chat for a while",
    options: [
      { type: STRING, name: "ip", description: "The IP from a log line", required: true },
      {
        type: INTEGER,
        name: "seconds",
        description: "How long. 0 lifts it",
        required: true,
        min_value: 0,
        max_value: 31536000,
      },
    ],
  },
];

const response = await fetch(`https://discord.com/api/v10/applications/${appId}/commands`, {
  method: "PUT",
  headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify(commands),
});
console.log(response.ok ? "Commands registered." : `Failed: ${response.status} ${await response.text()}`);
