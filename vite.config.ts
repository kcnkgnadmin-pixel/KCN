import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs/promises";
import path from "node:path";

const dataFile = path.resolve(__dirname, "data/app-data.json");

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "kcn-shared-data",
      configureServer(server) {
        server.middlewares.use("/api/data", async (req, res) => {
          res.setHeader("Content-Type", "application/json");

          if (req.method === "GET") {
            try {
              res.end(await fs.readFile(dataFile, "utf-8"));
            } catch {
              res.end("null");
            }
            return;
          }

          if (req.method === "POST") {
            const chunks: Buffer[] = [];
            req.on("data", (chunk) => chunks.push(chunk));
            req.on("end", async () => {
              try {
                const body = Buffer.concat(chunks).toString("utf-8");
                JSON.parse(body);
                await fs.mkdir(path.dirname(dataFile), { recursive: true });
                await fs.writeFile(dataFile, body);
                res.end(JSON.stringify({ ok: true }));
              } catch {
                res.statusCode = 400;
                res.end(JSON.stringify({ ok: false }));
              }
            });
            return;
          }

          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false }));
        });
      }
    }
  ],
  server: {
    port: 5173
  }
});
