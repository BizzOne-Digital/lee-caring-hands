/** Dev/test only: starts a throwaway in-memory MongoDB and prints its URI. Not used in production. */
import { MongoMemoryServer } from "mongodb-memory-server";

const server = await MongoMemoryServer.create({ instance: { port: 27999, dbName: "lee-test" } });
console.log("TEST_MONGODB_URI=" + server.getUri("lee-test"));
process.on("SIGINT", async () => {
  await server.stop();
  process.exit(0);
});
setInterval(() => {}, 1 << 30);
