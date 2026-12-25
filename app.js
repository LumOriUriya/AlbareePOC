(function () {
  const I = window.I18N, t = I.t, $ = (id) => document.getElementById(id), html = document.documentElement, DB = window.DB;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  I.apply(); I.selects();
  document.title = t("title"); document.querySelector('meta[name="description"]').content = t("desc");
  const calm = () => html.dataset.motion === "off";
  const nf = new Intl.NumberFormat(I.locale);

  // ---------- header, menu, motion switch ----------
  const hdr = $("hdr"), burger = $("burger"), nav = $("nav");
  // clear over the film and over the view from the seat, paper everywhere else
  const solid = () => { const r = $("view").getBoundingClientRect(); hdr.classList.toggle("solid", scrollY > innerHeight * 0.6 && !(r.top < 30 && r.bottom > 160)); };
  addEventListener("scroll", solid, { passive: true }); solid();
  const inerts = [$("main"), document.querySelector(".ftr")];
  const freeze = (on) => [hdr, ...inerts].forEach((x) => (x.inert = on));
  function menu(on) {
    nav.classList.toggle("on", on); hdr.classList.toggle("open", on); burger.setAttribute("aria-expanded", String(on));
    burger.setAttribute("aria-label", t(on ? "close" : "menu")); burger.querySelector("span").textContent = t(on ? "close" : "menu");
    inerts.forEach((x) => (x.inert = on)); document.body.style.overflow = on ? "hidden" : "";
  }
  burger.addEventListener("click", () => menu(burger.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("on")) { menu(false); burger.focus(); } });
  const mb = $("motionBtn"), mt = () => (mb.textContent = t(calm() ? "motionOn" : "motionOff"));
  mb.addEventListener("click", () => { html.dataset.motion = calm() ? "on" : "off"; try { localStorage.setItem("siteMotion", html.dataset.motion); } catch (e) {} mt(); window.VPlay && window.VPlay.sync(); });
  mt();

  // ---------- the plan: four places, each opens its own view of the chuppah ----------
  let places = window.PLACES.slice(), cur = "", picked = "";
  const pics = $("vwPics"), list = () => places.filter((p) => window.SPOTS[p.place_key]);
  const src = (k) => `<picture data-key="${k}"><source media="(max-aspect-ratio: 1/1)" data-srcset="img/v-${k}-m720.webp 720w, img/v-${k}-m1215.webp 1215w" sizes="100vw" /><img data-src="img/v-${k}-1920.webp" data-srcset="img/v-${k}-1920.webp 1920w, img/v-${k}-3840.webp 3840w" sizes="100vw" alt="${esc(t("vwK", { z: t("kz_" + k) }))}: ${esc(t("v_" + k))}" width="3840" height="2160" decoding="async" /></picture>`;
  function draw() {
    const L = list();
    $("marks").innerHTML = L.map((p, i) => { const s = window.SPOTS[p.place_key]; return `<li style="--x:${s[0]}%;--y:${s[1]}%;--mx:${s[2]}%;--my:${s[3]}%"><button type="button" data-key="${p.place_key}" aria-label="${nf.format(i + 1)}. ${esc(t("openSeat", { z: t("z_" + p.place_key) }))}">${nf.format(i + 1)}</button></li>`; }).join("");
    $("places").innerHTML = L.map((p, i) => `<li><button type="button" data-key="${p.place_key}"><span class="n" aria-hidden="true">${nf.format(i + 1)}</span><span class="t">${esc(t("z_" + p.place_key))}</span><span class="d">${esc(t("d_" + p.place_key))}<br />${esc(t("seatsN", { n: nf.format(p.seats) }))}</span></button></li>`).join("");
    if (!pics.children.length) pics.innerHTML = L.map((p) => src(p.place_key)).join("");
    $("vwF").innerHTML = L.map((p) => `<button type="button" data-key="${p.place_key}" aria-pressed="false">${esc(t("z_" + p.place_key))}</button>`).join("");
    show(cur || (L[1] || L[0]).place_key); seat(picked);
  }
  let ready = false;
  function load(p) {
    p.querySelectorAll("[data-srcset]").forEach((el) => { el.srcset = el.dataset.srcset; el.removeAttribute("data-srcset"); });
    const im = p.querySelector("img"); if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } return im;
  }
  function show(k) {
    cur = k; $("vwK").textContent = t("vwK", { z: t("kz_" + k) }); $("hVw").textContent = t("v_" + k + (k === "garden" && matchMedia("(max-aspect-ratio: 1/1)").matches ? "_m" : ""));
    document.querySelectorAll("#vwF button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === k)));
    let im; [...pics.children].forEach((p) => { const on = p.dataset.key === k; if (on && ready) im = load(p); p.classList.toggle("on", on); });
    return im;
  }
  const lit = (k) => document.querySelectorAll("#marks button, #places button").forEach((b) => b.classList.toggle("on", b.dataset.key === k));
  $("seats").addEventListener("pointerover", (e) => { const b = e.target.closest("button[data-key]"); lit(b ? b.dataset.key : ""); });
  $("seats").addEventListener("focusin", (e) => { const b = e.target.closest("button[data-key]"); lit(b ? b.dataset.key : ""); });
  $("seats").addEventListener("pointerleave", () => lit(""));
  $("seats").addEventListener("click", (e) => { const b = e.target.closest("button[data-key]"); if (b) fly(b.dataset.key); });
  $("vwF").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { show(b.dataset.key); seat(b.dataset.key); } });
  $("vwAsk").addEventListener("click", () => seat(cur));
  new IntersectionObserver((es, o) => { if (es.some((x) => x.isIntersecting)) { o.disconnect(); ready = true; show(cur); setTimeout(() => [...pics.children].forEach(load), 1200); } }, { rootMargin: "700px 0px" }).observe($("plan"));

  // the flight: the plan grows towards the chosen place until the view from that seat takes over
  let flying = false;
  async function fly(k) {
    if (flying) return; flying = true; ready = true; seat(k);
    const im = show(k), vw = $("view");
    const land = () => { freeze(false); scrollTo({ top: scrollY + vw.getBoundingClientRect().top, behavior: "instant" }); $("hVw").focus({ preventScroll: true }); };
    if (calm()) { land(); flying = false; return; }
    const base = $("plan").querySelector("img"), r = base.getBoundingClientRect(), b = $("marks").querySelector(`[data-key="${k}"]`).parentNode.getBoundingClientRect();
    const ox = b.left - r.left, oy = b.top - r.top, S = Math.max(3, innerHeight / r.height * 2.4);
    // aim for the middle of the screen, but never past the edge of the photo
    const aim = (o, at, size, full) => Math.min(o * S - at, Math.max(full - at - (size - o) * S, full / 2 - at));
    const dx = aim(ox, b.left, r.width, innerWidth), dy = aim(oy, b.top, r.height, innerHeight);
    const ov = document.createElement("div"); ov.className = "fly"; ov.setAttribute("aria-hidden", "true");
    const a = document.createElement("img"); a.alt = ""; a.src = base.currentSrc;
    Object.assign(a.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", transformOrigin: `${ox}px ${oy}px` });
    ov.append(a); document.body.append(ov); freeze(true);
    await a.decode().catch(() => {});
    ov.animate([{ backgroundColor: "transparent" }, { backgroundColor: "#14191F" }], { duration: 500, fill: "both" });
    const z = a.animate([{ transform: "none" }, { transform: `translate(${dx}px,${dy}px) scale(${S})` }], { duration: 2000, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" });
    await Promise.race([im.decode().catch(() => {}), new Promise((q) => setTimeout(q, 5000))]);
    const v = document.createElement("img"); v.className = "fl-v"; v.alt = ""; v.src = im.currentSrc || im.src; await v.decode().catch(() => {});
    await new Promise((q) => setTimeout(q, Math.max(0, 1050 - (z.currentTime || 0))));
    ov.append(v);
    await v.animate([{ opacity: 0, transform: "scale(1.22)" }, { opacity: 1, offset: 0.55 }, { opacity: 1, transform: "none" }], { duration: 2000, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" }).finished;
    land();
    await ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).finished;
    ov.remove(); flying = false;
  }

  // ---------- the evening: a month at a time, taken evenings crossed out ----------
  let taken = new Set(window.TAKEN), day = "";
  const pad = (n) => String(n).padStart(2, "0"), iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const now = new Date(), today = iso(now.getFullYear(), now.getMonth(), now.getDate());
  const [s0, s1] = window.SITE.season, inSeason = (m) => m + 1 >= s0 && m + 1 <= s1;
  const min = now.getFullYear() * 12 + now.getMonth(), max = min + window.SITE.monthsAhead;
  let ym = min; while (!inSeason(ym % 12)) ym++;
  const loc = { he: "he-IL", en: "en-GB", ru: "ru-RU", ar: "ar-EG-u-nu-latn" }[I.lang], wk0 = I.lang === "ru" ? 1 : 0;
  const long = (s) => new Date(s + "T12:00:00").toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const step = (d) => { let n = ym + d; while (n >= min && n <= max && !inSeason(n % 12)) n += d; return n >= min && n <= max ? n : ym; };
  $("calW").innerHTML = [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = new Date(2027, 7, 1 + i + wk0); return `<th scope="col" abbr="${esc(d.toLocaleDateString(loc, { weekday: "long" }))}">${esc(d.toLocaleDateString(loc, { weekday: I.lang === "ar" ? "short" : I.lang === "he" ? "narrow" : "short" }))}</th>`; }).join("");
  function cal() {
    const y = Math.floor(ym / 12), m = ym % 12, first = (new Date(y, m, 1).getDay() - wk0 + 7) % 7, n = new Date(y, m + 1, 0).getDate();
    $("calM").textContent = new Date(y, m, 1).toLocaleDateString(loc, { month: "long", year: "numeric" });
    let h = "";
    for (let c = 0; c < Math.ceil((first + n) / 7) * 7; c++) {
      if (c % 7 === 0) h += "<tr>";
      const d = c - first + 1, s = iso(y, m, d);
      if (d < 1 || d > n) h += "<td></td>";
      else if (s <= today) h += `<td><span class="off">${d}</span></td>`;
      else if (taken.has(s)) h += `<td><span><span class="sr-only">${esc(t("dayTaken", { d: long(s) }))}</span><i aria-hidden="true">${d}</i></span></td>`;
      else h += `<td><button type="button" data-d="${s}" aria-pressed="${s === day}" aria-label="${esc(t("dayFree", { d: long(s) }))}">${d}</button></td>`;
      if (c % 7 === 6) h += "</tr>";
    }
    $("calB").innerHTML = h; $("calP").disabled = step(-1) === ym; $("calN").disabled = step(1) === ym;
  }
  $("calP").addEventListener("click", () => { ym = step(-1); cal(); }); $("calN").addEventListener("click", () => { ym = step(1); cal(); });
  function setDay(s) { day = s; $("pDate").textContent = s ? long(s) : t("pNone"); document.querySelectorAll("#calB button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.d === s))); }
  $("calB").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setDay(b.dataset.d === day ? "" : b.dataset.d); });
  function seat(k) { picked = k; $("pSeat").textContent = k ? t("z_" + k) : t("pNoSeat"); }
  draw(); cal(); setDay("");

  // live places and taken evenings (public read); the data.js copy stays if the tables are not there yet
  const get = (q) => fetch(`${DB.url}/rest/v1/${q}`, { headers: { apikey: DB.key, Authorization: "Bearer " + DB.key, "Accept-Profile": DB.schema } }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  get("places?select=place_key,sort,seats&order=sort").then((r) => { if (Array.isArray(r) && r.length && !flying) { places = r; draw(); } });
  get(`taken?select=day&day=gte.${today}`).then((r) => { if (Array.isArray(r)) { taken = new Set(r.map((x) => x.day)); if (taken.has(day)) setDay(""); cal(); } });

  // ---------- the request → albaree.leads (anon insert only) ----------
  $("consentLabel").innerHTML = esc(t("fConsent")).replace("{privacy}", `<a href="privacy.html">${esc(t("privacyLink"))}</a>`);
  const form = $("form"), st = $("fStatus");
  function bad(el, id, msg) { el.setAttribute("aria-invalid", msg ? "true" : "false"); $(id).textContent = msg || ""; return !!msg; }
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); st.textContent = ""; st.className = "status";
    const name = $("fName").value.trim(), email = $("fEmail").value.trim(), g = $("fGuests").value.trim(), gn = +g;
    const errs = [
      bad($("fName"), "eName", name ? "" : t("fReq")),
      bad($("fEmail"), "eEmail", !email ? t("fReq") : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "" : t("fBadEmail")),
      bad($("fGuests"), "eGuests", $("fGuests").validity.badInput || (g && !(Number.isInteger(gn) && gn >= 20 && gn <= 320)) ? t("fBadGuests") : ""),
      bad($("fConsent"), "eConsent", $("fConsent").checked ? "" : t("fNeedConsent")),
    ];
    if (errs.includes(true)) { form.querySelector('[aria-invalid="true"]').focus(); return; }
    const btn = $("fSend"); btn.disabled = true; btn.textContent = t("fSending");
    try {
      const r = await fetch(`${DB.url}/rest/v1/leads`, {
        method: "POST", signal: AbortSignal.timeout(15000),
        headers: { apikey: DB.key, Authorization: "Bearer " + DB.key, "Content-Profile": DB.schema, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ name, email, evening: day || null, place: picked || null, guests: g ? gn : null, message: $("fMsg").value.trim() || null, consent: true, lang: I.lang }),
      });
      if (!r.ok) throw new Error(r.status);
      form.reset(); setDay(""); seat(""); st.textContent = t("fOk"); st.classList.add("ok");
    } catch (err) { st.textContent = t("fErr"); st.classList.add("bad"); }
    finally { btn.disabled = false; btn.textContent = t("fSend"); }
  });
})();
