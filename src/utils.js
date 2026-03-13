import { execSync } from "child_process";
import net from "net";

export async function isPortAvailable(port, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(port, host);
  });
}

export function forceKillProcessOnPort(port) {
  try {
    console.log(`Checking for processes on port ${port}...`);
    if (process.platform === "win32") {
      const output = execSync(`netstat -ano | findstr :${port}`).toString();
      const lines = output.split("\n");
      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        if (parts.length > 4) {
          const pid = parts[parts.length - 1];
          if (pid && pid !== "0") {
            console.log(`Killing process ${pid} on Windows...`);
            execSync(`taskkill /F /PID ${pid}`);
          }
        }
      }
    } else {
      // Linux and macOS
      const pid = execSync(`lsof -t -i:${port}`).toString().trim();
      if (pid) {
        console.log(
          `Killing process(es) ${pid.replace(/\n/g, ",")} on ${process.platform}...`,
        );
        execSync(`kill -9 ${pid.replace(/\n/g, " ")}`);
      }
    }
  } catch (e) {
    // If no process is found, execSync might throw, which is fine
    console.log(`Port ${port} is clear or could not be cleared automatically.`);
  }
}
