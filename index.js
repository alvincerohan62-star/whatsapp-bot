const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys");
const P = require("pino");

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth");

  const sock = makeWASocket({
    auth: state,
    logger: P({ level: "silent" }),
    browser: ["Chrome", "Linux", "1.0.0"],
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async ({ connection }) => {
    console.log("Connection:", connection);

    if (connection === "connecting" && !state.creds.registered) {
      try {
        const code = await sock.requestPairingCode("254102280284");
        console.log("PAIRING CODE:", code);
        console.log("Enter this code in WhatsApp Linked Devices.");
      } catch (err) {
        console.log("PAIRING ERROR:", err.message);
      }
    }

    if (connection === "open") {
      console.log("CONNECTED ✅");
    }

    if (connection === "close") {
      console.log("Connection closed");
    }
  });

  // Keep the process alive
  setInterval(() => {}, 1000);
}

startBot();
