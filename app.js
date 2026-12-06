(() => {
  const cfg = window.APP_CONFIG || {};
  const grid = document.getElementById("app-grid");
  const count = document.getElementById("app-count");
  const search = document.getElementById("search");
  document.getElementById("year").textContent = new Date().getFullYear();
  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("PASTE_") && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");
  if (!configured || !window.supabase) {
    grid.innerHTML = '<div class="empty-state">Website setup is not complete yet. Add your Supabase URL and public key in <b>config.js</b>.</div>';
    count.textContent = "Setup required"; return;
  }
  const db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  let apps = [];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render() {
    const q = search.value.trim().toLowerCase();
    const shown = apps.filter(a => a.name.toLowerCase().includes(q));
    count.textContent = `${shown.length} ${shown.length === 1 ? "app" : "apps"}`;
    grid.innerHTML = shown.length ? shown.map(a => `
      <article class="app-card">
        <img class="app-icon" src="${esc(a.icon_url)}" alt="${esc(a.name)} icon" loading="lazy">
        <div class="app-info"><h3>${esc(a.name)}</h3><span>App download</span></div>
        <a class="download-button" href="${esc(a.app_url)}" target="_blank" rel="noopener noreferrer">Download <span>↓</span></a>
      </article>`).join("") : '<div class="empty-state">No apps found. Try another search.</div>';
  }
  search.addEventListener("input", render);
  async function load() {
    const { data, error } = await db.from("apps").select("id,name,icon_url,app_url,created_at").order("created_at", {ascending:false});
    if (error) { grid.innerHTML = '<div class="empty-state">Could not load apps. Check your Supabase setup and public read policy.</div>'; count.textContent = "Unavailable"; return; }
    apps = data || []; render();
  }
  load();
})();