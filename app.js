const FAVORITES_KEY = "slopify_favorites";
const VOLUME_KEY = "slopify_volume";
const audio = document.getElementById("audioPlayer");
const fileInput = document.getElementById("fileInput");
const trackList = document.getElementById("trackList");
const searchInput = document.getElementById("searchInput");
const trackTitle = document.getElementById("trackTitle");
const nowStatus = document.getElementById("nowStatus");
const timeDisplay = document.getElementById("timeDisplay");
const statusBadge = document.getElementById("statusBadge");
const footerStatus = document.getElementById("footerStatus");
const playBtn = document.getElementById("playBtn");
const volumeSlider = document.getElementById("volumeSlider");
const menuBtn = document.getElementById("menuBtn");
const sideDrawer = document.getElementById("sideDrawer");
const onlyFavsBtn = document.getElementById("onlyFavsBtn");
const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");

let tracks = [];
let currentIndex = -1;
let searchQuery = "";
let onlyFavorites = false;
let favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
let audioCtx = null;
let analyser = null;
let source = null;
let dataArray = null;

const savedVolume = localStorage.getItem(VOLUME_KEY);
audio.volume = savedVolume !== null ? Number(savedVolume) : 0.7;
volumeSlider.value = String(audio.volume);

function toggleDrawer(force) {
  const open = typeof force === "boolean" ? force : sideDrawer.hidden;
  sideDrawer.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "00:00";
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}

function fileName(file) {
  return file.name.replace(/\.[^.]+$/, "");
}

function getVisibleTracks() {
  const q = searchQuery.trim().toLowerCase();
  return tracks
    .map((track, index) => ({ track, index }))
    .filter(({ track, index }) => {
      if (onlyFavorites && !favorites.includes(track.id)) return false;
      return !q || fileName(track.file).toLowerCase().includes(q);
    });
}

function renderTracks() {
  trackList.innerHTML = "";
  const visible = getVisibleTracks();
  if (!visible.length) {
    trackList.innerHTML = `<div class="track-empty">${tracks.length ? "Keine passenden Titel gefunden." : "Wähle MP3 oder andere Audiodateien aus."}</div>`;
    return;
  }

  visible.forEach(({ track, index }) => {
    const fav = favorites.includes(track.id);
    const card = document.createElement("article");
    card.className = "track-card";
    if (index === currentIndex) card.classList.add("is-active");
    card.innerHTML = `
      <span class="track-card__num">${String(index + 1).padStart(2,"0")}</span>
      <span class="track-card__name"><strong>${fileName(track.file)}</strong><small>${track.file.type || "Lokale Audiodatei"}</small></span>
      <button type="button" class="track-card__fav ${fav ? "is-fav" : ""}" aria-label="Favorit umschalten">${fav ? "★" : "☆"}</button>`;
    card.addEventListener("click", () => playIndex(index));
    card.querySelector("button").addEventListener("click", (event) => {
      event.stopPropagation();
      favorites = fav ? favorites.filter((id) => id !== track.id) : [...favorites, track.id];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      renderTracks();
    });
    trackList.appendChild(card);
  });
}

function setupVisualizer() {
  if (audioCtx) {
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return;
  }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    source = audioCtx.createMediaElementSource(audio);
    analyser.fftSize = 128;
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    dataArray = new Uint8Array(analyser.frequencyBinCount);
  } catch (error) {
    analyser = null;
  }
}

function drawVisualizer() {
  requestAnimationFrame(drawVisualizer);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const bars = 48;
  const gap = 3;
  const width = (canvas.width - gap * (bars - 1)) / bars;
  let values = null;
  if (analyser && !audio.paused) {
    analyser.getByteFrequencyData(dataArray);
    values = dataArray;
  }
  for (let i = 0; i < bars; i++) {
    const live = values ? values[Math.floor(i * values.length / bars)] / 255 : 0;
    const idle = (Math.sin(Date.now() / 180 + i * 0.55) + 1) * 0.08;
    const value = audio.paused ? idle : live;
    const height = Math.max(3, value * (canvas.height - 8));
    const gradient = ctx.createLinearGradient(0, canvas.height - height, 0, canvas.height);
    gradient.addColorStop(0, "#54d92b"); gradient.addColorStop(.55, "#29b6e6"); gradient.addColorStop(1, "#1363a6");
    ctx.fillStyle = gradient;
    ctx.fillRect(i * (width + gap), canvas.height - height, width, height);
  }
}

