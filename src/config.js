import { app } from "electron";
import path from "path";
import fs from "fs";

const N8N_FOLDER = path.join(app.getPath("home"), ".n8n");
export const CONFIG_PATH = path.join(N8N_FOLDER, "desktop-config.json");
const OLD_CONFIG_PATH = path.join(
  app.getPath("home"),
  ".n8n-desktop-config.json",
);

export function getConfig() {
  try {
    // Migration: Check for old config path first
    if (fs.existsSync(OLD_CONFIG_PATH) && !fs.existsSync(CONFIG_PATH)) {
      if (!fs.existsSync(N8N_FOLDER)) {
        fs.mkdirSync(N8N_FOLDER, { recursive: true });
      }
      fs.renameSync(OLD_CONFIG_PATH, CONFIG_PATH);
      console.log("Migrated config to .n8n folder");
    }

    if (fs.existsSync(CONFIG_PATH)) {
      return JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
    }
  } catch (e) {
    console.error("Failed to read config", e);
  }
  return null;
}

export function saveConfig(config) {
  try {
    if (!fs.existsSync(N8N_FOLDER)) {
      fs.mkdirSync(N8N_FOLDER, { recursive: true });
    }
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  } catch (e) {
    console.error("Failed to save config", e);
  }
}
