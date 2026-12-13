const statusEl = document.getElementById("status")!;
const toggleBtn = document.getElementById("toggle-btn") as HTMLButtonElement;
const incognitoBtn = document.getElementById("open-incognito-btn") as HTMLButtonElement;

function configureIncognitoButton(targetUrl: string) {
  if (typeof chrome.windows?.create !== "function") {
    incognitoBtn.disabled = true;
    incognitoBtn.textContent = "Private Tab (use browser menu on mobile)";
    return;
  }
  incognitoBtn.onclick = () => {
    void chrome.windows.create({
      url: targetUrl,
      incognito: true,
    });
  };
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url ?? "";

  if (!tab?.id || !url.startsWith("https://www.blablacar.in/")) {
    statusEl.textContent = "Navigate to blablacar.in and search for a ride to activate BetterBlaCar.";
    configureIncognitoButton("https://www.blablacar.in/");
    return;
  }

  configureIncognitoButton(url);

  chrome.tabs.sendMessage(tab.id, { type: "GET_STATUS" }, (res) => {
    if (chrome.runtime.lastError || !res) {
      statusEl.textContent = "Reload the BlaBlaCar tab once to attach BetterBlaCar.";
      return;
    }

    if (!res.isSearchPage) {
      statusEl.textContent = "Ready on blablacar.in. Run a ride search to filter & view routes.";
      return;
    }

    const total = res.totalAvailableCount ? ` / ${res.totalAvailableCount}` : "";
    statusEl.textContent = `${res.fromLabel ?? "Origin"} → ${res.toLabel ?? "Destination"} · ${res.tripsCount}${total} rides loaded (${res.authMode} mode).`;
    toggleBtn.disabled = false;
    toggleBtn.textContent = res.isOpen ? "Minimize Filter & Map" : "Open Filter & Route Map";

    toggleBtn.onclick = () => {
      chrome.tabs.sendMessage(tab.id!, { type: "TOGGLE_OVERLAY" }, () => {
        window.close();
      });
    };
  });
}

void init();
