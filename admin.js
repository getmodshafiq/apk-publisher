(() => {
  const cfg = window.APP_CONFIG || {};
  const $ = id => document.getElementById(id);
  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("PASTE_") && !cfg.SUPABASE_ANON_KEY.includes("PASTE_") &&
    cfg.ADMIN_EMAIL && !cfg.ADMIN_EMAIL.includes("YOUR_");
  if (!configured || !window.supabase) {
    $("login-message").textContent = "Setup required: complete config.js and supabase-setup.sql first.";
    $("login-form").addEventListener("submit", e => e.preventDefault()); return;
  }
  const db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let selectedFile = null;
  const setMessage = (id, msg, bad=false) => { $(id).textContent = msg; $(id).className = "notice " + (bad ? "error" : ""); };
  function showDashboard(user) {
    const allowed = user && user.email && user.email.toLowerCase() === cfg.ADMIN_EMAIL.toLowerCase();
    $("login-card").classList.toggle("hidden", !!allowed);
    $("dashboard").classList.toggle("hidden", !allowed);
    if (allowed) loadApps();
    else if (user) { db.auth.signOut(); setMessage("login-message", "This account is not authorized as an admin.", true); }
  }
  $("login-form").addEventListener("submit", async e => {
    e.preventDefault(); setMessage("login-message", "Signing in…");
    const { data, error } = await db.auth.signInWithPassword({email:$("email").value.trim(), password:$("password").value});
    if (error) return setMessage("login-message", error.message, true);
    showDashboard(data.user);
  });
  $("logout").addEventListener("click", async () => { await db.auth.signOut(); $("dashboard").classList.add("hidden"); $("login-card").classList.remove("hidden"); });
  db.auth.getSession().then(({data}) => showDashboard(data.session?.user || null));
  db.auth.onAuthStateChange((_event, session) => { if (!session) { $("dashboard").classList.add("hidden"); $("login-card").classList.remove("hidden"); } });
  $("icon-file").addEventListener("change", e => {
    selectedFile = e.target.files[0] || null;
    if (selectedFile) {
      $("icon-preview").src = URL.createObjectURL(selectedFile);
      $("icon-preview").classList.remove("hidden");
      $("icon-preview").nextElementSibling.textContent = selectedFile.name;
    }
  });
  $("publish-form").addEventListener("submit", async e => {
    e.preventDefault();
    const name = $("app-name").value.trim(), url = $("app-url").value.trim();
    if (!selectedFile) return setMessage("publish-message", "Please choose an app icon.", true);
    if (selectedFile.size > 3 * 1024 * 1024) return setMessage("publish-message", "Icon must be 3 MB or smaller.", true);
    if (!/^https?:\/\//i.test(url)) return setMessage("publish-message", "Enter a valid https:// or http:// URL.", true);
    const btn = $("publish-button"); btn.disabled = true; btn.textContent = "Publishing…";
    const ext = selectedFile.type === "image/png" ? "png" : selectedFile.type === "image/webp" ? "webp" : "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const {error: uploadError} = await db.storage.from("app-icons").upload(path, selectedFile, {upsert:false, contentType:selectedFile.type});
    if (uploadError) { setMessage("publish-message", uploadError.message, true); btn.disabled=false; btn.innerHTML='Publish app <span>↗</span>'; return; }
    const {data: publicData} = db.storage.from("app-icons").getPublicUrl(path);
    const {error: insertError} = await db.from("apps").insert({name, icon_url:publicData.publicUrl, app_url:url});
    if (insertError) {
      await db.storage.from("app-icons").remove([path]);
      setMessage("publish-message", insertError.message, true);
    } else {
      setMessage("publish-message", "App published successfully. It is now visible on the public website.");
      $("publish-form").reset(); $("icon-preview").classList.add("hidden"); selectedFile=null; loadApps();
    }
    btn.disabled=false; btn.innerHTML='Publish app <span>↗</span>';
  });
  async function loadApps() {
    const {data,error} = await db.from("apps").select("id,name,icon_url,app_url,created_at").order("created_at",{ascending:false});
    if (error) { $("admin-list").innerHTML='<p class="notice error">Could not load app list.</p>'; return; }
    $("admin-count").textContent = `${data.length} apps`;
    $("admin-list").innerHTML = data.length ? data.map(a=>`
      <div class="admin-app-row"><img src="${esc(a.icon_url)}" alt=""><div class="admin-app-name"><b>${esc(a.name)}</b><small>${esc(a.app_url)}</small></div><button class="delete-button" data-id="${esc(a.id)}" data-icon="${esc(a.icon_url)}">Delete</button></div>`).join("") : '<p class="muted">No apps published yet.</p>';
    $("admin-list").querySelectorAll(".delete-button").forEach(btn => btn.addEventListener("click", async () => {
      if (!confirm("Delete this app listing?")) return;
      const {error:delError} = await db.from("apps").delete().eq("id",btn.dataset.id);
      if (delError) return setMessage("publish-message",delError.message,true);
      // Remove the icon object from the bucket when possible.
      try { const u = new URL(btn.dataset.icon); const marker = "/app-icons/"; const i=u.pathname.indexOf(marker); if(i>=0) await db.storage.from("app-icons").remove([decodeURIComponent(u.pathname.slice(i+marker.length))]); } catch {}
      loadApps();
    }));
  }
})();
