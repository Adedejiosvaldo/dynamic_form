import "reflect-metadata";
import "dotenv/config";
import path from "path";
import { DataSource } from "typeorm";

const entitiesDir = path.join(__dirname, "entities");
const migrationsDir = path.join(__dirname, "migrations");

const sslMode = process.env.DB_SSL === "true" || process.env.DB_SSL === "1";
const sslConfig = sslMode
  ? {
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
      ...(process.env.DB_CA_CERT && { ca: process.env.DB_CA_CERT }),
    }
  : false;

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST ?? "localhost",
  port: parseInt(process.env.DB_PORT ?? "5432", 10),
  username: process.env.DB_USER ?? "postgres",
  password: process.env.DB_PASSWORD ?? "postgres",
  database: process.env.DB_NAME ?? "dynamic_form",
  ssl: sslConfig,
  synchronize: process.env.NODE_ENV !== "production",
  logging: process.env.NODE_ENV === "development",
  entities: [path.join(entitiesDir, "**", "*.ts"), path.join(entitiesDir, "**", "*.js")],
  migrations: [path.join(migrationsDir, "**", "*.ts"), path.join(migrationsDir, "**", "*.js")],
  subscribers: [],
});
