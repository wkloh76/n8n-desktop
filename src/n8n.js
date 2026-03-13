import { app } from "electron";
import path from "path";
import fs from "fs";
import { fork } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, ".."); // src is inside root

let n8nProcess = null;

export function getN8nProcess() {
  return n8nProcess;
}

export function getN8nBinaryPath() {
  // Check for production asarUnpack path first
  let n8nPath = path.join(
    process.resourcesPath,
    "app.asar.unpacked",
    "node_modules",
    "n8n",
    "bin",
    "n8n",
  );

  // Fallback for development (local node_modules)
  if (!fs.existsSync(n8nPath)) {
    n8nPath = path.join(rootDir, "node_modules", "n8n", "bin", "n8n");
  }

  // Fallback for some builders
  if (!fs.existsSync(n8nPath)) {
    n8nPath = path.join(
      process.resourcesPath,
      "app",
      "node_modules",
      "n8n",
      "bin",
      "n8n",
    );
  }

  return n8nPath;
}

export function startN8n(dbConfig, options) {
  const { port, host, mainWindow, onLog, onServerReady } = options;
  if (n8nProcess) return;

  const env = { ...process.env };
  env.N8N_PORT = port.toString();
  env.N8N_PROTOCOL = "http";
  env.N8N_HOST = host;
  env.N8N_ENCRYPTION_KEY = "n8n-desktop-secret-key";
  env.N8N_USER_FOLDER = path.join(app.getPath("home"), ".n8n");
  env.N8N_OPEN_BROWSER = "false";
  env.BROWSER = "none";
  env.N8N_PERSONAL_WORKFLOWS_ENABLED = "true";
  env.N8N_USER_MANAGEMENT_DISABLED = "false";
  env.N8N_BLOCK_CREATION_OF_PERSONAL_WORKFLOWS_FOR_UNVERIFIED_USERS = "false";

  if (dbConfig.type === "sqlite") {
    env.DB_TYPE = "sqlite";
  } else if (dbConfig.type === "postgres") {
    env.DB_TYPE = "postgresdb";
    env.DB_POSTGRESDB_HOST = dbConfig.host;
    env.DB_POSTGRESDB_PORT = dbConfig.port;
    env.DB_POSTGRESDB_DATABASE = dbConfig.database;
    env.DB_POSTGRESDB_USER = dbConfig.user;
    env.DB_POSTGRESDB_PASSWORD = dbConfig.password;
  }

  const n8nPath = getN8nBinaryPath();

  const sendLog = (source, text) => {
    if (onLog) onLog(source, text);
  };

  sendLog("System", `Starting n8n from: ${n8nPath}`);
  if (!fs.existsSync(n8nPath)) {
    sendLog("Error", `n8n binary not found!`);
    return;
  }

  try {
    let nodeModulesPath = path.join(
      process.resourcesPath,
      "app.asar.unpacked",
      "node_modules",
    );

    if (!fs.existsSync(nodeModulesPath)) {
      nodeModulesPath = path.join(rootDir, "node_modules");
    }

    const n8nEnv = {
      ...env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_PATH: nodeModulesPath,
      N8N_SKIP_DATABASE_ADMIN_CHECK: "true",
    };

    if (process.platform !== "win32") {
      n8nEnv.N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS = "false";
    }

    n8nProcess = fork(n8nPath, ["start"], {
      env: n8nEnv,
      execPath: process.execPath,
      stdio: ["inherit", "pipe", "pipe", "ipc"],
      detached: true,
    });

    n8nProcess.unref();

    n8nProcess.stdout.on("data", (data) => sendLog("n8n", data.toString()));
    n8nProcess.stderr.on("data", (data) =>
      sendLog("n8n-error", data.toString()),
    );

    n8nProcess.on("error", (err) => {
      sendLog("System-Error", `Failed to start process: ${err.message}`);
    });

    n8nProcess.on("exit", (code) => {
      sendLog("System", `n8n process exited with code ${code}`);
      n8nProcess = null;
    });

    if (onServerReady) onServerReady();
  } catch (error) {
    sendLog("System-Error", `Fork error: ${error.message}`);
  }
}

export function killN8n() {
  if (n8nProcess) {
    n8nProcess.kill();
    n8nProcess = null;
  }
}
