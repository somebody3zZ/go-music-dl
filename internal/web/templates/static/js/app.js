// templates/app.js

const API_ROOT = window.API_ROOT;
const WEB_SETTINGS_KEY = "musicdl:web_settings";
const INSPECT_REQUEST_DELAY_MS = 20;
const INSPECT_MAX_CONCURRENCY = 50;
const INSPECT_SOURCE_MAX_CONCURRENCY = 32;
const INSPECT_SOURCE_MIN_CONCURRENCY = 4;
const INSPECT_RETRY_BASE_DELAY_MS = 1200;
const INSPECT_RETRY_MAX_DELAY_MS = 30000;
const INSPECT_MAX_RETRIES = 2;
const AUTO_SWITCH_INVALID_DELAY_MS = 500;
const DEFAULT_WEB_PAGE_SIZE = 50;
const DEFAULT_CLI_PAGE_SIZE = 20;
const DOWNLOAD_DIR_CUSTOM_VALUE = "__custom__";
const DOWNLOAD_DIR_PRESET_VALUES = [
  "data/downloads",
  "downloads",
  "D:/Music/Downloads",
  "/home/appuser/data",
];
const DOWNLOAD_DIR_PRESETS = new Set(DOWNLOAD_DIR_PRESET_VALUES);
const DEFAULT_UPDATE_REPO_URL = "https://github.com/guohuiyuan/go-music-dl";
const DEFAULT_GITHUB_PROXY_URL = "https://edgeone.gh-proxy.com";
const DEFAULT_DOWNLOAD_TIP_DURATION = 8;
const DEFAULT_AUDIO_QUALITY = "high";
const DEFAULT_AUDIO_QUALITY_OPTIONS = Object.freeze([
  { value: "master", label: "臻品母带", format: "flac", bitrate: 0, vip: true },
  { value: "atmos_51", label: "全景声 5.1", format: "flac", bitrate: 0, vip: true },
  { value: "atmos", label: "全景声 2.0", format: "flac", bitrate: 0, vip: true },
  { value: "spatial", label: "空间音频", format: "m4a", bitrate: 0, vip: true },
  { value: "hires", label: "Hi-Res 无损", format: "flac", bitrate: 0, vip: true },
  { value: "lossless", label: "无损音质", format: "flac", bitrate: 0, vip: true },
  { value: "ultra", label: "超高品质", format: "ogg", bitrate: 640, vip: true },
  { value: "high", label: "高品质", format: "mp3", bitrate: 320, vip: false },
  { value: "higher", label: "较高品质", format: "mp3", bitrate: 192, vip: false },
  { value: "standard", label: "标准音质", format: "mp3", bitrate: 128, vip: false },
  { value: "low", label: "低品质", format: "mp3", bitrate: 64, vip: false },
  { value: "preview", label: "预览片段", format: "m4a", bitrate: 0, vip: false },
]);
const AUDIO_QUALITY_SOURCES = Object.freeze(["netease", "qq"]);
const AUDIO_QUALITY_SOURCE_LABELS = Object.freeze({
  qq: "QQ 音乐",
  netease: "网易云音乐",
});
const OPEN_CONFIG_QUERY = "open_config";
const GITHUB_PROXY_PRESETS = [
  "https://edgeone.gh-proxy.com",
  "https://hk.gh-proxy.com/",
  "https://gh-proxy.com/",
  "https://gh.llkk.cc",
];
const DEFAULT_THEME_MODE = "light";
const DEFAULT_ACCENT_COLOR = "#10b981";
const SYSTEM_THEME_QUERY = window.matchMedia
  ? window.matchMedia("(prefers-color-scheme: dark)")
  : null;

let webSettings = {
  embedDownload: true,
  downloadLyricsToLocal: false,
  downloadToLocal: true,
  downloadDir: "data/downloads",
  downloadFilenameTemplate: "{name} - {artist}",
  downloadTipDuration: DEFAULT_DOWNLOAD_TIP_DURATION,
  defaultAudioQuality: DEFAULT_AUDIO_QUALITY,
  audioQualityDefaults: {},
  webdavEnabled: false,
  webdavUrl: "",
  webdavUsername: "",
  webdavPassword: "",
  webdavDir: "music-dl",
  webPageSize: DEFAULT_WEB_PAGE_SIZE,
  cliPageSize: DEFAULT_CLI_PAGE_SIZE,
  autoCheckUpdate: true,
  autoSwitchInvalidSources: true,
  filterVersionKeywords: false,
  versionFilterKeywords: "Live, Remix, Demo",
  filterShortTracks: false,
  normalizeChineseVariants: true,
  updateRepoUrl: DEFAULT_UPDATE_REPO_URL,
  githubProxyEnabled: false,
  githubProxyUrl: DEFAULT_GITHUB_PROXY_URL,
  themeMode: DEFAULT_THEME_MODE,
  accentColor: DEFAULT_ACCENT_COLOR,
};

let appearancePreviewSettings = null;
let audioQualityChoices = {};
let audioQualityOptions = {};
let audioQualityWarnings = {};

function normalizeWebSettings(raw) {
  const next = {
    embedDownload: true,
    downloadLyricsToLocal: false,
    downloadToLocal: true,
    downloadDir: "data/downloads",
    downloadFilenameTemplate: "{name} - {artist}",
    downloadTipDuration: DEFAULT_DOWNLOAD_TIP_DURATION,
    defaultAudioQuality: DEFAULT_AUDIO_QUALITY,
    audioQualityDefaults: {},
    webdavEnabled: false,
    webdavUrl: "",
    webdavUsername: "",
    webdavPassword: "",
    webdavDir: "music-dl",
    webPageSize: DEFAULT_WEB_PAGE_SIZE,
    cliPageSize: DEFAULT_CLI_PAGE_SIZE,
    autoCheckUpdate: true,
    autoSwitchInvalidSources: true,
    filterVersionKeywords: false,
    versionFilterKeywords: "Live, Remix, Demo",
    filterShortTracks: false,
    normalizeChineseVariants: true,
    updateRepoUrl: DEFAULT_UPDATE_REPO_URL,
    githubProxyEnabled: false,
    githubProxyUrl: DEFAULT_GITHUB_PROXY_URL,
    themeMode: DEFAULT_THEME_MODE,
    accentColor: DEFAULT_ACCENT_COLOR,
  };

  if (!raw || typeof raw !== "object") {
    return next;
  }

  if (typeof raw.embedDownload === "boolean") {
    next.embedDownload = raw.embedDownload;
  }
  if (typeof raw.downloadLyricsToLocal === "boolean") {
    next.downloadLyricsToLocal = raw.downloadLyricsToLocal;
  }
  if (typeof raw.downloadDir === "string" && raw.downloadDir.trim() !== "") {
    next.downloadDir = raw.downloadDir.trim();
  }
  if (
    typeof raw.downloadFilenameTemplate === "string" &&
    raw.downloadFilenameTemplate.trim() !== ""
  ) {
    next.downloadFilenameTemplate = raw.downloadFilenameTemplate.trim();
  }
  if (
    Number.isInteger(raw.downloadTipDuration) &&
    raw.downloadTipDuration > 0
  ) {
    next.downloadTipDuration = Math.min(raw.downloadTipDuration, 60);
  }
  if (typeof raw.defaultAudioQuality === "string") {
    next.defaultAudioQuality = normalizeAudioQuality(raw.defaultAudioQuality);
  }
  if (
    raw.audioQualityDefaults &&
    typeof raw.audioQualityDefaults === "object" &&
    !Array.isArray(raw.audioQualityDefaults)
  ) {
    next.audioQualityDefaults = normalizeAudioQualityDefaults(
      raw.audioQualityDefaults,
    );
  }
  if (typeof raw.webdavEnabled === "boolean") {
    next.webdavEnabled = raw.webdavEnabled;
  }
  if (typeof raw.webdavUrl === "string" && raw.webdavUrl.trim() !== "") {
    next.webdavUrl = raw.webdavUrl.trim();
  }
  if (
    typeof raw.webdavUsername === "string" &&
    raw.webdavUsername.trim() !== ""
  ) {
    next.webdavUsername = raw.webdavUsername.trim();
  }
  if (typeof raw.webdavPassword === "string") {
    next.webdavPassword = raw.webdavPassword;
  }
  if (typeof raw.webdavDir === "string" && raw.webdavDir.trim() !== "") {
    next.webdavDir = raw.webdavDir.trim().replace(/^\/+|\/+$/g, "");
  }
  if (Number.isInteger(raw.webPageSize) && raw.webPageSize > 0) {
    next.webPageSize = Math.min(raw.webPageSize, 500);
  }
  if (Number.isInteger(raw.cliPageSize) && raw.cliPageSize > 0) {
    next.cliPageSize = Math.min(raw.cliPageSize, 200);
  }
  if (typeof raw.autoCheckUpdate === "boolean") {
    next.autoCheckUpdate = raw.autoCheckUpdate;
  }
  if (typeof raw.autoSwitchInvalidSources === "boolean") {
    next.autoSwitchInvalidSources = raw.autoSwitchInvalidSources;
  }
  if (typeof raw.filterVersionKeywords === "boolean") {
    next.filterVersionKeywords = raw.filterVersionKeywords;
  }
  if (typeof raw.versionFilterKeywords === "string") {
    next.versionFilterKeywords =
      raw.versionFilterKeywords.trim() || "Live, Remix, Demo";
  }
  if (typeof raw.filterShortTracks === "boolean") {
    next.filterShortTracks = raw.filterShortTracks;
  }
  if (typeof raw.normalizeChineseVariants === "boolean") {
    next.normalizeChineseVariants = raw.normalizeChineseVariants;
  }
  if (
    typeof raw.updateRepoUrl === "string" &&
    raw.updateRepoUrl.trim() !== ""
  ) {
    next.updateRepoUrl = raw.updateRepoUrl.trim();
  }
  if (typeof raw.githubProxyEnabled === "boolean") {
    next.githubProxyEnabled = raw.githubProxyEnabled;
  }
  if (
    typeof raw.githubProxyUrl === "string" &&
    raw.githubProxyUrl.trim() !== ""
  ) {
    next.githubProxyUrl = raw.githubProxyUrl.trim();
  }
  next.themeMode = normalizeThemeMode(raw.themeMode);
  next.accentColor = normalizeWebColor(
    raw.accentColor,
    DEFAULT_ACCENT_COLOR,
  );
  return next;
}

function canonicalAudioQuality(value) {
  switch (String(value || "").trim().toLowerCase()) {
    case "":
      return "";
    case "auto":
      return "auto";
    case "preview":
    case "sample":
    case "trial":
    case "try":
      return "preview";
    case "low":
    case "64":
    case "64k":
    case "lq":
      return "low";
    case "standard":
    case "128":
    case "128k":
    case "m500":
      return "standard";
    case "higher":
    case "192":
    case "192k":
    case "medium":
      return "higher";
    case "high":
    case "320":
    case "320k":
    case "m800":
      return "high";
    case "hires":
    case "hi_res":
    case "hi-res":
    case "24bit":
    case "sq":
    case "zq":
    case "zq24":
      return "hires";
    case "lossless":
    case "flac":
    case "f000":
      return "lossless";
    case "ultra":
    case "640":
    case "640k":
    case "ogg":
    case "o801":
      return "ultra";
    case "atmos":
    case "q000":
    case "dolby":
      return "atmos";
    case "spatial":
    case "sky":
    case "jyeffect":
      return "spatial";
    case "vivid":
      return "vivid";
    case "atmos_51":
    case "spatial_51":
    case "5.1":
    case "q001":
      return "atmos_51";
    case "master":
    case "ai00":
    case "jymaster":
      return "master";
    default:
      return "";
  }
}

function normalizeAudioQuality(value) {
  return canonicalAudioQuality(value) || DEFAULT_AUDIO_QUALITY;
}

function normalizeAudioQualityDefaults(raw) {
  const defaults = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return defaults;
  for (const [source, value] of Object.entries(raw)) {
    const sourceKey = String(source || "")
      .trim()
      .toLowerCase();
    const quality = canonicalAudioQuality(value);
    if (sourceKey && quality) defaults[sourceKey] = quality;
  }
  return defaults;
}

function normalizeAudioQualityOptions(raw) {
  if (!Array.isArray(raw)) return null;
  const allowed = new Set([
    "auto",
    "preview",
    "low",
    "standard",
    "higher",
    "high",
    "lossless",
    "hires",
    "ultra",
    "spatial",
    "vivid",
    "atmos",
    "atmos_51",
    "master",
  ]);
  const options = [];
  const seen = new Set();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const value = String(item.value || "").trim().toLowerCase();
    if (!allowed.has(value) || seen.has(value)) continue;
    seen.add(value);
    options.push({
      value,
      label: String(item.label || value),
      format: String(item.format || ""),
      bitrate: Number.isFinite(item.bitrate) ? item.bitrate : 0,
      vip: item.vip === true,
    });
  }
  return options;
}

function applyAudioQualityRuntimeOptions(payload) {
  if (!payload || typeof payload !== "object") return;
  if (
    payload.audioQualityChoices &&
    typeof payload.audioQualityChoices === "object"
  ) {
    const nextChoices = {};
    for (const [rawSource, rawOptions] of Object.entries(
      payload.audioQualityChoices,
    )) {
      const source = String(rawSource || "")
        .trim()
        .toLowerCase();
      const options = normalizeAudioQualityOptions(rawOptions);
      if (source && options) {
        nextChoices[source] = options;
      }
    }
    audioQualityChoices = nextChoices;
  }
  if (
    payload.audioQualityOptions &&
    typeof payload.audioQualityOptions === "object"
  ) {
    const nextOptions = {};
    for (const [source, rawOptions] of Object.entries(
      payload.audioQualityOptions,
    )) {
      const sourceKey = String(source || "")
        .trim()
        .toLowerCase();
      const options = normalizeAudioQualityOptions(rawOptions);
      if (sourceKey && options) {
        nextOptions[sourceKey] = options;
      }
    }
    audioQualityOptions = nextOptions;
  }
  audioQualityWarnings =
    payload.audioQualityWarnings &&
    typeof payload.audioQualityWarnings === "object"
      ? {...payload.audioQualityWarnings}
      : {};
}

function audioQualityOptionText(option) {
  const labelHasBitrate =
    option.bitrate > 0 &&
    new RegExp(`(^|\\D)${option.bitrate}\\s*k`, "i").test(option.label);
  return (
    option.label +
    (option.format ? ` · ${option.format.toUpperCase()}` : "") +
    (option.bitrate && !labelHasBitrate ? ` · ${option.bitrate} kbps` : "")
  );
}

function orderedAudioQualitySources() {
  const container = document.getElementById("setting-audio-quality-sources");
  const configured = String(container?.dataset.sourceOrder || "")
    .split(",")
    .map((source) => source.trim().toLowerCase())
    .filter(Boolean);
  const candidates = [
    ...configured,
    ...AUDIO_QUALITY_SOURCES,
    ...Object.keys(audioQualityChoices),
    ...Object.keys(audioQualityOptions),
  ];
  const seen = new Set();
  return candidates.filter((source) => {
    if (!source || seen.has(source)) {
      return false;
    }
    seen.add(source);
    return true;
  });
}

// 选中「未探测到」的档位时，在该源下方给一条提示；换回可用档位自动收起。
function updateAudioQualityWarning(source) {
  const warning = document.getElementById(
    `setting-audio-quality-warning-${source}`,
  );
  if (!warning) return;
  const group = document.getElementById(`setting-audio-quality-${source}`);
  const checked = group?.querySelector('input[type="radio"]:checked');
  const choice = checked?.closest(".audio-quality-choice");
  if (!choice || !choice.classList.contains("is-unverified")) {
    warning.hidden = true;
    warning.textContent = "";
    return;
  }
  const label = choice.querySelector("span")?.textContent?.trim() || checked.value;
  warning.textContent = `「${label}」当前 Cookie 未探测到，仍会按该档位尝试；若不可用会自动向下回退。`;
  warning.hidden = false;
}

function populateAudioQualityDefaults(preferred) {
  const container = document.getElementById("setting-audio-quality-sources");
  const preferredDefaults = normalizeAudioQualityDefaults(preferred);
  const currentDefaults = normalizeAudioQualityDefaults(
    webSettings.audioQualityDefaults,
  );
  const result = {};
  if (!container) return {...currentDefaults, ...preferredDefaults};

  container.replaceChildren();
  for (const source of orderedAudioQualitySources()) {
    const hasRuntimeChoices = Object.prototype.hasOwnProperty.call(
      audioQualityChoices,
      source,
    );
    const hasRuntimeOptions = Object.prototype.hasOwnProperty.call(
      audioQualityOptions,
      source,
    );
    const availableOptions = hasRuntimeOptions
      ? audioQualityOptions[source] || []
      : [];
    let choices = hasRuntimeChoices ? audioQualityChoices[source] || [] : [];
    if (!choices.length && availableOptions.length) {
      choices = availableOptions;
    }
    if (!choices.length && !hasRuntimeChoices) {
      choices = DEFAULT_AUDIO_QUALITY_OPTIONS.filter(
        (option) =>
          option.value === "high" || option.value === "standard",
      );
    }

    const row = document.createElement("div");
    row.className = "audio-quality-source-row";
    const label = document.createElement("strong");
    label.className = "audio-quality-source-label";
    label.textContent = AUDIO_QUALITY_SOURCE_LABELS[source] || source;
    row.appendChild(label);

    const group = document.createElement("div");
    group.id = `setting-audio-quality-${source}`;
    group.className = "audio-quality-choice-group";
    group.setAttribute("role", "radiogroup");
    group.setAttribute(
      "aria-label",
      `${AUDIO_QUALITY_SOURCE_LABELS[source] || source}默认音质`,
    );
    group.setAttribute(
      "aria-describedby",
      "setting-default-audio-quality-hint",
    );
    const availableValues = new Set(
      availableOptions.map((option) => option.value),
    );
    const choiceValues = new Set(choices.map((option) => option.value));
    const requested = normalizeAudioQuality(
      preferredDefaults[source] ||
        currentDefaults[source] ||
        webSettings.defaultAudioQuality ||
        DEFAULT_AUDIO_QUALITY,
    );
    // 用户选过的档位只要还在档位表里就保留，不因为一次探测失败被改掉。
    const selectedValue = choiceValues.has(requested)
      ? requested
      : availableValues.has(DEFAULT_AUDIO_QUALITY)
        ? DEFAULT_AUDIO_QUALITY
        : availableOptions[0]?.value || "";
    if (selectedValue) result[source] = selectedValue;

    for (const option of choices) {
      const available = availableValues.has(option.value);
      const choice = document.createElement("label");
      choice.className = "audio-quality-choice";
      choice.classList.toggle("is-unverified", !available);
      choice.title = available
        ? audioQualityOptionText(option)
        : `${audioQualityOptionText(option)}（当前 Cookie 未探测到，仍可尝试；不可用时会自动回退）`;

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `setting-audio-quality-${source}`;
      input.value = option.value;
      input.dataset.audioQualitySource = source;
      input.dataset.audioQualityValue = option.value;
      input.checked = option.value === selectedValue;
      input.disabled = false;
      input.addEventListener("change", () => {
        updateAudioQualityWarning(source);
      });

      const text = document.createElement("span");
      text.textContent = audioQualityOptionText(option);
      choice.append(input, text);
      group.appendChild(choice);
    }
    row.appendChild(group);
    if (!availableOptions.length) {
      const empty = document.createElement("span");
      empty.className = "audio-quality-source-empty";
      empty.textContent = "未探测到可用音质，仍可尝试下载";
      row.appendChild(empty);
    }
    const warning = document.createElement("p");
    warning.className = "audio-quality-warning";
    warning.id = `setting-audio-quality-warning-${source}`;
    warning.setAttribute("aria-live", "polite");
    warning.hidden = true;
    row.appendChild(warning);
    container.appendChild(row);
    updateAudioQualityWarning(source);
  }
  const hint = document.getElementById("setting-default-audio-quality-hint");
  if (hint) {
    const warnings = Object.entries(audioQualityWarnings).map(
      ([source, warning]) =>
        `${AUDIO_QUALITY_SOURCE_LABELS[source] || source}：${warning}`,
    );
    hint.textContent = warnings.length
      ? `部分平台暂时无法刷新：${warnings.join("；")}`
      : "全部音质档位始终显示；虚线档位表示当前 Cookie 未探测到，仍可选择。单曲缺少所选档位时会自动向下回退到可用档位。";
  }
  return result;
}

// 档位越高排名越大，用于「默认音质只升不降」的判断。
function audioQualityRank(value) {
  const quality = canonicalAudioQuality(value);
  if (!quality) return -1;
  const index = DEFAULT_AUDIO_QUALITY_OPTIONS.findIndex(
    (option) => option.value === quality,
  );
  return index < 0 ? -1 : DEFAULT_AUDIO_QUALITY_OPTIONS.length - index;
}

function applyHighestAvailableAudioQualityDefaults(preferred, sources) {
  const result = normalizeAudioQualityDefaults(preferred);
  for (const rawSource of sources || []) {
    const source = String(rawSource || "")
      .trim()
      .toLowerCase();
    const highest = canonicalAudioQuality(
      audioQualityOptions[source]?.[0]?.value,
    );
    if (!source || !highest) continue;
    const current = normalizeAudioQuality(
      result[source] || webSettings.defaultAudioQuality,
    );
    // 只升不降：探测结果可能低于用户已选档位（例如网易云匿名探测拿不到 320），
    // 这种情况保留用户选择；该档位真的不可用时，下载会走既有回退逻辑。
    if (audioQualityRank(highest) > audioQualityRank(current)) {
      result[source] = highest;
    }
  }
  return result;
}

function loadWebSettingsFromCache() {
  try {
    const raw = localStorage.getItem(WEB_SETTINGS_KEY);
    if (!raw) return webSettings;
    webSettings = normalizeWebSettings(JSON.parse(raw));
  } catch (_) {}
  return webSettings;
}

function persistWebSettingsCache() {
  try {
    localStorage.setItem(WEB_SETTINGS_KEY, JSON.stringify(webSettings));
  } catch (_) {}
}

let activeSettingsTab = "general";

function setSettingsTab(tabName) {
  const tabs = Array.from(document.querySelectorAll("[data-settings-tab]"));
  const panels = Array.from(document.querySelectorAll("[data-settings-panel]"));
  if (!tabs.length || !panels.length) return;

  const requested = String(tabName || "").trim();
  const target = panels.some((panel) => panel.dataset.settingsPanel === requested)
    ? requested
    : "general";
  activeSettingsTab = target;

  tabs.forEach((tab) => {
    const active = tab.dataset.settingsTab === target;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.settingsPanel !== target;
  });
}

function bindSettingsTabs() {
  const tabs = Array.from(document.querySelectorAll("[data-settings-tab]"));
  if (!tabs.length) return;

  tabs.forEach((tab, index) => {
    if (tab.dataset.bound === "1") return;
    tab.dataset.bound = "1";
    tab.addEventListener("click", () => setSettingsTab(tab.dataset.settingsTab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const offset = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + offset + tabs.length) % tabs.length];
      next.focus();
      setSettingsTab(next.dataset.settingsTab);
    });
  });
  setSettingsTab(activeSettingsTab);
}

function syncWebDAVVisibility() {
  const fields = document.getElementById("webdav-settings-fields");
  if (fields) {
    fields.style.display = webSettings.webdavEnabled ? "block" : "none";
  }
}

function syncSearchFilterControls() {
  const versionToggle = document.getElementById(
    "setting-filter-version-keywords",
  );
  const keywordInput = document.getElementById(
    "setting-version-filter-keywords",
  );
  if (keywordInput) {
    keywordInput.disabled = !versionToggle?.checked;
  }
}

function bindSearchFilterSettingEvents() {
  const versionToggle = document.getElementById(
    "setting-filter-version-keywords",
  );
  if (versionToggle && versionToggle.dataset.bound !== "1") {
    versionToggle.dataset.bound = "1";
    versionToggle.addEventListener("change", syncSearchFilterControls);
  }
  syncSearchFilterControls();
}

function bindWebDAVSettingEvents() {
  const toggle = document.getElementById("setting-webdav-enabled");
  if (!toggle || toggle.dataset.bound === "1") return;
  toggle.dataset.bound = "1";
  toggle.addEventListener("change", () => {
    const fields = document.getElementById("webdav-settings-fields");
    if (fields) fields.style.display = toggle.checked ? "block" : "none";
  });
}


function syncDownloadDirPresetFromInput() {
  const presetSelect = document.getElementById("setting-download-dir-preset");
  const dirInput = document.getElementById("setting-download-dir");
  if (!presetSelect || !dirInput) return;

  const value = String(dirInput.value || "").trim();
  const normalizedValue = value.replace(/\\/g, "/");
  presetSelect.value = DOWNLOAD_DIR_PRESETS.has(normalizedValue)
    ? normalizedValue
    : DOWNLOAD_DIR_CUSTOM_VALUE;
}

function bindDownloadDirPresetEvents() {
  const presetSelect = document.getElementById("setting-download-dir-preset");
  const dirInput = document.getElementById("setting-download-dir");
  if (!presetSelect || !dirInput || presetSelect.dataset.bound === "1") return;

  presetSelect.dataset.bound = "1";
  presetSelect.addEventListener("change", () => {
    if (presetSelect.value === DOWNLOAD_DIR_CUSTOM_VALUE) {
      void pickDownloadFolder();
      return;
    }
    dirInput.value = presetSelect.value;
  });
  dirInput.addEventListener("input", syncDownloadDirPresetFromInput);
}


function normalizeThemeMode(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return ["light", "dark", "system"].includes(normalized)
    ? normalized
    : DEFAULT_THEME_MODE;
}

function normalizeWebColor(value, fallback) {
  const normalized = String(value || "").trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(normalized) ? normalized : fallback;
}

