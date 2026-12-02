import app from "./app";
import { getPool } from "./config/db";
import { env } from "./config/env";
import { initDb } from "./db/initDb";

const startServer = async (): Promise<void> => {
  try {
    await initDb();
    const server = app.listen(env.PORT, () => {
      console.log(`EventHive server running on port ${env.PORT}`);
    });

    const shutdown = async (): Promise<void> => {
      server.close(async () => {
        await getPool().end();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start EventHive server:", error);
    process.exit(1);
  }
};

void startServer();
