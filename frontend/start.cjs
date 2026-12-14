// Keep the editor on its configured port when npm start is run twice.
const net = require("node:net");
process.env.NODE_ENV = "development";
require("react-scripts/config/env");
const { HOST, PORT } = process.env;
/**---------------------------------------------------------------
 * net.createConnection()
 * Check the configured port before starting the React development server.
 *---------------------------------------------------------------*/
const probe = net.createConnection(Number(PORT), HOST);
probe.once("connect", () => {
  probe.destroy();
  console.log(`Port ${PORT} is in use. Check http://${HOST}:${PORT} before starting another editor.`);
});
probe.once("error", error => {
  if (error.code !== "ECONNREFUSED") throw error;
  require("react-scripts/scripts/start");
});