function resolvedThemeMode() {
  const mode = normalizeThemeMode(webSettings.themeMode);
  if (mode !== "system") return mode;
  return SYSTEM_THEME_QUERY?.matches ? "dark" : "light";
}

function applyThemeAppearance(appearance = webSettings) {
  const root = document.documentElement;
  const accent = normalizeWebColor(
    appearance.accentColor,
    DEFAULT_ACCENT_COLOR,
  );
  const themeMode = normalizeThemeMode(appearance.themeMode);
  const theme =
    themeMode === "system"
      ? SYSTEM_THEME_QUERY?.matches
        ? "dark"
        : "light"
      : themeMode;
  const rgb = [1, 3, 5].map((offset) =>
    Number.parseInt(accent.slice(offset, offset + 2), 16),
  );
  const strongRGB = rgb.map((channel) => Math.round(channel * 0.82));
  const deepRGB = rgb.map((channel) => Math.round(channel * 0.7));
  const lightRGB = rgb.map((channel) => Math.round(channel + (255 - channel) * 0.24));

  root.dataset.theme = theme;
  root.dataset.themeMode = themeMode;
  root.style.colorScheme = theme;
  root.style.setProperty("--primary-color", accent);
  root.style.setProperty("--primary-rgb", rgb.join(", "));
  root.style.setProperty("--primary-strong-rgb", strongRGB.join(", "));
  root.style.setProperty("--primary-deep-rgb", deepRGB.join(", "));
  root.style.setProperty("--primary-light-rgb", lightRGB.join(", "));
  root.style.setProperty(
    "--primary-strong",
    `color-mix(in srgb, ${accent} 82%, #000)`,
  );
  root.style.setProperty(
    "--primary-deep",
    `color-mix(in srgb, ${accent} 70%, #000)`,
  );
  root.style.setProperty(
    "--primary-light",
    `color-mix(in srgb, ${accent} 76%, #fff)`,
  );
  root.style.setProperty(
    "--primary-soft",
    `color-mix(in srgb, ${accent} 18%, #fff)`,
  );
  root.style.setProperty(
    "--primary-faint",
    `color-mix(in srgb, ${accent} 8%, #fff)`,
  );
  root.style.setProperty(
    "--primary-border",
    `color-mix(in srgb, ${accent} 34%, #fff)`,
  );
  root.style.setProperty(
    "--primary-gradient",
    `linear-gradient(135deg, color-mix(in srgb, ${accent} 72%, #fff) 0%, color-mix(in srgb, ${accent} 88%, #000) 100%)`,
  );
}

function syncAppearanceControls(appearance = webSettings) {
  const themeInput = document.getElementById("setting-theme-mode");
  const accentInput = document.getElementById("setting-accent-color");
  const accentValue = document.getElementById("setting-accent-color-value");
  const themeMode = normalizeThemeMode(appearance.themeMode);
  const accent = normalizeWebColor(
    appearance.accentColor,
    DEFAULT_ACCENT_COLOR,
  );

  if (themeInput) themeInput.value = themeMode;
  if (accentInput) accentInput.value = accent;
  if (accentValue) accentValue.textContent = accent;
  document.querySelectorAll("[data-accent-preset]").forEach((button) => {
    const selected =
      normalizeWebColor(button.dataset.accentPreset, "") === accent;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function appearanceSnapshot(settings = webSettings) {
  return {
    themeMode: normalizeThemeMode(settings.themeMode),
    accentColor: normalizeWebColor(
      settings.accentColor,
      DEFAULT_ACCENT_COLOR,
    ),
  };
}

function beginAppearancePreview(settings = webSettings) {
  appearancePreviewSettings = appearanceSnapshot(settings);
  applyThemeAppearance(appearancePreviewSettings);
  syncAppearanceControls(appearancePreviewSettings);
}

function updateAppearancePreview(patch) {
  appearancePreviewSettings = appearanceSnapshot({
    ...(appearancePreviewSettings || webSettings),
    ...patch,
  });
  applyThemeAppearance(appearancePreviewSettings);
  syncAppearanceControls(appearancePreviewSettings);
}

function endAppearancePreview() {
  appearancePreviewSettings = null;
  applyThemeAppearance(webSettings);
  syncAppearanceControls(webSettings);
}

function bindAppearanceSettingEvents() {
  const themeInput = document.getElementById("setting-theme-mode");
  const accentInput = document.getElementById("setting-accent-color");

  if (themeInput && themeInput.dataset.bound !== "1") {
    themeInput.dataset.bound = "1";
    themeInput.addEventListener("change", () => {
      updateAppearancePreview({
        themeMode: normalizeThemeMode(themeInput.value),
      });
    });
  }
  if (accentInput && accentInput.dataset.bound !== "1") {
    accentInput.dataset.bound = "1";
    accentInput.addEventListener("input", () => {
      updateAppearancePreview({
        accentColor: normalizeWebColor(
          accentInput.value,
          DEFAULT_ACCENT_COLOR,
        ),
      });
    });
  }
  document.querySelectorAll("[data-accent-preset]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", () => {
      const accent = normalizeWebColor(
        button.dataset.accentPreset,
        DEFAULT_ACCENT_COLOR,
      );
      if (accentInput) accentInput.value = accent;
      updateAppearancePreview({ accentColor: accent });
    });
  });
  if (!document.documentElement.dataset.systemThemeBound && SYSTEM_THEME_QUERY) {
    document.documentElement.dataset.systemThemeBound = "1";
    const handleSystemThemeChange = () => {
      const appearance = appearancePreviewSettings || webSettings;
      if (normalizeThemeMode(appearance.themeMode) === "system") {
        applyThemeAppearance(appearance);
      }
    };
    if (typeof SYSTEM_THEME_QUERY.addEventListener === "function") {
      SYSTEM_THEME_QUERY.addEventListener("change", handleSystemThemeChange);
    } else if (typeof SYSTEM_THEME_QUERY.addListener === "function") {
      SYSTEM_THEME_QUERY.addListener(handleSystemThemeChange);
    }
  }
}


function readAudioQualityDefaultsFromForm() {
  const defaults = {};
  document
    .querySelectorAll(
      'input[type="radio"][data-audio-quality-source]:checked:not(:disabled)',
    )
    .forEach((input) => {
      const source = String(input.dataset.audioQualitySource || "")
        .trim()
        .toLowerCase();
      const quality = canonicalAudioQuality(input.value);
      if (source && quality) defaults[source] = quality;
    });
  return defaults;
}

function applyWebSettings(settings) {
  const wasAutoSwitchInvalidSourcesEnabled =
    isAutoSwitchInvalidSourcesEnabled();
  applyAudioQualityRuntimeOptions(settings);
  webSettings = normalizeWebSettings(settings);
  appearancePreviewSettings = null;
  persistWebSettingsCache();

  const embedToggle = document.getElementById("setting-embed-download");
  if (embedToggle) {
    embedToggle.checked = webSettings.embedDownload;
  }
  const downloadLyricsToggle = document.getElementById(
    "setting-download-lyrics-to-local",
  );
  if (downloadLyricsToggle) {
    downloadLyricsToggle.checked = webSettings.downloadLyricsToLocal;
  }
  webSettings.audioQualityDefaults = populateAudioQualityDefaults(
    webSettings.audioQualityDefaults,
  );

  const webdavEnabledToggle = document.getElementById(
    "setting-webdav-enabled",
  );
  if (webdavEnabledToggle) {
    webdavEnabledToggle.checked = webSettings.webdavEnabled;
  }
  const webdavUrlInput = document.getElementById("setting-webdav-url");
  if (webdavUrlInput) {
    webdavUrlInput.value = webSettings.webdavUrl;
  }
  const webdavUsernameInput = document.getElementById(
    "setting-webdav-username",
  );
  if (webdavUsernameInput) {
    webdavUsernameInput.value = webSettings.webdavUsername;
  }
  const webdavPasswordInput = document.getElementById(
    "setting-webdav-password",
  );
  if (webdavPasswordInput) {
    webdavPasswordInput.value = webSettings.webdavPassword;
  }
  const webdavDirInput = document.getElementById("setting-webdav-dir");
  if (webdavDirInput) {
    webdavDirInput.value = webSettings.webdavDir;
  }
  bindWebDAVSettingEvents();
  syncWebDAVVisibility();

  const dirInput = document.getElementById("setting-download-dir");
  if (dirInput) {
    dirInput.value = webSettings.downloadDir;
  }
  bindDownloadDirPresetEvents();
  syncDownloadDirPresetFromInput();

  const filenameTemplateInput = document.getElementById(
    "setting-download-filename-template",
  );
  if (filenameTemplateInput) {
    filenameTemplateInput.value = webSettings.downloadFilenameTemplate;
  }

  const downloadTipDurationInput = document.getElementById(
    "setting-download-tip-duration",
  );
  if (downloadTipDurationInput) {
    downloadTipDurationInput.value = String(webSettings.downloadTipDuration);
  }

  bindAppearanceSettingEvents();
  syncAppearanceControls();
  applyThemeAppearance();

  const webPageSizeInput = document.getElementById("setting-web-page-size");
  if (webPageSizeInput) {
    webPageSizeInput.value = String(
      webSettings.webPageSize || DEFAULT_WEB_PAGE_SIZE,
    );
  }

  const cliPageSizeInput = document.getElementById("setting-cli-page-size");
  if (cliPageSizeInput) {
    cliPageSizeInput.value = String(
      webSettings.cliPageSize || DEFAULT_CLI_PAGE_SIZE,
    );
  }

  const autoSwitchInvalidSourcesToggle = document.getElementById(
    "setting-auto-switch-invalid-sources",
  );
  if (autoSwitchInvalidSourcesToggle) {
    autoSwitchInvalidSourcesToggle.checked =
      webSettings.autoSwitchInvalidSources;
  }

  const filterVersionToggle = document.getElementById(
    "setting-filter-version-keywords",
  );
  if (filterVersionToggle) {
    filterVersionToggle.checked = webSettings.filterVersionKeywords;
  }
  const versionFilterKeywordsInput = document.getElementById(
    "setting-version-filter-keywords",
  );
  if (versionFilterKeywordsInput) {
    versionFilterKeywordsInput.value = webSettings.versionFilterKeywords;
  }
  const filterShortTracksToggle = document.getElementById(
    "setting-filter-short-tracks",
  );
  if (filterShortTracksToggle) {
    filterShortTracksToggle.checked = webSettings.filterShortTracks;
  }
  const normalizeChineseVariantsToggle = document.getElementById(
    "setting-normalize-chinese-variants",
  );
  if (normalizeChineseVariantsToggle) {
    normalizeChineseVariantsToggle.checked =
      webSettings.normalizeChineseVariants;
  }
  bindSearchFilterSettingEvents();

  refreshDownloadLinks();
  if (webSettings.autoSwitchInvalidSources) {
    if (!wasAutoSwitchInvalidSourcesEnabled) {
      autoSwitchInvalidLastKey = "";
    }
    scheduleAutoSwitchInvalidSources(0);
  } else {
    clearAutoSwitchInvalidTimer();
  }
}

async function fetchWebSettings() {
  try {
    const response = await fetch(API_ROOT + "/settings");
    if (!response.ok) return;
    const data = await response.json();
    applyWebSettings(data);
  } catch (_) {}
}

function buildDownloadRequestURL(
  id,
  source,
  name,
  artist,
  album,
  cover,
  extra,
  options = {},
) {
  const params = new URLSearchParams({
    id: String(id || ""),
    source: String(source || ""),
    name: String(name || ""),
    artist: String(artist || ""),
  });

  const albumValue = String(album || "");
  if (albumValue !== "") {
    params.set("album", albumValue);
  }
  const coverValue = String(cover || "");
  if (coverValue !== "") {
    params.set("cover", coverValue);
  }
  const extraValue = String(extra || "");
  if (extraValue !== "" && extraValue !== "{}" && extraValue !== "null") {
    params.set("extra", extraValue);
  }
  if (options.embed) {
    params.set("embed", "1");
  }
  if (options.saveLocal) {
    params.set("save_local", "1");
  }

  return `${API_ROOT}/download?${params.toString()}`;
}

function buildDownloadURL(id, source, name, artist, album, cover, extra) {
  return buildDownloadRequestURL(
    id,
    source,
    name,
    artist,
    album,
    cover,
    extra,
    {
      embed: webSettings.embedDownload,
      saveLocal: true,
    },
  );
}

function buildBrowserDownloadURL(
  id,
  source,
  name,
  artist,
  album,
  cover,
  extra,
) {
  return buildDownloadRequestURL(
    id,
    source,
    name,
    artist,
    album,
    cover,
    extra,
    {
      embed: webSettings.embedDownload,
    },
  );
}

function buildLyricRequestURL(song, endpoint = "lyric", format = "auto") {
  const params = new URLSearchParams({
    id: String(song?.id || ""),
    source: String(song?.source || ""),
    name: String(song?.name || ""),
    artist: String(song?.artist || ""),
    album: String(song?.album || ""),
    duration: String(song?.duration || 0),
    format: String(format || "auto"),
  });

  const extraValue =
    typeof song?.extra === "string"
      ? song.extra
      : JSON.stringify(song?.extra || {});
  if (extraValue && extraValue !== "{}" && extraValue !== "null") {
    params.set("extra", extraValue);
  }

  return `${API_ROOT}/${endpoint}?${params.toString()}`;
}

function lyricURLsForSong(song) {
  return {
    line: buildLyricRequestURL(song, "lyric", "line"),
    auto: buildLyricRequestURL(song, "lyric", "auto"),
    download: buildLyricRequestURL(song, "download_lrc", "auto"),
  };
}

window.buildLyricRequestURL = buildLyricRequestURL;
window.lyricURLsForSong = lyricURLsForSong;

function updateDownloadButton(link) {
  if (!link) return;

  const card = link.closest(".song-card");
  if (!card) return;

  const ds = card.dataset;
  link.href = buildDownloadURL(
    ds.id,
    ds.source,
    ds.name,
    ds.artist,
    ds.album || "",
    ds.cover || "",
    ds.extra || "",
  );
  link.title = "保存到本地目录";
}

function updateBrowserDownloadButton(link) {
  if (!link) return;

  const card = link.closest(".song-card");
  if (!card) return;

  const ds = card.dataset;
  link.href = buildBrowserDownloadURL(
    ds.id,
    ds.source,
    ds.name,
    ds.artist,
    ds.album || "",
    ds.cover || "",
    ds.extra || "",
  );
  link.title = "浏览器下载";
}

function updateLyricButton(link) {
  if (!(link instanceof HTMLAnchorElement)) return;

  const card = link.closest(".song-card");
  const song = songFromCard(card);
  if (!song) return;

  link.href = lyricURLsForSong(song).download;
}

function buildCoverDownloadURL(song) {
  const params = new URLSearchParams();
  params.set(
    "url",
    String(song?.cover || "https://via.placeholder.com/600?text=No+Cover"),
  );
  params.set("name", String(song?.name || ""));
  params.set("artist", String(song?.artist || ""));
  return `${API_ROOT}/download_cover?${params.toString()}`;
}

function updateCoverButton(link) {
  if (!(link instanceof HTMLAnchorElement)) return;

  const card = link.closest(".song-card");
  const song = songFromCard(card);
  if (!song) return;

  link.href = buildCoverDownloadURL(song);
}

function refreshDownloadLinks(root = document) {
  root.querySelectorAll(".song-card").forEach((card) => {
    updateDownloadButton(card.querySelector(".btn-download"));
    updateBrowserDownloadButton(card.querySelector(".btn-browser-download"));
    updateLyricButton(card.querySelector(".btn-lyric"));
    updateCoverButton(card.querySelector(".btn-cover"));
  });
}

function withSaveLocalParam(url) {
  const target = new URL(String(url || ""), window.location.href);
  target.searchParams.set("save_local", "1");
  return target.toString();
}

async function requestLocalDownload(url) {
  const response = await fetch(withSaveLocalParam(url), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || data.error) {
    throw new Error((data && data.error) || "保存失败");
  }
  return data;
}

async function handleLyricLocalSave(link) {
  if (!link) return false;
  link.style.pointerEvents = "none";
  link.style.opacity = "0.6";
  try {
    const result = await requestLocalDownload(link.href);
    showToast(
      "歌词已保存",
      result.path || result.filename || "已保存到本地目录",
      "success",
      downloadNoticeDuration(),
    );
    return true;
  } catch (error) {
    showToast(
      "歌词保存失败",
      error.message || "请稍后重试",
      "error",
      downloadNoticeDuration(),
    );
    return false;
  } finally {
    link.style.pointerEvents = "";
    link.style.opacity = "";
  }
}

function formatBatchSongLabel(song) {
  const name = song && song.name ? song.name : "Unknown";
  const artist = song && song.artist ? song.artist : "Unknown";
  return `${name} - ${artist}`;
}

function buildBatchFailureMessage(failures, title) {
  if (!failures || failures.length === 0) {
    return "";
  }

  let message = `\n\n${title} ${failures.length} 首：`;
  failures.forEach((item, index) => {
    const reason = item.reason ? `：${item.reason}` : "";
    message += `\n${index + 1}. ${formatBatchSongLabel(item.song)}${reason}`;
  });
  return message;
}

function downloadNoticeDuration() {
  const seconds = Number(webSettings.downloadTipDuration);
  return (Number.isFinite(seconds) && seconds > 0
    ? Math.min(seconds, 60)
    : DEFAULT_DOWNLOAD_TIP_DURATION) * 1000;
}

function showToast(title, message = "", type = "info", duration = 0) {
  let container = document.getElementById("app-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "app-toast-container";
    container.className = "app-toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `app-toast app-toast-${type}`;
  toast.innerHTML = [
    '<button type="button" class="app-toast-close" aria-label="关闭提示">&times;</button>',
    `<div class="app-toast-title">${escapeHTML(title)}</div>`,
    message
      ? `<div class="app-toast-message">${escapeHTML(message)}</div>`
      : "",
  ].join("");
  container.appendChild(toast);

  const close = (immediate = false) => {
    if (!toast.isConnected) return;
    if (immediate) {
      toast.remove();
      return;
    }
    toast.classList.add("app-toast-hide");
    window.setTimeout(() => toast.remove(), 220);
  };
  toast.querySelector(".app-toast-close")?.addEventListener("click", () => close());
  if (duration > 0) {
    window.setTimeout(close, duration);
  }
  return close;
}

function inferExtFromContentType(contentType) {
  const raw = String(contentType || "")
    .toLowerCase()
    .split(";")[0]
    .trim();
  switch (raw) {
    case "audio/flac":
    case "audio/x-flac":
      return "flac";
    case "audio/ogg":
    case "application/ogg":
      return "ogg";
    case "audio/mp4":
    case "audio/x-m4a":
    case "audio/aac":
    case "audio/aacp":
      return "m4a";
    case "audio/x-ms-wma":
    case "audio/wma":
      return "wma";
    default:
      return "mp3";
  }
}

function getDownloadFilenameFromResponse(response, song) {
  const disposition = response.headers.get("Content-Disposition") || "";
  const encodedMatch = disposition.match(/filename\*\s*=\s*utf-8''([^;]+)/i);
  if (encodedMatch && encodedMatch[1]) {
    try {
      return decodeURIComponent(encodedMatch[1].trim().replace(/^"|"$/g, ""));
    } catch (_) {}
  }

  const plainMatch =
    disposition.match(/filename\s*=\s*"([^"]+)"/i) ||
    disposition.match(/filename\s*=\s*([^;]+)/i);
  if (plainMatch && plainMatch[1]) {
    return plainMatch[1].trim().replace(/^"|"$/g, "");
  }

  return `${formatBatchSongLabel(song)}.${inferExtFromContentType(response.headers.get("Content-Type"))}`;
}

async function requestBrowserDownload(song) {
  const url = String(song?.url || "").trim();
  if (!url) {
    throw new Error("下载地址为空");
  }

  let frame = document.getElementById("browser-download-frame");
  if (!frame) {
    frame = document.createElement("iframe");
    frame.id = "browser-download-frame";
    frame.name = "browser-download-frame";
    frame.style.display = "none";
    document.body.appendChild(frame);
  }

  const link = document.createElement("a");

  link.href = url;
  link.target = frame.name;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  await new Promise((resolve) => window.setTimeout(resolve, 250));

  return {
    triggered: true,
    warning: "",
  };
}

async function handleDownloadClick(link, quality = "") {
  if (!link) return false;
  link.style.pointerEvents = "none";
  link.style.opacity = "0.6";
  try {
    const url = quality ? withQualityParam(link.href, quality) : link.href;
    const result = await enqueueDownloadURLs([url]);
    showToast("下载队列", result.added ? "已加入等待队列，可在右侧“下载管理”查看。" : "此歌曲已在等待或下载中。", "success", downloadNoticeDuration());
    return true;
  } catch (error) {
    showToast("加入队列失败", error.message, "error", downloadNoticeDuration());
    return false;
  } finally {
    link.style.pointerEvents = "";
    link.style.opacity = "";
  }
}

const DOWNLOAD_QUALITY_MENU_ID = "download-quality-menu";
let downloadQualityMenuLink = null;
let downloadQualityMenuRequestID = 0;
let qualityRuntimePromise = null;

function withQualityParam(url, quality) {
  const target = new URL(String(url || ""), window.location.href);
  target.searchParams.set("quality", String(quality));
  return target.toString();
}

function hasQualityRuntime() {
  return Boolean(
    Object.keys(audioQualityChoices || {}).length ||
      Object.keys(audioQualityOptions || {}).length,
  );
}

// 首次打开菜单时补一次可用音质探测；结果会缓存，后续打开不再请求。
function ensureQualityRuntime() {
  if (hasQualityRuntime()) return Promise.resolve();
  if (!qualityRuntimePromise) {
    qualityRuntimePromise = fetch(`${API_ROOT}/settings`, {
      headers: { Accept: "application/json" },
    })
      .then((response) => {
        if (!response.ok) throw new Error("读取音质档位失败");
        return response.json();
      })
      .then((payload) => {
        applyAudioQualityRuntimeOptions(payload);
      })
      .catch((error) => {
        qualityRuntimePromise = null;
        throw error;
      });
  }
  return qualityRuntimePromise;
}

function defaultQualityForSource(source) {
  const defaults = webSettings.audioQualityDefaults || {};
  const configured = canonicalAudioQuality(defaults[source]);
  if (configured) return configured;
  return canonicalAudioQuality(webSettings.defaultAudioQuality) || DEFAULT_AUDIO_QUALITY;
}

function qualityChoicesForSource(source) {
  const configured = audioQualityChoices[source];
  if (Array.isArray(configured) && configured.length) return configured;
  return DEFAULT_AUDIO_QUALITY_OPTIONS.filter(
    (option) => option.value === "high" || option.value === "standard",
  );
}

function availableQualityValues(source) {
  const options = audioQualityOptions[source];
  if (!Array.isArray(options)) return null;
  return new Set(options.map((option) => option.value));
}

function qualityOptionMeta(option) {
  const parts = [];
  if (option.format) parts.push(String(option.format).toUpperCase());
  if (option.bitrate > 0) parts.push(`${option.bitrate} kbps`);
  return parts.join(" · ");
}

function downloadQualityMenuElement() {
  let menu = document.getElementById(DOWNLOAD_QUALITY_MENU_ID);
  if (menu) return menu;
  menu = document.createElement("div");
  menu.id = DOWNLOAD_QUALITY_MENU_ID;
  menu.className = "download-quality-menu";
  menu.setAttribute("role", "menu");
  menu.hidden = true;
  document.body.appendChild(menu);
  return menu;
}

function positionDownloadQualityMenu(menu, link) {
  const anchor = link.getBoundingClientRect();
  menu.hidden = false;
  menu.style.left = "0px";
  menu.style.top = "0px";
  const box = menu.getBoundingClientRect();
  const maxLeft = Math.max(8, window.innerWidth - box.width - 8);
  menu.style.left = `${Math.max(8, Math.min(anchor.right - box.width, maxLeft))}px`;
  let top = anchor.bottom + 8;
  if (top + box.height > window.innerHeight - 8) {
    top = Math.max(8, anchor.top - box.height - 8);
  }
  menu.style.top = `${top}px`;
}

function closeDownloadQualityMenu() {
  const menu = document.getElementById(DOWNLOAD_QUALITY_MENU_ID);
  if (menu) menu.hidden = true;
  downloadQualityMenuLink = null;
  downloadQualityMenuRequestID += 1;
}

function renderDownloadQualityMenu(menu, source, { focus = false } = {}) {
  menu.replaceChildren();

  const heading = document.createElement("div");
  heading.className = "download-quality-heading";
  heading.textContent = `${AUDIO_QUALITY_SOURCE_LABELS[source] || source} · 选择下载音质`;
  menu.appendChild(heading);

  if (!hasQualityRuntime()) {
    const loading = document.createElement("div");
    loading.className = "download-quality-empty";
    loading.textContent = "正在读取可用音质…";
    menu.appendChild(loading);
    return;
  }

  const defaultQuality = defaultQualityForSource(source);
  const available = availableQualityValues(source);
  for (const option of qualityChoicesForSource(source)) {
    const usable = !available || available.has(option.value);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "download-quality-item";
    button.setAttribute("role", "menuitem");
    button.disabled = !usable;
    button.dataset.quality = option.value;

    const name = document.createElement("span");
    name.className = "download-quality-item-name";
    name.textContent = option.label || option.value;
    button.appendChild(name);

    if (option.value === defaultQuality) {
      const badge = document.createElement("span");
      badge.className = "download-quality-badge";
      badge.textContent = "默认";
      button.appendChild(badge);
    }

    const meta = document.createElement("span");
    meta.className = "download-quality-item-meta";
    meta.textContent = usable ? qualityOptionMeta(option) : "当前账号不可用";
    button.appendChild(meta);

    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      void chooseDownloadQuality(option.value);
    });
    menu.appendChild(button);
  }

  if (!menu.querySelector(".download-quality-item")) {
    const empty = document.createElement("div");
    empty.className = "download-quality-empty";
    empty.textContent = "没有可用的音质档位";
    menu.appendChild(empty);
  }

  if (focus) {
    const first = menu.querySelector(".download-quality-item:not(:disabled)");
    first?.focus();
  }
}

