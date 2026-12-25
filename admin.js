// ALBAREE admin: Google sign-in (LumOriUriya only), taken evenings, requests, seats per place.
(function () {
  const ADMIN_EMAIL = "lumoriuriya@gmail.com";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  if (!window.supabase) { $("loginView").hidden = false; $("loginMsg").textContent = "לא ניתן לטעון את רכיב ההתחברות. נסו לרענן."; return; }
  const sb = window.supabase.createClient(window.DB.url, window.DB.key);
  const T = (n) => sb.schema(window.DB.schema).from(n);
  const NAME = { head: "שולחן המשפחה", water: "לאורך המים", garden: "גן הזיתים", terrace: "המרפסת" };
  const day = (s) => (s ? new Date(s + "T12:00:00").toLocaleDateString("he-IL", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "");
  const SETUP = "הטבלה עוד לא קיימת: צריך להריץ את setup.sql ולהוסיף את albaree ל-Exposed schemas.";
  function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2400); }

  // ---------- auth (same flow as the sibling sites) ----------
  async function route() {
    const { data } = await sb.auth.getSession();
    const email = data.session?.user?.email?.toLowerCase();
    if (email && email !== ADMIN_EMAIL) { await sb.auth.signOut(); $("loginMsg").textContent = `${email} לא מורשה לניהול האתר.`; return route(); }
    $("loginView").hidden = !!email; $("appView").hidden = !email;
    if (email) loadTaken();
  }
  $("googleBtn").onclick = async () => {
    $("loginMsg").textContent = "";
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { login_hint: ADMIN_EMAIL, prompt: "select_account" } } });
    if (error) $("loginMsg").textContent = error.message;
  };
  $("logoutBtn").onclick = async () => { await sb.auth.signOut(); route(); };

  // ---------- tabs ----------
  const LOAD = { taken: () => loadTaken(), leads: () => loadLeads(), places: () => loadPlaces() };
  document.querySelector(".tabs").onclick = (e) => {
    const b = e.target.closest(".tab"); if (!b) return;
    document.querySelectorAll(".tab").forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    Object.keys(LOAD).forEach((k) => ($(k + "Pane").hidden = k !== b.dataset.tab)); LOAD[b.dataset.tab]();
  };

  // ---------- taken evenings ----------
  async function loadTaken() {
    const { data, error } = await T("taken").select("*").gte("day", new Date().toISOString().slice(0, 10)).order("day");
    if (error) { $("takenNote").textContent = SETUP; $("takenBody").innerHTML = ""; return; }
    $("takenNote").textContent = `${data.length} ערבים תפוסים. השינויים מופיעים בלוח שבאתר מיד.`;
    $("takenBody").innerHTML = data.map((r) => `<tr><td>${esc(day(r.day))}</td><td class="msgcell">${esc(r.note || "")}</td><td><button class="btn btn-line sm" type="button" data-day="${esc(r.day)}">שחרור<span class="sr"> ${esc(day(r.day))}</span></button></td></tr>`).join("");
  }
  $("takenForm").onsubmit = async (e) => {
    e.preventDefault(); $("takenMsg").textContent = "";
    const { error } = await T("taken").upsert({ day: $("tDay").value, note: $("tNote").value.trim() || null });
    if (error) $("takenMsg").textContent = error.message; else { e.target.reset(); toast("סומן כתפוס"); loadTaken(); }
  };
  $("takenBody").onclick = async (e) => {
    const b = e.target.closest("button[data-day]"); if (!b || !confirm("לשחרר את הערב?")) return;
    const { error } = await T("taken").delete().eq("day", b.dataset.day);
    if (error) toast(error.message); else { toast("הערב פנוי"); loadTaken(); }
  };

  // ---------- requests (read, take the evening, delete) ----------
  async function loadLeads() {
    const { data, error } = await T("leads").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) { $("leadsNote").textContent = "לא ניתן לקרוא בקשות: " + error.message; $("leadsBody").innerHTML = ""; return; }
    $("leadsNote").textContent = data.length ? `${data.length} בקשות, החדשות למעלה.` : "אין עדיין בקשות.";
    $("leadsBody").innerHTML = data.map((r) => `<tr>
      <td><bdi>${new Date(r.created_at).toLocaleString("he-IL")}</bdi></td><td>${esc(r.name)}</td>
      <td><a href="mailto:${encodeURIComponent(r.email).replace("%40", "@")}" dir="ltr">${esc(r.email)}</a></td><td>${esc(day(r.evening))}</td><td>${esc(NAME[r.place] || "")}</td><td>${esc(r.guests ?? "")}</td>
      <td class="msgcell">${esc(r.message || "")}</td><td>${esc(r.lang || "")}</td>
      <td>${r.evening ? `<button class="btn btn-line sm" type="button" data-take="${esc(r.evening)}">סימון הערב כתפוס</button> ` : ""}<button class="btn btn-danger sm" type="button" data-id="${r.id}">מחיקה<span class="sr"> של הבקשה מ${esc(r.name)}</span></button></td></tr>`).join("");
  }
  $("leadsBody").onclick = async (e) => {
    const k = e.target.closest("button[data-take]");
    if (k) { const { error } = await T("taken").upsert({ day: k.dataset.take, note: "מבקשה באתר" }); toast(error ? error.message : "הערב סומן כתפוס"); return; }
    const b = e.target.closest("button[data-id]"); if (!b || !confirm("למחוק את הבקשה?")) return;
    const { error } = await T("leads").delete().eq("id", +b.dataset.id);
    if (error) toast(error.message); else { toast("נמחק"); loadLeads(); }
  };

  // ---------- seats per place ----------
  async function loadPlaces() {
    const { data, error } = await T("places").select("*").order("sort");
    if (error) { $("placesNote").textContent = SETUP; $("placesBody").innerHTML = ""; return; }
    $("placesNote").textContent = "מספר המקומות מופיע באתר ליד כל אזור.";
    $("placesBody").innerHTML = data.map((r) => `<tr><td>${esc(NAME[r.place_key] || r.place_key)}</td><td><input type="number" min="1" max="2000" value="${r.seats}" aria-label="מספר מקומות, ${esc(NAME[r.place_key] || r.place_key)}" /></td><td><button class="btn btn-line sm" type="button" data-key="${esc(r.place_key)}">שמירה</button></td></tr>`).join("");
  }
  $("placesBody").onclick = async (e) => {
    const b = e.target.closest("button[data-key]"); if (!b) return;
    const seats = Math.round(+b.closest("tr").querySelector("input").value);
    if (!(seats >= 1 && seats <= 2000)) { toast("צריך מספר בין 1 ל־2000."); return; }
    const { error } = await T("places").update({ seats, updated_at: new Date().toISOString() }).eq("place_key", b.dataset.key);
    toast(error ? error.message : "נשמר. מופיע באתר.");
  };

  sb.auth.onAuthStateChange(() => {});
  route();
})();
