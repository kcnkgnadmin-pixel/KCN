import "dotenv/config";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const dataFile = path.join(rootDir, "data", "app-data.json");
const port = Number(process.env.PORT ?? 5173);
const databaseUrl = process.env.DATABASE_URL;
const demoData = {
  staff: [
    { id: "u-admin", name: "KCN Admin", email: "admin@kcn.local", role: "admin" },
    { id: "u-collector", name: "Field Collector", email: "collector@kcn.local", role: "collector" }
  ],
  channels: [
    { id: "ch-1", name: "Star Sports 1", category: "Sports", rate: 22 },
    { id: "ch-2", name: "Sony Sports Ten 1", category: "Sports", rate: 20 },
    { id: "ch-3", name: "Zee Cinema", category: "Movies", rate: 19 },
    { id: "ch-4", name: "Star Plus", category: "Entertainment", rate: 19 },
    { id: "ch-5", name: "Sun TV", category: "Regional", rate: 19 },
    { id: "ch-6", name: "Discovery", category: "Knowledge", rate: 4 },
    { id: "ch-7", name: "Aaj Tak", category: "News", rate: 1 },
    { id: "ch-8", name: "Cartoon Network", category: "Kids", rate: 5 }
  ],
  groups: [
    { id: "grp-basic", name: "KCN Basic", channelIds: ["ch-3", "ch-4", "ch-7"], overridePrice: 199 },
    { id: "grp-family", name: "KCN Family", channelIds: ["ch-1", "ch-3", "ch-4", "ch-5", "ch-6", "ch-7", "ch-8"], overridePrice: 349 },
    { id: "grp-sports", name: "Sports Add-on", channelIds: ["ch-1", "ch-2"], overridePrice: 79 }
  ],
  plans: [
    { id: "pl-tv-basic", name: "TV Basic", type: "TV", charge: 249, validityDays: 30, channelGroupId: "grp-basic" },
    { id: "pl-tv-family", name: "TV Family", type: "TV", charge: 399, validityDays: 30, channelGroupId: "grp-family" },
    { id: "pl-net-50", name: "Internet 50 Mbps", type: "Internet", charge: 499, validityDays: 30, internetSpeedMbps: 50, dataLimit: "Unlimited" },
    { id: "pl-net-100", name: "Internet 100 Mbps", type: "Internet", charge: 699, validityDays: 30, internetSpeedMbps: 100, dataLimit: "Unlimited" },
    { id: "pl-combo-family-50", name: "Family TV + 50 Mbps", type: "Combo", charge: 799, validityDays: 30, channelGroupId: "grp-family", internetSpeedMbps: 50, dataLimit: "Unlimited" },
    { id: "pl-combo-premium-100", name: "Family TV + 100 Mbps", type: "Combo", charge: 999, validityDays: 30, channelGroupId: "grp-family", internetSpeedMbps: 100, dataLimit: "Unlimited" }
  ],
  customers: [],
  payments: []
};

const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: false }
    })
  : null;

let dbReady = false;

async function readSeedData() {
  try {
    const raw = await fs.readFile(dataFile, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") return demoData;
    throw error;
  }
}

function isValidAppData(data) {
  return Boolean(
    data &&
      typeof data === "object" &&
      Array.isArray(data.staff) &&
      Array.isArray(data.customers) &&
      Array.isArray(data.plans) &&
      Array.isArray(data.channels) &&
      Array.isArray(data.groups) &&
      Array.isArray(data.payments)
  );
}

async function ensureDatabase() {
  if (!pool || dbReady) return;
  await pool.query(`
    create table if not exists kcn_app_state (
      id integer primary key,
      data jsonb not null,
      updated_at timestamptz not null default now()
    )
  `);
  dbReady = true;
}

async function readData() {
  if (!pool) {
    return readSeedData();
  }

  await ensureDatabase();
  const result = await pool.query("select data from kcn_app_state where id = 1");
  if (result.rows[0]?.data) return result.rows[0].data;

  const seed = await readSeedData();
  await writeData(seed);
  return seed;
}

async function writeData(data) {
  if (!isValidAppData(data)) {
    const error = new Error("Invalid app data");
    error.statusCode = 400;
    throw error;
  }

  if (!pool) {
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(data, null, 2));
    return;
  }

  await ensureDatabase();
  await pool.query(
    `
      insert into kcn_app_state (id, data, updated_at)
      values (1, $1::jsonb, now())
      on conflict (id)
      do update set data = excluded.data, updated_at = now()
    `,
    [JSON.stringify(data)]
  );
}

const app = express();
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", async (_req, res) => {
  try {
    if (pool) {
      await ensureDatabase();
      await pool.query("select 1");
    }
    res.json({ ok: true, database: pool ? "postgres" : "file" });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

app.get("/api/data", async (_req, res) => {
  try {
    res.json(await readData());
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

app.post("/api/data", async (req, res) => {
  try {
    await writeData(req.body);
    res.json({ ok: true });
  } catch (error) {
    res.status(error.statusCode ?? 500).json({ ok: false, message: error.message });
  }
});

app.use(express.static(distDir));
app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(distDir, "index.html"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`KCN Cable Manager running on port ${port}`);
});