async function openDownloadQualityMenu(link) {
  if (!link) return;
  const card = link.closest(".song-card");
  const source = String(card?.dataset.source || "").toLowerCase();
  if (!AUDIO_QUALITY_SOURCES.includes(source)) {
    await handleDownloadClick(link);
    return;
  }

  const menu = downloadQualityMenuElement();
  const requestID = ++downloadQualityMenuRequestID;
  downloadQualityMenuLink = link;
  renderDownloadQualityMenu(menu, source);
  positionDownloadQualityMenu(menu, link);

  try {
    await ensureQualityRuntime();
  } catch (error) {
    if (requestID !== downloadQualityMenuRequestID) return;
    closeDownloadQualityMenu();
    showToast("读取音质失败", error.message || "请稍后重试", "error", downloadNoticeDuration());
    return;
  }
  if (requestID !== downloadQualityMenuRequestID) return;
  renderDownloadQualityMenu(menu, source, { focus: true });
  positionDownloadQualityMenu(menu, link);
}

async function chooseDownloadQuality(quality) {
  const link = downloadQualityMenuLink;
  const source = String(link?.closest(".song-card")?.dataset.source || "").toLowerCase();
  closeDownloadQualityMenu();
  if (!link) return;
  // 选默认档位时保持原有行为（含「已下载跳过」）；显式选其它档位则按该音质重新下载。
  const requested = quality && quality !== defaultQualityForSource(source) ? quality : "";
  await handleDownloadClick(link, requested);
}

document.addEventListener("click", (event) => {
  const menu = document.getElementById(DOWNLOAD_QUALITY_MENU_ID);
  if (!menu || menu.hidden) return;
  if (menu.contains(event.target) || event.target.closest(".btn-download")) return;
  closeDownloadQualityMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const menu = document.getElementById(DOWNLOAD_QUALITY_MENU_ID);
  if (!menu || menu.hidden) return;
  event.stopPropagation();
  closeDownloadQualityMenu();
});
window.addEventListener("resize", closeDownloadQualityMenu);
document.addEventListener("scroll", closeDownloadQualityMenu, true);

let navigationAbortController = null;
let pageNavigationEventsBound = false;
let songSortMode = "default";
let songSortDirection = "desc";

function isAppRoute(pathname) {
  return pathname === API_ROOT || pathname.startsWith(`${API_ROOT}/`);
}

function bindSourceSelectorButtons(root = document) {
  const checkboxes = root.querySelectorAll(".source-checkbox");

  const btnAll = document.getElementById("btn-all");
  if (btnAll) {
    btnAll.onclick = () => {
      checkboxes.forEach((cb) => {
        if (!cb.disabled) cb.checked = true;
      });
    };
  }

  const btnNone = document.getElementById("btn-none");
  if (btnNone) {
    btnNone.onclick = () => {
      checkboxes.forEach((cb) => {
        if (!cb.disabled) cb.checked = false;
      });
    };
  }
}

function isMobileSourceSelectorViewport() {
  try {
    return window.matchMedia("(max-width: 720px)").matches;
  } catch (_) {
    return (window.innerWidth || 0) <= 720;
  }
}

function applySourceSelectorCollapsed(selector, collapsed) {
  if (!selector) return;
  selector.classList.toggle("is-collapsed", !!collapsed);
  const btn = selector.querySelector(".source-collapse-btn");
  if (btn) btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
}

function toggleSourceSelector(force) {
  const selector = document.getElementById("source-selector");
  if (!selector) return;
  const collapsed =
    typeof force === "boolean"
      ? force
      : !selector.classList.contains("is-collapsed");
  applySourceSelectorCollapsed(selector, collapsed);
  try {
    sessionStorage.setItem("sourceSelectorCollapsed", collapsed ? "1" : "0");
  } catch (_) {}
}

function initSourceSelectorCollapse(root = document) {
  const scope =
    root && typeof root.querySelector === "function" ? root : document;
  const selector = scope.querySelector("#source-selector");
  if (!selector) return;
  if (selector.dataset.collapseInit === "1") return;
  selector.dataset.collapseInit = "1";

  const isMobile = isMobileSourceSelectorViewport();
  let collapsed;
  try {
    const stored = sessionStorage.getItem("sourceSelectorCollapsed");
    if (stored === "1" || stored === "0") {
      collapsed = stored === "1";
    }
  } catch (_) {}
  if (typeof collapsed !== "boolean") {
    collapsed = isMobile;
  }
  applySourceSelectorCollapsed(selector, collapsed);
}

let searchShortcutBound = false;
function ensureSearchFocusShortcut() {
  if (searchShortcutBound) return;
  searchShortcutBound = true;
  document.addEventListener("keydown", (event) => {
    if (
      event.key !== "/" ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      isEditableElement(event.target)
    ) {
      return;
    }
    const openModal = document.querySelector(
      '.modal-overlay.is-open, .modal-overlay[style*="display: flex"], .modal-overlay[style*="display:flex"]',
    );
    if (openModal) return;
    const input = document.getElementById("search-keyword");
    if (!input) return;
    event.preventDefault();
    input.focus();
    input.select();
  });
}

function spawnBrandNotes(anchor) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const rect = anchor.getBoundingClientRect();
  const glyphs = ["♪", "♫", "♬"];
  const offsets = [
    { x: -24, dx: "-18px", dy: "-38px", rot: "-18deg" },
    { x: 0, dx: "4px", dy: "-46px", rot: "10deg" },
    { x: 24, dx: "22px", dy: "-34px", rot: "20deg" },
  ];
  offsets.forEach((cfg, idx) => {
    const el = document.createElement("span");
    el.className = "brand-floating-note";
    el.textContent = glyphs[idx % glyphs.length];
    el.style.left = `${rect.left + rect.width / 2 + cfg.x}px`;
    el.style.top = `${rect.top + 6}px`;
    el.style.setProperty("--note-dx", cfg.dx);
    el.style.setProperty("--note-dy", cfg.dy);
    el.style.setProperty("--note-rot", cfg.rot);
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 820);
  });
}

function bindBrandTitleInteraction(root = document) {
  const scope = root && typeof root.querySelectorAll === "function" ? root : document;
  scope.querySelectorAll(".brand-title-link").forEach((link) => {
    if (link.dataset.brandBound === "1") return;
    link.dataset.brandBound = "1";
    link.addEventListener("click", () => {
      link.classList.remove("is-bouncing");
      void link.offsetWidth;
      link.classList.add("is-bouncing");
      spawnBrandNotes(link);
      window.setTimeout(() => link.classList.remove("is-bouncing"), 560);
    });
  });
}

function bindSearchForm(root = document) {
  bindBrandTitleInteraction(root);
  ensureSearchFocusShortcut();
  const searchForm = root.querySelector("#search-form");
  if (!searchForm) return;

  searchForm.onsubmit = async (event) => {
    event.preventDefault();
    if (searchForm.dataset.loading === "1") return;

    const submitButton = searchForm.querySelector(".search-btn");
    const submitIcon = submitButton?.querySelector("i");
    searchForm.dataset.loading = "1";
    searchForm.setAttribute("aria-busy", "true");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.title = "搜索中";
    }
    if (submitIcon) {
      submitIcon.className = "fa-solid fa-spinner fa-spin";
    }

    const pageInput = searchForm.querySelector('input[name="page"]');
    if (pageInput) {
      pageInput.value = "1";
    }

    const targetURL = new URL(searchForm.action, window.location.href);
    const params = new URLSearchParams();
    new FormData(searchForm).forEach((value, key) => {
      params.append(key, String(value));
    });
    targetURL.search = params.toString();

    try {
      await navigateTo(targetURL.toString(), { scrollToResults: true });
    } finally {
      if (searchForm.isConnected) {
        delete searchForm.dataset.loading;
        searchForm.removeAttribute("aria-busy");
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.title = "搜索";
        }
        if (submitIcon) {
          submitIcon.className = "fa-solid fa-magnifying-glass";
        }
      }
    }
  };
}

function bindSongCardCovers(root = document) {
  const cards = root.querySelectorAll(".song-card");
  cards.forEach((card) => {
    if (songActionFoldMedia.matches) {
      ensureSongActionFold(card);
    }
    queueInspectSong(card);
  });
}

const songActionFoldMedia = window.matchMedia("(max-width: 768px)");
const refreshSongActionFolds = () => {
  if (!songActionFoldMedia.matches) return;
  document.querySelectorAll(".song-card").forEach(ensureSongActionFold);
};
if (typeof songActionFoldMedia.addEventListener === "function") {
  songActionFoldMedia.addEventListener("change", refreshSongActionFolds);
} else {
  songActionFoldMedia.addListener(refreshSongActionFolds);
}

function ensureSongActionFold(card) {
  const actions = card?.querySelector(".actions");
  if (!actions) return;

  let moreActions = actions.querySelector(".mobile-more-actions");
  if (!moreActions) {
    moreActions = document.createElement("div");
    moreActions.className = "mobile-more-actions";
    actions.appendChild(moreActions);
  }

  Array.from(actions.children).forEach((action) => {
    if (
      action.classList.contains("btn-dl") &&
      !action.classList.contains("btn-primary-download")
    ) {
      moreActions.appendChild(action);
    }
  });

  let toggle = actions.querySelector(".mobile-more-toggle");
  if (!toggle) {
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "btn-circle mobile-more-toggle";
    toggle.title = "更多下载操作";
    toggle.setAttribute("aria-label", "更多下载操作");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML =
      '<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>';
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const expanded = !moreActions.classList.contains("is-open");
      moreActions.classList.toggle("is-open", expanded);
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.classList.toggle("is-open", expanded);
    });
    actions.appendChild(toggle);
  }

  const hasDownloadActions = Boolean(
    moreActions.querySelector(".btn-dl"),
  );
  toggle.hidden = !hasDownloadActions;
  if (!hasDownloadActions) {
    moreActions.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.classList.remove("is-open");
  }
}

function setSongActionMenuState(button, open) {
  const container = button?.closest(".action-more");
  const menu = container?.querySelector(".action-more-menu");
  if (!button || !menu) return;

  menu.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
  button.classList.toggle("is-open", open);
  button.closest(".song-card")?.classList.toggle("menu-open", open);
}

function closeSongActionMenus(exceptButton = null) {
  document.querySelectorAll(".action-more-toggle").forEach((button) => {
    if (button !== exceptButton) setSongActionMenuState(button, false);
  });
}

function toggleSongActionMenu(button, event) {
  event?.preventDefault();
  event?.stopPropagation();
  if (!button) return;

  const shouldOpen =
    button.getAttribute("aria-expanded") !== "true" ||
    Boolean(button.closest(".action-more")?.querySelector(".action-more-menu")?.hidden);
  closeSongActionMenus(button);
  setSongActionMenuState(button, shouldOpen);
}


function initializePageContent(root = document) {
  resetAutoSwitchInvalidState();
  bindSourceSelectorButtons(root);
  initSourceSelectorCollapse(root);
  bindSearchForm(root);
  bindSongSortControls(root);
  bindSongListTools(root);

  const initialTypeEl = root.querySelector('input[name="type"]:checked');
  if (initialTypeEl) {
    toggleSearchType(initialTypeEl.value);
  }

  refreshDownloadLinks(root);
  bindSongCardCovers(root);
  updateBatchToolbar();
  syncTVFocusableElements(root);
  scheduleTVInitialFocus();
}

function setSongListToolsOpen(tools, isOpen) {
  if (!tools) return;
  const trigger = tools.querySelector(".song-list-tools-trigger");
  const popover = tools.querySelector(".song-list-tools-popover");
  if (!trigger || !popover) return;
  popover.hidden = !isOpen;
  trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
}

function closeSongListTools() {
  document.querySelectorAll(".song-list-tools").forEach((tools) => {
    setSongListToolsOpen(tools, false);
  });
}

function toggleSongListTools(event) {
  event?.stopPropagation();
  const tools = event?.currentTarget?.closest(".song-list-tools");
  if (!tools) return;
  const popover = tools.querySelector(".song-list-tools-popover");
  const isOpen = popover ? !popover.hidden : false;
  closeSongListTools();
  setSongListToolsOpen(tools, !isOpen);
}

function bindSongListTools(root = document) {
  const scope = root && typeof root.querySelectorAll === "function" ? root : document;
  scope.querySelectorAll(".song-list-tools").forEach((tools) => {
    if (tools.dataset.bound === "1") return;
    tools.dataset.bound = "1";
    setSongListToolsOpen(tools, false);
  });
}

function shouldHandleInternalNavigation(link, event) {
  if (!link || event.defaultPrevented) return false;
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return false;
  }
  if (link.hasAttribute("download")) return false;

  const hrefAttr = String(link.getAttribute("href") || "").trim();
  if (
    !hrefAttr ||
    hrefAttr.startsWith("#") ||
    hrefAttr.startsWith("javascript:") ||
    hrefAttr.startsWith("mailto:") ||
    hrefAttr.startsWith("tel:")
  ) {
    return false;
  }

  const targetAttr = String(link.getAttribute("target") || "")
    .trim()
    .toLowerCase();
  if (targetAttr && targetAttr !== "_self") {
    return false;
  }

  if (
    link.classList.contains("btn-download") ||
    link.classList.contains("btn-lyric") ||
    link.classList.contains("btn-cover")
  ) {
    return false;
  }

  let targetURL;
  try {
    targetURL = new URL(hrefAttr, window.location.href);
  } catch (_) {
    return false;
  }

  return (
    targetURL.origin === window.location.origin &&
    isAppRoute(targetURL.pathname)
  );
}

function syncRightToolbar(nextDoc, currentContainer) {
  const currentToolbar = document.querySelector(".right-toolbar");
  const nextToolbar = nextDoc.querySelector(".right-toolbar");

  if (!nextToolbar) {
    if (currentToolbar) currentToolbar.remove();
    return;
  }

  // 分页区由服务端按当前结果页生成，Ajax 导航时必须整体替换，避免保留上一页的按钮状态。
  if (currentToolbar) {
    currentToolbar.replaceWith(nextToolbar.cloneNode(true));
  } else if (currentContainer) {
    currentContainer.before(nextToolbar.cloneNode(true));
  }
  initializeRightToolbar();
}

const RIGHT_TOOLBAR_STORAGE_KEY = "musicdl:rightToolbar";
const rightToolbarMobileMedia = window.matchMedia("(max-width: 768px)");

function readRightToolbarPreference() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(RIGHT_TOOLBAR_STORAGE_KEY) || "null",
    );
    return saved && typeof saved === "object" ? saved : {};
  } catch (_) {
    return {};
  }
}

function persistRightToolbarPreference(toolbar, patch = {}) {
  const previous = readRightToolbarPreference();
  const next = {
    ...previous,
    collapsed: toolbar.classList.contains("is-collapsed"),
    top: Number.parseFloat(toolbar.style.getPropertyValue("--rt-mobile-top")) || null,
    ...patch,
  };
  try {
    localStorage.setItem(RIGHT_TOOLBAR_STORAGE_KEY, JSON.stringify(next));
  } catch (_) {}
}

function setRightToolbarCollapsed(toolbar, collapsed) {
  if (!toolbar) return;
  toolbar.classList.toggle("is-collapsed", Boolean(collapsed));
  const toggle = toolbar.querySelector(".right-toolbar-toggle");
  if (!toggle) return;
  toggle.setAttribute("aria-expanded", String(!collapsed));
  const label = collapsed
    ? "展开侧边工具栏（可拖动调整位置）"
    : "折叠侧边工具栏（可拖动调整位置）";
  toggle.title = label;
  toggle.setAttribute("aria-label", label);
  const icon = toggle.querySelector("i");
  if (icon) {
    icon.classList.toggle("fa-chevron-left", Boolean(collapsed));
    icon.classList.toggle("fa-chevron-right", !collapsed);
  }
}

function clampRightToolbarTop(value) {
  const min = 84;
  const max = Math.max(min, window.innerHeight - 84);
  return Math.min(max, Math.max(min, Number(value) || window.innerHeight / 2));
}

function initializeRightToolbar() {
  const toolbar = document.querySelector(".right-toolbar");
  const toggle = toolbar?.querySelector(".right-toolbar-toggle");
  if (!toolbar || !toggle) return;

  const saved = readRightToolbarPreference();
  if (Number.isFinite(Number(saved.top))) {
    toolbar.style.setProperty(
      "--rt-mobile-top",
      String(clampRightToolbarTop(saved.top)) + "px",
    );
  }
  const collapsed = rightToolbarMobileMedia.matches
    ? typeof saved.collapsed === "boolean"
      ? saved.collapsed
      : true
    : false;
  setRightToolbarCollapsed(toolbar, collapsed);
  if (toggle.dataset.toolbarBound === "1") return;
  toggle.dataset.toolbarBound = "1";

  let drag = null;
  let suppressToggleClickUntil = 0;
  toggle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const rect = toolbar.getBoundingClientRect();
    drag = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startedTop: rect.top + rect.height / 2,
      moved: false,
    };
    toggle.setPointerCapture?.(event.pointerId);
    event.stopPropagation();
  });

  toggle.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const delta = event.clientY - drag.startY;
    if (!drag.moved && Math.abs(delta) < 5) return;
    drag.moved = true;
    event.preventDefault();
    toolbar.classList.add("is-dragging");
    toolbar.style.setProperty(
      "--rt-mobile-top",
      String(clampRightToolbarTop(drag.startedTop + delta)) + "px",
    );
  });

  const finishDrag = (event, cancelled = false) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const wasMoved = drag.moved;
    drag = null;
    toolbar.classList.remove("is-dragging");
    if (toggle.hasPointerCapture?.(event.pointerId)) {
      toggle.releasePointerCapture(event.pointerId);
    }
    if (!cancelled && wasMoved) {
      // Do not change layout during pointerup. On touch devices the browser can
      // retarget the compatibility click after the toolbar recenters, which
      // makes a collapse gesture activate whichever page button moves under it.
      suppressToggleClickUntil = performance.now() + 500;
    }
    persistRightToolbarPreference(toolbar);
  };

  toggle.addEventListener("pointerup", (event) => finishDrag(event));
  toggle.addEventListener("pointercancel", (event) =>
    finishDrag(event, true),
  );
  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (performance.now() < suppressToggleClickUntil) return;
    setRightToolbarCollapsed(
      toolbar,
      !toolbar.classList.contains("is-collapsed"),
    );
    persistRightToolbarPreference(toolbar);
  });
}

const handleRightToolbarViewportChange = () => {
  const toolbar = document.querySelector(".right-toolbar");
  if (!toolbar) return;
  if (!rightToolbarMobileMedia.matches) {
    setRightToolbarCollapsed(toolbar, false);
    return;
  }
  const saved = readRightToolbarPreference();
  setRightToolbarCollapsed(toolbar, saved.collapsed !== false);
};

if (typeof rightToolbarMobileMedia.addEventListener === "function") {
  rightToolbarMobileMedia.addEventListener(
    "change",
    handleRightToolbarViewportChange,
  );
} else {
  rightToolbarMobileMedia.addListener(handleRightToolbarViewportChange);
}

// 结果区顶部至少要有这么多像素可见，才认为用户已经能看到搜索结果。
const MIN_VISIBLE_RESULTS_PX = 120;

// 小屏（安卓 WebView）首屏几乎被搜索框与搜索源面板占满，搜索后若仍停在页面
// 顶部，结果列表会落在首屏之外，用户会误以为"搜索为空"。这里把结果区（无结果
// 时为空状态提示）滚到视口顶部。结果区已有足够高度可见时不滚动，避免桌面端
// 无谓跳动。只在搜索提交时调用，分页等内部导航保持原行为。
function scrollToSearchResults() {
  const target =
    document.querySelector(".list-header") ||
    document.querySelector(".no-results");
  if (!target) {
    return;
  }

  const rect = target.getBoundingClientRect();
  if (rect.top >= 0 && window.innerHeight - rect.top >= MIN_VISIBLE_RESULTS_PX) {
    return;
  }

  window.scrollTo({
    top: Math.max(rect.top + window.scrollY - 12, 0),
    behavior: "auto",
  });
}

function navigateBack() {
  if (window.history.length > 1) {
    window.history.back();
    return;
  }
  void navigateTo(API_ROOT + "/");
}

let navProgressTimer = null;
function startNavProgress() {
  const bar = document.getElementById("nav-progress-bar");
  if (!bar) return;
  if (navProgressTimer) {
    clearTimeout(navProgressTimer);
    navProgressTimer = null;
  }
  bar.classList.remove("is-done");
  void bar.offsetWidth;
  bar.classList.add("is-active");
}
function finishNavProgress() {
  const bar = document.getElementById("nav-progress-bar");
  if (!bar) return;
  bar.classList.remove("is-active");
  bar.classList.add("is-done");
  navProgressTimer = setTimeout(() => {
    bar.classList.remove("is-done");
    navProgressTimer = null;
  }, 360);
}

async function navigateTo(url, options = {}) {
  let targetURL;
  try {
    targetURL = new URL(url, window.location.href);
  } catch (_) {
    return false;
  }

  if (
    targetURL.origin !== window.location.origin ||
    !isAppRoute(targetURL.pathname)
  ) {
    window.location.href = targetURL.toString();
    return false;
  }

  if (navigationAbortController) {
    navigationAbortController.abort();
  }

  const controller = new AbortController();
  navigationAbortController = controller;
  startNavProgress();

  try {
    const response = await fetch(targetURL.toString(), {
      headers: {
        "X-Requested-With": "XMLHttpRequest",
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const parser = new DOMParser();
    const nextDoc = parser.parseFromString(html, "text/html");
    const nextContainer = nextDoc.querySelector(".container");
    const currentContainer = document.querySelector(".container");

    if (!nextContainer || !currentContainer) {
      throw new Error("missing container");
    }

    cancelPendingSongInspections();
    currentContainer.innerHTML = nextContainer.innerHTML;
    syncRightToolbar(nextDoc, currentContainer);
    defaultDocumentTitle = nextDoc.title || defaultDocumentTitle;
    document.title = defaultDocumentTitle;

    const renderedPage = nextContainer.querySelector(".page-summary");
    const renderedPageMatch = renderedPage
      ? renderedPage.textContent.match(/(\d+)\s*\/\s*(\d+)/)
      : null;
    if (renderedPageMatch && targetURL.searchParams.has("page")) {
      targetURL.searchParams.set("page", renderedPageMatch[1]);
    }

    const historyMode = options.historyMode || "push";
    if (historyMode === "replace") {
      window.history.replaceState(null, "", targetURL.toString());
    } else if (historyMode !== "none") {
      if (targetURL.toString() === window.location.href) {
        window.history.replaceState(null, "", targetURL.toString());
      } else {
        window.history.pushState(null, "", targetURL.toString());
      }
    }

    initializePageContent(currentContainer);
    updateFloatPageNav();

    if (options.scrollToResults) {
      scrollToSearchResults();
    } else if (options.scroll !== false) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    return true;
  } catch (error) {
    if (error && error.name === "AbortError") {
      return false;
    }
    // WebView 可能不把 console 输出到 logcat，SPA 回退时把错误经桥接回传，
    // 便于在壳层日志里定位是哪一步在安卓端失败。
    try {
      if (globalThis.callback && typeof globalThis.callback.musicDlAppState === "function") {
        globalThis.callback.musicDlAppState(
          "spa_error:" + (error && error.message ? error.message : String(error))
        );
      }
    } catch (_) {}
    window.location.href = targetURL.toString();
    return false;
  } finally {
    if (navigationAbortController === controller) {
      navigationAbortController = null;
      finishNavProgress();
    }
  }
}

function refreshCurrentPageContent(options = {}) {
  return navigateTo(window.location.href, {
    historyMode: "replace",
    scroll: false,
    ...options,
  });
}

function isEditableElement(element) {
  if (!(element instanceof Element)) return false;
  if (element.isContentEditable) return true;
  return !!element.closest(
    '[contenteditable=""], [contenteditable="true"], input, textarea, select',
  );
}

function hasVisibleModalOverlay() {
  if (document.querySelector("dialog[open]")) return true;
  return Array.from(document.querySelectorAll(".modal-overlay")).some(
    (overlay) => {
      return window.getComputedStyle(overlay).display !== "none";
    },
  );
}

function getActivePaginationState() {
  const paginationBar = Array.from(
    document.querySelectorAll(
      ".pagination-bar[data-current-page][data-total-pages]",
    ),
  ).find((bar) => bar.offsetParent !== null);
  if (!paginationBar) return null;

  const currentPage = parsePositiveInt(paginationBar.dataset.currentPage, 1);
  const totalPages = parsePositiveInt(paginationBar.dataset.totalPages, 1);
  if (totalPages <= 1) return null;

  return { currentPage, totalPages };
}

function handlePaginationShortcut(event) {
  if (event.defaultPrevented || event.isComposing) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (
    isEditableElement(event.target) ||
    isEditableElement(document.activeElement)
  )
    return;
  if (hasVisibleModalOverlay()) return;

  let delta = 0;
  if (event.key === "PageUp") {
    delta = -1;
  } else if (event.key === "PageDown") {
    delta = 1;
  }
  if (delta === 0) return;

  const state = getActivePaginationState();
  if (!state) return;

  const nextPage = state.currentPage + delta;
  if (nextPage < 1 || nextPage > state.totalPages) return;

  event.preventDefault();
  goToPage(nextPage);
}

function bindPageNavigationEvents() {
  if (pageNavigationEventsBound) return;
  pageNavigationEventsBound = true;

  document.addEventListener("click", function (event) {
    const link = event.target.closest(".btn-download");
    if (!link) return;
    event.preventDefault();
    void openDownloadQualityMenu(link);
  });

  document.addEventListener("click", async function (event) {
    const link = event.target.closest(".btn-lyric");
    if (!link || !webSettings.downloadLyricsToLocal) return;
    event.preventDefault();
    await handleLyricLocalSave(link);
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".song-list-tools")) {
      closeSongListTools();
    }
  });

  document.addEventListener("click", function (event) {
    const menuAction = event.target.closest(
      ".action-more-menu a, .action-more-menu button",
    );
    if (menuAction) {
      window.setTimeout(() => closeSongActionMenus(), 0);
      return;
    }
    if (!event.target.closest(".action-more")) {
      closeSongActionMenus();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    const openButton = document.querySelector(
      '.action-more-toggle[aria-expanded="true"]',
    );
    if (!openButton) return;
    closeSongActionMenus();
    openButton.focus();
  });

  document.addEventListener(
    "click",
    function (event) {
      const link = event.target.closest("a");
      if (!shouldHandleInternalNavigation(link, event)) return;

      event.preventDefault();
      navigateTo(link.href);
    },
    true,
  );

  document.addEventListener("keydown", handlePaginationShortcut);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeSongListTools();
  });

  window.addEventListener("popstate", function () {
    navigateTo(window.location.href, {
      historyMode: "none",
      scroll: false,
    });
  });
}

