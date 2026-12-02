import { Pool, PoolClient, QueryResult, QueryResultRow } from "pg";
import { env } from "./env";

let poolInstance: Pool | null = null;

export const getPool = (): Pool => {
  if (!poolInstance) {
    const connectionString = env.DATABASE_URL;
    const isLocalHost =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");

    poolInstance = new Pool({
      connectionString,
      ssl: isLocalHost ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }
  return poolInstance;
};

export const query = <T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> => {
  return getPool().query<T>(text, params);
};

export const withTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
