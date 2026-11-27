const BOT_TOKEN = process.env.BOT_TOKEN;

const MESSAGE = `Welcome to my DM ❄️

Keep your message short and sweet 🦋.

You will receive a response soon ✈️.

LEADER`;

const WAIT = 24 * 60 * 60 * 1000;
const lastSeen = new Map();

async function telegram(method, data = {}) {
  const response = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }
  );
  return response.json();
}

async function start() {
  if (!BOT_TOKEN) throw new Error("BOT_TOKEN is missing");

  let offset = 0;

  console.log("LEADER bot started");

  while (true) {
    try {
      const result = await telegram("getUpdates", {
        offset,
        timeout: 30,
        allowed_updates: ["business_message"]
      });

      if (!result.ok) {
        throw new Error(result.description);
      }

      for (const update of result.result) {
        offset = update.update_id + 1;

        const msg = update.business_message;
        if (!msg || !msg.from || msg.from.is_bot) continue;

        const key = `${msg.business_connection_id}:${msg.chat.id}`;
        const now = Date.now();
        const previous = lastSeen.get(key);

        if (!previous || now - previous >= WAIT) {
          await telegram("sendMessage", {
            chat_id: msg.chat.id,
            business_connection_id: msg.business_connection_id,
            text: MESSAGE
          });
        }

        lastSeen.set(key, now);
      }
    } catch (error) {
      console.error(error.message);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

start();