const TV_UI_QUERY_PARAM = "tv";
const TV_FOCUSABLE_ATTRIBUTE = "data-tv-focusable";
const TV_FOCUSABLE_SELECTOR = '[data-tv-focusable="1"]';
const TV_INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "summary",
  "[role='button']",
  "[role='tab']",
  "[role='link']",
  "[onclick]",
  ".type-option",
  ".source-option",
  ".playlist-card",
  ".song-card",
  ".setting-toggle",
  ".setting-link-row",
  ".collection-item",
  ".rt-btn",
  ".rt-page-num",
].join(",");

let tvUIEnabled = false;
let tvUIObserver = null;
let tvInitialFocusTimer = 0;
let tvActiveOverlay = null;
let tvRestoreFocusElement = null;
let tvKeyboardActive = false;

function detectTVUIMode() {
  const params = new URLSearchParams(window.location.search);
  const requested = String(params.get(TV_UI_QUERY_PARAM) || "").toLowerCase();
  if (requested === "1" || requested === "true" || requested === "yes") {
    return true;
  }
  if (requested === "0" || requested === "false" || requested === "no") {
    return false;
  }

  const ua = String(navigator.userAgent || "");
  if (
    /Android[ _-]?TV|Google[ _-]?TV|Fire[ _-]?TV|Smart[ _-]?TV|SMART-TV|BRAVIA|AFT[A-Z0-9]+|MiTV|MiBOX|NVIDIA[ _-]?SHIELD|Web0S|webOS\.TV/i.test(
      ua,
    )
  ) {
    return true;
  }

  try {
    return (
      window.matchMedia("(pointer: none)").matches &&
      window.matchMedia("(min-width: 900px)").matches
    );
  } catch (_) {
    return false;
  }
}

function tvElementVisible(element) {
  if (!element || !element.isConnected) return false;
  if (
    element.hidden ||
    element.matches(":disabled, [aria-disabled='true']") ||
    element.closest(
      "[hidden], [inert], [aria-hidden='true'], [aria-disabled='true']",
    )
  ) {
    return false;
  }
  if (
    element.matches(".source-option") &&
    element.querySelector(".source-checkbox:disabled")
  ) {
    return false;
  }

  const style = window.getComputedStyle(element);
  if (
    style.display === "none" ||
    style.visibility === "hidden" ||
    style.visibility === "collapse" ||
    style.pointerEvents === "none" ||
    Number(style.opacity) === 0
  ) {
    return false;
  }

  const rect = element.getBoundingClientRect();
  return rect.width > 1 && rect.height > 1;
}

function syncTVFocusableElements(root = document) {
  if (!tvUIEnabled || !root || typeof root.querySelectorAll !== "function") {
    return;
  }

  const elements = [];
  if (root.nodeType === Node.ELEMENT_NODE && root.matches(TV_INTERACTIVE_SELECTOR)) {
    elements.push(root);
  }
  root.querySelectorAll(TV_INTERACTIVE_SELECTOR).forEach((element) => {
    elements.push(element);
  });

  elements.forEach((element) => {
    if (
      element.matches("input[type='radio'], input[type='checkbox']") &&
      element.closest("label.type-option, label.setting-toggle")
    ) {
      return;
    }

    const forcedFocusTarget = element.matches("[data-settings-tab]");
    if (
      !forcedFocusTarget &&
      element.hasAttribute("tabindex") &&
      Number(element.getAttribute("tabindex")) < 0
    ) {
      return;
    }
    if (!element.hasAttribute("tabindex")) {
      element.tabIndex = 0;
    }
    element.setAttribute(TV_FOCUSABLE_ATTRIBUTE, "1");
  });
}

function visibleTVOverlays() {
  return Array.from(
    document.querySelectorAll(".modal-overlay"),
  ).filter(tvElementVisible);
}

function getActiveTVOverlay() {
  const overlays = visibleTVOverlays();
  return overlays.length ? overlays[overlays.length - 1] : null;
}

function getTVFocusCandidates() {
  syncTVFocusableElements(document);
  const overlay = getActiveTVOverlay();
  const scope = overlay || document;
  return Array.from(scope.querySelectorAll(TV_FOCUSABLE_SELECTOR)).filter(
    tvElementVisible,
  );
}

function activeTVFocusElement() {
  const active = document.activeElement;
  if (active && active.matches && active.matches(TV_FOCUSABLE_SELECTOR)) {
    return active;
  }
  if (active && active.closest) {
    return active.closest(TV_FOCUSABLE_SELECTOR);
  }
  return null;
}

function centerOfRect(rect) {
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function overlapLength(aStart, aEnd, bStart, bEnd) {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

function bestTVFocusCandidate(direction, current, candidates) {
  const currentRect = current.getBoundingClientRect();
  const currentCenter = centerOfRect(currentRect);
  let best = null;
  let bestScore = Number.POSITIVE_INFINITY;

  candidates.forEach((candidate) => {
    if (candidate === current || !tvElementVisible(candidate)) return;
    const rect = candidate.getBoundingClientRect();
    const center = centerOfRect(rect);
    const dx = center.x - currentCenter.x;
    const dy = center.y - currentCenter.y;

    let primary = 0;
    let perpendicular = 0;
    let overlap = 0;
    if (direction === "left") {
      if (dx >= -4) return;
      primary = -dx;
      perpendicular = Math.abs(dy);
      overlap = overlapLength(currentRect.top, currentRect.bottom, rect.top, rect.bottom);
    } else if (direction === "right") {
      if (dx <= 4) return;
      primary = dx;
      perpendicular = Math.abs(dy);
      overlap = overlapLength(currentRect.top, currentRect.bottom, rect.top, rect.bottom);
    } else if (direction === "up") {
      if (dy >= -4) return;
      primary = -dy;
      perpendicular = Math.abs(dx);
      overlap = overlapLength(currentRect.left, currentRect.right, rect.left, rect.right);
    } else if (direction === "down") {
      if (dy <= 4) return;
      primary = dy;
      perpendicular = Math.abs(dx);
      overlap = overlapLength(currentRect.left, currentRect.right, rect.left, rect.right);
    } else {
      return;
    }

    let score = primary + perpendicular * 1.55 - overlap * 0.55;
    if (overlap <= 0) {
      score += 120;
    }
    if (primary < perpendicular * 0.22) {
      score += 240;
    }
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  });

  return best;
}

function scrollTVFocusIntoView(element) {
  if (!element || !tvElementVisible(element)) return;
  const rect = element.getBoundingClientRect();
  const topSafe = 54;
  const bottomSafe = Math.max(180, window.innerHeight - 170);
  if (rect.top >= topSafe && rect.bottom <= bottomSafe) {
    return;
  }
  try {
    element.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  } catch (_) {
    element.scrollIntoView();
  }
}

function markTVKeyboardNavigation() {
  tvKeyboardActive = true;
  document.body.classList.add("tv-keyboard-active");
}

function focusTVElement(element) {
  if (!element || !tvElementVisible(element)) return false;
  try {
    element.focus({ preventScroll: true });
  } catch (_) {
    element.focus();
  }
  markTVKeyboardNavigation();
  scrollTVFocusIntoView(element);
  return document.activeElement === element;
}

function navigateTVFocus(direction) {
  if (!tvUIEnabled) return false;
  const candidates = getTVFocusCandidates();
  if (!candidates.length) return false;

  const current = activeTVFocusElement();
  if (!current) {
    focusTVElement(defaultTVFocusTarget(candidates));
    return true;
  }
  const next = bestTVFocusCandidate(direction, current, candidates);
  if (!next) return false;
  return focusTVElement(next);
}

function firstTVFocusMatch(scope, selectors) {
  for (const selector of selectors) {
    const match = scope.querySelector(selector);
    if (match && tvElementVisible(match)) {
      return match;
    }
  }
  return null;
}

function defaultTVFocusTarget(candidates) {
  const overlay = getActiveTVOverlay();
  const preferred = overlay
    ? firstTVFocusMatch(overlay, [
        "[data-tv-autofocus]",
        ".settings-tab.is-active",
        ".modal-close",
        "button",
        "a[href]",
        "input:not([type='hidden'])",
        "select",
      ])
    : firstTVFocusMatch(document, [
        "[data-tv-default-focus]",
        ".type-option",
        ".source-option",
        "#search-keyword",
        "button",
        "a[href]",
      ]);
  if (preferred && candidates.includes(preferred)) {
    return preferred;
  }
  return candidates[0];
}

function scheduleTVInitialFocus() {
  if (!tvUIEnabled) return;
  window.clearTimeout(tvInitialFocusTimer);
  tvInitialFocusTimer = window.setTimeout(() => {
    syncTVFocusableElements(document);
    const overlay = getActiveTVOverlay();
    const active = activeTVFocusElement();
    const activeBelongsInScope =
      active && (!overlay || overlay.contains(active));
    if (!activeBelongsInScope) {
      focusTVElement(defaultTVFocusTarget(getTVFocusCandidates()));
    }
  }, 80);
}

function activateTVElement(element) {
  if (!element || !tvElementVisible(element)) return false;
  if (element.matches(".song-card")) {
    const downloadButton = element.querySelector(".btn-download");
    if (downloadButton) {
      downloadButton.click();
      return true;
    }
  }
  if (element.matches(".collection-item")) {
    const clickable = element.querySelector(".col-clickable-area");
    if (clickable) {
      clickable.click();
      return true;
    }
  }
  element.click();
  return true;
}

function closeTVTopLayer() {
  if (!tvUIEnabled) return false;

  const overlay = getActiveTVOverlay();
  if (overlay) {
    const closeButton = overlay.querySelector(
      "[data-tv-back], .modal-close, [onclick*='style.display = \"none\"'], [onclick*=\"style.display = 'none'\"]",
    );
    if (closeButton) {
      closeButton.click();
    } else {
      overlay.style.display = "none";
    }
    if (tvRestoreFocusElement && tvElementVisible(tvRestoreFocusElement)) {
      window.setTimeout(() => focusTVElement(tvRestoreFocusElement), 0);
    }
    return true;
  }

  const openTools = Array.from(
    document.querySelectorAll(".song-list-tools-popover"),
  ).find((popover) => !popover.hidden);
  if (openTools) {
    closeSongListTools();
    return true;
  }
  return false;
}

function handleTVNavigationAction(action) {
  if (!tvUIEnabled) return false;
  if (
    action === "up" ||
    action === "down" ||
    action === "left" ||
    action === "right"
  ) {
    return navigateTVFocus(action);
  }
  if (action === "enter") {
    return activateTVElement(document.activeElement);
  }
  if (action === "back") {
    return closeTVTopLayer();
  }
  return false;
}

function handleTVKeyboardEvent(event) {
  if (!tvUIEnabled || event.defaultPrevented || event.isComposing) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;

  const directionMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };
  const direction = directionMap[event.key];
  const current = document.activeElement;
  const currentTag = current ? String(current.tagName || "").toLowerCase() : "";
  const selectingControl =
    currentTag === "select" ||
    (current &&
      current.matches &&
      current.matches("input[type='range'], input[type='file']"));
  const editingText =
    current &&
    current.matches &&
    current.matches(
      "input:not([type='button']):not([type='submit']):not([type='checkbox']):not([type='radio']):not([type='range']), textarea, [contenteditable='true']",
    );

  if (direction) {
    if (
      selectingControl ||
      (editingText &&
        currentTag === "textarea" &&
        (direction === "up" || direction === "down" || direction === "left" || direction === "right")) ||
      (editingText &&
        currentTag === "input" &&
        (direction === "left" || direction === "right"))
    ) {
      return;
    }
    if (handleTVNavigationAction(direction)) {
      event.preventDefault();
      event.stopPropagation();
    }
    return;
  }

  if (event.key === "Enter" || event.key === "NumpadEnter") {
    if (editingText || selectingControl || currentTag === "textarea") {
      return;
    }
    if (handleTVNavigationAction("enter")) {
      event.preventDefault();
      event.stopPropagation();
    }
    return;
  }

  if (event.key === "Escape" || event.key === "BrowserBack") {
    if (handleTVNavigationAction("back")) {
      event.preventDefault();
      event.stopPropagation();
    }
    return;
  }
}

function initializeTVMode() {
  tvUIEnabled = detectTVUIMode();
  if (!tvUIEnabled) return;

  document.documentElement.classList.add("tv-ui");
  document.body.classList.add("tv-ui");
  syncTVFocusableElements(document);
  document.addEventListener("keydown", handleTVKeyboardEvent, true);
  document.addEventListener(
    "pointerdown",
    () => {
      tvKeyboardActive = false;
      document.body.classList.remove("tv-keyboard-active");
    },
    { passive: true },
  );
  tvUIObserver = new MutationObserver(() => {
    syncTVFocusableElements(document);
    const nextOverlay = getActiveTVOverlay();
    if (nextOverlay !== tvActiveOverlay) {
      if (nextOverlay && !tvActiveOverlay) {
        tvRestoreFocusElement = activeTVFocusElement();
      }
      tvActiveOverlay = nextOverlay;
      scheduleTVInitialFocus();
    }
  });
  tvUIObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "hidden", "style", "aria-hidden"],
  });

  window.__musicDlTVNavigate = navigateTVFocus;
  window.__musicDlTVHandleKey = handleTVNavigationAction;
  window.__musicDlHandleBack = closeTVTopLayer;
  scheduleTVInitialFocus();
}

document.addEventListener("DOMContentLoaded", function () {
  initializeTVMode();
  loadWebSettingsFromCache();
  applyWebSettings(webSettings);
  initializeRightToolbar();
  bindSettingsTabs();
  fetchWebSettings().finally(() => maybeAutoCheckUpdate());
  bindPageNavigationEvents();
  initializePageContent(document);
  syncTVFocusableElements(document);
  scheduleTVInitialFocus();
  updateFloatPageNav();
  // 直接打开搜索结果链接，或 SPA 失败回退到整页加载时，同样把结果滚入视口。
  // 仅在 URL 带搜索词时触发，普通页面加载不受影响。
  if (new URLSearchParams(window.location.search).get("q")) {
    scrollToSearchResults();
  }
  if (
    new URLSearchParams(window.location.search).get(OPEN_CONFIG_QUERY) === "1"
  ) {
    const url = new URL(window.location.href);
    url.searchParams.delete(OPEN_CONFIG_QUERY);
    window.history.replaceState(null, "", url.toString());
    openSystemConfig();
  }
});

function toggleSearchType(type) {
  const checkboxes = document.querySelectorAll(".source-checkbox");
  const searchInput = document.getElementById("search-keyword");
  const placeholders = {
    song: "搜索歌曲、歌手，或直接粘贴分享链接",
    playlist: "搜索歌单、创建者，或直接粘贴歌单链接",
    album: "搜索专辑、歌手，或直接粘贴专辑链接",
  };

  if (searchInput && placeholders[type]) {
    searchInput.placeholder = placeholders[type];
  }

  checkboxes.forEach((cb) => {
    let isSupported = true;
    if (type === "playlist") {
      isSupported = cb.dataset.playlistSupported === "true";
    } else if (type === "album") {
      isSupported = cb.dataset.albumSupported === "true";
    }

    if (type === "playlist" || type === "album") {
      if (!isSupported) {
        cb.disabled = true;
        cb.checked = false;
      } else {
        cb.disabled = false;
      }
    } else {
      cb.disabled = false;
    }
  });
}

function goToRecommend() {
  const supported = ["netease", "qq"];
  const selected = [];
  document.querySelectorAll(".source-checkbox:checked").forEach((cb) => {
    if (supported.includes(cb.value)) {
      selected.push(cb.value);
    }
  });

  if (selected.length === 0) {
    navigateTo(API_ROOT + "/recommend?sources=" + supported.join("&sources="));
  } else {
    navigateTo(API_ROOT + "/recommend?sources=" + selected.join("&sources="));
  }
}

function switchCategorySource(tab) {
  if (!tab) return;
  const panelId = tab.getAttribute("data-target");
  if (!panelId) return;
  const scope = tab.closest(".category-panel") || document;
  scope.querySelectorAll(".category-source-tab").forEach(function (t) {
    t.classList.toggle("is-active", t === tab);
  });
  scope.querySelectorAll(".category-source-panel").forEach(function (p) {
    p.classList.toggle("is-active", p.id === panelId);
  });
}

function goToPlaylistCategories() {
  const selected = [];
  document.querySelectorAll(".source-checkbox:checked").forEach((cb) => {
    if (cb.dataset.categorySupported === "true") {
      selected.push(cb.value);
    }
  });

  if (selected.length === 0) {
    navigateTo(API_ROOT + "/playlist_categories");
  } else {
    navigateTo(
      API_ROOT +
        "/playlist_categories?sources=" +
        selected.map(encodeURIComponent).join("&sources="),
    );
  }
}

function goToUserPlaylists() {
  const selected = [];
  document.querySelectorAll(".source-checkbox:checked").forEach((cb) => {
    if (cb.dataset.userPlaylistSupported === "true") {
      selected.push(cb.value);
    }
  });

  if (selected.length === 0) {
    navigateTo(API_ROOT + "/user_playlists");
  } else {
    navigateTo(
      API_ROOT +
        "/user_playlists?sources=" +
        selected.map(encodeURIComponent).join("&sources="),
    );
  }
}

function goToTopLists() {
  const selected = [];
  document.querySelectorAll(".source-checkbox:checked").forEach((cb) => {
    if (cb.dataset.toplistSupported === "true") {
      selected.push(cb.value);
    }
  });

  if (selected.length === 0) {
    navigateTo(API_ROOT + "/toplists");
  } else {
    navigateTo(
      API_ROOT +
        "/toplists?sources=" +
        selected.map(encodeURIComponent).join("&sources="),
    );
  }
}

function submitPageJump(event, form, onPageChange = goToPage) {
  event.preventDefault();
  const input = form.querySelector("input");
  if (!input || !input.reportValidity()) return false;
  const page = Number(input.value);
  if (Number.isInteger(page) && page >= 1) onPageChange(page);
  return false;
}

function renderPageJump(page, totalPages, onPageChange = "goToPage") {
  return `<form class="page-jump" onsubmit="return submitPageJump(event,this,${onPageChange})"><label>跳至 <input type="number" min="1" max="${totalPages}" step="1" value="${page}" required aria-label="目标页码" inputmode="numeric"> 页</label><button type="submit" class="utility-modal-page-button" aria-label="跳转到指定页">跳转</button></form>`;
}

function goToPage(page, pageSize) {
  const target = parseInt(page, 10);
  if (!Number.isFinite(target) || target < 1) return;
  const url = new URL(window.location.href);
  url.searchParams.set("page", String(target));
  const ps = parseInt(pageSize, 10);
  if (Number.isFinite(ps) && ps > 0) {
    url.searchParams.set("page_size", String(ps));
  }
  navigateTo(url.toString());
}

function changePageSize(size) {
  // 同时更新隐藏的 form 输入和下拉框
  const hiddenInput = document.getElementById("page-size-hidden");
  if (hiddenInput) hiddenInput.value = String(size);

  const dropdown = document.getElementById("page-size-select");
  if (dropdown) dropdown.value = String(size);

  // 其他页面：完整刷新
  const url = new URL(window.location.href);
  url.searchParams.set("page_size", String(size));
  url.searchParams.set("page", "1");
  window.location.href = url.toString();
}

function parsePositiveInt(value, fallbackValue) {
  const parsed = Number.parseInt(String(value || ""), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallbackValue;
  }
  return parsed;
}

function parseSizeToBytes(value) {
  const raw = String(value || "")
    .trim()
    .toLowerCase();
  if (!raw || raw === "-" || raw === "无效" || raw === "检测失败") return 0;
  const match = raw.match(/([\d.]+)\s*([kmgt]?i?b|[kmgt])?/i);
  if (!match) return parsePositiveInt(raw, 0);
  const number = Number.parseFloat(match[1]);
  if (!Number.isFinite(number) || number <= 0) return 0;
  const unit = String(match[2] || "b").toLowerCase();
  const multipliers = {
    b: 1,
    k: 1024,
    kb: 1024,
    kib: 1024,
    m: 1024 ** 2,
    mb: 1024 ** 2,
    mib: 1024 ** 2,
    g: 1024 ** 3,
    gb: 1024 ** 3,
    gib: 1024 ** 3,
    t: 1024 ** 4,
    tb: 1024 ** 4,
    tib: 1024 ** 4,
  };
  return Math.round(number * (multipliers[unit] || 1));
}

function parseBitrateToKbps(value) {
  const raw = String(value || "")
    .trim()
    .toLowerCase();
  if (!raw || raw === "-") return 0;
  const match = raw.match(/([\d.]+)\s*(k|kbps|kbit\/s|m|mbps|mbit\/s)?/i);
  if (!match) return parsePositiveInt(raw, 0);
  const number = Number.parseFloat(match[1]);
  if (!Number.isFinite(number) || number <= 0) return 0;
  const unit = String(match[2] || "kbps").toLowerCase();
  return unit.startsWith("m") ? Math.round(number * 1000) : Math.round(number);
}

function ensureSongSortIndexes(root = document) {
  const scope =
    root && typeof root.querySelectorAll === "function" ? root : document;
  const cards = Array.from(
    scope.matches && scope.matches(".result-list")
      ? scope.querySelectorAll(".song-card")
      : scope.querySelectorAll(".result-list .song-card"),
  );
  cards.forEach((card, index) => {
    if (!card.dataset.sortIndex) {
      card.dataset.sortIndex = String(index);
    }
    const sortDuration = String(parsePositiveInt(card.dataset.duration, 0));
    if (card.dataset.sortDuration !== sortDuration) {
      card.dataset.sortDuration = sortDuration;
    }
    const sortSize = String(parseSizeToBytes(card.dataset.sortSize || ""));
    if (card.dataset.sortSize !== sortSize) {
      card.dataset.sortSize = sortSize;
    }
    const sortBitrate = String(
      parseBitrateToKbps(card.dataset.sortBitrate || ""),
    );
    if (card.dataset.sortBitrate !== sortBitrate) {
      card.dataset.sortBitrate = sortBitrate;
    }
  });
}

function songSortValue(card, mode) {
  switch (mode) {
    case "quality":
      return parsePositiveInt(card.dataset.sortBitrate, 0);
    case "size":
      return parsePositiveInt(card.dataset.sortSize, 0);
    case "duration":
      return parsePositiveInt(
        card.dataset.sortDuration || card.dataset.duration,
        0,
      );
    default:
      return parsePositiveInt(card.dataset.sortIndex, 0);
  }
}

function applySongSort(root = document) {
  const scope =
    root && typeof root.querySelector === "function" ? root : document;
  const list =
    scope.matches && scope.matches(".result-list")
      ? scope
      : scope.querySelector(".result-list") ||
        document.querySelector(".result-list");
  if (!list) return;
  ensureSongSortIndexes(list);

  const cards = Array.from(list.querySelectorAll(".song-card"));
  const direction = songSortDirection === "asc" ? 1 : -1;
  const sortedCards = cards.slice().sort((a, b) => {
    if (songSortMode === "default") {
      return (
        parsePositiveInt(a.dataset.sortIndex, 0) -
        parsePositiveInt(b.dataset.sortIndex, 0)
      );
    }
    const delta =
      songSortValue(a, songSortMode) - songSortValue(b, songSortMode);
    if (delta !== 0) return delta * direction;
    return (
      parsePositiveInt(a.dataset.sortIndex, 0) -
      parsePositiveInt(b.dataset.sortIndex, 0)
    );
  });
  if (cards.every((card, index) => card === sortedCards[index])) {
    return;
  }

  const fragment = document.createDocumentFragment();
  sortedCards.forEach((card) => fragment.appendChild(card));
  list.appendChild(fragment);
}

function syncSongSortControls(root = document) {
  const scope =
    root && typeof root.querySelector === "function" ? root : document;
  const select =
    scope.querySelector("#song-sort-select") ||
    document.getElementById("song-sort-select");
  if (select) select.value = songSortMode;

  const button =
    scope.querySelector("#song-sort-direction") ||
    document.getElementById("song-sort-direction");
  if (!button) return;
  const descending = songSortDirection !== "asc";
  button.title = descending ? "降序" : "升序";
  button.innerHTML = descending
    ? '<i class="fa-solid fa-arrow-down-wide-short"></i>'
    : '<i class="fa-solid fa-arrow-up-wide-short"></i>';
}

