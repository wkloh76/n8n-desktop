export async function n8nFetchText(url, options = {}) {
  try {
    const response = await fetch(url, {
      method: "GET",
      ...options,
    });
    return {
      status: response.status,
      ok: response.ok,
      data: response.ok ? await response.text().catch(() => "") : "",
    };
  } catch (error) {
    return {
      status: 500,
      ok: false,
      data: "",
    };
  }
}

let isN8nLoaded = false;
let probeTimeout = null;

export function setIsN8nLoaded(value) {
  isN8nLoaded = value;
}

export function resetProbe() {
  if (probeTimeout) clearTimeout(probeTimeout);
  isN8nLoaded = false;
}

export async function checkServer(host, port, mainWindow, onReady) {
  if (probeTimeout) clearTimeout(probeTimeout);
  if (isN8nLoaded) return;

  try {
    const url = `http://${host}:${port}/`;
    let req = await n8nFetchText(url);
    const isReady = req.status === 200 && req.data.includes('id="app"');

    if (isReady) {
      console.log(`n8n UI is confirmed ready. Waiting 1s before load...`);
      isN8nLoaded = true;

      setTimeout(() => {
        if (mainWindow) {
          mainWindow.loadURL(url);
          if (onReady) onReady();
        } else {
          isN8nLoaded = false;
        }
      }, 1000);
    } else {
      probeTimeout = setTimeout(
        () => checkServer(host, port, mainWindow, onReady),
        1000,
      );
    }
  } catch (error) {
    probeTimeout = setTimeout(
      () => checkServer(host, port, mainWindow, onReady),
      1000,
    );
  }
}
