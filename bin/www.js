require("dotenv").config({ quiet: true });
const clc = require("cli-color");
const http = require("http");
const cluster = require("cluster");
const os = require("os");
const app = require("../src/index2");
const { connectDatabase } = require("../src/config/db");

const totalCPUs = os.cpus().length;
const numCPUs = totalCPUs > 1 ? totalCPUs - 1 : 1;
const port = process.env[`PORT_${process.env.RUN_MODE}`] || 9090;

if (cluster.isPrimary) {
  console.log(clc.yellow.bold(`Master process started with PID: ${process.pid}`));
  console.log(clc.yellow.bold(`Forking ${numCPUs} workers...\n`));

  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // Respawn workers if any dies
  cluster.on("exit", (worker, code, signal) => {
    console.error(
      clc.red(`Worker ${worker.process.pid} died. Restarting...`)
    );
    cluster.fork();
  });
} else {
  // Worker processes run the server

  app.set("port", port);
  const server = http.createServer(app);  

  server.listen(port, (err) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    console.log(clc.yellow.bold(`Worker ${clc.green(process.pid)} running on ${clc.green.underline(
      port
    )} in ${clc.green.underline(process.env.RUN_MODE)} mode`)
    );
  }); 

  // connect DB
  try {
    Promise.resolve(connectDatabase()).catch((err) => {
      console.error("Database connect attempt failed", err);
    });
  } catch (err) {
    console.error("Database configuration error", err);
  }

  server.on("error", onError);
  server.on("listening", onListening);
  function onListening() {
    const addr = server.address();
    const bind =
      typeof addr === "string" ? "pipe " + addr : "port " + addr.port;
  }

  function onError(error) {
    if (error.syscall !== "listen") {
      throw error;
    }

    const bind = typeof port === "string" ? "Pipe " + port : "Port " + port;

    switch (error.code) {
      case "EACCES":
        console.error(bind + " requires elevated privileges");
        process.exit(1);
        break;
      case "EADDRINUSE":
        console.error(bind + " is already in use");
        process.exit(1);
        break;
      default:
        throw error;
    }
  }
}
