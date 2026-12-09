(() => {
  const cfg = window.APP_CONFIG || {};
  const grid = document.getElementById("app-grid");
  const count = document.getElementById("app-count");
  const search = document.getElementById("search");
  const secondarySearch = document.getElementById("search-secondary");
  const latestList = document.getElementById("latest-list");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("PASTE_") && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");
  if (!configured || !window.supabase) {
    const message = '<div class="empty-state">Website setup is not complete yet. Add your Supabase URL and public key in <b>config.js</b>.</div>';
    grid.innerHTML = message;
    if (latestList) latestList.innerHTML = '<p class="loading-copy">Connect Supabase to show the latest apps.</p>';
    count.textContent = "Setup required";
    return;
  }

  const db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  let apps = [];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function renderLatest() {
    if (!latestList) return;
    const recent = apps.slice(0, 5);
    latestList.innerHTML = recent.length ? recent.map((a, i) => `
      <a class="latest-item" href="#apps">
        <span class="latest-rank">${String(i + 1).padStart(2, "0")}</span>
        <img src="${esc(a.icon_url)}" alt="" loading="lazy">
        <span class="latest-info"><b>${esc(a.name)}</b><small>Recently published</small></span>
        <span class="latest-arrow">↗</span>
      </a>`).join("") : '<p class="loading-copy">No apps published yet. New additions will appear here.</p>';
  }

  function render() {
    const q = (search?.value || secondarySearch?.value || "").trim().toLowerCase();
    const shown = apps.filter(a => String(a.name || "").toLowerCase().includes(q));
    count.textContent = `${shown.length} ${shown.length === 1 ? "app" : "apps"}`;
    grid.innerHTML = shown.length ? shown.map(a => `
      <article class="app-card">
        <div class="app-card-top"><img class="app-icon" src="${esc(a.icon_url)}" alt="${esc(a.name)} icon" loading="lazy"><span class="app-type">ANDROID APP</span></div>
        <div class="app-info"><h3>${esc(a.name)}</h3><span>Available to download</span></div>
        <a class="download-button" href="${esc(a.app_url)}" target="_blank" rel="noopener noreferrer">Download <span>↓</span></a>
      </article>`).join("") : '<div class="empty-state">No apps found. Try another search.</div>';
  }

  function syncSearch(source, target) {
    if (!source || !target) return;
    source.addEventListener("input", () => { target.value = source.value; render(); });
  }
  syncSearch(search, secondarySearch);
  syncSearch(secondarySearch, search);

  async function load() {
    const { data, error } = await db.from("apps")
      .select("id,name,icon_url,app_url,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      grid.innerHTML = '<div class="empty-state">Could not load apps. Check your Supabase setup and public read policy.</div>';
      if (latestList) latestList.innerHTML = '<p class="loading-copy">Latest apps are temporarily unavailable.</p>';
      count.textContent = "Unavailable";
      return;
    }
    apps = data || [];
    renderLatest();
    render();
  }
  load();
})();