function setSongSortMode(mode) {
  songSortMode = ["default", "quality", "size", "duration"].includes(mode)
    ? mode
    : "default";
  syncSongSortControls();
  applySongSort();
}

function toggleSongSortDirection() {
  songSortDirection = songSortDirection === "asc" ? "desc" : "asc";
  syncSongSortControls();
  applySongSort();
}

function bindSongSortControls(root = document) {
  ensureSongSortIndexes(root);
  syncSongSortControls(root);
  applySongSort(root);
}


function normalizeSongExtra(extra) {
  if (!extra) return {};
  if (typeof extra === "object" && !Array.isArray(extra)) return extra;
  if (typeof extra === "string") {
    try {
      const parsed = JSON.parse(extra);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch (_) {}
  }
  return {};
}

function serializeSongExtra(extra) {
  return JSON.stringify(normalizeSongExtra(extra));
}



function songFromCard(card) {
  if (!card) return null;
  const ds = card.dataset;
  if (!ds.id || !ds.source) return null;

  let coverUrl = ds.cover || "";
  const imgEl = card.querySelector(".cover-wrapper img");
  if (imgEl && imgEl.src) {
    coverUrl = imgEl.src;
  }

  return {
    id: ds.id,
    source: ds.source,
    name: ds.name || "",
    artist: ds.artist || "",
    album: ds.album || "",
    duration: parsePositiveInt(ds.duration, 0),
    cover: coverUrl,
    extra: ds.extra || "",
  };
}

function setSongInspectLoading(card, loading) {
  if (!card) return;
  const sizeTag =
    document.getElementById(`size-${card.dataset.id}`) ||
    card.querySelector('[id^="size-"]');
  const bitrateTag =
    document.getElementById(`bitrate-${card.dataset.id}`) ||
    card.querySelector('[id^="bitrate-"]');

  if (loading) {
    if (sizeTag) {
      sizeTag.className = "tag tag-loading";
      sizeTag.innerHTML = '<i class="fa fa-spinner fa-spin"></i>';
    }
    if (bitrateTag) {
      bitrateTag.className = "tag tag-loading";
      bitrateTag.innerHTML = '<i class="fa fa-circle-notch fa-spin"></i>';
    }
    return;
  }

  if (sizeTag?.querySelector(".fa-spin")) {
    sizeTag.textContent = "-";
    sizeTag.className = "tag";
  }
  if (bitrateTag?.querySelector(".fa-spin")) {
    bitrateTag.textContent = "-";
    bitrateTag.className = "tag";
  }
}

async function inspectSong(card, controller = null) {
  if (!card) return;
  const signal = controller ? controller.signal : undefined;
  const id = card.dataset.id;
  const source = card.dataset.source;
  const duration = card.dataset.duration;
  const extra = card.dataset.extra || "";
  const requestInspectKey = card.dataset.inspectKey || "";
  let retryDelay = 0;

  const params = new URLSearchParams({
    id: String(id || ""),
    source: String(source || ""),
    duration: String(duration || ""),
  });
  if (extra !== "" && extra !== "{}" && extra !== "null") {
    params.set("extra", extra);
  }

  try {
    const response = await fetch(`${API_ROOT}/inspect?${params.toString()}`, {
      signal,
    });
    if (signal && signal.aborted) return;
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`);
      error.httpStatus = response.status;
      error.retryAfterMs = parseInspectRetryAfter(
        response.headers.get("Retry-After"),
      );
      throw error;
    }

    const data = await response.json();
    if (
      (signal && signal.aborted) ||
      !card.isConnected ||
      card.dataset.inspectKey !== requestInspectKey ||
      !data ||
      typeof data !== "object"
    ) {
      return;
    }
    if (typeof data.valid !== "boolean") {
      throw new Error("invalid inspect response");
    }

    if (data.song && typeof data.song === "object") {
      updateCardWithSong(card, data.song, { inspect: false });
    }

    const currentId = card.dataset.id || id;
    const sizeTag =
      document.getElementById(`size-${currentId}`) ||
      card.querySelector('[id^="size-"]');
    const bitrateTag =
      document.getElementById(`bitrate-${currentId}`) ||
      card.querySelector('[id^="bitrate-"]');

    if (data.valid) {
      const previewOnly = data.preview_only === true;
      inspectRetryCounts.delete(card);
      delete card.dataset.inspectRetryable;
      delete card.dataset.autoSwitchRetryable;
      card.dataset.inspectCompleted = "1";
      if (previewOnly) {
        card.dataset.previewOnly = "1";
      } else {
        delete card.dataset.previewOnly;
      }
      if (sizeTag) {
        sizeTag.textContent = previewOnly
          ? `${data.size || "-"} · 预览`
          : data.size;
        sizeTag.className = previewOnly
          ? "tag tag-success tag-preview"
          : "tag tag-success";
        if (previewOnly) {
          sizeTag.title = "平台仅提供预览片段";
        } else {
          sizeTag.removeAttribute("title");
        }
      }
      if (bitrateTag) {
        bitrateTag.textContent = previewOnly ? "预览" : data.bitrate;
        bitrateTag.className = previewOnly ? "tag tag-preview" : "tag";
        if (previewOnly) {
          bitrateTag.title = "仅提供预览片段，不会自动换源";
        } else {
          bitrateTag.removeAttribute("title");
        }
      }
      card.dataset.sortSize = String(parseSizeToBytes(data.size));
      card.dataset.sortBitrate = String(parseBitrateToKbps(data.bitrate));
      if (data.duration) {
        card.dataset.sortDuration = String(
          parsePositiveInt(
            data.duration,
            parsePositiveInt(card.dataset.duration, 0),
          ),
        );
      }
      recordInspectSourceSuccess(source);
    } else if (data.retryable === true || data.status === "retryable") {
      delete card.dataset.previewOnly;
      const suggestedDelay = Math.max(
        parsePositiveInt(data.retry_after_ms, 0),
        parseInspectRetryAfter(response.headers.get("Retry-After")),
      );
      retryDelay = recordInspectSourcePressure(source, suggestedDelay);
      card.dataset.inspectRetryable = "1";
      const retryReason = String(data.reason || "").toLowerCase();
      if (retryReason === "rate_limited") {
        delete card.dataset.autoSwitchRetryable;
      } else {
        card.dataset.autoSwitchRetryable = "1";
      }
      if (sizeTag) {
        sizeTag.textContent = "稍后重试";
        sizeTag.className = "tag tag-loading";
        sizeTag.title = data.reason
          ? `平台暂不可用：${data.reason}`
          : "平台暂不可用";
      }
      if (bitrateTag) {
        bitrateTag.textContent = "-";
        bitrateTag.className = "tag";
      }
    } else {
      delete card.dataset.previewOnly;
      inspectRetryCounts.delete(card);
      delete card.dataset.inspectRetryable;
      delete card.dataset.autoSwitchRetryable;
      card.dataset.inspectCompleted = "1";
      if (sizeTag) {
        sizeTag.textContent = "无效";
        sizeTag.className = "tag tag-fail";
      }
      if (bitrateTag) {
        bitrateTag.textContent = "-";
        bitrateTag.className = "tag";
      }
      card.dataset.sortSize = "0";
      card.dataset.sortBitrate = "0";
    }
    if (songSortMode !== "default") {
      applySongSort();
    }
  } catch (error) {
    if (
      error &&
      (error.name === "AbortError" || signal?.aborted || !card.isConnected)
    ) {
      return;
    }
    if (card.dataset.inspectKey !== requestInspectKey) {
      return;
    }
    retryDelay = recordInspectSourcePressure(
      source,
      parsePositiveInt(error?.retryAfterMs, 0),
    );
    delete card.dataset.previewOnly;
    const el = card.querySelector('[id^="size-"]');
    if (el) el.textContent = "检测失败";
  } finally {
    setSongInspectLoading(card, false);
    delete card.dataset.inspectPending;
    if (
      retryDelay > 0 &&
      card.isConnected &&
      (!signal || !signal.aborted)
    ) {
      const preparedRetryDelay = prepareInspectRetry(card, retryDelay);
      if (preparedRetryDelay > 0) {
        scheduleInspectRetry(card, preparedRetryDelay);
      } else if (card.dataset.inspectRetryable === "1") {
        card.dataset.autoSwitchRetryable = "1";
      }
    }
    if (controller) {
      finishInspectSong(controller);
    }
    const requestIsStale =
      card.isConnected && card.dataset.inspectKey !== requestInspectKey;
    if (
      requestIsStale &&
      (!signal || !signal.aborted) &&
      card.dataset.inspectCompleted !== "1"
    ) {
      queueInspectSong(card, 0);
    }
    if (
      card.isConnected &&
      (!signal || !signal.aborted) &&
      card.dataset.inspectKey === requestInspectKey &&
      (document.querySelector(".tag-fail") ||
        card.dataset.autoSwitchRetryable === "1")
    ) {
      scheduleAutoSwitchInvalidSources();
    }
  }
}

const inspectReadyQueue = [];
const inspectPendingTimers = new Set();
const inspectPendingCards = new Set();
const inspectActiveRequests = new Map();
const inspectSourceStates = new Map();
let inspectRetryCounts = new WeakMap();
let inspectPumpTimer = 0;
let inspectPumpAt = 0;

function inspectNow() {
  return window.performance && typeof window.performance.now === "function"
    ? window.performance.now()
    : Date.now();
}

function parseInspectRetryAfter(value) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  if (Number.isFinite(numeric) && numeric >= 0) {
    return Math.min(INSPECT_RETRY_MAX_DELAY_MS, Math.round(numeric * 1000));
  }
  const timestamp = Date.parse(String(value));
  if (!Number.isFinite(timestamp)) return 0;
  return Math.max(
    0,
    Math.min(INSPECT_RETRY_MAX_DELAY_MS, timestamp - Date.now()),
  );
}

function getInspectSourceState(source) {
  const key = String(source || "unknown");
  let state = inspectSourceStates.get(key);
  if (!state) {
    state = {
      active: 0,
      maxConcurrency: INSPECT_SOURCE_MAX_CONCURRENCY,
      nextAvailableAt: 0,
      cooldownUntil: 0,
      successStreak: 0,
      failureCount: 0,
    };
    inspectSourceStates.set(key, state);
  }
  return state;
}

function recordInspectSourceSuccess(source) {
  const state = getInspectSourceState(source);
  state.failureCount = 0;
  state.successStreak++;
  if (
    state.maxConcurrency < INSPECT_SOURCE_MAX_CONCURRENCY &&
    state.successStreak >= 5
  ) {
    state.maxConcurrency++;
    state.successStreak = 0;
  }
}

function recordInspectSourcePressure(source, requestedDelay = 0) {
  const state = getInspectSourceState(source);
  state.successStreak = 0;
  const now = inspectNow();
  if (now >= state.cooldownUntil) {
    state.failureCount = Math.min(5, state.failureCount + 1);
    state.maxConcurrency = Math.max(
      INSPECT_SOURCE_MIN_CONCURRENCY,
      Math.floor(state.maxConcurrency / 2),
    );
    const exponentialDelay = Math.min(
      INSPECT_RETRY_MAX_DELAY_MS,
      INSPECT_RETRY_BASE_DELAY_MS * 2 ** (state.failureCount - 1),
    );
    const delay = Math.max(
      parsePositiveInt(requestedDelay, 0),
      exponentialDelay + Math.floor(Math.random() * 350),
    );
    state.cooldownUntil = now + delay;
  } else if (requestedDelay > 0) {
    state.cooldownUntil = Math.max(
      state.cooldownUntil,
      now + parsePositiveInt(requestedDelay, 0),
    );
  }
  state.nextAvailableAt = Math.max(state.nextAvailableAt, state.cooldownUntil);
  return Math.max(0, state.cooldownUntil - now);
}

function prepareInspectRetry(card, requestedDelay) {
  if (!card || !card.isConnected) return 0;
  const retries = inspectRetryCounts.get(card) || 0;
  if (retries >= INSPECT_MAX_RETRIES) return 0;
  inspectRetryCounts.set(card, retries + 1);
  card.dataset.inspectRetryAttempt = String(retries + 1);
  return Math.min(
    INSPECT_RETRY_MAX_DELAY_MS,
    Math.max(
      parsePositiveInt(requestedDelay, 0),
      INSPECT_RETRY_BASE_DELAY_MS * 2 ** retries,
    ) + Math.floor(Math.random() * 350),
  );
}

function scheduleInspectRetry(card, delay) {
  if (!card || delay <= 0) return;
  const timer = window.setTimeout(() => {
    inspectPendingTimers.delete(timer);
    if (!card.isConnected) return;
    queueInspectSong(card, 0);
  }, delay);
  inspectPendingTimers.add(timer);
}

function pumpInspectQueue() {
  while (
    inspectActiveRequests.size < INSPECT_MAX_CONCURRENCY &&
    inspectReadyQueue.length > 0
  ) {
    const now = inspectNow();
    let selectedIndex = -1;
    let selectedSource = "";
    let earliestWait = Infinity;

    for (let index = 0; index < inspectReadyQueue.length; index++) {
      const candidate = inspectReadyQueue[index];
      if (!candidate?.isConnected) {
        if (candidate) {
          delete candidate.dataset.inspectPending;
          inspectPendingCards.delete(candidate);
        }
        inspectReadyQueue.splice(index, 1);
        index--;
        continue;
      }

      const source = candidate.dataset.source || "unknown";
      const state = getInspectSourceState(source);
      if (state.active >= state.maxConcurrency) continue;
      const availableAt = Math.max(
        state.cooldownUntil,
        state.nextAvailableAt,
      );
      if (availableAt > now) {
        earliestWait = Math.min(earliestWait, availableAt - now);
        continue;
      }
      selectedIndex = index;
      selectedSource = source;
      break;
    }

    if (selectedIndex < 0) {
      if (Number.isFinite(earliestWait)) {
        scheduleInspectPump(earliestWait);
      }
      return;
    }

    const card = inspectReadyQueue.splice(selectedIndex, 1)[0];
    const state = getInspectSourceState(selectedSource);
    const controller = new AbortController();
    inspectActiveRequests.set(controller, {
      card,
      source: selectedSource,
    });
    state.active++;
    state.nextAvailableAt = now + INSPECT_REQUEST_DELAY_MS;
    setSongInspectLoading(card, true);
    void inspectSong(card, controller);
  }
}

function scheduleInspectPump(delay = 0) {
  const now = inspectNow();
  const at = now + Math.max(0, delay);
  if (inspectPumpTimer && inspectPumpAt <= at) return;
  if (inspectPumpTimer) {
    window.clearTimeout(inspectPumpTimer);
  }
  inspectPumpAt = at;
  inspectPumpTimer = window.setTimeout(() => {
    inspectPumpTimer = 0;
    inspectPumpAt = 0;
    pumpInspectQueue();
  }, Math.max(0, delay));
}

function finishInspectSong(controller) {
  const task = inspectActiveRequests.get(controller);
  if (!task) return;
  inspectActiveRequests.delete(controller);
  inspectPendingCards.delete(task.card);
  const state = getInspectSourceState(task.source);
  state.active = Math.max(0, state.active - 1);
  pumpInspectQueue();
}

function cancelPendingSongInspections() {
  inspectPendingTimers.forEach((timer) => window.clearTimeout(timer));
  inspectPendingTimers.clear();

  inspectPendingCards.forEach((card) => {
    delete card.dataset.inspectPending;
  });
  inspectPendingCards.clear();
  inspectReadyQueue.length = 0;
  inspectRetryCounts = new WeakMap();

  if (inspectPumpTimer) {
    window.clearTimeout(inspectPumpTimer);
    inspectPumpTimer = 0;
    inspectPumpAt = 0;
  }

  inspectActiveRequests.forEach((task, controller) => {
    const card = task.card;
    delete card.dataset.inspectPending;
    setSongInspectLoading(card, false);
    controller.abort();
  });
  inspectActiveRequests.clear();
  inspectSourceStates.forEach((state) => {
    state.active = 0;
  });
}

function queueInspectSong(card, delay = 0) {
  if (
    !card ||
    !card.isConnected
  ) {
    return;
  }
  const inspectKey = [
    card.dataset.source || "",
    card.dataset.id || "",
    card.dataset.extra || "",
  ].join(":");
  if (card.dataset.inspectKey !== inspectKey) {
    card.dataset.inspectKey = inspectKey;
    delete card.dataset.inspectCompleted;
    delete card.dataset.inspectRetryable;
    delete card.dataset.autoSwitchRetryable;
    inspectRetryCounts.delete(card);
  }
  if (card.dataset.inspectPending === "1") return;
  if (card.dataset.inspectCompleted === "1") return;

  card.dataset.inspectPending = "1";
  inspectPendingCards.add(card);
  if (delay <= 0) {
    inspectReadyQueue.push(card);
    scheduleInspectPump(0);
    return;
  }
  const timer = window.setTimeout(() => {
    inspectPendingTimers.delete(timer);
    if (!card.isConnected) {
      inspectPendingCards.delete(card);
      delete card.dataset.inspectPending;
      return;
    }
    inspectReadyQueue.push(card);
    scheduleInspectPump(0);
  }, Math.max(0, delay));
  inspectPendingTimers.add(timer);
}

const QR_LOGIN_SOURCE_LABELS = {
  netease: "网易云音乐",
  qq: "QQ音乐",
  qq_wx: "QQ音乐微信",
};
const QR_LOGIN_COOKIE_SOURCES = {
  qq_wx: "qq",
};
const QR_LOGIN_POLL_INTERVAL_MS = {};

let qrLoginState = {
  source: "",
  key: "",
  pollTimer: 0,
  pollBusy: false,
};

function qrLoginSourceLabel(source) {
  return QR_LOGIN_SOURCE_LABELS[source] || source;
}

function qrLoginCookieSource(source) {
  return QR_LOGIN_COOKIE_SOURCES[source] || source;
}

function clearQRLoginPoll() {
  if (qrLoginState.pollTimer) {
    window.clearInterval(qrLoginState.pollTimer);
    qrLoginState.pollTimer = 0;
  }
  qrLoginState.pollBusy = false;
}

function setQRLoginStatus(message, type = "") {
  const el = document.getElementById("qrLoginStatus");
  if (!el) return;
  el.textContent = message || "";
  el.className = "qr-login-status" + (type ? ` ${type}` : "");
}

function setQRLoginLoading(show, message = "正在生成二维码...") {
  const el = document.getElementById("qrLoginLoading");
  if (!el) return;
  el.textContent = message;
  el.style.display = show ? "flex" : "none";
}

function resetQRLoginView(source) {
  const title = document.getElementById("qrLoginTitle");
  const canvas = document.getElementById("qrLoginCanvas");
  const image = document.getElementById("qrLoginImage");
  if (title) title.textContent = `${qrLoginSourceLabel(source)}扫码登录`;
  if (canvas) canvas.style.display = "none";
  if (image) {
    image.style.display = "none";
    image.removeAttribute("src");
  }
  setQRLoginLoading(true);
  setQRLoginStatus(
    source === "qq_wx" ? "请使用微信扫码登录" : "请使用对应音乐 App 扫码登录",
  );
}

function closeQRLoginModal() {
  clearQRLoginPoll();
  const modal = document.getElementById("qrLoginModal");
  if (modal) modal.style.display = "none";
}

function restartQRLogin() {
  if (!qrLoginState.source) return;
  startQRLogin(qrLoginState.source);
}

function startQRLogin(source) {
  source = String(source || "").trim();
  if (!QR_LOGIN_SOURCE_LABELS[source]) {
    showToast(
      "扫码登录不可用",
      `${source || "当前平台"}暂不支持扫码登录`,
      "warning",
    );
    return;
  }

  clearQRLoginPoll();
  qrLoginState = {
    source,
    key: "",
    pollTimer: 0,
    pollBusy: false,
  };
  const modal = document.getElementById("qrLoginModal");
  if (modal) modal.style.display = "flex";
  resetQRLoginView(source);

  fetch(`${API_ROOT}/qr_login/${encodeURIComponent(source)}`, {
    method: "POST",
  })
    .then(async (response) => {
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        throw new Error((data && data.error) || "二维码创建失败");
      }
      return data;
    })
    .then((session) => {
      if (!session) return;
      qrLoginState.key = String(session.key || "");
      renderQRLoginSession(session);
      setQRLoginStatus(
        source === "qq_wx"
          ? "二维码已生成，请打开微信扫码"
          : "二维码已生成，请打开 App 扫码",
      );
      const pollInterval = QR_LOGIN_POLL_INTERVAL_MS[source] || 2200;
      pollQRLogin();
      qrLoginState.pollTimer = window.setInterval(pollQRLogin, pollInterval);
    })
    .catch((error) => {
      setQRLoginLoading(false);
      setQRLoginStatus(error.message || "二维码创建失败", "error");
      showToast("二维码创建失败", error.message || "请稍后重试", "error");
    });
}

function renderQRLoginSession(session) {
  const canvas = document.getElementById("qrLoginCanvas");
  const image = document.getElementById("qrLoginImage");
  const imageURL = String(session.image_url || session.imageURL || "").trim();
  const loginURL = String(session.url || session.URL || "").trim();

  if (imageURL && image) {
    image.src = imageURL;
    image.style.display = "block";
    if (canvas) canvas.style.display = "none";
    setQRLoginLoading(false);
    return;
  }

  if (!loginURL || !canvas) {
    throw new Error("二维码内容为空");
  }

  drawQRCodeToCanvas(loginURL, canvas);
  canvas.style.display = "block";
  if (image) image.style.display = "none";
  setQRLoginLoading(false);
}

function cookieFromQRLoginResult(result) {
  const direct = String(result?.cookie || "").trim();
  if (direct) return direct;
  const cookies = result?.cookies;
  if (!cookies || typeof cookies !== "object") return "";
  return Object.keys(cookies)
    .filter(
      (key) => String(key || "").trim() && String(cookies[key] || "").trim(),
    )
    .sort()
    .map((key) => `${key}=${cookies[key]}`)
    .join("; ");
}

function handleQRLoginSuccess(result) {
  clearQRLoginPoll();
  const cookie = cookieFromQRLoginResult(result);
  const input = document.getElementById(
    `cookie-${qrLoginCookieSource(qrLoginState.source)}`,
  );
  if (input && cookie) input.value = cookie;
  setQRLoginStatus("登录成功，Cookie 已保存", "success");
  showToast(
    "扫码登录成功",
    `${qrLoginSourceLabel(qrLoginState.source)} Cookie 已保存`,
    "success",
  );
  window.setTimeout(closeQRLoginModal, 900);
}

function fetchQRLoginCheck(source, key) {
  return fetch(
    `${API_ROOT}/qr_login/${encodeURIComponent(source)}?key=${encodeURIComponent(key)}`,
  ).then(async (response) => {
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
      throw new Error((data && data.error) || "登录状态检查失败");
    }
    return data;
  });
}

function pollQRLogin() {
  if (!qrLoginState.source || !qrLoginState.key || qrLoginState.pollBusy)
    return;
  qrLoginState.pollBusy = true;

  fetchQRLoginCheck(qrLoginState.source, qrLoginState.key)
    .then((result) => {
      if (!result) return;
      const status = String(result.status || "");
      const message = String(result.message || "").trim();
      if (status === "success") {
        handleQRLoginSuccess(result);
        return;
      }
      if (status === "scanned") {
        setQRLoginStatus(message || "已扫码，请在手机上确认", "warning");
        return;
      }
      if (status === "waiting") {
        setQRLoginStatus(message || "等待扫码中");
        return;
      }
      if (status === "expired") {
        clearQRLoginPoll();
        setQRLoginStatus(message || "二维码已过期，请刷新", "warning");
        return;
      }
      clearQRLoginPoll();
      setQRLoginStatus(message || "登录失败，请刷新重试", "error");
    })
    .catch((error) => {
      clearQRLoginPoll();
      setQRLoginStatus(error.message || "登录状态检查失败", "error");
    })
    .finally(() => {
      qrLoginState.pollBusy = false;
    });
}

function qrUtf8Bytes(text) {
  if (window.TextEncoder) {
    return Array.from(new TextEncoder().encode(text));
  }
  return Array.from(unescape(encodeURIComponent(text)), (ch) =>
    ch.charCodeAt(0),
  );
}

function qrAppendBits(bits, value, length) {
  for (let i = length - 1; i >= 0; i--) {
    bits.push(((value >>> i) & 1) !== 0);
  }
}

const QR_VERSION_SPECS = [
  null,
  { data: 19, ecc: 7, blocks: 1, align: [] },
  { data: 34, ecc: 10, blocks: 1, align: [6, 18] },
  { data: 55, ecc: 15, blocks: 1, align: [6, 22] },
  { data: 80, ecc: 20, blocks: 1, align: [6, 26] },
  { data: 108, ecc: 26, blocks: 1, align: [6, 30] },
  { data: 136, ecc: 18, blocks: 2, align: [6, 34] },
];

function qrPickVersion(byteLength) {
  for (let version = 1; version < QR_VERSION_SPECS.length; version++) {
    if (
      byteLength <= Math.floor((QR_VERSION_SPECS[version].data * 8 - 12) / 8)
    ) {
      return version;
    }
  }
  throw new Error("二维码内容过长，请刷新重试");
}

function qrGfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = ((z << 1) ^ ((z >>> 7) * 0x11d)) & 0xff;
    if (((y >>> i) & 1) !== 0) z ^= x;
  }
  return z;
}

function qrRsGenerator(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = qrGfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = qrGfMul(root, 2);
  }
  return result;
}

function qrRsRemainder(data, generator) {
  const result = new Array(generator.length).fill(0);
  data.forEach((value) => {
    const factor = value ^ result.shift();
    result.push(0);
    for (let i = 0; i < result.length; i++) {
      result[i] ^= qrGfMul(generator[i], factor);
    }
  });
  return result;
}

function qrCodewords(text) {
  const bytes = qrUtf8Bytes(text);
  const version = qrPickVersion(bytes.length);
  const spec = QR_VERSION_SPECS[version];
  const bits = [];
  qrAppendBits(bits, 0x4, 4);
  qrAppendBits(bits, bytes.length, 8);
  bytes.forEach((value) => qrAppendBits(bits, value, 8));
  const maxBits = spec.data * 8;
  if (bits.length > maxBits) throw new Error("二维码内容过长");
  for (let i = 0, n = Math.min(4, maxBits - bits.length); i < n; i++)
    bits.push(false);
  while (bits.length % 8 !== 0) bits.push(false);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let value = 0;
    for (let j = 0; j < 8; j++) value = (value << 1) | (bits[i + j] ? 1 : 0);
    data.push(value);
  }
  for (let pad = 0xec; data.length < spec.data; pad ^= 0xfd) {
    data.push(pad);
  }

  const generator = qrRsGenerator(spec.ecc);
  const blockLen = spec.data / spec.blocks;
  const blocks = [];
  for (let i = 0; i < spec.blocks; i++) {
    const block = data.slice(i * blockLen, (i + 1) * blockLen);
    blocks.push({ data: block, ecc: qrRsRemainder(block, generator) });
  }

  const result = [];
  for (let i = 0; i < blockLen; i++) {
    blocks.forEach((block) => result.push(block.data[i]));
  }
  for (let i = 0; i < spec.ecc; i++) {
    blocks.forEach((block) => result.push(block.ecc[i]));
  }
  return { version, codewords: result };
}

function qrSetModule(qr, x, y, dark, fixed = false) {
  if (x < 0 || y < 0 || x >= qr.size || y >= qr.size) return;
  qr.modules[y][x] = !!dark;
  if (fixed) qr.fixed[y][x] = true;
}

function qrAddFinder(qr, cx, cy) {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      qrSetModule(qr, cx + dx, cy + dy, dist !== 2 && dist !== 4, true);
    }
  }
}

function qrAddAlignment(qr, cx, cy) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      qrSetModule(qr, cx + dx, cy + dy, dist === 0 || dist === 2, true);
    }
  }
}

function qrFormatBits(mask) {
  const data = (1 << 3) | mask;
  let bits = data << 10;
  for (let i = 14; i >= 10; i--) {
    if (((bits >>> i) & 1) !== 0) bits ^= 0x537 << (i - 10);
  }
  return ((data << 10) | (bits & 0x3ff)) ^ 0x5412;
}

function qrPlaceFormat(qr, mask) {
  const bits = qrFormatBits(mask);
  const n = qr.size;
  for (let i = 0; i <= 5; i++)
    qrSetModule(qr, 8, i, ((bits >>> i) & 1) !== 0, true);
  qrSetModule(qr, 8, 7, ((bits >>> 6) & 1) !== 0, true);
  qrSetModule(qr, 8, 8, ((bits >>> 7) & 1) !== 0, true);
  qrSetModule(qr, 7, 8, ((bits >>> 8) & 1) !== 0, true);
  for (let i = 9; i < 15; i++)
    qrSetModule(qr, 14 - i, 8, ((bits >>> i) & 1) !== 0, true);
  for (let i = 0; i < 8; i++)
    qrSetModule(qr, n - 1 - i, 8, ((bits >>> i) & 1) !== 0, true);
  for (let i = 8; i < 15; i++)
    qrSetModule(qr, 8, n - 15 + i, ((bits >>> i) & 1) !== 0, true);
  qrSetModule(qr, 8, n - 8, true, true);
}

function qrBuildMatrix(text) {
  const { version, codewords } = qrCodewords(text);
  const size = 17 + version * 4;
  const qr = {
    size,
    modules: Array.from({ length: size }, () => new Array(size).fill(false)),
    fixed: Array.from({ length: size }, () => new Array(size).fill(false)),
  };
  qrAddFinder(qr, 3, 3);
  qrAddFinder(qr, size - 4, 3);
  qrAddFinder(qr, 3, size - 4);
  for (let i = 8; i < size - 8; i++) {
    qrSetModule(qr, i, 6, i % 2 === 0, true);
    qrSetModule(qr, 6, i, i % 2 === 0, true);
  }
  QR_VERSION_SPECS[version].align.forEach((cy) => {
    QR_VERSION_SPECS[version].align.forEach((cx) => {
      if (!qr.fixed[cy][cx]) qrAddAlignment(qr, cx, cy);
    });
  });
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      qrSetModule(qr, 8, i, false, true);
      qrSetModule(qr, i, 8, false, true);
    }
  }
  for (let i = 0; i < 8; i++) qrSetModule(qr, size - 1 - i, 8, false, true);
  for (let i = 0; i < 7; i++) qrSetModule(qr, 8, size - 1 - i, false, true);
  qrSetModule(qr, 8, size - 8, true, true);

  const bits = [];
  codewords.forEach((value) => qrAppendBits(bits, value, 8));
  let bitIndex = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right--;
    for (let vert = 0; vert < size; vert++) {
      const y = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        if (qr.fixed[y][x]) continue;
        let dark = bitIndex < bits.length ? bits[bitIndex] : false;
        bitIndex++;
        if ((x + y) % 2 === 0) dark = !dark;
        qrSetModule(qr, x, y, dark, false);
      }
    }
    upward = !upward;
  }
  qrPlaceFormat(qr, 0);
  return qr;
}

function drawQRCodeToCanvas(text, canvas) {
  const qr = qrBuildMatrix(text);
  const logicalSize = 260;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = logicalSize * dpr;
  canvas.height = logicalSize * dpr;
  canvas.style.width = `${logicalSize}px`;
  canvas.style.height = `${logicalSize}px`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, logicalSize, logicalSize);
  const border = 4;
  const scale = Math.max(1, Math.floor(logicalSize / (qr.size + border * 2)));
  const offset =
    Math.floor((logicalSize - (qr.size + border * 2) * scale) / 2) +
    border * scale;
  ctx.fillStyle = "#0f172a";
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.modules[y][x])
        ctx.fillRect(offset + x * scale, offset + y * scale, scale, scale);
    }
  }
}

async function checkAppUpdate(options = {}) {
  const status = document.getElementById("updateCheckStatus");
  const repoURL =
    options.repoURL || webSettings.updateRepoUrl || DEFAULT_UPDATE_REPO_URL;
  // 版本检测默认与镜像并发竞速，谁先返回用谁；不绑定下载侧的 webSettings.githubProxyEnabled。
  const proxyEnabled = options.proxyEnabled ?? true;
  const proxyURL =
    options.proxyURL || webSettings.githubProxyUrl || DEFAULT_GITHUB_PROXY_URL;
  const params = new URLSearchParams({
    repo: repoURL,
    use_proxy: proxyEnabled ? "1" : "0",
    proxy: proxyURL,
  });

  if (status) {
    status.textContent = "正在检查...";
    status.className = "setting-inline-status";
  }
  try {
    const response = await fetch(
      `${API_ROOT}/app_update/check?${params.toString()}`,
    );
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload || payload.error) {
      throw new Error((payload && payload.error) || "检查更新失败");
    }
    if (status) {
      status.textContent = payload.update_available
        ? `发现新版本 v${payload.latest_version}`
        : `已是最新版本 v${payload.current_version}`;
      status.className = `setting-inline-status ${payload.update_available ? "success" : ""}`;
    }
    if (payload.update_available || options.showNoUpdate) {
      openUpdateModal(payload);
    }
    return payload;
  } catch (error) {
    if (status) {
      status.textContent = error.message || "检查更新失败";
      status.className = "setting-inline-status error";
    }
    if (!options.silent) {
      showToast("检查更新失败", error.message || "检查更新失败", "error");
    }
    return null;
  }
}

function maybeAutoCheckUpdate() {
  if (!webSettings.autoCheckUpdate) return;
  const key = "musicdl:update_checked_at";
  const now = Date.now();
  try {
    const last = Number(localStorage.getItem(key) || "0");
    if (Number.isFinite(last) && now - last < 6 * 60 * 60 * 1000) {
      return;
    }
    localStorage.setItem(key, String(now));
  } catch (_) {}
  checkAppUpdate({ silent: true });
}

function openUpdateModal(updateInfo = null) {
  const modal = document.getElementById("appUpdateModal");
  if (!modal) return;

  if (updateInfo) {
    modal.dataset.rawDownloadUrl =
      updateInfo.download_url || updateInfo.release_url || "";
    modal.dataset.downloadUrl =
      updateInfo.proxied_url ||
      updateInfo.download_url ||
      updateInfo.release_url ||
      "";
    modal.dataset.releaseUrl = updateInfo.release_url || "";
    const title = document.getElementById("appUpdateTitle");
    const summary = document.getElementById("appUpdateSummary");
    if (title) {
      title.textContent = `关于 go-music-dl v${updateInfo.current_version || "-"}`;
    }
    if (summary) {
      summary.textContent = `当前版本 v${updateInfo.current_version || "-"}，GitHub 最新版本 v${updateInfo.latest_version || "-"}`;
    }
  }

  modal.style.display = "flex";
}

async function openAboutAppModal() {
  const title = document.getElementById("appUpdateTitle");
  if (title) title.textContent = "关于 go-music-dl";
  const summary = document.getElementById("appUpdateSummary");
  if (summary) summary.textContent = "正在读取 GitHub 版本信息...";
  openUpdateModal();
  await checkAppUpdate({ showNoUpdate: true, silent: true });
}

function closeUpdateModal() {
  const modal = document.getElementById("appUpdateModal");
  if (modal) modal.style.display = "none";
}

// ==========================================
// 下载记录
// ==========================================

let downloadQueuePage = 1;
let downloadQueueLoading = false;
let downloadQueueLastPoll = 0;
let downloadQueueRenderKey = "";
let downloadQueueFilter = "";
let downloadManagerTab = "queue";

function createDownloadRequestID() {
  const cryptoAPI = globalThis.crypto;
  if (typeof cryptoAPI?.randomUUID === "function") return cryptoAPI.randomUUID();

  const bytes = new Uint8Array(16);
  if (typeof cryptoAPI?.getRandomValues === "function") {
    cryptoAPI.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

async function enqueueDownloadURLs(urls) {
  const songs = urls.map(raw => {
    const params = new URL(raw, window.location.href).searchParams;
    return Object.fromEntries(["id", "source", "name", "artist", "album", "cover", "extra", "quality"].map(key => [key, params.get(key) || ""]).concat([["embed", params.get("embed") === "1"]]));
  });
  const response = await fetch(`${API_ROOT}/api/downloads/queue`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
    body: JSON.stringify({ request_id: createDownloadRequestID(), songs }),
  });
  const data = await response.json();
  if (!response.ok || data.error) throw new Error(data.error || "加入队列失败");
  void loadDownloadQueue();
  return data;
}

async function switchDownloadManagerTab(tab) {
  downloadManagerTab = tab;
  document.getElementById("download-queue-panel").hidden = tab !== "queue";
  document.getElementById("download-history-panel").hidden = tab !== "history";
  document.querySelectorAll("[data-download-tab]").forEach(button => {
    button.setAttribute("aria-selected", String(button.dataset.downloadTab === tab));
  });
  if (tab === "queue") await loadDownloadQueue();
  else await loadDownloadRecordsPage(1);
}

async function loadDownloadQueue(page = downloadQueuePage) {
  if (downloadQueueLoading) return;
  downloadQueueLoading = true;
  downloadQueueLastPoll = Date.now();
  const list = document.getElementById("download-queue-list");
  const summary = document.getElementById("download-queue-summary");
  try {
    const params = new URLSearchParams({page: String(page), status: downloadQueueFilter});
    const response = await fetch(`${API_ROOT}/api/downloads/queue?${params}`, {cache:"no-store"});
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "读取队列失败");
    downloadQueuePage = data.page;
    const c = data.counts || {};
    const active = (c.waiting || 0) + (c.downloading || 0);
    const finished = (c.success || 0) + (c.skipped || 0) + (c.failed || 0) + (c.canceled || 0);
    const total = active + finished;
    setDownloadRecordsButtonState(active ? "downloading" : "idle");
    const badge = document.getElementById("download-queue-badge");
    if (badge) { badge.textContent = active > 999 ? "999+" : active; badge.hidden = !active; }
    if (summary) summary.innerHTML = `<div class="queue-overview"><strong>${finished}<small> / ${total} 已处理</small></strong><span>下载中 ${c.downloading || 0} · 等待 ${c.waiting || 0}</span></div><progress max="${total || 1}" value="${finished}" aria-label="队列总体进度"></progress><div class="queue-outcomes">成功 ${c.success || 0} · 跳过 ${c.skipped || 0} · 失败 ${c.failed || 0} · 已取消 ${c.canceled || 0}</div>`;
    const renderKey = JSON.stringify([data.page, downloadQueueFilter, data.tasks]);
    if (list && renderKey !== downloadQueueRenderKey) {
      downloadQueueRenderKey = renderKey;
      const labels = {waiting:"等待下载", downloading:"正在下载", success:"下载成功", skipped:"已下载，跳过", failed:"下载失败", canceled:"已取消"};
      list.innerHTML = (data.tasks || []).map(task => {
        // 本地文件已保存仍可能伴随 WebDAV 或元数据失败，不能显示无条件成功。
        const hasWarning = task.Status === "success" && !!String(task.Warning || "").trim();
        const statusClass = hasWarning ? "warning" : task.Status;
        const statusLabel = hasWarning ? "下载完成，有警告" : labels[task.Status] || "未知状态";
        const action = task.Status === "waiting" ? `<button type="button" class="btn-pill queue-secondary-action" onclick="downloadQueueAction(${task.ID},'cancel')">取消</button>` : ["failed","canceled"].includes(task.Status) ? `<button type="button" class="btn-pill queue-secondary-action" onclick="downloadQueueAction(${task.ID},'retry')">重试</button>` : "";
        const reveal = ["success","skipped"].includes(task.Status) ? `<button type="button" class="btn-pill queue-reveal-button" data-reveal-download-queue="${task.ID}" onclick="revealDownloadFile('queue',${task.ID})" title="打开文件目录" aria-label="打开文件目录：${escapeHtml(task.Name || "未知歌曲")}"><i class="fa-solid fa-folder-open" aria-hidden="true"></i><span class="download-action-label">打开文件目录</span></button>` : "";
        return `<article class="queue-task"><div class="queue-task-main"><strong>${escapeHtml(task.Name || "未知歌曲")}</strong><span>${escapeHtml(task.Artist || "未知歌手")} · ${escapeHtml(task.Source)}</span><small>${escapeHtml(task.Error || task.Warning || task.Path || task.Directory || "")}</small></div><div class="queue-task-action"><span class="queue-status queue-status-${escapeHtml(statusClass)}">${statusLabel}</span><div class="queue-task-buttons">${reveal}${action}<button type="button" class="queue-delete-button" onclick="removeDownloadQueueTask(${task.ID})" title="删除任务" aria-label="删除任务：${escapeHtml(task.Name || "未知歌曲")}"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button></div></div></article>`;
      }).join("") || '<div class="download-records-empty">暂无任务。选择歌曲后点击“批量下载”即可加入队列。</div>';
    }
    const pagination = document.getElementById("download-queue-pagination");
    if (pagination) pagination.innerHTML = renderUtilityModalPagination(data.page, Math.max(1,data.total_pages), "loadDownloadQueue");
    // Status changes may empty the last page of a filter. Move back on the next poll.
    if (data.page > Math.max(1,data.total_pages)) downloadQueuePage = Math.max(1,data.total_pages);
    const error = document.getElementById("download-queue-error");
    if (error) error.textContent = "";
  } catch (error) {
    const el = document.getElementById("download-queue-error");
    if (el) el.textContent = `队列暂不可读取：${error.message}。将自动重试，已保存任务不会被清空。`;
  } finally {
    downloadQueueLoading = false;
  }
}

async function downloadQueueAction(id, action) {
  try {
    const response = await fetch(`${API_ROOT}/api/downloads/queue/${id}/${action}`, {method:"POST", headers:{"X-Requested-With":"XMLHttpRequest"}});
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "操作失败");
    await loadDownloadQueue();
  } catch (error) { showToast("队列操作失败", error.message, "error", downloadNoticeDuration()); }
}

async function revealDownloadFile(kind, id) {
  const numericID = Number(id);
  if (!Number.isInteger(numericID) || numericID <= 0) return;
  const endpoints = {
    queue: `${API_ROOT}/api/downloads/queue/${numericID}/reveal`,
    record: `${API_ROOT}/api/downloads/records/${numericID}/reveal`,
  };
  const url = endpoints[kind];
  if (!url) return;

  const button = document.querySelector(`[data-reveal-download-${kind}="${numericID}"]`);
  if (button?.disabled) return;
  if (button) {
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: "{}",
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.error) {
      throw new Error(payload.error || "当前环境无法定位下载文件");
    }
    showToast("已在文件管理器中定位", payload.path || "下载文件", "success", 3500);
  } catch (error) {
    showToast(
      "无法打开文件目录",
      String(error?.message || error),
      "error",
      6000,
    );
  } finally {
    if (button) {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  }
}

async function removeDownloadQueueTask(id) {
  await deleteDownloadQueue(`${API_ROOT}/api/downloads/queue/${id}`);
}

async function clearDownloadQueue() {
  if (!(await confirmAppAction({title:"清空下载队列", message:"确定清空全部任务？等待任务将停止排队；正在下载的一首会完成写入。已下载文件和下载记录会保留。", confirmLabel:"清空队列", destructive:true}))) return;
  await deleteDownloadQueue(`${API_ROOT}/api/downloads/queue`);
}

async function deleteDownloadQueue(url) {
  try {
    const response = await fetch(url, {method:"DELETE", headers:{"X-Requested-With":"XMLHttpRequest"}});
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "删除失败");
    downloadQueuePage = 1;
    downloadQueueRenderKey = "";
    await loadDownloadQueue(1);
  } catch (error) { showToast("队列操作失败", error.message, "error", downloadNoticeDuration()); }
}

window.setInterval(() => {
  if (document.hidden) return;
  const modal = document.getElementById("downloadRecordsModal");
  if ((modal && modal.style.display === "flex" && downloadManagerTab === "queue") || Date.now() - downloadQueueLastPoll >= 10000) void loadDownloadQueue();
}, 2000);
document.addEventListener("DOMContentLoaded", () => { void loadDownloadQueue(); });

const DOWNLOAD_RECORDS_PAGE_SIZE = 20;
let activeDownloadRecordsPage = 1;

function renderUtilityModalPagination(page, totalPages, onPageChange) {
  if (totalPages <= 1) return "";
  return `<button type="button" class="utility-modal-page-button" onclick="${onPageChange}(${page - 1})" ${page <= 1 ? "disabled" : ""} aria-label="上一页"><i class="fa-solid fa-chevron-left"></i></button>
    <span class="utility-modal-page-status">第 ${page} / ${totalPages} 页</span>
    <button type="button" class="utility-modal-page-button" onclick="${onPageChange}(${page + 1})" ${page >= totalPages ? "disabled" : ""} aria-label="下一页"><i class="fa-solid fa-chevron-right"></i></button>${renderPageJump(page, totalPages, onPageChange)}`;
}

async function openDownloadRecordsModal() {
  const modal = document.getElementById("downloadRecordsModal");
  if (!modal) return;
  setDownloadRecordsButtonState("idle");
  modal.style.display = "flex";

  await switchDownloadManagerTab("queue");
}

function setDownloadRecordsButtonState(state = "idle") {
  const button = document.getElementById("download-records-button");
  if (!button) return;

  const downloading = state === "downloading";
  const updated = state === "updated";
  button.classList.toggle("is-downloading", downloading);
  button.classList.toggle("has-download-updates", updated);

  const label = downloading
    ? "下载管理，队列执行中"
    : updated
      ? "下载管理，有新的下载结果"
      : "下载管理";
  button.title = label;
  button.setAttribute("aria-label", label);
}

async function refreshOpenDownloadRecords() {
  const modal = document.getElementById("downloadRecordsModal");
  if (!modal || modal.style.display !== "flex") return false;
  await loadDownloadRecordsPage(1);
  return true;
}

async function loadDownloadRecordsPage(page = 1) {
  const countEl = document.getElementById("download-records-count");
  const listEl = document.getElementById("download-records-list");
  const paginationEl = document.getElementById("download-records-pagination");
  if (countEl) countEl.textContent = "加载中...";
  if (listEl) listEl.innerHTML = "";
  if (paginationEl) paginationEl.innerHTML = "";

  const params = new URLSearchParams({
    page: String(Math.max(1, parsePositiveInt(page, 1))),
    page_size: String(DOWNLOAD_RECORDS_PAGE_SIZE),
  });

  try {
    const resp = await fetch(`${API_ROOT}/api/downloads/records?${params}`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const records = data.records || [];
    activeDownloadRecordsPage = Math.max(1, parsePositiveInt(data.page, 1));
    const total = Math.max(0, parsePositiveInt(data.total, 0));
    const totalPages = Math.max(1, parsePositiveInt(data.total_pages, 1));

    if (countEl) {
      const success = records.filter(r => r.Status === "success").length;
      const skipped = records.filter(r => r.Status === "skipped").length;
      const failed = records.filter(r => r.Status === "failed").length;
      countEl.textContent = `共 ${total} 条  ·  本页成功 ${success}  ·  跳过 ${skipped}  ·  失败 ${failed}`;
    }

    if (records.length === 0) {
      if (listEl) listEl.innerHTML = '<div class="download-records-empty"><div><i class="fa-solid fa-download"></i><br>暂无下载记录</div></div>';
      return;
    }

    let html = `<table class="download-records-table">
      <thead><tr>
        <th>歌曲</th>
        <th>歌手</th>
        <th>来源</th>
        <th>状态</th>
        <th>时间</th>
        <th class="download-record-actions-col">操作</th>
      </tr></thead><tbody>`;

    for (const r of records) {
      const status = r.Status === "success"
        ? { className: "is-success", icon: "fa-check", label: "成功" }
        : r.Status === "skipped"
          ? { className: "is-skipped", icon: "fa-forward", label: "跳过" }
          : { className: "is-failed", icon: "fa-xmark", label: "失败" };
      const errHint = r.Error ? ` title="${escapeHtml(r.Error)}"` : "";
      const time = r.CreatedAt ? new Date(r.CreatedAt).toLocaleString() : "";
      const reveal = ["success","skipped"].includes(r.Status)
        ? `<button type="button" class="download-record-reveal" data-reveal-download-record="${r.ID}" onclick="revealDownloadFile('record',${r.ID})" title="打开文件目录" aria-label="打开文件目录：${escapeHtml(r.Name || "")}"><i class="fa-solid fa-folder-open" aria-hidden="true"></i><span class="download-action-label">打开文件目录</span></button>`
        : '<span class="download-record-unavailable" title="没有可定位的下载文件">-</span>';
      html += `<tr${errHint}>
        <td><div class="download-record-name" title="${escapeHtml(r.Name || "")}">${escapeHtml(r.Name || "")}</div></td>
        <td><div class="download-record-artist" title="${escapeHtml(r.Artist || "")}">${escapeHtml(r.Artist || "")}</div></td>
        <td><span class="download-record-source" title="${escapeHtml(r.Source || "")}">${escapeHtml(r.Source || "")}</span></td>
        <td><span class="download-record-status ${status.className}"><i class="fa-solid ${status.icon}"></i>${status.label}</span></td>
        <td class="download-record-time" title="${escapeHtml(time)}">${escapeHtml(time)}</td>
        <td class="download-record-actions-col">${reveal}</td>
      </tr>`;
    }

    html += "</tbody></table>";
    if (listEl) listEl.innerHTML = html;
    if (paginationEl) {
      paginationEl.innerHTML = renderUtilityModalPagination(
        activeDownloadRecordsPage,
        totalPages,
        "loadDownloadRecordsPage",
      );
    }
  } catch (err) {
    if (countEl) countEl.textContent = "加载失败";
    if (listEl) listEl.innerHTML = `<div class="download-records-error">加载失败: ${escapeHtml(err.message)}</div>`;
  }
}

function closeDownloadRecordsModal() {
  const modal = document.getElementById("downloadRecordsModal");
  if (modal) modal.style.display = "none";
}

async function clearDownloadRecords() {
  if (!confirm("确定清空所有下载记录？此操作不可撤销。")) return;

  try {
    const resp = await fetch(`${API_ROOT}/api/downloads/records`, { method: "DELETE" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const countEl = document.getElementById("download-records-count");
    const listEl = document.getElementById("download-records-list");
    const paginationEl = document.getElementById("download-records-pagination");
    if (countEl) countEl.textContent = "已清空";
    if (listEl) listEl.innerHTML = '<div class="download-records-empty"><div><i class="fa-solid fa-download"></i><br>暂无下载记录</div></div>';
    if (paginationEl) paginationEl.innerHTML = "";
    activeDownloadRecordsPage = 1;
  } catch (err) {
    alert("清空失败: " + err.message);
  }
}

function escapeHtml(str) {  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Native desktop selection returns an absolute path usable by the local server.
async function pickDownloadFolder() {
  const input = document.getElementById("setting-download-dir");
  if (!input) return;
  try {
    if (typeof window.musicDlPickDownloadFolder !== "function") {
      input.focus();
      showToast("自定义下载目录", "当前浏览器无法获取服务器上的完整目录，请粘贴或输入目录路径。", "info");
      return;
    }
    const path = await window.musicDlPickDownloadFolder();
    if (!path) return;
    input.value = path;
    syncDownloadDirPresetFromInput();
    input.dispatchEvent(new Event("input", {bubbles:true}));
    input.focus();
  } catch (err) {
    showToast("选择目录失败", String(err.message || err), "error");
  }
}

let openDownloadDirectoryInFlight = false;

async function openDownloadDirectory() {
  if (openDownloadDirectoryInFlight) return;
  openDownloadDirectoryInFlight = true;
  const buttons = Array.from(
    document.querySelectorAll('[onclick="openDownloadDirectory()"]'),
  );
  buttons.forEach((button) => {
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
  });
  showToast("正在打开下载目录", "正在请求本机打开下载文件夹", "info", 1800);
  try {
    const response = await fetch(`${API_ROOT}/open_download_dir`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: "{}",
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || "当前环境无法打开下载目录");
    }
    showToast(
      "已打开下载目录",
      payload.path || webSettings.downloadDir,
      "success",
      4000,
    );
  } catch (error) {
    showToast(
      "无法打开下载目录",
      String(error?.message || error),
      "error",
      6000,
    );
  } finally {
    openDownloadDirectoryInFlight = false;
    buttons.forEach((button) => {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    });
  }
}

function proxiedGithubURL(rawURL, proxyURL, enabled) {
  if (!enabled || !rawURL || !rawURL.startsWith("https://github.com/")) {
    return rawURL;
  }
  return `${(proxyURL || "").replace(/\/$/, "")}/${rawURL}`;
}

function desktopExternalOpenCallback() {
  try {
    if (
      typeof globalThis !== "undefined" &&
      globalThis.callback &&
      typeof globalThis.callback.musicDlOpenDownload === "function"
    ) {
      return globalThis.callback.musicDlOpenDownload;
    }
  } catch (_) {}
  return null;
}

function openClientExternalURL(url, popup = null) {
  const callback = desktopExternalOpenCallback();
  if (callback) {
    callback(url);
    if (popup && !popup.closed) {
      popup.close();
    }
    return true;
  }

  if (popup && !popup.closed) {
    try {
      popup.opener = null;
    } catch (_) {}
    popup.location.href = url;
    return true;
  }

  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (opened) {
    return true;
  }

  window.location.href = url;
  return false;
}

async function openLatestUpdatePage(target = "download") {
  const modal = document.getElementById("appUpdateModal");
  const repoURL = webSettings.updateRepoUrl || DEFAULT_UPDATE_REPO_URL;
  const proxyEnabled = !!webSettings.githubProxyEnabled;
  const proxyURL = webSettings.githubProxyUrl || DEFAULT_GITHUB_PROXY_URL;
  const callback = desktopExternalOpenCallback();
  const popup = callback ? null : window.open("about:blank", "_blank");

  let downloadURL = modal?.dataset.rawDownloadUrl || "";
  let releaseURL = modal?.dataset.releaseUrl || "";
  if (!downloadURL || !releaseURL) {
    const payload = await checkAppUpdate({
      repoURL,
      proxyEnabled,
      proxyURL,
      showNoUpdate: true,
      silent: true,
    });
    if (payload) {
      downloadURL = payload.download_url || payload.release_url || downloadURL;
      releaseURL = payload.release_url || releaseURL;
      if (modal) {
        modal.dataset.rawDownloadUrl = downloadURL;
        modal.dataset.releaseUrl = releaseURL;
      }
    }
  }

  let url =
    target === "release"
      ? releaseURL || downloadURL
      : downloadURL || releaseURL;
  if (!url) {
    if (popup && !popup.closed) {
      popup.close();
    }
    showToast("无法打开下载页", "没有可用的 GitHub 链接", "error");
    return;
  }
  url = proxiedGithubURL(url, proxyURL, proxyEnabled);
  openClientExternalURL(url, popup);
}

let systemConfigLoadSequence = 0;
let systemConfigLoadController = null;

function setSystemConfigLoading(loading, loadingText = "正在加载设置...") {
  const modal = document.getElementById("cookieModal");
  const saveButton = document.getElementById("settings-save-button");
  if (modal) {
    modal.setAttribute("aria-busy", String(loading));
  }
  if (!saveButton) return;
  saveButton.disabled = loading;
  saveButton.setAttribute("aria-busy", String(loading));
  saveButton.textContent = loading ? loadingText : "保存设置";
}

function syncSavedCookieBaselines(cookies = {}) {
  document.querySelectorAll('input[id^="cookie-"]').forEach((input) => {
    const source = String(input.id || "").replace(/^cookie-/, "");
    const value = Object.prototype.hasOwnProperty.call(cookies, source)
      ? String(cookies[source] ?? "")
      : "";
    input.value = value;
    input.dataset.savedCookie = value;
  });
}

function changedCookieAudioQualitySources(cookies = {}) {
  const changed = new Set();
  document.querySelectorAll('input[id^="cookie-"]').forEach((input) => {
    const source = String(input.id || "")
      .replace(/^cookie-/, "")
      .trim()
      .toLowerCase();
    const value = String(cookies[source] ?? "");
    const savedValue = String(input.dataset.savedCookie ?? "");
    if (source && value.trim() && value !== savedValue) {
      changed.add(source);
    }
  });
  return [...changed];
}

function closeSystemConfig() {
  systemConfigLoadController?.abort();
  systemConfigLoadController = null;
  systemConfigLoadSequence++;
  endAppearancePreview();
  const modal = document.getElementById("cookieModal");
  if (modal) modal.style.display = "none";
  setSystemConfigLoading(false);
}

async function openSystemConfig(initialTab = "general") {
  const modal = document.getElementById("cookieModal");
  const requestSequence = ++systemConfigLoadSequence;
  systemConfigLoadController?.abort();
  const controller = new AbortController();
  systemConfigLoadController = controller;

  // Open from the cached settings immediately. Auto source switching can keep
  // the same-origin request slots busy, but it must not delay this dialog.
  if (modal) modal.style.display = "flex";
  beginAppearancePreview(webSettings);
  bindSettingsTabs();
  setSettingsTab(initialTab);
  setSystemConfigLoading(true);

  try {
    const [cookiesResponse, settingsResponse] = await Promise.all([
      fetch(API_ROOT + "/cookies", {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }),
      fetch(API_ROOT + "/settings", { signal: controller.signal }),
    ]);
    const cookies = await cookiesResponse.json().catch(() => null);
    const settings = await settingsResponse.json().catch(() => null);
    if (requestSequence !== systemConfigLoadSequence) return;
    if (!cookiesResponse.ok || !settingsResponse.ok) {
      throw new Error("加载系统配置失败");
    }
    applyWebSettings(settings);
    beginAppearancePreview(webSettings);
    syncSavedCookieBaselines(cookies || {});
    bindSettingsTabs();
  } catch (error) {
    if (
      requestSequence !== systemConfigLoadSequence ||
      error?.name === "AbortError"
    ) {
      return;
    }
    closeSystemConfig();
    showToast("系统配置加载失败", error.message || "请稍后重试", "error");
  } finally {
    if (requestSequence === systemConfigLoadSequence) {
      systemConfigLoadController = null;
      setSystemConfigLoading(false);
    }
  }
}

function openCookieModal() {
  openSystemConfig();
}

async function saveCookies() {
  const webPageSizeInput = document.getElementById("setting-web-page-size");
  const cliPageSizeInput = document.getElementById("setting-cli-page-size");
  const previousSearchFilters = {
    filterVersionKeywords: webSettings.filterVersionKeywords,
    versionFilterKeywords: webSettings.versionFilterKeywords,
    filterShortTracks: webSettings.filterShortTracks,
  };

  let nextSettings;
  try {
    nextSettings = normalizeWebSettings({
      embedDownload: !!document.getElementById("setting-embed-download")
        ?.checked,
      downloadLyricsToLocal: !!document.getElementById(
        "setting-download-lyrics-to-local",
      )?.checked,
      downloadDir: document.getElementById("setting-download-dir")?.value || "",
      downloadFilenameTemplate:
        document.getElementById("setting-download-filename-template")?.value ||
        "",
      downloadTipDuration: parsePositiveInt(
        document.getElementById("setting-download-tip-duration")?.value,
        DEFAULT_DOWNLOAD_TIP_DURATION,
      ),
      defaultAudioQuality: normalizeAudioQuality(webSettings.defaultAudioQuality),
      audioQualityDefaults: readAudioQualityDefaultsFromForm(),
      webdavEnabled: !!document.getElementById("setting-webdav-enabled")
        ?.checked,
      webdavUrl: document.getElementById("setting-webdav-url")?.value || "",
      webdavUsername:
        document.getElementById("setting-webdav-username")?.value || "",
      webdavPassword:
        document.getElementById("setting-webdav-password")?.value || "",
      webdavDir: document.getElementById("setting-webdav-dir")?.value || "",
      webPageSize: parsePositiveInt(
        webPageSizeInput?.value,
        DEFAULT_WEB_PAGE_SIZE,
      ),
      cliPageSize: parsePositiveInt(
        cliPageSizeInput?.value,
        DEFAULT_CLI_PAGE_SIZE,
      ),
      autoCheckUpdate: webSettings.autoCheckUpdate,
      autoSwitchInvalidSources: !!document.getElementById(
        "setting-auto-switch-invalid-sources",
      )?.checked,
      filterVersionKeywords: !!document.getElementById(
        "setting-filter-version-keywords",
      )?.checked,
      versionFilterKeywords:
        document.getElementById("setting-version-filter-keywords")?.value ||
        "Live, Remix, Demo",
      filterShortTracks: !!document.getElementById(
        "setting-filter-short-tracks",
      )?.checked,
      normalizeChineseVariants: !!document.getElementById(
        "setting-normalize-chinese-variants",
      )?.checked,
      updateRepoUrl: webSettings.updateRepoUrl || DEFAULT_UPDATE_REPO_URL,
      githubProxyEnabled: !!webSettings.githubProxyEnabled,
      githubProxyUrl: webSettings.githubProxyUrl || DEFAULT_GITHUB_PROXY_URL,
      themeMode: normalizeThemeMode(
        document.getElementById("setting-theme-mode")?.value,
      ),
      accentColor: normalizeWebColor(
        document.getElementById("setting-accent-color")?.value,
        DEFAULT_ACCENT_COLOR,
      ),
    });
  } catch (error) {
    alert(error.message || "设置保存失败");
    return;
  }

  const data = {};
  document.querySelectorAll('input[id^="cookie-"]').forEach((input) => {
    data[input.id.replace("cookie-", "")] = input.value;
  });
  const changedCookieSources = changedCookieAudioQualitySources(data);
  let upgradedSourceLabels = [];

  setSystemConfigLoading(true, "正在探测可用音质...");
  try {
    const [cookiesResponse, settingsResponse] = await (async () => {
      const cookiesResponse = await fetch(API_ROOT + "/cookies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });
      const cookiesPayload = await cookiesResponse.json().catch(() => null);
      if (!cookiesResponse.ok) {
        throw new Error(cookiesPayload?.error || "保存 Cookie 失败，请稍后重试");
      }

      const qualityResponse = await fetch(API_ROOT + "/settings", {
        headers: {Accept: "application/json"},
      });
      const qualityPayload = await qualityResponse.json().catch(() => null);
      if (!qualityResponse.ok) {
        throw new Error(qualityPayload?.error || "读取可用音质失败");
      }
      applyAudioQualityRuntimeOptions(qualityPayload);
      const defaultsBeforeUpgrade = normalizeAudioQualityDefaults(
        nextSettings.audioQualityDefaults,
      );
      nextSettings.audioQualityDefaults =
        applyHighestAvailableAudioQualityDefaults(
          nextSettings.audioQualityDefaults,
          changedCookieSources,
        );
      nextSettings.audioQualityDefaults = populateAudioQualityDefaults(
        nextSettings.audioQualityDefaults,
      );
      const defaultsAfterUpgrade = normalizeAudioQualityDefaults(
        nextSettings.audioQualityDefaults,
      );
      upgradedSourceLabels = changedCookieSources
        .filter(
          (source) =>
            defaultsBeforeUpgrade[source] !== defaultsAfterUpgrade[source],
        )
        .map((source) => AUDIO_QUALITY_SOURCE_LABELS[source] || source);
      nextSettings = normalizeWebSettings(nextSettings);

      const settingsResponse = await fetch(API_ROOT + "/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(nextSettings),
      });
      return [cookiesResponse, settingsResponse];
    })();
    const cookiesPayload = await cookiesResponse.json().catch(() => null);
    const savedSettings = await settingsResponse.json().catch(() => null);
    if (!cookiesResponse.ok || !settingsResponse.ok) {
      throw new Error(
        savedSettings?.error || cookiesPayload?.error || "保存失败，请稍后重试",
      );
    }
    applyWebSettings(savedSettings || nextSettings);
    const filtersChanged =
      previousSearchFilters.filterVersionKeywords !==
        webSettings.filterVersionKeywords ||
      previousSearchFilters.versionFilterKeywords !==
        webSettings.versionFilterKeywords ||
      previousSearchFilters.filterShortTracks !==
        webSettings.filterShortTracks;
    if (filtersChanged && document.querySelector(".container")) {
      await refreshCurrentPageContent({ scroll: false });
    }
    syncSavedCookieBaselines(data);
    showToast(
      "设置已保存",
      upgradedSourceLabels.length
        ? `已把 ${upgradedSourceLabels.join("、")} 的默认音质上调到当前可用最高档位。`
        : "Cookie 与设置已保存。",
      "success",
      5000,
    );
  } catch (error) {
    showToast(
      "保存失败",
      error.message || "保存失败，请稍后重试",
      "error",
      6000,
    );
  } finally {
    setSystemConfigLoading(false);
  }
}

window.addEventListener("scroll", () => {
  const topBtn = document.getElementById("back-to-top");
  if (topBtn) {
    if (window.scrollY > 300) {
      topBtn.classList.add("show");
    } else {
      topBtn.classList.remove("show");
    }
  }
});

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==========================================
// 浮动翻页键
// ==========================================

function updateFloatPageNav() {
  const numEl = document.getElementById("float-page-num");
  if (!numEl) return;

  const { current } = getRenderedSearchPageInfo();
  setFloatPageNumber(numEl, current);
}

function setFloatPageNumber(element, page) {
  if (element.tagName === "INPUT") {
    element.value = String(page);
  } else {
    element.textContent = String(page);
  }
}

function getRenderedSearchPageInfo() {
  const fallback = parseInt(new URLSearchParams(window.location.search).get("page"), 10) || 1;
  const summary = document.querySelector(".page-summary");
  const match = summary ? summary.textContent.match(/(\d+)\s*\/\s*(\d+)/) : null;
  if (!match) return { current: fallback, total: null };
  return {
    current: parseInt(match[1], 10) || fallback,
    total: parseInt(match[2], 10) || null,
  };
}

function floatPageUp() {
  const { current } = getRenderedSearchPageInfo();
  if (current > 1) goToPage(current - 1);
}

function floatPageDown() {
  const { current, total } = getRenderedSearchPageInfo();
  if (total && current < total) goToPage(current + 1);
}

// 点击页数 → 输入框 → Enter/blur 跳转
function floatPageNumClick() {
  const numEl = document.getElementById("float-page-num");
  if (!numEl) return;
  if (!getRenderedSearchPageInfo().total) {
    return;
  }
  const currentVal = numEl.textContent.trim();
  // 如果已经是输入框则忽略
  if (numEl.tagName === "INPUT") return;

  const input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.value = currentVal;
  input.className = numEl.className;
  input.id = numEl.id;
  input.style.width = "40px";
  input.style.height = "28px";
  input.style.textAlign = "center";
  input.style.fontSize = "13px";
  input.style.fontWeight = "700";
  input.style.color = webSettings.accentColor;
  input.style.border = `2px solid ${webSettings.accentColor}`;
  input.style.borderRadius = "6px";
  input.style.outline = "none";
  input.style.background = "white";

  let submitted = false;
  const restore = () => {
    if (input.parentNode) input.parentNode.replaceChild(numEl, input);
  };
  const jump = () => {
    if (submitted) return;
    submitted = true;
    const val = parseInt(input.value, 10);
    restore();
    if (Number.isFinite(val) && val > 0) goToPage(val);
  };

  input.onkeydown = function(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      jump();
    }
    if (e.key === "Escape") {
      submitted = true;
      restore();
    }
  };
  input.onblur = jump;

  numEl.parentNode.replaceChild(input, numEl);
  input.focus();
  input.select();
}

function formatDuration(seconds) {
  const s = Number(seconds || 0);
  if (!s || s <= 0) return "-";
  const min = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}

function containsEastAsianChar(value) {
  return /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af]/.test(
    String(value || ""),
  );
}

function trimArtistToken(value) {
  return String(value || "")
    .trim()
    .replace(/^[-_·|\\/,，、；;&\s]+|[-_·|\\/,，、；;&\s]+$/g, "")
    .trim();
}

function splitArtistTokens(artist) {
  const rawArtist = String(artist || "").trim();
  if (!rawArtist) return [];

  let normalized = rawArtist.replace(
    /\s+(feat(?:uring)?\.?|ft\.?|with|x)\s+/gi,
    "|",
  );
  normalized = normalized.replace(/[、，；;]/g, "|");

  if (containsEastAsianChar(rawArtist)) {
    normalized = normalized.replace(/[\/&]/g, "|");
  } else {
    normalized = normalized.replace(/\s+(?:\/|&|\+)\s+/g, "|");
  }

  const tokens = [];
  const seen = new Set();
  normalized.split("|").forEach((item) => {
    const token = trimArtistToken(item);
    const key = token.toLowerCase().replace(/\s+/g, " ").trim();
    if (!key || seen.has(key)) return;
    seen.add(key);
    tokens.push(token);
  });

  return tokens.length > 0 ? tokens : [rawArtist];
}

function buildArtistSearchURL(source, artist) {
  const params = new URLSearchParams({
    q: String(artist || ""),
    type: "song",
    exact_artist: String(artist || ""),
    sources: String(source || ""),
  });
  return `${API_ROOT}/search?${params.toString()}`;
}

function buildAlbumDetailURL(source, albumId) {
  const params = new URLSearchParams({
    id: String(albumId || ""),
    source: String(source || ""),
  });
  return `${API_ROOT}/album?${params.toString()}`;
}

function buildAlbumJumpURL(source, album, artist) {
  const params = new URLSearchParams({
    name: String(album || ""),
    artist: String(artist || ""),
    source: String(source || ""),
  });
  return `${API_ROOT}/album_jump?${params.toString()}`;
}

function getSongAlbumId(song) {
  if (song && song.album_id) return String(song.album_id);
  if (song && song.albumId) return String(song.albumId);
  if (
    song &&
    song.extra &&
    typeof song.extra === "object" &&
    song.extra.album_id
  ) {
    return String(song.extra.album_id);
  }
  return "";
}

function renderArtistLineHTML(song) {
  const artists = splitArtistTokens(song.artist || "");
  const parts = ['<i class="fa-regular fa-user artist-icon"></i>'];

  if (artists.length > 0) {
    artists.forEach((artist, index) => {
      if (index > 0) {
        parts.push('<span class="meta-separator">/</span>');
      }
      parts.push(
        `<a href="${buildArtistSearchURL(song.source, artist)}" class="meta-link artist-link">${escapeHTML(artist)}</a>`,
      );
    });
  } else {
    parts.push("<span>-</span>");
  }

  if (song.album) {
    const albumId = getSongAlbumId(song);
    parts.push('<span class="meta-separator">&middot;</span>');
    const href = albumId
      ? buildAlbumDetailURL(song.source, albumId)
      : buildAlbumJumpURL(song.source, song.album, song.artist || "");
    parts.push(
      `<a href="${href}" class="meta-link album-link">${escapeHTML(song.album)}</a>`,
    );
  }

  return parts.join("");
}

function updateCardWithSong(card, song, options = {}) {
  if (!card || !song) return;
  const shouldInspect = options.inspect !== false;
  delete card.dataset.previewOnly;

  card.dataset.id = song.id;
  card.dataset.source = song.source;
  card.dataset.albumId = getSongAlbumId(song);
  card.dataset.album = song.album || "";
  card.dataset.duration = song.duration || 0;
  card.dataset.sortDuration = String(parsePositiveInt(song.duration, 0));
  card.dataset.name = song.name || card.dataset.name;
  card.dataset.artist = song.artist || card.dataset.artist;
  card.dataset.cover = song.cover || "";
  card.dataset.extra = serializeSongExtra(song.extra);

  const titleEl = card.querySelector(".song-info h3");
  if (titleEl) {
    if (song.link) {
      titleEl.innerHTML = `<a href="${song.link}" target="_blank" class="song-title-link" title="打开原始链接">${song.name || ""}</a>`;
    } else {
      titleEl.textContent = song.name || "";
    }
  }

  const artistLine = card.querySelector(".artist-line");
  if (artistLine) {
    artistLine.innerHTML = renderArtistLineHTML(song);
  }

  const sourceTag = card.querySelector(".tag-src, .tag-local");
  if (sourceTag) {
    sourceTag.textContent = song.source;
    sourceTag.classList.remove("tag-local");
    sourceTag.classList.add("tag-src");
  }

  const durationTag = card.querySelector(".tag-duration");
  if (durationTag) {
    durationTag.textContent = formatDuration(song.duration);
  }

  const coverWrap = card.querySelector(".cover-wrapper");
  if (coverWrap) {
    let imgEl = coverWrap.querySelector("img");
    if (!imgEl) {
      imgEl = document.createElement("img");
      coverWrap.innerHTML = "";
      coverWrap.appendChild(imgEl);
    }
    imgEl.src = song.cover || "https://via.placeholder.com/150?text=Music";
    imgEl.alt = song.name || "";
  }

  const dl = card.querySelector(".btn-download");
  if (dl) {
    dl.href = buildDownloadURL(
      song.id,
      song.source,
      song.name,
      song.artist,
      song.album || "",
      song.cover || "",
      card.dataset.extra || "",
    );
    dl.id = `dl-${song.id}`;
    dl.title = "保存到本地目录";
  }

  const browserDl = card.querySelector(".btn-browser-download");
  if (browserDl) {
    browserDl.href = buildBrowserDownloadURL(
      song.id,
      song.source,
      song.name,
      song.artist,
      song.album || "",
      song.cover || "",
      card.dataset.extra || "",
    );
    browserDl.id = `browser-dl-${song.id}`;
    browserDl.title = "浏览器下载";
  }

  const lrc = card.querySelector(".btn-lyric");
  if (lrc) {
    lrc.href = lyricURLsForSong(song).download;
    lrc.id = `lrc-${song.id}`;
  }

  const coverBtn = card.querySelector(".btn-cover");
  if (coverBtn) {
    coverBtn.href = buildCoverDownloadURL(song);
  }

  const sizeTag = card.querySelector('[id^="size-"]');
  if (sizeTag) {
    sizeTag.id = `size-${song.id}`;
    sizeTag.className = "tag tag-loading";
    sizeTag.innerHTML = '<i class="fa fa-spinner fa-spin"></i>';
  }
  const bitrateTag = card.querySelector('[id^="bitrate-"]');
  if (bitrateTag) {
    bitrateTag.id = `bitrate-${song.id}`;
    bitrateTag.className = "tag tag-loading";
    bitrateTag.innerHTML = '<i class="fa fa-circle-notch fa-spin"></i>';
  }

  if (shouldInspect) {
    queueInspectSong(card);
  }
}

function switchSource(btn, options = {}) {
  const card = btn.closest(".song-card");
  if (!card) return Promise.resolve(false);

  const ds = card.dataset;
  const name = ds.name || "";
  const artist = ds.artist || "";
  const source = ds.source || "";
  if (!name || !source) return Promise.resolve(false);

  btn.disabled = true;
  btn.style.opacity = "0.6";

  const duration = ds.duration || "";
  const url = `${API_ROOT}/switch_source?name=${encodeURIComponent(name)}&artist=${encodeURIComponent(artist)}&source=${encodeURIComponent(source)}&duration=${encodeURIComponent(duration)}`;
  return fetch(url)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((song) => {
      updateCardWithSong(card, song);
      clearSongCardSelection(card, { deferToolbar: !!options.deferToolbar });
      return true;
    })
    .catch(() => {
      if (!options.silent) {
        alert("换源失败，请稍后重试");
      }
      return false;
    })
    .finally(() => {
      btn.disabled = false;
      btn.style.opacity = "1";
    });
}

let isBatchMode = false;
let autoSwitchInvalidTimer = 0;
let autoSwitchInvalidInProgress = false;
let autoSwitchInvalidPending = false;
let autoSwitchInvalidLastKey = "";

function clearAutoSwitchInvalidTimer() {
  if (autoSwitchInvalidTimer) {
    window.clearTimeout(autoSwitchInvalidTimer);
    autoSwitchInvalidTimer = 0;
  }
  autoSwitchInvalidPending = false;
}

function resetAutoSwitchInvalidState() {
  clearAutoSwitchInvalidTimer();
  autoSwitchInvalidInProgress = false;
  autoSwitchInvalidLastKey = "";
}

function isAutoSwitchInvalidSourcesEnabled() {
  return webSettings.autoSwitchInvalidSources !== false;
}

function getInvalidSongCards(root = document) {
  const seen = new Set();
  const cards = [];
  root.querySelectorAll(".song-card").forEach((card) => {
    const hasInvalidTag = !!card.querySelector(".tag-fail");
    const hasRetryableInspection =
      card.dataset.autoSwitchRetryable === "1";
    if (
      (!hasInvalidTag && !hasRetryableInspection) ||
      seen.has(card) ||
      card.dataset.previewOnly === "1"
    )
      return;
    if (card.dataset.autoSwitchInvalidAttempted === "1" && root === document)
      return;
    seen.add(card);
    cards.push(card);
  });
  return cards;
}

function getManualInvalidSongCards(root = document) {
  const seen = new Set();
  const cards = [];
  root.querySelectorAll(".tag-fail").forEach((tag) => {
    const card = tag.closest(".song-card");
    if (!card || seen.has(card)) return;
    seen.add(card);
    cards.push(card);
  });
  return cards;
}

function invalidSongCardsKey(cards) {
  return cards
    .map((card) => `${card.dataset.source || ""}:${card.dataset.id || ""}`)
    .sort()
    .join("|");
}

function clearSongCardSelection(card, options = {}) {
  if (!card) return false;
  const cb = card.querySelector(".song-checkbox");
  if (!cb || !cb.checked) return false;
  cb.checked = false;
  card.classList.remove("selected");
  if (!options.deferToolbar) {
    updateBatchToolbar();
  }
  return true;
}

function selectInvalidSongCards(options = {}) {
  const invalidCards = Array.isArray(options.cards)
    ? options.cards
    : getManualInvalidSongCards();
  if (invalidCards.length === 0) {
    if (!options.silent) {
      alert("当前列表中没有检测到无效歌曲");
    }
    return 0;
  }

  let changed = 0;
  const invalidSet = new Set(invalidCards);
  document.querySelectorAll(".song-checkbox").forEach((checkbox) => {
    const card = checkbox.closest(".song-card");
    const shouldCheck = invalidSet.has(card);
    if (!shouldCheck && options.clearExisting !== false) {
      if (checkbox.checked) {
        checkbox.checked = false;
        changed++;
      }
      return;
    }
    if (!shouldCheck) return;
    if (!checkbox.checked) {
      checkbox.checked = true;
      changed++;
    }
  });

  updateBatchToolbar();
  if (!options.silent && changed === 0) {
    alert("无效歌曲已全部选中");
  }
  return invalidCards.length;
}

function scheduleAutoSwitchInvalidSources(
  delay = AUTO_SWITCH_INVALID_DELAY_MS,
) {
  if (!isAutoSwitchInvalidSourcesEnabled()) return;
  if (autoSwitchInvalidInProgress) {
    autoSwitchInvalidPending = true;
    return;
  }
  if (autoSwitchInvalidTimer) return;
  autoSwitchInvalidTimer = window.setTimeout(
    () => {
      autoSwitchInvalidTimer = 0;
      autoSwitchInvalidSources();
    },
    Math.max(0, delay),
  );
}

async function autoSwitchInvalidSources() {
  if (!isAutoSwitchInvalidSourcesEnabled()) return false;
  if (autoSwitchInvalidInProgress) {
    autoSwitchInvalidPending = true;
    return false;
  }
  const invalidCards = getInvalidSongCards();
  if (invalidCards.length === 0) return false;

  const key = invalidSongCardsKey(invalidCards);
  if (key && key === autoSwitchInvalidLastKey) return false;
  autoSwitchInvalidLastKey = key;
  invalidCards.forEach((card) => {
    card.dataset.autoSwitchInvalidAttempted = "1";
  });

  selectInvalidSongCards({ silent: true, cards: invalidCards });
  autoSwitchInvalidInProgress = true;
  showToast(
    "自动换源",
    `检测到 ${invalidCards.length} 首无效歌曲，正在批量换源`,
    "info",
    3500,
  );
  try {
    await batchSwitchSource({
      skipConfirm: true,
      silent: true,
      auto: true,
      cards: invalidCards,
    });
    return true;
  } finally {
    autoSwitchInvalidInProgress = false;
    if (autoSwitchInvalidPending) {
      autoSwitchInvalidPending = false;
      scheduleAutoSwitchInvalidSources();
    }
  }
}

function toggleBatchMode() {
  isBatchMode = !isBatchMode;
  document.body.classList.toggle("batch-mode", isBatchMode);
  const btn = document.getElementById("btn-batch-toggle");
  const toolbar = document.getElementById("batch-toolbar");

  if (!btn || !toolbar) return;

  if (isBatchMode) {
    btn.innerHTML = '<i class="fa-solid fa-xmark"></i> 退出批量';
    btn.classList.add("is-active");
    btn.setAttribute("aria-pressed", "true");
    toolbar.classList.add("active");
  } else {
    btn.innerHTML = '<i class="fa-solid fa-list-check"></i> 批量操作';
    btn.classList.remove("is-active");
    btn.setAttribute("aria-pressed", "false");
    toolbar.classList.remove("active");
    document
      .querySelectorAll(".song-checkbox")
      .forEach((cb) => (cb.checked = false));
    updateBatchToolbar();
  }
}

function updateBatchToolbar() {
  const checkedBoxes = document.querySelectorAll(".song-checkbox:checked");
  const count = checkedBoxes.length;
  const selectAllCb = document.getElementById("select-all-checkbox");
  const batchSwitch = document.getElementById("btn-batch-switch");
  const batchDl = document.getElementById("btn-batch-dl");
  const batchFav = document.getElementById("btn-batch-fav");
  const batchRemoveCollection = document.getElementById(
    "btn-batch-remove-collection",
  );
  const batchCopy = document.getElementById("btn-batch-copy-urls");

  if (document.getElementById("selected-count")) {
    document.getElementById("selected-count").textContent = count;
  }

  const allBoxes = document.querySelectorAll(".song-checkbox");
  if (allBoxes.length > 0 && selectAllCb) {
    selectAllCb.checked = allBoxes.length === count;
  }

  const canAct = count > 0;
  if (batchSwitch) batchSwitch.disabled = !canAct;
  if (batchDl) batchDl.disabled = !canAct;
  if (batchCopy) batchCopy.disabled = !canAct && !pageHasNonLocalSongs();
  if (batchFav) batchFav.disabled = !canAct;
  if (batchRemoveCollection) batchRemoveCollection.disabled = !canAct;

  document
    .querySelectorAll(".song-card")
    .forEach((card) => card.classList.remove("selected"));
  checkedBoxes.forEach((cb) => {
    cb.closest(".song-card").classList.add("selected");
  });
}

function toggleSelectAll(mainCb) {
  const checkboxes = document.querySelectorAll(".song-checkbox");
  checkboxes.forEach((cb) => (cb.checked = mainCb.checked));
  updateBatchToolbar();
}

function selectInvalidSongs() {
  selectInvalidSongCards();
}

function getSelectedSongs() {
  const checkedBoxes = document.querySelectorAll(".song-checkbox:checked");
  const songs = [];
  checkedBoxes.forEach((cb) => {
    const card = cb.closest(".song-card");
    if (card) {
      const song = songFromCard(card);
      if (!song) return;
      const lyricURLs = lyricURLsForSong(song);

      songs.push({
        id: song.id,
        source: song.source,
        name: song.name,
        artist: song.artist,
        duration: song.duration,
        extra: song.extra,
        url: buildDownloadURL(
          song.id,
          song.source,
          song.name,
          song.artist,
          song.album || "",
          song.cover || "",
          song.extra || "",
        ),
        cover: song.cover,
        lrc: lyricURLs.line,
        raw_lrc: lyricURLs.auto,
        theme: webSettings.accentColor,
      });
    }
  });
  return songs;
}

function pageHasNonLocalSongs() {
  const cards = document.querySelectorAll(".song-card");
  for (const card of cards) {
    const song = songFromCard(card);
    if (song) return true;
  }
  return false;
}

function toAbsoluteDownloadURL(url) {
  const value = String(url || "");
  if (!value) return value;
  if (/^https?:\/\//i.test(value) || value.startsWith("//")) return value;
  try {
    return new URL(value, window.location.href).href;
  } catch (_) {
    return value;
  }
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (_) {
      // Fall through to the legacy path for webviews without clipboard permission.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);
  const copied = document.execCommand && document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!copied) {
    throw new Error("当前环境不支持剪贴板");
  }
}

async function batchCopyDownloadUrls() {
  const selectedSongs = getSelectedSongs();

  let songs = selectedSongs;
  if (songs.length === 0) {
    songs = [];
    document.querySelectorAll(".song-card").forEach((card) => {
      const song = songFromCard(card);
      if (song) {
        songs.push(song);
      }
    });
  }

  if (songs.length === 0) {
    showToast("没有可复制的下载地址", "当前列表没有可下载的歌曲。", "info");
    return;
  }

  const urls = songs.map((song) =>
    toAbsoluteDownloadURL(
      buildBrowserDownloadURL(
        song.id,
        song.source,
        song.name,
        song.artist,
        song.album || "",
        song.cover || "",
        song.extra || "",
      ),
    ),
  );
  const text = urls.join("\n");

  try {
    await copyTextToClipboard(text);
    const scope =
      selectedSongs.length > 0
        ? `已选 ${selectedSongs.length} 首`
        : `当前页 ${songs.length} 首`;
    showToast(
      "下载地址已复制",
      `${scope}歌曲的下载链接已写入剪贴板，可直接粘贴到 aria2。`,
      "success",
      downloadNoticeDuration(),
    );
  } catch (err) {
    showToast(
      "复制失败",
      err && err.message ? err.message : "请手动复制。",
      "warning",
    );
  }
}

// Use an in-page dialog: macOS WebView does not provide window.confirm panels.
function confirmBatchDownload(count) {
  return confirmAppAction({
    title: "确认批量下载",
    message: `将当前页选中的 ${count} 首歌曲加入下载队列？已有任务会继续执行，新歌曲将排队等待。`,
    confirmLabel: "开始下载",
  });
}

function confirmAppAction({title, message, confirmLabel, destructive = false}) {
  return new Promise((resolve) => {
    const previousFocus = document.activeElement;
    const dialog = document.createElement("dialog");
    dialog.className = "modal utility-modal batch-download-confirm";
    dialog.setAttribute("aria-labelledby", "app-confirm-title");
    dialog.setAttribute("aria-describedby", "app-confirm-message");
    dialog.innerHTML = `
      <div class="modal-header"><h3 id="app-confirm-title"></h3></div>
      <form method="dialog" class="modal-body">
        <p id="app-confirm-message"></p>
        <div class="utility-modal-footer utility-modal-actions">
          <button type="submit" class="btn-pill" value="cancel" autofocus>取消</button>
          <button type="submit" class="btn-pill ${destructive ? "btn-pill-danger" : "btn-pill-primary"}" value="confirm"></button>
        </div>
      </form>`;
    dialog.querySelector("h3").textContent = title;
    dialog.querySelector("p").textContent = message;
    dialog.querySelector('button[value="confirm"]').textContent = confirmLabel;
    dialog.addEventListener("close", () => {
      const confirmed = dialog.returnValue === "confirm";
      dialog.remove();
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
      resolve(confirmed);
    }, { once: true });
    document.body.appendChild(dialog);
    dialog.showModal();
  });
}

let batchDownloadPending = false;

async function batchDownload() {
  if (batchDownloadPending) return;
  batchDownloadPending = true;
  try {
    await runBatchDownload();
  } finally {
    batchDownloadPending = false;
  }
}

async function runBatchDownload() {
  const songs = getSelectedSongs();
  if (!songs.length) return;
  if (!(await confirmBatchDownload(songs.length))) return;
  try {
    const result = await enqueueDownloadURLs(songs.map(song => song.url));
    showToast("已加入下载队列", `新增 ${result.added} 首，队列中已存在 ${result.existing} 首。可继续翻页追加，进度请查看右侧“下载管理”。`, "success", downloadNoticeDuration());
    await openDownloadRecordsModal();
  } catch (error) {
    showToast("加入队列失败", error.message, "error", downloadNoticeDuration());
  }
}

async function batchSwitchSource(options = {}) {
  const optionCards = Array.isArray(options.cards)
    ? options.cards.filter((card) => card && card.isConnected)
    : null;
  const checkedBoxes = optionCards
    ? optionCards
        .map((card) => card.querySelector(".song-checkbox"))
        .filter(Boolean)
    : Array.from(document.querySelectorAll(".song-checkbox:checked"));
  if (checkedBoxes.length === 0) return false;

  const candidateCards =
    optionCards || checkedBoxes.map((cb) => cb.closest(".song-card"));
  const cards = candidateCards.filter((card) => card);
  if (cards.length === 0) {
    return false;
  }

  if (
    !options.skipConfirm &&
    !confirm(
      `准备对 ${cards.length} 首歌曲进行自动换源。\n这可能需要一些时间，请耐心等待。`,
    )
  ) {
    return false;
  }

  const batchSwitch = document.getElementById("btn-batch-switch");
  const originalHTML = batchSwitch ? batchSwitch.innerHTML : "";
  if (batchSwitch) {
    batchSwitch.disabled = true;
    batchSwitch.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin"></i> 换源中';
  }

  const concurrency = Math.min(3, cards.length);
  let nextIndex = 0;
  const runWorker = async () => {
    while (nextIndex < cards.length) {
      const card = cards[nextIndex++];
      const switchBtn = card.querySelector(".btn-switch");
      if (switchBtn) {
        await switchSource(switchBtn, {
          silent: !!options.silent,
          deferToolbar: true,
        });
      }
    }
  };
  try {
    await Promise.all(Array.from({ length: concurrency }, runWorker));
    return true;
  } finally {
    if (batchSwitch) {
      batchSwitch.innerHTML = originalHTML;
    }
    updateBatchToolbar();
  }
}

async function batchRemoveFromCollection(colId) {
  const id = String(colId || "").trim();
  const songs = getSelectedSongs();
  if (!id || songs.length === 0) return;

  if (!confirm(`确定从当前自建歌单中取消收藏 ${songs.length} 首歌曲吗？`)) {
    return;
  }

  const btn = document.getElementById("btn-batch-remove-collection");
  const originalHTML = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 移出中';
  }

  try {
    const response = await fetch(
      `${API_ROOT}/collections/${encodeURIComponent(id)}/songs`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          songs: songs.map((song) => ({ id: song.id, source: song.source })),
        }),
      },
    );
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload || payload.error) {
      throw new Error((payload && payload.error) || "批量取消收藏失败");
    }
    alert(`已从当前歌单取消收藏 ${songs.length} 首歌曲。`);
    await refreshCurrentPageContent({ scroll: false });
  } catch (error) {
    alert(error.message || "批量取消收藏失败");
  } finally {
    if (btn && btn.isConnected) {
      btn.innerHTML = originalHTML;
    }
    updateBatchToolbar();
  }
}

// ==========================================
// 自制歌单（本地收藏夹）前端交互
// ==========================================

let pendingFavSong = null;


let pendingBatchFavSongs = [];

function batchAddToCollection() {
  const songs = getSelectedSongs();
  if (songs.length === 0) {
    alert("请先选择歌曲");
    return;
  }
  pendingBatchFavSongs = songs
    .map((song) => ({
      id: song.id,
      source: song.source,
      name: song.name,
      artist: song.artist,
      cover: song.cover,
      duration: song.duration,
      extra: song.extra,
    }))
    .filter((song) => song.id && song.source);
  pendingFavSong = null;
  document.getElementById("addToCollectionModal").style.display = "flex";
  refreshAddToCollectionList();
}

async function submitBatchAddToCollection(colId) {
  const songs = pendingBatchFavSongs.slice();
  pendingBatchFavSongs = [];
  if (!colId || songs.length === 0) return;

  try {
    const response = await fetch(
      `${API_ROOT}/collections/${colId}/songs/batch`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songs }),
      },
    );
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload || payload.error) {
      throw new Error((payload && payload.error) || "批量收藏失败");
    }
    document.getElementById("addToCollectionModal").style.display = "none";
    let message = `批量收藏完成：新增 ${payload.added || 0}`;
    if (payload.duplicate) message += `，已存在 ${payload.duplicate}`;
    if (payload.failed) message += `，失败 ${payload.failed}`;
    alert(message);
  } catch (error) {
    alert(error.message || "批量收藏失败");
  }
}


function openCollectionManager() {
  navigateTo(API_ROOT + "/my_collections");
}


function showEditCollectionModal(id = "", name = "", desc = "", cover = "") {
  document.getElementById("editColTitle").textContent = id
    ? "编辑歌单"
    : "新建歌单";
  document.getElementById("editColId").value = id;
  document.getElementById("editColName").value = name;
  document.getElementById("editColDesc").value = desc;

  if (cover && cover.includes("picsum.photos")) {
    document.getElementById("editColCover").value = "";
  } else {
    document.getElementById("editColCover").value = cover;
  }

  document.getElementById("editCollectionModal").style.display = "flex";
}

function showEditCollectionModalFromButton(btn) {
  if (!btn) return;
  showEditCollectionModal(
    btn.dataset.id || "",
    btn.dataset.name || "",
    btn.dataset.description || "",
    btn.dataset.cover || "",
  );
}

function saveCollection() {
  const id = document.getElementById("editColId").value;
  const name = document.getElementById("editColName").value.trim();
  const desc = document.getElementById("editColDesc").value.trim();
  const cover = document.getElementById("editColCover").value.trim();

  if (!name) return alert("名称不能为空");

  const payload = { name, description: desc, cover };
  const isAddingSongModalOpen =
    document.getElementById("addToCollectionModal").style.display === "flex";

  const url = id ? `${API_ROOT}/collections/${id}` : `${API_ROOT}/collections`;
  const method = id ? "PUT" : "POST";

  fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then((r) => r.json())
    .then((res) => {
      if (res.error) return alert(res.error);

      document.getElementById("editCollectionModal").style.display = "none";

      if (isAddingSongModalOpen) {
        refreshAddToCollectionList();
      } else {
        refreshCurrentPageContent();
      }
    });
}

function setImportCollectionButtonState(btn, imported) {
  if (!btn) return;

  btn.disabled = !!imported;
  if (imported) {
    btn.innerHTML = '<i class="fa-solid fa-check"></i> 已导入';
    btn.style.opacity = "0.85";
  } else {
    btn.innerHTML = '<i class="fa-solid fa-download"></i> 导入本地';
    btn.style.opacity = "";
  }
}

async function downloadWholeCollection(button) {
  if (!button || button.disabled) return;
  const originalHTML = button.innerHTML;
  button.disabled = true;
  button.textContent = "正在获取完整曲目…";
  try {
    const response = await fetch(`${API_ROOT}/api/downloads/queue/container`, {
      method: "POST",
      headers: {"Content-Type":"application/json", "X-Requested-With":"XMLHttpRequest"},
      body: JSON.stringify({request_id:createDownloadRequestID(),kind:button.dataset.containerKind,id:button.dataset.containerId,source:button.dataset.containerSource || "",link:button.dataset.containerLink || "",creator:button.dataset.creator || "",embed:!!webSettings.embedDownload}),
    });
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "加入队列失败");
    const skippedInvalid = Number(data.skipped_invalid) || 0;
    const skippedSongs = Array.isArray(data.skipped_songs) ? data.skipped_songs.filter(Boolean) : [];
    let skippedInvalidText = "";
    if (skippedInvalid > 0) {
      skippedInvalidText = `，跳过缺少歌曲 ID 或音源 ${skippedInvalid} 首`;
      if (skippedSongs.length > 0) {
        skippedInvalidText += `（${skippedSongs.join("、")}${skippedInvalid > skippedSongs.length ? "等" : ""}）`;
      }
    }
    const title = skippedInvalid > 0 ? "已加入下载队列（部分跳过）" : "完整曲目已加入队列";
    const type = skippedInvalid > 0 ? "warning" : "success";
    showToast(title, `共获取 ${data.total} 首，新增 ${data.added} 首，队列中已存在 ${data.existing} 首${skippedInvalidText}。`, type, downloadNoticeDuration());
    await openDownloadRecordsModal();
  } catch (error) {
    showToast("整单下载失败", error.message || "请稍后重试", "error", downloadNoticeDuration());
  } finally {
    button.disabled = false;
    button.innerHTML = originalHTML;
  }
}

function importCollectionFromButton(btn) {
  if (!btn) return;

  const payload = {
    name: btn.dataset.name || "",
    description: btn.dataset.description || "",
    cover: btn.dataset.cover || "",
    creator: btn.dataset.creator || "",
    track_count: parsePositiveInt(btn.dataset.trackCount, 0),
    source: btn.dataset.source || "",
    external_id: btn.dataset.externalId || "",
    link: btn.dataset.link || "",
    content_type: btn.dataset.contentType || "playlist",
  };

  if (!payload.source || !payload.external_id) {
    alert("缺少导入参数");
    return;
  }

  btn.disabled = true;
  btn.style.opacity = "0.6";

  fetch(`${API_ROOT}/collections/import`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then((r) => r.json())
    .then((res) => {
      if (res.error) {
        btn.disabled = false;
        btn.style.opacity = "";
        alert(res.error);
        return;
      }

      setImportCollectionButtonState(btn, true);
      alert(
        res.duplicate
          ? "该歌单/专辑已在本地列表中"
          : "导入成功，已加入本地歌单列表",
      );
    })
    .catch(() => {
      btn.disabled = false;
      btn.style.opacity = "";
      alert("导入失败，请稍后重试");
    });
}

let collectionDeletePending = false;

async function deleteCollection(id, fromModal = false) {
  if (collectionDeletePending) return;
  collectionDeletePending = true;
  try {
    if (!(await confirmAppAction({title:"删除本地歌单",message:"确定删除此歌单及其中的收藏记录？已下载的音频文件和已加入的下载队列会保留。",confirmLabel:"删除歌单"}))) return;
    const response = await fetch(`${API_ROOT}/collections/${encodeURIComponent(id)}`, {method:"DELETE",headers:{"X-Requested-With":"XMLHttpRequest"}});
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "删除失败");
    const current = new URL(window.location.href);
    if (current.pathname.endsWith("/collection") && current.searchParams.get("id") === String(id)) {
      await navigateTo(`${API_ROOT}/my_collections`, {scroll:false});
    } else {
      await refreshCurrentPageContent({scroll:false});
    }
    if (fromModal) refreshAddToCollectionList();
    showToast("歌单已删除", "已更新本地歌单列表。", "success", downloadNoticeDuration());
  } catch (error) {
    showToast("删除歌单失败", error.message || "请稍后重试", "error", downloadNoticeDuration());
  } finally {
    collectionDeletePending = false;
  }
}

function deleteCollectionFromModal(id) {
  return deleteCollection(id, true);
}

function refreshAddToCollectionList() {
  const container = document.getElementById("addColList");
  container.innerHTML =
    '<div style="text-align: center; color: #a0aec0; padding: 20px;">加载中...</div>';

  fetch(API_ROOT + "/collections")
    .then((r) => r.json())
    .then((data) => {
      if (!data || data.length === 0) {
        container.innerHTML =
          '<div style="text-align: center; color: #a0aec0; padding: 20px;">暂无歌单，请点击上方“新建”创建</div>';
        return;
      }
      container.innerHTML = "";
      data.forEach((col) => {
        const item = document.createElement("div");
        item.className = "collection-item";
        item.style.cursor = "default";

        let cvr = col.cover;
        if (!cvr) cvr = `https://picsum.photos/seed/col_${col.id}/400/400`;

        item.innerHTML = `
                    <div class="col-clickable-area" style="display:flex; align-items:center; flex:1; overflow:hidden; cursor:pointer;" title="收藏到此歌单">
                        <img src="${cvr}" style="width:40px;height:40px;border-radius:6px;object-fit:cover;margin-right:12px;">
                        <div class="collection-name" style="margin:0; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${col.name}</div>
                    </div>
                    <div style="display:flex; gap:6px; margin-left: 10px;">
                        <button class="col-action-btn btn-edit" title="编辑歌单"><i class="fa-solid fa-pen"></i></button>
                        <button class="col-action-btn del btn-del" title="删除歌单"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `;

        item.querySelector(".col-clickable-area").onclick = () => {
          if (pendingBatchFavSongs && pendingBatchFavSongs.length > 0) {
            submitBatchAddToCollection(col.id);
          } else {
            addSongToCollection(col.id);
          }
        };
        item.querySelector(".btn-edit").onclick = (e) => {
          e.stopPropagation();
          showEditCollectionModal(
            col.id,
            col.name,
            col.description || "",
            col.cover || "",
          );
        };
        item.querySelector(".btn-del").onclick = (e) => {
          e.stopPropagation();
          deleteCollectionFromModal(col.id);
        };

        container.appendChild(item);
      });
    })
    .catch(() => {
      container.innerHTML =
        '<div style="text-align: center; color: #e53e3e; padding: 20px;">加载失败</div>';
    });
}

