const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys");
const P = require("pino");

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth");

  const sock = makeWASocket({
    auth: state,
    logger: P({ level: "silent" }),
    browser: ["Chrome", "Linux", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  let pairingRequested = false;

  sock.ev.on("connection.update", async (update) => {
    const { connection } = update;

    console.log("Connection:", connection);

    if (connection === "connecting" && !state.creds.registered && !pairingRequested) {
      pairingRequested = true;

      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode("254102280284");
          console.log("PAIRING CODE:", code);
        } catch (e) {
          console.log("PAIRING ERROR:", e.message);
        }
      }, 120000);
    }

    if (connection === "open") {
      console.log("CONNECTED ✅");
    }
  });
}

startBot();
