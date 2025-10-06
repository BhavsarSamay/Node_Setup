const mongoose = require("mongoose");
mongoose.set("strictQuery", false);

let databaseConnected = false;
let databaseReadyPromise = null;

function buildMongoUrl() {
  const user = process.env[`MONGO_USER_${process.env.RUN_MODE}`];
  const pwd = process.env[`MONGO_PWD_${process.env.RUN_MODE}`];
  const host = process.env[`MONGO_HOST_${process.env.RUN_MODE}`];
  const db = process.env[`MONGO_DB_${process.env.RUN_MODE}`];

  // if (!user || !pwd || !host || !db) {
  //   throw new Error(
  //     "Missing MongoDB environment variables for the current RUN_MODE"
  //   );
  // }
  if (!host || !db) {
    throw new Error("Missing MongoDB host or database name.");
  }

  // CASE 1: Local MongoDB without credentials
  if (!user && !pwd) {
    return `mongodb://${host}/${db}`;
  }

  const PASSWORD = encodeURIComponent(pwd);
  return `mongodb+srv://${user}:${PASSWORD}@${host}/${db}?retryWrites=true&w=majority`;
}

function connectDatabase() {
  if (databaseReadyPromise) return databaseReadyPromise;
  const MONGO_URL = buildMongoUrl();
  databaseReadyPromise = mongoose
    .connect(MONGO_URL, {})
    .then(() => {
      databaseConnected = true;
      console.log("Connected to MongoDB");
      return mongoose;
    })
    .catch((err) => {
      console.error("Failed to connect MongoDB", err);
      throw err;
    });
  return databaseReadyPromise;
}

function isDatabaseConnected() {
  return databaseConnected === true;
}

async function waitForDatabaseReady() {
  if (databaseConnected) return;
  await connectDatabase();
}

module.exports = {
  mongoose,
  connectDatabase,
  isDatabaseConnected,
  waitForDatabaseReady,
};