function openAddToCollectionModal(btn) {
  const card = btn.closest(".song-card");
  if (!card) return;
  const song = songFromCard(card);
  if (song) openAddToCollectionForSong(song);
}

function openAddToCollectionForSong(song) {
  if (!song?.id || !song?.source) return;
  const extra = normalizeSongExtra(song.extra);
  extra.saved_from = "web_ui";

  pendingFavSong = {
    id: String(song.id),
    source: String(song.source),
    name: song.name || "",
    artist: song.artist || "",
    album: song.album || "",
    duration: parsePositiveInt(song.duration, 0),
    cover: song.cover || "",
    extra: extra,
  };
  pendingBatchFavSongs = [];

  document.getElementById("addToCollectionModal").style.display = "flex";
  refreshAddToCollectionList();
}

function addSongToCollection(colId) {
  if (!pendingFavSong) return;

  fetch(`${API_ROOT}/collections/${colId}/songs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pendingFavSong),
  })
    .then((r) => r.json())
    .then((res) => {
      if (res.error) {
        alert(res.error);
      } else {
        alert("成功收藏至您的歌单！");
        document.getElementById("addToCollectionModal").style.display = "none";
      }
    });
}

function removeSongFromCollection(btn, colId, originalSongId, originalSource) {
  if (!confirm("确定将此歌曲移出当前歌单吗？")) return;
  fetch(
    `${API_ROOT}/collections/${colId}/songs?id=${encodeURIComponent(originalSongId)}&source=${encodeURIComponent(originalSource)}`,
    { method: "DELETE" },
  )
    .then((r) => r.json())
    .then((res) => {
      if (res.error) return alert(res.error);
      const card = btn.closest(".song-card");
      if (card) {
        card.style.transition = "all 0.3s";
        card.style.opacity = "0";
        card.style.transform = "translateX(30px)";
        setTimeout(() => {
          refreshCurrentPageContent();
        }, 300);
      } else {
        refreshCurrentPageContent();
      }
    });
}

