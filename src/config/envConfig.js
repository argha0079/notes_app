import { config } from "dotenv"

config();

const jwtSecret = process.env.JWT_SECRET?.trim();
if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET must be set and at least 32 bytes long");
}

export const {
    PORT,
    DATABASE_URL,
    JWT_SECRET
 } = process.env;