const dbType = document.getElementById("db-type");
const pgFields = document.getElementById("postgres-fields");
const launchBtn = document.getElementById("launch-btn");
const configUi = document.getElementById("config-ui");
const loadingUi = document.getElementById("loading");
const logTerminal = document.getElementById("log-terminal");

dbType.addEventListener("change", () => {
  if (dbType.value === "postgres") {
    pgFields.classList.remove("hidden");
  } else {
    pgFields.classList.add("hidden");
  }
});

// Listen for logs from main process
window.electronAPI.onLog((msg) => {
  const line = document.createElement("div");
  line.className = "terminal-line";

  // Highlight tags in logs
  const matched = msg.match(/^\[(.*?)\] (.*)/);
  if (matched) {
    line.innerHTML = `<span class="log-tag">[${matched[1]}]</span> ${matched[2]}`;
  } else {
    line.textContent = msg;
  }

  logTerminal.appendChild(line);
  logTerminal.scrollTop = logTerminal.scrollHeight;
});

// Check for autoload parameter
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("autoload") === "true") {
  configUi.classList.add("hidden");
  loadingUi.classList.remove("hidden");
}

launchBtn.addEventListener("click", () => {
  const config = {
    type: dbType.value,
    host: document.getElementById("db-host").value,
    port: document.getElementById("db-port").value,
    database: document.getElementById("db-name").value,
    user: document.getElementById("db-user").value,
    password: document.getElementById("db-pass").value,
  };

  configUi.style.animation = "fadeOut 0.3s forwards";
  setTimeout(() => {
    configUi.classList.add("hidden");
    loadingUi.classList.remove("hidden");
  }, 300);

  window.electronAPI.startN8n(config);
});