async function playIndex(index) {
  if (!tracks[index]) return;
  currentIndex = index;
  const track = tracks[index];
  setupVisualizer();
  if (audio.src !== track.url) audio.src = track.url;
  nowStatus.textContent = "LÄDT";
  statusBadge.textContent = "LOADING";
  trackTitle.textContent = fileName(track.file);
  renderTracks();
  try {
    await audio.play();
  } catch (error) {
    nowStatus.textContent = "PLAYBLOCK";
    statusBadge.textContent = "READY";
    footerStatus.textContent = "Wiedergabe benötigt einen erneuten Klick.";
  }
}

function getNextIndex(direction) {
  if (!tracks.length) return -1;
  if (currentIndex < 0) return 0;
  return (currentIndex + direction + tracks.length) % tracks.length;
}

fileInput.addEventListener("change", () => {
  const newFiles = Array.from(fileInput.files || []).filter((file) => file.type.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|flac)$/i.test(file.name));
  newFiles.forEach((file) => {
    tracks.push({ id: `${file.name}-${file.size}-${file.lastModified}`, file, url: URL.createObjectURL(file) });
  });
  if (newFiles.length) {
    footerStatus.textContent = `${tracks.length} lokale Datei(en) geladen`;
    if (currentIndex < 0) playIndex(0);
  } else {
    footerStatus.textContent = "Keine unterstützten Audiodateien ausgewählt";
  }
  renderTracks();
  fileInput.value = "";
});

playBtn.addEventListener("click", () => {
  if (!tracks.length) { fileInput.click(); return; }
  if (!audio.src) playIndex(currentIndex >= 0 ? currentIndex : 0);
  else if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
});
document.getElementById("prevBtn").addEventListener("click", () => playIndex(getNextIndex(-1)));
document.getElementById("nextBtn").addEventListener("click", () => playIndex(getNextIndex(1)));
volumeSlider.addEventListener("input", (event) => { audio.volume = Number(event.target.value); localStorage.setItem(VOLUME_KEY, String(audio.volume)); });
menuBtn.addEventListener("click", () => toggleDrawer());
onlyFavsBtn.addEventListener("click", () => { onlyFavorites = !onlyFavorites; onlyFavsBtn.textContent = onlyFavorites ? "★ Nur Favoriten: AN" : "★ Nur Favoriten: AUS"; onlyFavsBtn.classList.toggle("is-active", onlyFavorites); renderTracks(); });
searchInput.addEventListener("input", (event) => { searchQuery = event.target.value; renderTracks(); });
document.getElementById("clearBtn").addEventListener("click", () => {
  audio.pause(); audio.removeAttribute("src"); tracks.forEach((track) => URL.revokeObjectURL(track.url)); tracks = []; currentIndex = -1;
  trackTitle.textContent = "Wähle lokale Audiodateien"; nowStatus.textContent = "KEIN TITEL"; statusBadge.textContent = "READY"; timeDisplay.textContent = "00:00 / 00:00"; footerStatus.textContent = "Playlist geleert"; renderTracks();
});

audio.addEventListener("play", () => { playBtn.textContent = "Ⅱ"; nowStatus.textContent = "WIEDERGABE"; statusBadge.textContent = "ON AIR"; footerStatus.textContent = `Läuft: ${trackTitle.textContent}`; });
audio.addEventListener("pause", () => { playBtn.textContent = "▶"; if (tracks.length) nowStatus.textContent = "PAUSE"; statusBadge.textContent = tracks.length ? "PAUSED" : "READY"; });
audio.addEventListener("timeupdate", () => { timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`; });
audio.addEventListener("ended", () => playIndex(getNextIndex(1)));
audio.addEventListener("error", () => { nowStatus.textContent = "FEHLER"; statusBadge.textContent = "ERROR"; footerStatus.textContent = "Die Datei konnte nicht dekodiert werden."; });

document.addEventListener("keydown", (event) => {
  const typing = document.activeElement === searchInput;
  if (event.key === "Escape") { if (typing) { searchInput.blur(); searchInput.value = ""; searchQuery = ""; renderTracks(); } else if (!sideDrawer.hidden) toggleDrawer(false); return; }
  if (typing) return;
  if (event.key === "/") { event.preventDefault(); searchInput.focus(); }
  else if (event.code === "Space") { event.preventDefault(); playBtn.click(); }
  else if (event.key === "ArrowLeft") { event.preventDefault(); document.getElementById("prevBtn").click(); }
  else if (event.key === "ArrowRight") { event.preventDefault(); document.getElementById("nextBtn").click(); }
});

renderTracks();
drawVisualizer();
