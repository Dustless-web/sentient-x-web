import 'dotenv/config'; // Crucial: This loads your .env file
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // This dynamically pulls the URL from your .env file
    url: env("DATABASE_URL"),
  },
});