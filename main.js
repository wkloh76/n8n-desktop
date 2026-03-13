import {
  app,
  BrowserWindow,
  screen,
  shell,
  ipcMain,
  session,
  dialog,
} from "electron";
import path from "path";
import { fileURLToPath } from "url";
import { getConfig, saveConfig } from "./src/config.js";
import { isPortAvailable, forceKillProcessOnPort } from "./src/utils.js";
import { startN8n, killN8n, getN8nProcess } from "./src/n8n.js";
import { checkServer, resetProbe } from "./src/serverCheck.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;
const N8N_PORT = 5678;
const N8N_HOST = "127.0.0.1";

console.log("main.js version: 1.1.0 - Modular Refactoring");

function createWindow() {
  let monwidth = 1200;
  let monheight = 900;
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  if (width > monwidth) monwidth = width;
  if (height > monheight) monheight = height;

  mainWindow = new BrowserWindow({
    width: monwidth,
    height: monheight,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: "n8n",
  });

  mainWindow.webContents.on(
    "did-fail-load",
    (event, errorCode, errorDescription, validatedURL) => {
      if (validatedURL.includes(`:${N8N_PORT}`)) {
        console.log(
          `Load failed for ${validatedURL}: ${errorDescription}. Retrying...`,
        );
        resetProbe();
        checkServer(N8N_HOST, N8N_PORT, mainWindow);
      }
    },
  );

  session.defaultSession.on("will-download", async (event, item) => {
    const fileName = item.getFilename();
    const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
      defaultPath: path.join(app.getPath("downloads"), fileName),
      title: "Export Workflow",
      filters: [{ name: "JSON", extensions: ["json"] }],
    });

    if (canceled) {
      item.cancel();
      return;
    }

    item.setSavePath(filePath);
    item.once("done", (event, state) => {
      if (state === "completed" && mainWindow) {
        dialog.showMessageBox(mainWindow, {
          type: "info",
          title: "Export Successful",
          message: `Workflow exported Successfully!`,
        });
      }
    });
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(`http://${N8N_HOST}:${N8N_PORT}`)) {
      return { action: "allow" };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
    killN8n();
  });

  return mainWindow;
}

function handleStartN8n(dbConfig) {
  startN8n(dbConfig, {
    port: N8N_PORT,
    host: N8N_HOST,
    mainWindow,
    onLog: (source, text) => {
      if (mainWindow)
        mainWindow.webContents.send("n8n-log", `[${source}] ${text}`);
    },
    onServerReady: () => {
      checkServer(N8N_HOST, N8N_PORT, mainWindow);
    },
  });
}

app.setName("n8n");

app.whenReady().then(async () => {
  if (!(await isPortAvailable(N8N_PORT, N8N_HOST))) {
    console.log(`Port ${N8N_PORT} is in use. Attempting to clear...`);
    forceKillProcessOnPort(N8N_PORT);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (!(await isPortAvailable(N8N_PORT, N8N_HOST))) {
      console.error(`Failed to clear port ${N8N_PORT}.`);
      app.quit();
      return;
    }
  }

  createWindow();

  const config = getConfig();
  if (config) {
    mainWindow.loadFile("index.html", { query: { autoload: "true" } });
    handleStartN8n(config);
  } else {
    mainWindow.loadFile("index.html");
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on("quit", () => {
  killN8n();
});

ipcMain.on("start-n8n", (event, dbConfig) => {
  saveConfig(dbConfig);
  handleStartN8n(dbConfig);
});
