/* Toque — appli web servie par le robot sur le réseau de la maison.
 * Aucune bibliothèque : pages construites en JS, état du robot lu toutes les secondes (/api/state).
 * L'API est décrite dans docs/API-WEB.md. */
(function () {
  "use strict";

  // ------------------------------------------------------------------ outils
  const $ = (sel, root) => (root || document).querySelector(sel);
  const view = $("#view");
  const sheet = $("#sheet");
  const toastEl = $("#toast");

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
    return el;
  }
  // retour : page précédente si on vient de l'appli, sinon la page parente
  const backBtn = (parent) => h("button", { class: "icon-btn back", "aria-label": "Back", onclick: () => { if (S.navCount > 0) history.back(); else location.hash = parent; } }, svg(ICON.back));
  // remplir un élément : listes dépliées, valeurs vides (null, false) ignorées — replaceChildren écrirait « null »
  // ajouter à la suite : mêmes règles (append écrirait « null » pour une valeur vide)
  const addTo = (el, ...kids) => el.append(...kids.flat(Infinity).filter((k) => k != null && k !== false).map((k) => (k.nodeType ? k : String(k))));
  const fillEl = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== false).map((k) => (k.nodeType ? k : String(k))));
  const svg = (d) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.innerHTML = d; return s; };
  const ICON = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    heart: '<path d="M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>',
    heartFull: '<path fill="currentColor" d="M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>',
    pot: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
    cake: '<path d="M5 12h14l-1.5 8h-11z"/><path d="M7 12a5 5 0 0 1 10 0"/><path d="M12 4v3"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    star: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z"/>',
    play: '<path fill="currentColor" stroke="none" d="M8 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    auto: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
    rev: '<path d="M9 7H5V3"/><path d="M5.5 7A8 8 0 1 1 4 12"/>',
    whisk: '<path d="M12 13v8"/><path d="M12 13C7 11 7 3 12 3s5 8 0 10z"/><path d="M12 13c-2-2-2-8 0-10M12 13c2-2 2-8 0-10"/>',
    sort: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/>',
    arrow: '<path d="M9 5l7 7-7 7"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
    cart: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    euro: '<path d="M17 6.5A6 6 0 1 0 17 17.5M5 10h9M5 14h9"/>',
    speaker: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    fridge: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    heartbeat: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    steps: '<path d="M4 6h3M4 12h3M4 18h3M10 6h10M10 12h10M10 18h10"/>',
    next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  };
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe");
  const clock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); const m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  const minutes = (m) => !m ? "" : m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : "");
  const plural = (n, w) => n + " " + w + (n > 1 ? "s" : "");
  const store = {
    get(k) { try { return localStorage.getItem("toque." + k); } catch (_) { return null; } },
    set(k, v) { try { if (v == null) localStorage.removeItem("toque." + k); else localStorage.setItem("toque." + k, v); } catch (_) {} },
  };

  // message bref : monte de 8 px en fondu (200 ms), repart plus vite qu'il n'est venu (150 ms) ; minuterie en pause
  // quand l'appli passe en arrière-plan, pour ne pas rater un message
  const motionOK = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
  function toast(msg) {
    const wasHidden = toastEl.hidden;
    toastEl.textContent = msg; toastEl.hidden = false;
    if (wasHidden && toastEl.animate && motionOK()) toastEl.animate([{ opacity: 0, transform: "translate(-50%, 8px)" }, { opacity: 1, transform: "translate(-50%, 0)" }], { duration: 200, easing: "cubic-bezier(.23,1,.32,1)" });
    clearTimeout(toast.t); toast.left = 3200; armToast();
  }
  function armToast() {
    clearTimeout(toast.t); toast.since = Date.now();
    toast.t = setTimeout(() => {
      const a = toastEl.animate && motionOK() ? toastEl.animate([{ opacity: 1 }, { opacity: 0, transform: "translate(-50%, 4px)" }], { duration: 150, easing: "ease-out" }) : null;
      if (a) a.onfinish = () => (toastEl.hidden = true); else toastEl.hidden = true;
    }, toast.left);
  }
  document.addEventListener("visibilitychange", () => {
    if (toastEl.hidden || !toast.left) return;
    if (document.hidden) { clearTimeout(toast.t); toast.left = Math.max(800, toast.left - (Date.now() - toast.since)); } else armToast();
  });

  // ------------------------------------------------------------------ photos et vignettes
  const PALETTE = { "Français": ["#b0603a", "#2a1610"], "Arabe": ["#c9a227", "#5b3d0c"], "Oriental": ["#c98a27", "#5b2d0c"], "Chinois": ["#c4473c", "#4d1714"],
    "Thaï": ["#5f9a3a", "#1f3a16"], "Indien": ["#e0892b", "#7a3410"], "Italien": ["#3f8a52", "#7a2a1e"], "Vietnamien": ["#8a6a3a", "#2a1a12"],
    "Mexicain": ["#d0612e", "#3e6a2a"], "Espagnol": ["#d06a2a", "#7a1a10"], "Américain": ["#3a5a9a", "#8a2030"], "Asiatique": ["#8a5ab3", "#2b1c40"],
    "Japonais": ["#d04a5a", "#3a1a22"], "Coréen": ["#c43c5a", "#22305a"], "Grec": ["#3a7ac4", "#16304d"], "Turc": ["#c43c3c", "#4d1414"],
    "Libanais": ["#4a9a5a", "#7a1a1a"], "Africain": ["#c48a2a", "#3a5a1a"], "Allemand": ["#5a5a5a", "#7a1a10"] };
  // noms affichés des catégories (les clés restent en français partout : recettes, filtres, données)
  const CAT = {"Salé": "Savoury", "Sucré": "Sweet", "Tout": "All", "Accompagnements": "Sides", "Apéritif": "Nibbles", "Bases sucrées": "Sweet bases", "Biscuits": "Biscuits", "Boissons": "Drinks", "Bébé": "Baby", "Confiseries": "Sweets and spreads", "Desserts": "Desserts", "Entrées": "Starters", "Gâteaux": "Cakes", "Pains": "Breads", "Petit-déjeuner": "Breakfast", "Plats": "Mains", "Pâtisserie": "Baking", "Sauces et bases": "Sauces and basics", "Soupes": "Soups", "Tartes et cakes salés": "Savoury tarts and loaves", "Africain": "African", "Allemand": "German", "Américain": "American", "Antillais": "Caribbean", "Arabe": "North African", "Asiatique": "Asian", "Belge": "Belgian", "Britannique": "British", "Brésilien": "Brazilian", "Chinois": "Chinese", "Coréen": "Korean", "Espagnol": "Spanish", "Français": "Classic", "Grec": "Greek", "Hongrois": "Hungarian", "Indien": "Indian", "Indonésien": "Indonesian", "Italien": "Italian", "Japonais": "Japanese", "Libanais": "Lebanese", "Mexicain": "Mexican", "Néerlandais": "Dutch", "Oriental": "Middle Eastern", "Philippin": "Filipino", "Polonais": "Polish", "Portugais": "Portuguese", "Russe": "Russian", "Scandinave": "Scandinavian", "Serbe": "Serbian", "Suisse": "Swiss", "Thaï": "Thai", "Turc": "Turkish", "Vietnamien": "Vietnamese"};
  const cat = (k) => (k && CAT[k]) || k || "";
  const photo = (r, big) => r && r.image ? api.base + "/api/image/" + encodeURIComponent(r.id) + (big ? "?s=l" : "") : null;
  function fallback(r) {
    const c = PALETTE[r.cuisine] || ["#4a4f58", "#1e2127"];
    return h("span", { class: "cover fb", style: { backgroundImage: "radial-gradient(120% 90% at 20% 10%," + c[0] + "," + c[1] + ")" } }, svg(r.theme === "Sucré" ? ICON.cake : ICON.pot));
  }
  function cover(r, eager, big) {
    const url = photo(r, big);
    if (!url) return fallback(r);
    const img = h("img", { class: "cover", src: url, alt: "", loading: eager ? "eager" : "lazy", decoding: "async", fetchpriority: eager ? "high" : null,
      onload: (e) => e.target.classList.add("in"), onerror: (e) => e.target.replaceWith(fallback(r)) });
    if (img.complete && img.naturalWidth) img.classList.add("in");
    return img;
  }
  const stopsLabel = (r) => r.stops === 0 ? "Hands-free" : plural(r.stops, "stop");

  // ------------------------------------------------------------------ API
  const api = {
    base: "",
    token: store.get("token"),
    async call(method, path, body) {
      const headers = { "Accept": "application/json" };
      if (method !== "GET") headers["Content-Type"] = "application/json";   // le robot refuse les POST non JSON (anti-CSRF)
      if (api.token) headers["Authorization"] = "Bearer " + api.token;
      let res;
      try { res = await fetch(api.base + path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store" }); }
      catch (e) { const err = new Error("Can't reach the robot: check you're on the home Wi-Fi."); err.offline = true; throw err; }
      let data = null;
      try { data = await res.json(); } catch (_) {}
      if (res.status === 401) { api.token = null; store.set("token", null); const err = new Error((data && data.error) || "Pairing needed"); err.auth = true; throw err; }
      if (!res.ok) throw new Error((data && data.error) || ("Error " + res.status));
      return data;
    },
    get: (p) => api.call("GET", p),
    post: (p, b) => api.call("POST", p, b || {}),
  };

  // erreurs JavaScript de ce téléphone : notées dans le journal du robot pour retrouver un bug après coup
  let reported = 0;
  function reportError(msg, where) {
    if (!api.token || reported >= 10) return;
    reported++;
    api.post("/api/logs", { level: "E", msg: String(msg || "unknown error").slice(0, 400), where: (where || "") + " · page " + location.hash }).catch(() => {});
  }
  window.addEventListener("error", (e) => reportError(e.message, (e.filename || "").split("/").pop() + ":" + e.lineno));
  window.addEventListener("unhandledrejection", (e) => { const r = e.reason || {}; if (!r.offline && !r.auth) reportError(r.message || r, "promesse"); });

  // ------------------------------------------------------------------ état
  const S = {
    info: null,
    recipes: [],           // résumés
    full: {},              // fiches complètes par id
    robot: null,           // dernier /api/state
    online: true,
    nav: { theme: null, cuisine: null, plat: null, filters: [], q: "", sort: "best" },
    limit: 24,
    rtab: "ing",
    checked: {},
    picks: null,
    all: [],
    diet: (() => { try { return JSON.parse(store.get("diet") || "[]"); } catch (_) { return []; } })(),
    exclude: (() => { try { return JSON.parse(store.get("exclude") || "[]"); } catch (_) { return []; } })(),
    lastPhase: null,
  };

  // Filtres : dans un même groupe, « ou » (poulet OU bœuf) ; entre groupes, « et » (poulet ET 30 min) ;
  // les groupes « un seul » (temps, calories) se remplacent au lieu de s'additionner.
  const FGROUPS = { origine: { label: "Source", mode: "or" }, temps: { label: "Time", mode: "one" }, robot: { label: "The robot", mode: "and" },
    viande: { label: "Main ingredient", mode: "or" }, kcal: { label: "Calories per portion", mode: "one" }, saison: { label: "Season", mode: "and" }, listes: { label: "My lists", mode: "or" } };
  const FILTERS = [
    { id: "o-mc", group: "origine", label: "Monsieur Cuisine (original)", short: "Monsieur Cuisine", test: (r) => r.origin === "mc" },
    { id: "o-bae", group: "origine", label: "Bae's picks", test: (r) => r.origin === "bae" },
    { id: "o-moi", group: "origine", label: "Created by me", test: (r) => r.origin === "moi" },
    { id: "o-import", group: "origine", label: "Imported from the web", short: "Imported", test: (r) => r.origin === "import" },
    { id: "t20", group: "temps", label: "20 min or less", short: "≤ 20 min", test: (r) => r.minutes > 0 && r.minutes <= 20 },
    { id: "rapide", group: "temps", label: "30 min or less", short: "≤ 30 min", test: (r) => r.minutes > 0 && r.minutes <= 30 },
    { id: "t45", group: "temps", label: "45 min or less", short: "≤ 45 min", test: (r) => r.minutes > 0 && r.minutes <= 45 },
    { id: "t60", group: "temps", label: "1 h or less", short: "≤ 1 h", test: (r) => r.minutes > 0 && r.minutes <= 60 },
    { id: "auto", group: "robot", label: "The robot does almost everything (2 stops max)", short: "Hands-free", test: (r) => r.stops <= 2 },
    { id: "facile", group: "robot", label: "Easy", test: (r) => r.difficulty <= 1 },
    { id: "poulet", group: "viande", label: "Chicken", test: (r) => /poulet|volaille|dinde|chicken|turkey|poultry/.test(r.kw) },
    { id: "boeuf", group: "viande", label: "Beef", test: (r) => /boeuf|veau|beef|veal/.test(r.kw) },
    { id: "porc", group: "viande", label: "Pork", test: (r) => /porc|lardon|jambon|pork|bacon|\bham\b/.test(r.kw) },
    { id: "agneau", group: "viande", label: "Lamb", test: (r) => /agneau|mouton|lamb|mutton/.test(r.kw) },
    { id: "poisson", group: "viande", label: "Fish and seafood", short: "Fish", test: (r) => /saumon|poisson|cabillaud|thon|crevette|colin|moule|calamar|salmon|fish|\bcod\b|tuna|prawn|shrimp|mussel|squid|haddock/.test(r.kw) },
    { id: "sansviande", group: "viande", label: "No meat or fish", short: "Meat-free", test: (r) => Courses.dietOK(r, ["vege"]) },
    { id: "tresleger", group: "kcal", label: "350 kcal max", short: "≤ 350 kcal", test: (r) => Courses.kcalOf(r) > 0 && Courses.kcalOf(r) <= 350 },
    { id: "leger", group: "kcal", label: "500 kcal max", short: "≤ 500 kcal", test: (r) => Courses.kcalOf(r) > 0 && Courses.kcalOf(r) <= 500 },
    { id: "k700", group: "kcal", label: "700 kcal max", short: "≤ 700 kcal", test: (r) => Courses.kcalOf(r) > 0 && Courses.kcalOf(r) <= 700 },
    { id: "saison", group: "saison", label: "In season (this month's fruit and veg)", short: "In season", test: (r) => Courses.seasonOf(r).ok },
    { id: "fav", group: "listes", label: "Favourites", test: (r) => r.favorite },
    { id: "note", group: "listes", label: "Rated 4 stars and up", short: "4 stars +", test: (r) => (S.notes[r.id] || {}).rating >= 4 },
    { id: "deja", group: "listes", label: "Already made", test: (r) => ((S.notes[r.id] || {}).made || []).length > 0 },
    { id: "jamais", group: "listes", label: "Never made", test: (r) => !((S.notes[r.id] || {}).made || []).length },
    { id: "batch", group: "listes", label: "Batch cooking", test: (r) => r.tagsN.includes("batch cooking") },
  ];
  const FBYID = new Map(FILTERS.map((f) => [f.id, f]));
  // un filtre gardé d'une ancienne version (régime, « Mes recettes »…) est simplement oublié
  const cleanFilters = (ids) => (ids || []).filter((id) => FBYID.has(id));
  function passFilters(r, ids) {
    const by = {};
    for (const id of ids) { const f = FBYID.get(id); if (f) (by[f.group] = by[f.group] || []).push(f); }
    return Object.entries(by).every(([g, fs]) => FGROUPS[g].mode === "and" ? fs.every((f) => f.test(r)) : fs.some((f) => f.test(r)));
  }
  const SORTS = { best: "Best match", fast: "Quickest", auto: "Most hands-free", az: "A to Z" };

  function setRecipes(list) {
    // le robot n'envoie plus « keywords » (doublon des ingrédients) : recalculé ici
    for (const r of list) if (r.keywords == null) r.keywords = (r.ing || []).join(" ");
    S.all = list.map((r) => Object.assign(r, {
      tN: norm(r.title), kw: norm((r.keywords || "") + " " + r.title + " " + r.cuisine), tagsN: (r.tags || []).map(norm),
      ingN: " " + norm((r.ing || []).join(" ") + " " + r.title) + " ",
      // d'où vient la recette : Monsieur Cuisine (Lidl, d'origine), sélection Bae, créée par moi, importée du web
      origin: /^web-/.test(r.id) ? "mc" : /^(perso|monde)-/.test(r.id) ? "bae" : (r.tags || []).some((t) => norm(t) === "importee") ? "import" : "moi",
    }));
    S.byId = new Map(S.all.map((r) => [r.id, r]));
    applyDiet();
  }
  // régime choisi (sans porc, halal…) : les recettes qui ne conviennent pas disparaissent de partout
  // aliments que je ne mange pas / allergies : une recette qui en contient (dans ses ingrédients ou son titre) disparaît
  const EXPAND = { "fruits de mer": ["crevette", "moule", "calamar", "homard", "crabe", "langoustine", "saint jacques", "poulpe", "seiche", "palourde", "huitre", "encornet"],
    "champignon": ["champignon", "cepe", "girolle", "morille", "shiitake", "pleurote", "trompette"], "piment": ["piment", "harissa", "cayenne", "jalapeno", "sriracha", "chili"],
    "poisson": ["poisson", "saumon", "thon", "cabillaud", "colin", "sardine", "maquereau", "truite", "merlu", "lieu noir", "dorade", "anchois"],
    "fromage": ["fromage", "parmesan", "gruyere", "emmental", "comte", "mozzarella", "feta", "chevre", "ricotta", "mascarpone", "cheddar", "camembert", "roquefort", "reblochon"],
    "noix": ["noix", "noisette", "amande", "pistache", "cajou", "pecan", "macadamia"], "alcool": ["vin", "biere", "rhum", "cognac", "calvados", "porto", "kirsch", "liqueur", "whisky", "vodka", "champagne", "cidre"], "seafood": ["prawn", "shrimp", "mussel", "squid", "calamari", "lobster", "crab", "langoustine", "scallop", "octopus", "cuttlefish", "clam", "oyster"], "mushroom": ["mushroom", "porcini", "chanterelle", "morel", "shiitake", "oyster mushroom"], "chilli": ["chilli", "chili", "harissa", "cayenne", "jalapeno", "sriracha"], "chili": ["chilli", "chili", "harissa", "cayenne", "jalapeno", "sriracha"], "fish": ["fish", "salmon", "tuna", "cod", "haddock", "sardine", "mackerel", "trout", "hake", "pollock", "sea bream", "anchov"], "cheese": ["cheese", "parmesan", "gruyere", "emmental", "mozzarella", "feta", "ricotta", "mascarpone", "cheddar", "camembert", "roquefort", "stilton", "halloumi"], "nut": ["walnut", "hazelnut", "almond", "pistachio", "cashew", "pecan", "macadamia", "nut"], "alcohol": ["wine", "beer", "rum", "brandy", "cognac", "port", "kirsch", "liqueur", "whisky", "whiskey", "vodka", "champagne", "cider", "sherry"] };
  const exRe = (w) => { const k = norm(w).trim(); if (!k) return null;
    const words = (EXPAND[k] || EXPAND[k.replace(/s$/, "")] || [k]).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/s$/, "") + "(s|x)?");
    return new RegExp("[^a-z](" + words.join("|") + ")[^a-z]"); };
  const okFor = (r) => !!r && Courses.dietOK(r, S.diet) && !(S.exRes || []).some((re) => re.test(r.ingN || ""));
  function applyDiet() {
    S.exRes = (S.exclude || []).map(exRe).filter(Boolean);
    // mode enfant : recettes faciles, sans piment ni alcool
    const kid = S.settings && S.settings.kid;
    S.recipes = (S.all || []).filter((r) => okFor(r) && (!kid || (r.difficulty <= 1 && !/piment|harissa|\bvin\b|rhum|alcool|cayenne|chilli|chili|\bwines?\b|\brum\b|alcohol|beer|brandy/.test(r.kw))));
    S.picks = null;
  }
  // la liste est gardée sur le téléphone : l'appli s'affiche tout de suite, puis se met à jour en arrière-plan
  function cachedRecipes() { try { const c = JSON.parse(store.get("recipes") || "null"); if (c && c.list) { setRecipes(c.list); return true; } } catch (_) {} return false; }
  async function loadRecipes() {
    const data = await api.get("/api/recipes");
    const list = data.recipes || [];
    setRecipes(list.map((r) => Object.assign({}, r)));
    try { store.set("recipes", JSON.stringify({ list })); } catch (_) {}
  }
  // fiche complète chargée dès que le doigt touche la carte (avant même qu'il se lève)
  const pending = {};
  function prefetch(id) {
    if (S.full[id]) return Promise.resolve(S.full[id]);
    if (pending[id]) return pending[id];
    return (pending[id] = api.get("/api/recipes/" + encodeURIComponent(id)).then((r) => (S.full[id] = r)).catch(() => null).finally(() => delete pending[id]));
  }

  // recherche tolérante aux fautes : un mot absent est comparé aux mots du titre (« passuj » trouve « pasulj »)
  function wordMatch(r, w) {
    if (r.kw.includes(w)) return true;
    if (w.length < 4) return false;
    const max = w.length >= 6 ? 2 : 1;
    r.tW = r.tW || r.tN.split(/[^a-z0-9]+/).filter((x) => x.length > 2);
    return r.tW.some((t) => Guide.lev(w, t, max) <= max);
  }
  function filtered(nav, pool) {
    const words = norm(nav.q).split(/[,;]+|\s+et\s+|\s+/).map((w) => w.trim()).filter((w) => w.length > 1);
    const ids = cleanFilters(nav.filters);
    return (pool || S.recipes).filter((r) =>
      (!nav.theme || r.theme === nav.theme) && (!nav.cuisine || r.cuisine === nav.cuisine) && (!nav.plat || r.plat === nav.plat) &&
      passFilters(r, ids) && words.every((w) => wordMatch(r, w)));
  }
  function sorted(list, how) {
    const az = (a, b) => a.title.localeCompare(b.title, "en");
    if (how === "fast") return list.sort((a, b) => (a.minutes || 999) - (b.minutes || 999) || az(a, b));
    if (how === "auto") return list.sort((a, b) => a.stops - b.stops || (a.minutes || 999) - (b.minutes || 999));
    if (how === "az") return list.sort(az);
    // pertinence : favoris, avec photo, de saison, autonome, pas trop long ; à égalité, un mélange qui change chaque jour
    const day = new Date().toDateString();
    const jitter = (r) => { let x = 0; for (const c of r.id + day) x = (x * 31 + c.charCodeAt(0)) >>> 0; return (x % 1000) / 1000; };
    // ce qu'on cherche le plus souvent passe devant (plats, soupes, desserts) ; confitures, sauces, boissons, bases derrière
    const kind = (r) => /^(Plats|Soupes)/.test(r.plat || "") ? 2.5 : /Entrées|Desserts|Gâteaux|Tartes|Accompagnements/.test(r.plat || "") ? 1.5
      : /Confitures|Sauces|bases|Boissons|Confiseries|Bébé|Condiments|Épices|Pâtes à tartiner/i.test(r.plat || "") || /confiture|gelee|sirop|liqueur|chutney|sel aromatise|sucre (aromatise|glace|vanille)|jam|jelly|syrup|chutney|flavoured salt|icing sugar|vanilla sugar/.test(r.tN || "") ? -3 : 0;
    const score = (r) => kind(r) + (r.favorite ? 6 : 0) + (r.image ? 3 : 0) + (Courses.seasonOf(r).ok ? 2 : 0) + (r.stops <= 2 ? 1.5 : 0) + (r.minutes > 0 && r.minutes <= 45 ? 1 : 0) + jitter(r) * 2;
    const sc = new Map(list.map((r) => [r, score(r)]));
    return list.sort((a, b) => sc.get(b) - sc.get(a) || az(a, b));
  }
  function countBy(list, key) {
    const m = new Map();
    for (const r of list) if (r[key]) m.set(r[key], (m.get(r[key]) || 0) + 1);
    return [...m.entries()].sort((a, b) => (a[0] === "Autres") - (b[0] === "Autres") || b[1] - a[1]);
  }

  // sélections du jour (stables pendant la journée)
  function seeded(list, n, salt) {
    const a = list.slice(); const d = new Date();
    let s = (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 7919 + (salt || 0);
    for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, n);
  }
  // un vrai repas : pas une technique (« Émincer des oignons »), une boisson, un condiment ou une base
  const meal = (r) => r.minutes >= 10 && !/^(émincer|hacher|râper|mixer|cuire|préparer|faire|sel|sucre|beurre|bouillon|fond|pâte|sauce|vinaigrette|mayonnaise|pesto|chop|mince|grate|blend|cook|prepare|make|salt|sugar|butter|stock|pastry|dough)\b|\b(eau|jus|boisson|smoothie|infusion|thé|sirop|épices|condiment|water|juice|drink|tea|syrup|spices)\b/i.test(r.title);
  function picks() {
    if (S.picks) return S.picks;
    const nice = S.recipes.filter((r) => r.image);
    S.picks = {
      hero: seeded(nice.filter((r) => r.theme === "Salé" && r.plat === "Plats" && r.stops <= 3 && meal(r) && r.minutes <= 90), 1, 1)[0] || nice[0],
      // un vrai repas : pas une technique (« Émincer des oignons »), pas une boisson
      tonight: seeded(nice.filter((r) => r.minutes >= 10 && r.minutes <= 30 && r.theme === "Salé" && r.plat === "Plats" && r.stops <= 3 && meal(r)), 10, 2),
      alone: seeded(nice.filter((r) => r.stops <= 1), 10, 3),
      sweet: seeded(nice.filter((r) => r.theme === "Sucré" && r.stops <= 3), 10, 4),
      world: seeded(S.recipes.filter((r) => r.cuisine && r.cuisine !== "Français" && r.theme === "Salé"), 10, 5),
      salty: seeded(nice.filter((r) => r.theme === "Salé" && r.plat === "Plats"), 1, 6)[0],
      sugar: seeded(nice.filter((r) => r.theme === "Sucré" && /gateau|tarte|fondant|chocolat|cake|tart|chocolate|brownie/.test(r.tN)), 1, 7)[0],
    };
    return S.picks;
  }
  const goRecipes = (patch) => { S.nav = Object.assign({ theme: null, cuisine: null, plat: null, filters: [], q: "", sort: "best" }, patch); S.limit = 24; location.hash = "#recettes"; };
  const openRecipe = (id) => { S.rtab = "ing"; prefetch(id); location.hash = "#recette/" + encodeURIComponent(id); };

  // ------------------------------------------------------------------ son et alertes
  let audio = null;
  document.addEventListener("pointerdown", () => {
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} }
    if (audio && audio.state === "suspended") audio.resume();
  }, { passive: true });
  function beep(times) {
    if (navigator.vibrate) navigator.vibrate(times === 1 ? 200 : [250, 120, 250, 120, 250]);
    if (!audio) return;
    const t0 = audio.currentTime;
    for (let i = 0; i < (times || 3); i++) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; o.type = "sine";
      g.gain.setValueAtTime(0.0001, t0 + i * 0.32); g.gain.exponentialRampToValueAtTime(0.4, t0 + i * 0.32 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.32 + 0.22);
      o.connect(g).connect(audio.destination); o.start(t0 + i * 0.32); o.stop(t0 + i * 0.32 + 0.25);
    }
  }

  // ------------------------------------------------------------------ fenêtres (courtes : appairage, lancer, arrêter…)
  // Aucun geste à faire : on ferme avec un bouton ou en touchant le fond. Le défilement se fait sur la fenêtre entière
  // (fiable sur iPhone). Tout ce qui est long (mode manuel, filtres) est une page normale, pas une fenêtre.
  let sheetBack = null;   // élément qui avait le focus avant la fenêtre (rendu à la fermeture)
  function openSheet(...content) {
    if (sheet.hidden) sheetBack = document.activeElement;
    sheet.innerHTML = "";
    const panel = h("div", { class: "panel", role: "dialog", "aria-modal": "true", tabindex: "-1" }, ...content);
    const t = panel.querySelector("h1,h2,h3"); if (t) { t.id = "sheet-t"; panel.setAttribute("aria-labelledby", "sheet-t"); }
    sheet.append(panel); sheet.hidden = false; sheet.scrollTop = 0; document.body.classList.add("locked");
    const f = panel.querySelector("input:not([type=checkbox])"); setTimeout(() => (f || panel).focus(), 60);
  }
  function closeSheet() { sheet.hidden = true; sheet.innerHTML = ""; document.body.classList.remove("locked"); if (sheetBack && sheetBack.isConnected) sheetBack.focus(); sheetBack = null;
    // pendant une feuille, l'écran de cuisson n'est pas redessiné : on rattrape l'étape à la fermeture
    if (route().name === "cuisson" && S.robot && cookKey() !== S.cookKey) { S.cookKey = cookKey(); render(); } }
  sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });

  function pairSheet(then) {
    const inputs = [0, 1, 2, 3].map((i) => h("input", { inputmode: "numeric", maxlength: "1", "aria-label": "Digit " + (i + 1), autocomplete: "one-time-code", id: "pair-" + i }));
    const err = h("p", { class: "err", role: "alert", hidden: true });
    async function submit() {
      const code = inputs.map((x) => x.value).join("");
      if (code.length < 4) return;
      try {
        const r = await api.post("/api/pair", { code, device: navigator.userAgent.slice(0, 80) });
        api.token = r.token; store.set("token", r.token); closeSheet(); toast("Phone paired"); if (then) then();
        // les réglages réservés aux téléphones appairés (canal ntfy) arrivent maintenant
        loadShared().then(() => { if (route().name === "reglages" && sheet.hidden) render(); });
      } catch (e) { err.textContent = e.message; err.hidden = false; inputs.forEach((x) => (x.value = "")); inputs[0].focus(); }
    }
    inputs.forEach((inp, i) => {
      inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(-1); if (inp.value && inputs[i + 1]) inputs[i + 1].focus(); submit(); });
      inp.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !inp.value && inputs[i - 1]) inputs[i - 1].focus(); });
    });
    openSheet(
      h("h2", null, "Pair this phone"),
      h("p", { class: "muted" }, "Type the 4-digit code shown on the robot's screen (Settings › Phones). Only once per phone."),
      h("div", { class: "code" }, inputs), err,
      h("button", { class: "btn ghost", onclick: closeSheet }, "Cancel"));
  }

  // ------------------------------------------------------------------ éléments mis à jour en direct
  function robotChip() {
    const st = S.robot, run = st && st.run;
    let cls = "", label = "Offline";
    if (S.online && st) {
      if (run && ["add", "hand", "countdown", "done", "paused"].includes(run.phase)) { cls = "alert"; label = run.phase === "done" ? "It's ready" : run.phase === "paused" ? "Paused" : run.phase === "countdown" ? "Resuming…" : "Your turn"; }
      else if (run) { cls = "busy"; label = clock(run.remainingMs); }
      else if (st.machine.ready) { cls = "ready"; label = "Ready"; }
      else label = "Not ready";
    }
    return h("button", { class: "robot-chip " + cls, "data-live": "chip", "aria-label": "Robot status: " + label, onclick: () => (location.hash = "#cuisson") }, h("i"), h("span", { class: "num" }, label));
  }

  function statusCard() {
    const st = S.robot, run = st && st.run;
    if (!S.online || !st) return h("div", { class: "status-card off", "data-live": "status" }, h("span", { class: "dot" }), h("div", { class: "txt" }, h("b", null, "Can't reach the robot"), h("span", null, "The phone must be on the home Wi-Fi.")));
    if (!run) return h("div", { class: "status-card idle", "data-live": "status" }, h("span", { class: "dot" + (st.machine.ready ? " ok" : "") }),
      h("div", { class: "txt" }, h("b", null, st.machine.ready ? "Robot ready" : "Robot not ready"), h("span", null, st.machine.ready ? "Pick a recipe, it takes care of the rest." : (st.machine.message || ""))));
    const alert = ["add", "hand", "countdown", "done", "paused"].includes(run.phase);
    const p = run.stepMs ? Math.round(100 * (1 - run.remainingMs / run.stepMs)) : 0;
    const line = run.phase === "add" || run.phase === "hand" ? "Your turn: " + run.text : run.phase === "done" ? "It's ready" :
      run.phase === "countdown" ? "Resuming in " + run.countdown + " s" : run.phase === "paused" ? "Paused" : "Step " + (run.step + 1) + "/" + run.steps + " · left " + clock(run.remainingMs);
    return h("a", { class: "status-card " + (alert ? "alert" : "busy"), href: "#cuisson", "data-live": "status" }, h("div", { class: "ring", style: { "--p": p } }),
      h("div", { class: "txt" }, h("b", null, run.title), h("span", null, line)), h("span", { class: "go" }, svg(ICON.arrow)));
  }

  function refreshLive() {
    // remplacé seulement si le contenu change : pas d'animation relancée, pas de clignotement
    document.querySelectorAll("[data-live]").forEach((el) => { const n = el.dataset.live === "chip" ? robotChip() : statusCard(); if (n.outerHTML !== el.outerHTML) el.replaceWith(n); });
  }

  // ------------------------------------------------------------------ cartes
  function recipeCard(r) {
    return h("button", { class: "card", onpointerdown: () => prefetch(r.id), onclick: () => openRecipe(r.id) },
      h("span", { class: "ph" }, cover(r),
        h("span", { class: "pill" + (r.stops <= 2 ? " good" : ""), "aria-hidden": "true" }, svg(ICON.auto), stopsLabel(r)),
        r.favorite ? h("span", { class: "fav-dot" }, svg(ICON.heartFull)) : null),
      h("span", { class: "ct" }, h("b", null, r.title),
        h("span", { class: "meta" }, [r.minutes ? minutes(r.minutes) : null, cat(r.cuisine)].filter(Boolean).join(" · ")),
        h("span", { class: "sr-only" }, ", " + stopsLabel(r))));
  }
  function shelf(title, list, more) {
    if (!list || !list.length) return null;
    return h("section", { class: "shelf" },
      h("div", { class: "section-h" }, h("h2", null, title), more ? h("button", { class: "link", onclick: more }, "See all") : null),
      h("div", { class: "grid" }, list.slice(0, 4).map(recipeCard)));
  }
  function cuisineTile(name, count, list, on, onclick) {
    const rep = name ? list.find((r) => r.cuisine === name && r.image) : null;
    return h("button", { class: "cuis" + (on ? " on" : ""), "aria-pressed": String(!!on), onclick },
      h("span", { class: "ph" }, name ? (rep ? cover(rep) : fallback({ cuisine: name })) : h("span", { class: "cover fb all" }, svg(ICON.globe))),
      h("b", null, name || "All"), h("span", { class: "n num" }, count));
  }

  // ------------------------------------------------------------------ ACCUEIL
  // bannière de soutien, tout en haut de l'accueil : une bande fine et sobre (pas de mendicité, pas d'animation) ;
  // la croix la masque 30 jours sur ce téléphone
  function donBanner() {
    if (Number(store.get("donHide") || 0) > Date.now()) return null;
    const box = h("div", { class: "don-banner", role: "note" },
      h("span", { class: "dn-tx" }, h("b", null, "No ads, home-made."), " ",
        h("a", { href: DON, target: "_blank", rel: "noopener" }, "Support the project", h("span", { class: "dn-arrow", "aria-hidden": "true" }, " →"))),
      h("button", { class: "dn-x", "aria-label": "Hide for 30 days", onclick: () => { store.set("donHide", String(Date.now() + 30 * 86400000)); box.remove(); } }, svg(ICON.x)));
    return box;
  }
  // Accueil épuré : une seule chose par rangée — l'envie, l'idée du jour, 4 accès, une sélection.
  // (Salé/Sucré, Profil, Autonome, De saison : à un appui dans Recettes, ses filtres et les Réglages.)
  function pageHome() {
    const hour = new Date().getHours();
    const JOURS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const hello = JOURS[new Date().getDay()] + (hour < 5 || hour >= 18 ? " evening" : hour < 12 ? " morning" : hour < 14 ? " lunchtime" : " afternoon");
    const P = picks();
    const search = h("input", { type: "search", enterkeyhint: "search", placeholder: "I fancy… chicken, something light", id: "home-q", "aria-label": "What do you fancy?" });
    search.addEventListener("keydown", (e) => { if (e.key === "Enter" && search.value.trim()) { S.wish = search.value; location.hash = "#envie"; } });
    const favs = S.recipes.filter((r) => r.favorite);
    const surprise = () => { const pool = S.recipes.filter((r) => r.image && r.stops <= 2); if (pool.length) openRecipe(pool[Math.floor(Math.random() * pool.length)].id); };
    const hero = P.hero;
    return [
      donBanner(),
      S.settings.kid ? kidBadges() : null,
      h("header", { class: "top home-top" },
        h("div", { class: "left" }, h("span", { class: "eyebrow" }, "Bae · " + new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })), h("h1", null, hello)),
        h("div", { class: "home-actions" }, robotChip(), h("a", { class: "icon-btn gear", href: "#reglages", "aria-label": "Settings" }, svg(ICON.gear)))),
      // la carte d'état n'apparaît que pendant une cuisson (au repos, la pastille « Prêt » suffit)
      S.robot && S.robot.run ? statusCard() : null,
      h("div", { class: "wishbox one" }, h("label", { class: "search" }, svg(ICON.spark), search),
        h("button", { class: "icon-btn dice", onclick: surprise, "aria-label": "Surprise: a random recipe", title: "Surprise" }, svg(ICON.dice))),
      hero ? h("button", { class: "hero-card", onclick: () => openRecipe(hero.id) }, cover(hero, true),
        h("span", { class: "shade" }),
        h("span", { class: "hc-txt" }, h("span", { class: "eyebrow light" }, "Idea of the day"), h("b", null, hero.title),
          h("span", { class: "meta" }, [minutes(hero.minutes), cat(hero.cuisine), stopsLabel(hero)].filter(Boolean).join(" · "))),
        h("span", { class: "hc-go" }, svg(ICON.play))) : null,
      // 4 accès rapides, sur une rangée (2 × 2 sur téléphone)
      h("div", { class: "quick four" },
        h("a", { class: "qt", href: "#frigo" }, svg(ICON.fridge), h("b", null, "My fridge"), h("span", null, "with what I have")),
        h("a", { class: "qt", href: "#semaine" }, svg(ICON.cart), h("b", null, "My week"), h("span", null, "meals and shopping")),
        h("button", { class: "qt", onclick: () => goRecipes({ filters: ["rapide"] }) }, svg(ICON.clock), h("b", null, "Quick"), h("span", null, "30 min max")),
        h("button", { class: "qt", onclick: () => goRecipes({ filters: ["fav"] }) }, svg(ICON.heart), h("b", null, "Favourites"), h("span", null, favs.length ? favs.length + " recipe" + (favs.length > 1 ? "s" : "") : "to fill"))),
      shelf("Quick tonight", P.tonight, () => goRecipes({ theme: "Salé", filters: ["rapide"], sort: "fast" })),
      devBox(),
    ];
  }

  // ------------------------------------------------------------------ RECETTES : thème › cuisine › plat › filtres
  function pageRecipes() {
    const nav = S.nav;
    const set = (patch) => { Object.assign(S.nav, patch); S.limit = 24; render(); };

    const q = h("input", { type: "search", enterkeyhint: "search", placeholder: "A dish, some ingredients…", value: nav.q, id: "rec-q", "aria-label": "Search" });
    // résultats tout de suite ; compteurs (cuisines, types) recalculés dès qu'on arrête de taper
    q.addEventListener("input", () => { S.nav.q = q.value; S.limit = 24; clearTimeout(pageRecipes.u); pageRecipes.u = setTimeout(updateResults, 120); clearTimeout(pageRecipes.t); pageRecipes.t = setTimeout(refreshFacets, 250); });   // une grille par rafale de frappe
    q.addEventListener("keydown", (e) => { if (e.key === "Enter") q.blur(); });
    const filterBtn = h("button", { class: "filter-btn" + (nav.filters.length ? " on" : ""), onclick: filterSheet, "aria-label": "Filters" }, svg(ICON.sliders),
      nav.filters.length ? h("span", { class: "count num" }, nav.filters.length) : null);

    const themed = S.recipes.filter((r) => !nav.theme || r.theme === nav.theme);
    const seg = h("div", { class: "seg", role: "tablist" }, [[null, "All"], ["Salé", cat("Salé")], ["Sucré", cat("Sucré")]].map(([t, l]) =>
      h("button", { role: "tab", "aria-selected": String(nav.theme === t), onclick: () => set({ theme: t, cuisine: null, plat: null }) }, l)));
    // compteurs = exactement ce qu'on obtiendra en touchant : recherche et filtres compris.
    // Recalculés en place pendant la frappe (sans reconstruire la page : le clavier de l'iPhone reste ouvert).
    function facets() {
    // cuisine et type de plat : deux listes déroulantes côte à côte (un appui, rien à faire glisser) ;
    // les nombres = exactement ce qu'on obtiendra (recherche et filtres compris)
    const scope = filtered(Object.assign({}, nav, { cuisine: null, plat: null }));
    const cuisineCounts = countBy(scope, "cuisine");
    if (nav.cuisine && !cuisineCounts.some(([c]) => c === nav.cuisine)) cuisineCounts.push([nav.cuisine, 0]);
    const cuisines = h("label", { class: "pick" }, h("span", { class: "sr-only" }, "Cuisine"),
      h("select", { id: "f-cuisine", onchange: (e) => set({ cuisine: e.target.value || null, plat: null }) },
        h("option", { value: "" }, "All cuisines"),
        cuisineCounts.map(([c, n]) => h("option", { value: c, selected: nav.cuisine === c }, cat(c) + " (" + n + ")"))));
    const plats = countBy(filtered(Object.assign({}, nav, { plat: null })), "plat");
    if (nav.plat && !plats.some(([p]) => p === nav.plat)) plats.push([nav.plat, 0]);
    const platRow = h("label", { class: "pick" }, h("span", { class: "sr-only" }, "Dish type"),
      h("select", { id: "f-plat", onchange: (e) => set({ plat: e.target.value || null }) },
        h("option", { value: "" }, "All dishes"),
        plats.map(([p, n]) => h("option", { value: p, selected: nav.plat === p }, cat(p) + " (" + n + ")"))));
    return [cuisines, platRow];
    }
    let [cuisines, platRow] = facets();
    function refreshFacets() {
      const [c, p] = facets();
      cuisines.replaceWith(c); platRow.replaceWith(p); cuisines = c; platRow = p;
    }
    nav.filters = cleanFilters(nav.filters);
    const active = nav.filters.length ? h("div", { class: "chips" }, nav.filters.map((id) => {
      const f = FBYID.get(id);
      return f ? h("button", { class: "chip active", onclick: () => { nav.filters = nav.filters.filter((x) => x !== id); S.limit = 24; render(); } }, f.short || f.label, svg(ICON.x)) : null;
    })) : null;

    // tri : bouton-icône à côté des filtres (le vrai <select> natif, invisible, est posé dessus : un appui ouvre la liste)
    const sortSel = h("select", { "aria-label": "Trier", onchange: (e) => { S.nav.sort = e.target.value; S.limit = 24; sortBtn.classList.toggle("on", e.target.value !== "best"); updateResults(); } },
      Object.entries(SORTS).map(([k, l]) => h("option", { value: k, selected: nav.sort === k }, l)));
    const sortBtn = h("label", { class: "filter-btn sort-btn" + (nav.sort && nav.sort !== "best" ? " on" : "") }, svg(ICON.sort), sortSel);
    const countEl = h("span", { class: "rcount num" });
    const resultsHead = h("div", { class: "result-h" });
    const grid = h("div", { class: "grid" });
    const more = h("div", { class: "more" });
    let list = [];
    function fill(from) {
      grid.append(...list.slice(from, S.limit).map(recipeCard));
      more.hidden = list.length <= S.limit;
    }
    function updateResults() {
      list = sorted(filtered(S.nav), S.nav.sort);
      // recettes qui correspondent mais sont masquées par le régime : on le dit, avec un moyen de les voir
      const hidden = S.nav.q && (S.diet || []).length ? filtered(S.nav, S.all).filter((r) => !Courses.dietOK(r, S.diet)) : [];
      countEl.textContent = list.length.toLocaleString("en-GB") + " recipe" + (list.length > 1 ? "s" : "") + (S.nav.sort && S.nav.sort !== "best" ? " · " + SORTS[S.nav.sort].toLowerCase() : "");
      fillEl(resultsHead,
        hidden.length ? h("p", { class: "note hidden-diet" }, plural(hidden.length, "recipe") + " hidden" + " by your diet (" + dietLabel() + ") : ",
          hidden.slice(0, 3).map((r) => h("button", { class: "link", onclick: () => openRecipe(r.id) }, r.title)), " ") : null);
      grid.replaceChildren();
      if (!list.length) grid.append(h("div", { class: "empty" }, h("b", null, "No recipes"), h("span", null, "Remove a filter or change cuisine."),
        nav.filters.length || nav.q ? h("button", { class: "btn ghost small", onclick: () => { S.nav.filters = []; S.nav.q = ""; render(); } }, "Clear all") : null));
      fill(0);
    }
    const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting) && list.length > S.limit) { const from = S.limit; S.limit += 24; fill(from); }
    }, { rootMargin: "600px" }) : null;
    if (io) io.observe(more); else more.append(h("button", { class: "btn ghost", onclick: () => { const from = S.limit; S.limit += 24; fill(from); } }, "Show more"));
    updateResults();

    return [
      h("header", { class: "top rtop" }, h("div", { class: "left" }, h("h1", null, nav.cuisine ? cat(nav.cuisine) : cat(nav.theme) || "Recipes"), countEl),
        h("a", { class: "icon-btn", href: "#creer", "aria-label": "Create a recipe" }, svg(ICON.plus)), robotChip()),
      h("div", { class: "sticky" }, h("div", { class: "searchbar" }, h("label", { class: "search" }, svg(ICON.search), q), sortBtn, filterBtn), seg),
      h("div", { class: "picks" }, cuisines, platRow), active, resultsHead, grid, more,
    ];
  }

  function filterSheet() { S.fdraft = cleanFilters(S.nav.filters); location.hash = "#filtres"; }
  function pageFilters() {
    const draft = S.fdraft || (S.fdraft = cleanFilters(S.nav.filters));
    const apply = h("button", { class: "btn primary big", onclick: () => { S.nav.filters = draft.slice(); S.limit = 24; S.fdraft = null; location.hash = "#recettes"; } });
    const refresh = () => {
      const n = filtered(Object.assign({}, S.nav, { filters: draft })).length;
      apply.textContent = n ? "Show " + n.toLocaleString("en-GB") + " recipe" + (n > 1 ? "s" : "") : "No recipes";
      apply.disabled = !n;
      view.querySelectorAll(".chip[data-f]").forEach((c) => c.setAttribute("aria-pressed", String(draft.includes(c.dataset.f))));
    };
    const toggle = (f) => {
      const i = draft.indexOf(f.id);
      if (i >= 0) draft.splice(i, 1);
      else { if (FGROUPS[f.group].mode === "one") for (let j = draft.length - 1; j >= 0; j--) if (FBYID.get(draft[j]).group === f.group) draft.splice(j, 1); draft.push(f.id); }
      refresh();
    };
    const hint = { or: "one or more", one: "just one", and: "" };
    setTimeout(refresh, 0);
    return [
      h("header", { class: "top sub" }, backBtn("#recettes"), h("div", { class: "left" }, h("h1", null, "Filters")),
        h("button", { class: "link", onclick: () => { draft.length = 0; refresh(); } }, "Clear all")),
      h("a", { class: "link small", href: "#profil" }, "Diet, allergies and excluded foods: My profile"),
      ...Object.entries(FGROUPS).map(([g, G]) => h("div", { class: "fgroup" }, h("span", { class: "eyebrow" }, G.label, hint[G.mode] ? h("span", { class: "muted" }, " · " + hint[G.mode]) : null),
        h("div", { class: "chips wrap" }, FILTERS.filter((f) => f.group === g).map((f) => h("button", { class: "chip", "data-f": f.id, "aria-pressed": String(draft.includes(f.id)), onclick: () => toggle(f) }, f.label))))),
      h("div", { class: "cta-bar" }, apply),
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ FICHE RECETTE
  async function pageRecipe(id) {
    let r = S.full[id];
    if (!r) r = (await prefetch(id)) || (S.full[id] = await api.get("/api/recipes/" + encodeURIComponent(id)));
    const sum = S.byId && S.byId.get(id) || {};
    const all = Object.assign({}, sum, r);
    const favBtn = h("button", { class: "round favbtn" + (sum.favorite ? " on" : ""), "aria-label": sum.favorite ? "Remove from favourites" : "Add to favourites", onclick: async () => {
      try { await api.post("/api/favorite", { id, on: !sum.favorite }); sum.favorite = !sum.favorite; S.picks = null; favBtn.classList.toggle("on", sum.favorite); favBtn.replaceChildren(svg(sum.favorite ? ICON.heartFull : ICON.heart)); toast(sum.favorite ? "Added to favourites" : "Removed from favourites"); }
      catch (e) { if (e.auth) pairSheet(); else toast(e.message); } } }, svg(sum.favorite ? ICON.heartFull : ICON.heart));
    const stops = r.stops;
    const machineSteps = r.steps.filter((s) => s.machine).length;
    const checked = S.checked[id] || (S.checked[id] = new Set());
    S.scaleBy = S.scaleBy || {};
    const f = factorOf(r), people = S.scaleBy[id] || homeServings(r) || r.servings;
    const setPeople = (n) => { if (!r.servings) return; S.scaleBy[id] = Math.max(1, Math.min(r.servings * 4, n)); render(); };
    // limite : 2,2 kg dans le bol, ou la recette d'origine si elle dépasse déjà (partie vapeur ou four)
    const load = bowlLoad(r, f), bowlMax = Math.max(2200, bowlLoad(r, 1));
    const nIng = r.ingredients.reduce((n, g) => n + g.items.length, 0);
    const tab = (k, l) => h("button", { role: "tab", "aria-selected": String(S.rtab === k), onclick: () => { S.rtab = k; render(); } }, l);
    const content = S.rtab === "ing"
      ? h("div", { class: "ings" }, r.ingredients.map((g) => h("div", { class: "ing-group" }, g.group ? h("span", { class: "eyebrow" }, g.group) : null,
          g.items.map((it, j) => { const key = (g.group || "") + j + it.name;
            const pots = Guide.potsFor(it, null, f), mine = Guide.potsFor(it, S.fridge || [], f);
            const alts0 = Guide.subsFor(it.name), alts = pots.length || alts0 ? [...pots.map((p) => p.text.replace(/^≈ /, "") + (p.tip ? " (" + p.tip + ")" : "")), ...(alts0 || [])] : null;
            return h("div", { class: "ing-wrap" },
              h("button", { class: "ing" + (checked.has(key) ? " done" : ""), onclick: (e) => { if (checked.has(key)) checked.delete(key); else checked.add(key); e.currentTarget.classList.toggle("done"); } },
                h("span", { class: "box" }, svg(ICON.check)), h("span", { class: "name" }, it.name, it.note ? h("small", null, it.note) : null, mine.length ? h("small", { class: "pot" }, "or " + mine[0].text) : null),
                h("span", { class: "qty num" + (f !== 1 ? " scaled" : "") }, scaleDisp(it.qty, it.unit, f))),
              alts ? h("details", { class: "alt" }, h("summary", { "aria-label": "Replace " + it.name.split(/[,(]/)[0].trim(), title: "Replace" }, svg(ICON.swap)),
                h("ul", null, alts.map((a) => h("li", null, a)))) : null); }))),
          h("p", { class: "muted small hint" }, "Tap an ingredient to tick it off when it's ready."))
      : comic(r);
    return [
      h("div", { class: "hero" }, cover(all, true, true), h("span", { class: "shade" }),
        h("button", { class: "round backbtn", "aria-label": "Back", onclick: () => history.length > 1 ? history.back() : (location.hash = "#recettes") }, svg(ICON.back)), favBtn,
        h("div", { class: "hero-txt" }, h("span", { class: "eyebrow light" }, [cat(r.theme), cat(r.cuisine), cat(r.plat)].filter(Boolean).join(" · ")), h("h1", null, r.title))),
      h("div", { class: "facts" },
        h("div", { class: "fact" }, svg(ICON.clock), h("b", { class: "num" }, minutes(r.totalMinutes) || "—"), h("span", null, "in total")),
        h("div", { class: "fact people" }, svg(ICON.users),
          r.servings ? h("div", { class: "ps" }, h("button", { "aria-label": "One person fewer", onclick: () => setPeople(people - 1) }, "−"), h("b", { class: "num" }, people), h("button", { "aria-label": "One more person", onclick: () => setPeople(people + 1) }, "+")) : h("b", null, "—"),
          h("span", null, "servings")),
        h("div", { class: "fact" }, svg(ICON.gauge), h("b", null, ["", "Easy", "Medium", "Hard"][r.difficulty] || "—"), h("span", null, "difficulty"))),
      h("div", { class: "autonomy" + (stops <= 2 ? " good" : "") }, h("span", { class: "big num" }, stops),
        h("div", null, h("b", null, stops === 0 ? "The robot does it all" : plural(stops, "stop") + " for you, the rest by itself"),
          h("p", { class: "muted small" }, plural(machineSteps, "setting") + (machineSteps > 1 ? " in a row" : "") + ", it beeps when it's your turn."))),
      r.hotBlend ? h("p", { class: "note" }, "This recipe blends hot contents: you'll allow it once when you start.") : null,
      (() => { const iss = Courses.dietIssues(r, S.diet); return iss.length ? h("div", { class: "note warn" },
        h("b", null, "Not suitable for your diet (" + dietLabel() + ") : "),
        iss.map((x) => { const alts = Guide.subsFor(x.item.name); return h("span", null, x.item.name + (alts ? " → replace with " + alts[0] : "") + ". "); })) : null; })(),
      (() => { const se = Courses.seasonOf(all); return se.ok ? h("p", { class: "note good" }, "In season: " + se.in.join(", ") + ".") : se.out.length ? h("p", { class: "note" }, "Out of season: " + se.out.join(", ") + " (tinned or frozen is fine).") : null; })(),
      r.nutrition && S.settings.nutrition.kcal && !Courses.isBatchKcal(all) ? h("p", { class: "muted small" }, "One portion ≈ " + Math.round(100 * r.nutrition.kcal / S.settings.nutrition.kcal) + " % of your daily target (" + S.settings.nutrition.kcal + " kcal)" + (S.settings.nutrition.protein ? " and " + Math.round(100 * r.nutrition.proteines / S.settings.nutrition.protein) + " % of your protein." : ".")) : null,
      String(id).startsWith("user-") ? h("div", { class: "btn-row" }, h("button", { class: "btn ghost", onclick: () => { S.draft = { id, title: r.title, servings: r.servings, totalMinutes: r.totalMinutes, ingredients: r.ingredients.flatMap((g) => g.items), steps: r.steps.map((s) => ({ text: s.text, machine: s.machine || null })) }; location.hash = "#creer"; } }, "Edit"),
        h("button", { class: "btn danger", onclick: () => openSheet(h("h2", null, "Delete “" + r.title + " » ?"), h("p", { class: "muted" }, "The recipe will be deleted from the robot."),
          h("button", { class: "btn danger", onclick: async () => { try { await api.post("/api/recipes/delete", { id }); closeSheet(); await loadRecipes(); location.hash = "#recettes"; toast("Recipe deleted"); } catch (e) { toast(e.message); } } }, "Delete"),
          h("button", { class: "btn ghost", onclick: closeSheet }, "Cancel")) }, "Delete")) : null,
      (() => { const c = Courses.recipeCost(r), e = c.euros * f; return c.coverage > .5 ? h("p", { class: "cost" }, svg(ICON.euro), "≈ " + Courses.euro(e) + " for " + (people || "?") + " · " + Courses.euro(e / (people || 1)) + " per person") : null; })(),
      readyBanner(r),
      h("div", { class: "btn-row" }, h("button", { class: "btn ghost small", onclick: () => readySheet(r) }, svg(ICON.clock), "Ready by…"),
        h("button", { class: "btn ghost small", onclick: () => missingSheet(r) }, svg(ICON.swap), "I'm missing…")),
      h("div", { class: "seg tabs-r", role: "tablist" }, tab("ing", "Ingredients · " + nIng), tab("steps", "In pictures")),
      content,
      f !== 1 ? h("p", { class: "note" + (load > bowlMax ? " warn" : "") }, load > bowlMax
        ? "Too much for the bowl: about " + fmtNum(load / 1000) + " kg of ingredients (2.2 kg maximum). Do it in two batches."
        : "Quantities adjusted for " + people + " servings (×" + fmtNum(f) + "). The robot will weigh the new quantities; cooking times stay as in the recipe — taste and cook longer if needed.") : null,
      r.nutrition ? h("div", { class: "nutri" }, svg(ICON.heartbeat),
        h("div", null, h("b", { class: "num" }, r.nutrition.kcal + " kcal"), h("span", null, Courses.isBatchKcal(all) ? "for the whole recipe" : "per portion")),
        h("div", null, h("b", { class: "num" }, r.nutrition.proteines + " g"), h("span", null, "protein")),
        h("div", null, h("b", { class: "num" }, r.nutrition.glucides + " g"), h("span", null, "carbs")),
        h("div", null, h("b", { class: "num" }, r.nutrition.lipides + " g"), h("span", null, "fat"))) : null,
      r.notes ? h("div", { class: "upnext" }, h("span", { class: "eyebrow" }, "Tip"), h("p", null, r.notes)) : null,
      notesBlock(r),
      h("button", { class: "btn ghost", onclick: helpSheet }, "A problem with this recipe?"),
      r.imageCredit ? h("p", { class: "credit" }, "Photo : " + r.imageCredit) : null,
      h("div", { class: "cta-bar" }, h("div", { class: "inner two" },
        h("button", { class: "btn ghost big", onclick: () => (location.hash = "#guide/" + encodeURIComponent(id) + "/0") }, svg(ICON.steps), "Step by step"),
        h("button", { class: "btn primary big", onclick: () => startFlow(r) }, svg(ICON.play), "Start"))),
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ explications d'une étape (pas à pas, BD, cuisson)
  // ce que l'utilisateur doit faire / toucher, en clair
  function todo(r, i) {
    const s = r.steps[i], first = r.steps.findIndex((x) => x.machine);
    if (s.stop === "end") return "This happens outside the robot: do it yourself.";
    if (!s.machine) {
      if (i < first) return "Get this ready before starting the robot.";
      if (s.stop === "add") return "The robot stops and beeps. Open the lid, add, close: it restarts by itself (or tap “Added” on the phone).";
      return "The robot stops and beeps. Do it, then tap “Done” on the phone.";
    }
    const w = s.weigh ? " Pour slowly: the scale weighs (" + s.weigh.grams + " g) and the phone tells you when it's right." : "";
    if (i === first) return "Put the ingredients in the bowl and close the lid." + w + " Then tap “Start” on the phone: the robot starts by itself, you don't press anything else.";
    if (s.stop === "add") return "The robot stops and beeps. Open the lid, add the ingredients, close." + w + " It restarts by itself after 5 seconds.";
    if (s.stop === "hand") return "The robot stops: do the action, then tap “Done”.";
    return "Nothing to do: the robot carries on by itself.";
  }
  function ingChips(r, s) {
    const its = Guide.stepIngredients(r, s);
    const f = factorOf(r);
    return its.length ? h("div", { class: "need" }, its.map((it) => h("span", null, h("b", null, it.name), [it.qty, it.unit].filter(Boolean).length ? " " + scaleDisp(it.qty, it.unit, f) : "", (() => { const m = Guide.potsFor(it, S.fridge || [], f); return m.length ? h("small", { class: "pot" }, " or " + m[0].text) : null; })()))) : null;
  }
  // la recette en BD : une case par étape (dessin + bulle)
  function comic(r) {
    return h("div", { class: "comic" }, r.steps.map((s, i) => {
      const sc = Guide.scene(s, r);
      return h("figure", { class: "panel " + sc.who },
        h("div", { class: "ph-head" }, h("span", { class: "pn num" }, "Step " + (i + 1)),
          h("span", { class: "who" }, sc.who === "robot" ? "THE ROBOT" : "YOUR TURN")),
        h("div", { class: "ill", html: Guide.sceneSvg(sc.kind, sc.info) }),
        h("figcaption", { class: "bubble" }, Guide.plain(s.text)),
        ingChips(r, s),
        s.machine ? h("span", { class: "plain" }, Guide.describe(s.machine)) : null,
        !s.machine && timerOf(s.text) ? h("div", { class: "ptimer" }, timerButton(r.title.slice(0, 24) + " · step " + (i + 1), timerOf(s.text))) : null);
    }));
  }

  // ------------------------------------------------------------------ PAS À PAS : un écran par étape
  async function pageGuide(id, n) {
    let r = S.full[id];
    if (!r) r = (await prefetch(id)) || (S.full[id] = await api.get("/api/recipes/" + encodeURIComponent(id)));
    const N = r.steps.length, i = Math.max(0, Math.min(N - 1, n | 0)), s = r.steps[i];
    const sc = Guide.scene(s, r);
    const go = (k) => { location.replace("#guide/" + encodeURIComponent(id) + "/" + k); };
    // « ajoute, puis le robot cuit » : c'est d'abord à toi (le schéma dit « Ajouter »)
    const youFirst = sc.who === "robot" && s.stop === "add";
    const card = h("div", { class: "gstep " + (youFirst ? "toi" : sc.who) },
      S.settings.kid && adultNeeded(s) ? h("p", { class: "note warn kidwarn" }, "With an adult: this step heats or cuts.") : null,
      h("div", { class: "ill big", html: Guide.sceneSvg(sc.kind, sc.info) }),
      h("span", { class: "who" }, youFirst ? "You, then the robot" : sc.who === "robot" ? "The robot is working" : "Your turn"),
      h("p", { class: "gtext" }, Guide.plain(s.text)),
      // les ingrédients à ajouter et le réglage du robot sont déjà écrits à côté du schéma : pas de doublon
      ingChips(r, s) ? h("div", { class: "gsec" }, h("span", { class: "eyebrow" }, "You need"), ingChips(r, s)) : null,
      h("div", { class: "gsec todo" }, h("span", { class: "eyebrow" }, "What you do"), h("p", null, todo(r, i)),
        !s.machine ? timerButton(r.title.slice(0, 24) + " · step " + (i + 1), timerOf(s.text)) : null));
    const spoken = () => Guide.plain(s.text) + ". " + (s.machine ? Guide.describe(s.machine) + " " : "") + todo(r, i);
    if (V.on && S.lastSpoken !== id + ":" + i) { S.lastSpoken = id + ":" + i; setTimeout(() => say(spoken()), 300); }
    const voice = voiceButtons({ next: () => i < N - 1 && go(i + 1), prev: () => i > 0 && go(i - 1), repeat: () => say(spoken()) }, spoken);
    // pas de geste de glissement (choix produit) : on avance avec les gros boutons ou la voix
    return [
      h("header", { class: "gtop" },
        h("button", { class: "round flat", "aria-label": "Close", onclick: () => (location.hash = "#recette/" + encodeURIComponent(id)) }, svg(ICON.x)), voice,
        h("div", { class: "gt" }, h("span", { class: "eyebrow" }, "Step " + (i + 1) + " of " + N), h("b", null, r.title))),
      h("div", { class: "timeline" }, r.steps.map((_, k) => h("i", { class: k < i ? "d" : k === i ? "c" : "" }))),
      card,
      h("div", { class: "cta-bar" }, h("div", { class: "inner two" },
        h("button", { class: "btn ghost big", disabled: i === 0, onclick: () => go(i - 1) }, svg(ICON.prev), "Previous"),
        i < N - 1 ? h("button", { class: "btn primary big", onclick: () => go(i + 1) }, "Next", svg(ICON.next))
                  : h("button", { class: "btn primary big", onclick: () => startFlow(r) }, svg(ICON.play), "Start"))),
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ J'AI ENVIE DE…
  // compris en langage courant : ingrédients (fautes de frappe corrigées), « sans … », durée, cuisine, type de plat, envies
  function wishCard(x) {
    const c = recipeCard(x.r);
    c.querySelector(".ct").append(h("span", { class: "why" },
      x.has.map((w) => h("span", { class: "ok" }, w)), x.missing.map((w) => h("span", { class: "no" }, "without " + w))));
    return c;
  }
  function pageEnvie() {
    const q = h("input", { type: "search", enterkeyhint: "search", value: S.wish || "", placeholder: "“I have chicken and rice”, “light without pork in 20 min”…", id: "wish-q", "aria-label": "What do you fancy?" });
    const out = h("div", { class: "wish-out" });
    const IDEAS = ["I have chicken and rice", "Quick and light", "A chocolate dessert", "Cheesy pasta in 20 min", "Spicy veggie", "Comforting soup", "Gluten-free fish", "Asian without pork", "For the kids", "The robot does it all"];
    const ideas = h("div", { class: "chips wrap wish-ideas" }, IDEAS.map((t) => h("button", { class: "chip", onclick: () => { q.value = t; more.full = more.part = false; run(); } }, t)));
    const more = { full: false, part: false };   // 12 idées d'abord, le reste en un appui
    const grid = (list, n, key) => [h("div", { class: "grid" }, list.slice(0, more[key] ? 40 : n).map(wishCard)),
      !more[key] && list.length > n ? h("button", { class: "btn ghost more-btn", onclick: () => { more[key] = true; run(); } }, "Show the " + (Math.min(list.length, 40) - n) + " others") : null];
    function run() {
      S.wish = q.value;
      const t = q.value.trim();
      ideas.hidden = !!t;   // les idées toutes faites disparaissent dès qu'on cherche : les résultats montent
      if (!t) {
        fillEl(out, h("div", { class: "wish-help" }, h("b", null, "Just type normally"),
          h("p", { class: "muted" }, "Ingredients you have, a craving, a time, a cuisine… It understands “without pork”, “in 20 minutes”, “for 6”, “light”, “spicy”, “indian”, “dessert”, and fixes typos.")));
        return;
      }
      const res = Guide.wish(S.recipes, t), P = res.parsed;
      const full = res.list.filter((x) => x.full), part = res.list.filter((x) => !x.full);
      const chips = [...P.ings.map((g) => g.word), ...P.understood];
      fillEl(out, 
        chips.length ? h("div", { class: "understood", "aria-label": "I understood" }, h("span", { class: "muted small" }, "I understood:"), chips.map((c) => h("span", { class: "chip got" }, c))) : null,
        res.typos.length ? h("p", { class: "muted small" }, "Corrected: " + res.typos.join(", ")) : null,
        h("h2", { class: "num" }, res.list.length === 0 ? "No ideas with all that" : full.length ? full.length + " idea" + (full.length > 1 ? "s" : "") + " for you" : "Nothing with everything, but…"),
        full.length ? grid(full, 12, "full") : null,
        part.length && res.asked > 1 ? h("h2", { class: "sub-h" }, "With some of your ingredients · " + part.length) : null,
        part.length && res.asked > 1 ? grid(part.slice(0, 24), 6, "part") : null,
        !res.list.length ? h("div", { class: "empty" }, h("b", null, "Nothing matches"), h("span", null, "Remove a condition (time, “without …”) or try another ingredient.")) : null);
      Guide.observe(out);
    }
    q.addEventListener("input", () => { more.full = more.part = false; clearTimeout(pageEnvie.t); pageEnvie.t = setTimeout(run, 160); });
    q.addEventListener("keydown", (e) => { if (e.key === "Enter") q.blur(); });
    run();
    return [
      h("header", { class: "top sub" }, backBtn("#accueil"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "Bae best bae cuisine"), h("h1", null, "I fancy…")), robotChip()),
      h("label", { class: "search big" }, svg(ICON.spark), q),
      ideas,
      out,
    ];
  }

  // ------------------------------------------------------------------ MINUTEURS (four, repos, frigo…)
  // gardés dans le téléphone avec leur heure de fin : ils continuent même si la page est rechargée
  const TM = { list: (() => { try { return JSON.parse(store.get("timers") || "[]"); } catch (_) { return []; } })() };
  const saveTimers = () => store.set("timers", JSON.stringify(TM.list));
  const timersEl = h("div", { class: "timers", role: "region", "aria-label": "Minuteurs" });   // pas de live : le décompte changerait chaque seconde
  document.body.append(timersEl);
  // durée lisible dans un texte : « 25 min », « 1 h 30 », « 20 à 25 minutes » (on prend la plus longue)
  function timerOf(text) {
    const t = Guide.norm(text);
    let m = /(\d+)\s*h(?:eures?)?\s*(\d+)?/.exec(t), mins = 0;
    if (m && /\d+\s*h(eures?)?\b/.test(t)) mins = Number(m[1]) * 60 + (Number(m[2]) || 0);
    const r = /(\d+)\s*(?:a|-|à|to)\s*(\d+)\s*(?:min|mins|minutes)\b/.exec(t), s = /(\d+)\s*(?:min|minutes|mn)\b/.exec(t);
    if (r) mins = Math.max(mins, Number(r[2])); else if (s) mins = Math.max(mins, Number(s[1]));
    return mins > 0 && mins <= 24 * 60 ? mins : 0;
  }
  function startTimer(label, mins) {
    TM.list.push({ id: Date.now() + "" + Math.random(), label, end: Date.now() + mins * 60000, total: mins * 60000 });
    saveTimers(); drawTimers(); toast("Timer started: " + label + " (" + minutes(mins) + ")");
  }
  function timerButton(label, mins) {
    return mins ? h("button", { class: "timer-btn", onclick: (e) => { e.stopPropagation(); startTimer(label, mins); } }, svg(ICON.clock), "Timer " + minutes(mins)) : null;
  }
  function drawTimers() {
    fillEl(timersEl, ...TM.list.map((t) => {
      const left = t.end - Date.now(), done = left <= 0;
      return h("div", { class: "tmr" + (done ? " done" : "") },
        h("span", { class: "tl" }, t.label), h("b", { class: "num", "data-tm": t.id }, done ? "Finished" : clock(left)),
        done ? null : h("button", { "aria-label": "One more minute", onclick: () => { t.end += 60000; saveTimers(); drawTimers(); } }, "+1"),
        h("button", { "aria-label": done ? "OK" : "Stop the timer", onclick: () => { TM.list = TM.list.filter((x) => x !== t); saveTimers(); drawTimers(); } }, done ? "OK" : svg(ICON.x)));
    }));
    timersEl.hidden = !TM.list.length;
  }
  setInterval(() => {
    for (const t of TM.list) {
      const left = t.end - Date.now(), el = timersEl.querySelector('[data-tm="' + t.id + '"]');
      if (left <= 0 && !t.rung) { t.rung = true; saveTimers(); beep(5); say("Timer finished: " + t.label); drawTimers(); toast("" + t.label + ": time's up"); }
      else if (el && left > 0) el.textContent = clock(left);
    }
  }, 1000);

  // ------------------------------------------------------------------ VOIX : lecture à voix haute + commandes
  // Lecture : fonctionne partout (iPhone compris). Commandes vocales : il faut que le navigateur ait la reconnaissance
  // vocale ET une connexion sécurisée (https) — l'iPhone la refuse sur http://IP ; elle est prévue sur le robot.
  const V = { on: store.get("voice") === "1", rec: null, listening: false, handlers: null };
  function say(text) {
    if (!V.on || !("speechSynthesis" in window) || !text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/\s*\([^)]*\)/g, ""));
      u.lang = "en-GB"; u.rate = 1;
      const v = speechSynthesis.getVoices().find((x) => /^en-GB/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang)); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (_) {}
  }
  function voiceButtons(handlers, readNow) {
    V.handlers = handlers;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const readBtn = h("button", { class: "vbtn" + (V.on ? " on" : ""), "aria-pressed": String(V.on), onclick: () => {
      V.on = !V.on; store.set("voice", V.on ? "1" : "0"); readBtn.classList.toggle("on", V.on); readBtn.setAttribute("aria-pressed", String(V.on));
      if (V.on) { say("Read-aloud turned on."); if (readNow) setTimeout(() => say(readNow()), 1200); } else if ("speechSynthesis" in window) speechSynthesis.cancel();
    } }, svg(ICON.speaker), "Voice");
    const micBtn = h("button", { class: "vbtn" + (V.listening ? " on" : ""), onclick: () => {
      if (!SR || !window.isSecureContext) { toast("Voice commands: not possible here (a secure connection is needed). Planned on the robot; read-aloud does work."); return; }
      if (V.listening) { V.listening = false; try { V.rec.stop(); } catch (_) {} micBtn.classList.remove("on"); return; }
      V.rec = new SR(); V.rec.lang = "en-GB"; V.rec.continuous = true; V.rec.interimResults = false;
      V.rec.onresult = (e) => { const said = Guide.norm(e.results[e.results.length - 1][0].transcript); voiceCommand(said); };
      V.rec.onend = () => { if (V.listening) try { V.rec.start(); } catch (_) {} };
      V.listening = true; micBtn.classList.add("on"); try { V.rec.start(); } catch (_) {}
      toast("I'm listening: “next”, “previous”, “repeat”, “pause”, “added”, “timer 10 minutes”");
    } }, svg(ICON.mic), "Commands");
    return h("div", { class: "vrow" }, readBtn, micBtn);
  }
  function voiceCommand(said) {
    const H = V.handlers || {};
    if (/suivant|apres|ensuite|next/.test(said) && H.next) return H.next();
    if (/precedent|retour|avant|previous|back/.test(said) && H.prev) return H.prev();
    if (/repete|relis|redis|encore|repeat|again/.test(said) && H.repeat) return H.repeat();
    if (/c.?est ajoute|ajoute|c.?est fait|c.?est bon|termine|added|done|finished/.test(said)) return control("added")();
    if (/\bpause\b/.test(said)) return control("pause")();
    if (/reprend|continue|resume/.test(said)) return control("resume")();
    const m = /(?:minuteur|timer)\s*(?:de\s*|for\s*)?(\d+)/.exec(said); if (m) return startTimer("Timer", Number(m[1]));
    // « stop » : jamais d'arrêt du moteur à la voix sans confirmation à l'écran
    if (/\bstop\b|arrete/.test(said)) return confirmStop();
  }

  // ------------------------------------------------------------------ PROPORTIONS
  // sous 10 : un quart, un tiers ou une moitié restent exacts (¼ c. à café et non ⅓), le reste au dixième
  const NICE_FRAC = [[0.25, "25"], [1 / 3, "33"], [0.5, "5"], [2 / 3, "66"], [0.75, "75"]];
  const fmtNum = (x) => {
    if (x >= 100) return String(Math.round(x / 5) * 5);
    if (x >= 10) return String(Math.round(x));
    const w = Math.floor(x), fr = NICE_FRAC.find(([v]) => Math.abs(x - w - v) < 0.03);
    return fr ? w + "." + fr[1] : String(Math.round(x * 10) / 10);
  };
  const FRAC = { "0,25": "¼", "0,5": "½", "0,75": "¾", "0,33": "⅓", "0,3": "⅓", "0,66": "⅔", "0,7": "¾" };
  function niceQty(q) {
    if (q == null || q === "") return q;
    let t = String(q).trim().replace(/(\d)\.(\d)/g, "$1,$2");
    const sl = { "1/2": "½", "1/4": "¼", "3/4": "¾", "1/3": "⅓", "2/3": "⅔" }[t]; if (sl) return sl;
    const m = /^(\d*)(?:,(\d+))?$/.exec(t);
    if (m && m[2] !== undefined) { const frac = FRAC["0," + m[2]]; if (frac) return (m[1] && m[1] !== "0" ? m[1] : "") + frac; }
    return t.replace(/(\d),(\d)/g, "$1.$2");
  }
  function scaleQty(q, f) {
    if (!q || f === 1) return q;
    const s = String(q).replace(",", ".").trim(), fr = /^(\d+)\/(\d+)$/.exec(s), rg = /^([\d.]+)\s*(-|à|a|to)\s*([\d.]+)$/.exec(s);
    if (fr) return fmtNum(+fr[1] / +fr[2] * f);
    if (rg) return fmtNum(+rg[1] * f) + " to " + fmtNum(+rg[3] * f);
    const n = parseFloat(s); return isNaN(n) ? q : fmtNum(n * f);
  }
  // quantité + unité à l'échelle : g → kg et ml/cl → l au-delà de 1 kg / 1 l, pièces arrondies au demi (jamais 0,4 œuf)
  function scaleDisp(qty, unit, f) {
    const u = String(unit || "").trim(), nu = Guide.norm(u);
    if (!qty) return u;   // ingrédient sans quantité (« sel », « poivre ») : l'unité seule, souvent vide
    const s = String(qty).replace(",", ".").trim(), n = /^[\d.]+$/.test(s) ? parseFloat(s) : NaN;
    if (!isNaN(n)) {
      const v = n * f, kg = (x, big, small) => { const r = Math.round(x / 1000 * 20) / 20; return String(r) + " " + big; };
      if ((nu === "g" || nu === "ml") && v >= 1000) return kg(v, nu === "g" ? "kg" : "l");
      if (nu === "cl" && v >= 100) return kg(v * 10, "l");
      if (nu === "") { const r = v < 1 ? Math.max(.5, Math.round(v * 2) / 2) : v < 10 ? Math.round(v * 2) / 2 : Math.round(v); return niceQty(String(r).replace(".", ",")); }
    }
    return [niceQty(scaleQty(qty, f)), u].filter(Boolean).join(" ");
  }
  // foyer : chaque plat « par personne » s'ouvre au nombre de parts du foyer (pas les pains, gâteaux, bocaux, boissons…)
  const NOT_PER_PERSON = /^(sauces et bases|bases sucrees|pains|confiseries|gateaux|patisserie|biscuits|boissons|bebe)$/;
  const homeServings = (r) => { const hh = +(S.settings && S.settings.household) || 0; return hh > 0 && r.servings > 0 && !NOT_PER_PERSON.test(norm(r.plat || "")) ? Math.min(r.servings * 4, hh) : 0; };
  const factorOf = (r) => { const want = (S.scaleBy && S.scaleBy[r.id]) || homeServings(r); return want && r.servings ? want / r.servings : 1; };
  function bowlLoad(r, f) {
    let g = 0;
    for (const gr of r.ingredients || []) for (const it of gr.items) {
      const q = parseFloat(String(it.qty).replace(",", ".")) || 0, u = Guide.norm(it.unit || "");
      g += u === "kg" || u === "l" ? q * 1000 : u === "g" || u === "ml" ? q : u === "cl" ? q * 10 : 0;
    }
    return g * f;
  }

  // ------------------------------------------------------------------ NOTES ET HISTORIQUE
  S.notes = {};
  async function loadNotes() { if (!api.token) return; try { S.notes = (await api.get("/api/notes")).notes || {}; } catch (_) {} }
  const noteOf = (id) => S.notes[id] || { rating: 0, note: "", made: [] };
  function notesBlock(r) {
    const n = noteOf(r.id);
    const save = async (patch) => {
      try { const res = await api.post("/api/notes", Object.assign({ id: r.id }, patch)); S.notes[r.id] = res.note; return true; }
      catch (e) { if (e.auth) pairSheet(); else toast(e.message); return false; }
    };
    const stars = h("div", { class: "stars", role: "radiogroup", "aria-label": "My rating" }, [1, 2, 3, 4, 5].map((k) =>
      h("button", { role: "radio", "aria-checked": String(n.rating === k), "aria-label": k + " out of 5", class: k <= n.rating ? "on" : "", onclick: async () => { if (await save({ rating: n.rating === k ? 0 : k })) render(); } }, svg(ICON.star))));
    const ta = h("textarea", { id: "note-" + r.id, rows: 3, placeholder: "My notes: “less salt”, “5 more min”, “perfect with rice”…" }, n.note || "");
    ta.addEventListener("change", async () => { if (await save({ note: ta.value })) toast("Note saved"); });
    const last = n.made.length ? new Date(n.made[n.made.length - 1]).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "";
    return h("section", { class: "notes" },
      h("div", { class: "nh" }, h("h2", null, "My notes"), stars),
      h("p", { class: "muted small" }, n.made.length ? "Made " + n.made.length + " times · last time on " + last : "Never made yet.",
        " ", h("button", { class: "link", onclick: async () => { if (await save({ made: true })) { toast("Added to history"); render(); } } }, "I made it")),
      ta);
  }
  const recentlyMade = () => Object.entries(S.notes).filter(([id, n]) => n.made && n.made.length && S.byId.has(id))
    .sort((a, b) => b[1].made[b[1].made.length - 1].localeCompare(a[1].made[a[1].made.length - 1])).map(([id]) => S.byId.get(id));
  const topRated = () => Object.entries(S.notes).filter(([id, n]) => n.rating >= 4 && S.byId.has(id)).sort((a, b) => b[1].rating - a[1].rating).map(([id]) => S.byId.get(id));

  // ------------------------------------------------------------------ MON FRIGO
  // placard (on l'a toujours) et herbes fraîches (facultatives) : ne comptent pas comme « il manque »
  const PANTRY = /\b(sel|poivre|huile|eau|sucre|farine|epices?|bouillon|vinaigre|levure|cumin|paprika|curry|curcuma|cannelle|muscade|origan|thym|laurier|romarin|moutarde|sauce soja|concentre|maizena|fecule|bicarbonate|vanille|piment|herbes de provence|ail en poudre|gingembre moulu|coriandre moulue|glacons|matiere grasse|persil|ciboulette|coriandre|basilic|aneth|menthe|cerfeuil|estragon|herbes|salt|pepper|oil|water|sugar|flour|spices?|stock|vinegar|yeast|baking powder|cumin|paprika|curry|turmeric|cinnamon|nutmeg|oregano|thyme|bay|rosemary|mustard|soy sauce|cornflour|bicarbonate|vanilla|chilli|herbs)\b/;
  const stemF = (w) => Guide.norm(w).replace(/[^a-z ]/g, " ").trim().replace(/(s|x)$/, "");
  function fridgeMatch(have, r) {
    const ings = (r.ing || []).map((x) => Guide.norm(x)).filter((x) => !PANTRY.test(x));
    if (!ings.length) return null;
    const got = [], miss = [];
    for (const x of ings) (have.some((hv) => x.includes(hv)) || Guide.potsFor({ name: x }, S.fridge || []).length ? got : miss).push(x.split(/[,(]/)[0].trim());
    return got.length ? { got, miss } : null;
  }
  // Mon frigo : un frigo et un placard dessinés (les portes s'ouvrent au toucher), et dessous leur contenu rangé par
  // rayon. Chaque ingrédient va tout seul au bon endroit (sel → placard, poulet → frigo). La recherche propose les
  // ~2 500 ingrédients des recettes, mais on peut taper n'importe quoi. Ajouter / retirer ne reconstruit pas la page.
  const RAYONS = [
    // [zone, rayon, motif sur le nom normalisé] — l'ordre compte (lait de coco avant lait, thon en boîte avant thon…)
    ["placard", "Tins and jars", /\b(lait de coco|creme de coco|conserve|en boite|boite de|concasse|coulis|concentre|pulpe de tomate|tomates? pelees|mais|haricots? rouges?|pois chiches|olives?|cornichons?|capres|coconut milk|coconut cream|tinned|canned|tin of|can of|chopped tomatoes|passata|tomato puree|sweetcorn|kidney beans|chickpeas|olives?|gherkins?|capers)\b/],
    ["placard", "Spices and seasonings", /\b(sel|poivre|epices?|cumin|paprika|curry|curcuma|cannelle|muscade|origan|laurier|herbes de provence|piment|vanille|bouillon|cube|garam|ras el hanout|cardamome|clous? de girofle|anis|safran|fenugrec|sumac|levure|bicarbonate|gelatine|agar|salt|pepper|spices?|turmeric|cinnamon|nutmeg|oregano|bay|mixed herbs|chilli|vanilla|stock|cube|cardamom|cloves|star anise|saffron|sumac|yeast|baking powder|bicarbonate|gelatine)\b/],
    ["placard", "Oils, vinegars, sauces", /\b(huile|vinaigre|sauce|ketchup|mayonnaise|moutarde|tahini|nuoc|worcestershire|tabasco|harissa|pesto|miso|oil|vinegar|sauce|mustard|tahini|fish sauce|worcestershire|tabasco|harissa|pesto|miso)\b/],
    ["placard", "Sweet things", /\b(sucre|cassonade|chocolat|cacao|miel|confiture|sirop|pate a tartiner|biscuits?|speculoos|caramel|nougat|pralin|chamallows?|guimauves?|bonbons?|meringues?|cookies?|pepites|sugar|chocolate|cocoa|honey|jam|syrup|spread|biscuits?|caramel|nougat|marshmallows?|sweets|meringues?|cookies?|chips)\b/],
    ["placard", "Nuts, dried fruit and seeds", /\b(amandes?|noix|noisettes?|pignons?|raisins secs|graines?|sesame|cacahuetes?|pistaches?|dattes?|abricots secs|pruneaux|coco rapee|lin|chia|almonds?|walnuts?|hazelnuts?|pine nuts|raisins|sultanas|seeds?|sesame|peanuts?|pistachios?|dates?|dried apricots|prunes|desiccated coconut|flaxseed|chia)\b/],
    ["placard", "Starches and flours", /\b(riz|pates|spaghetti|tagliatelles?|penne|fusilli|macaroni|lasagnes?|nouilles|vermicelles?|semoule|quinoa|boulgour|polenta|farine|maizena|fecule|chapelure|lentilles|pois casses|haricots? secs|flocons|avoine|pain|biscottes?|tortillas?|couscous|ble|rice|pasta|noodles|couscous|quinoa|bulgur|polenta|flour|cornflour|breadcrumbs|lentils|split peas|dried beans|oats|bread|crackers|tortillas?|wraps?)\b/],
    ["placard", "Long-keeping veg", /\b(pommes? de terre|patates?|oignons?|echalotes?|ail|gousses?|potato(es)?|onions?|shallots?|garlic|cloves?)\b/],
    ["frigo", "Meat and fish", /\b(poulet|dinde|boeuf|veau|porc|agneau|viande|hache|saucisses?|lardons?|jambon|bacon|chorizo|canard|escalopes?|steaks?|saumon|poisson|cabillaud|truite|thon|crevettes?|gambas|colin|merlu|moules?|calamars?|filets?|cuisses?|blancs? de|magret|rotis?|merguez|anchois|sardines?|haddock|lieu|chicken|turkey|beef|veal|pork|lamb|meat|mince|sausages?|bacon|ham|chorizo|duck|steaks?|salmon|fish|cod|trout|tuna|prawns?|haddock|mussels?|squid|fillets?|thighs?|breasts?)\b/],
    ["frigo", "Eggs and dairy", /\b(oeufs?|jaunes?|lait|creme|beurre|fromage|yaourts?|emmental|comte|gruyere|parmesan|mozzarella|feta|chevre|ricotta|mascarpone|skyr|cheddar|brie|camembert|raclette|roquefort|reblochon|burrata|halloumi|kefir|petits? suisses?|faisselle|eggs?|yolks?|milk|cream|butter|cheese|yogh?urts?|cheddar|parmesan|mozzarella|feta|ricotta|mascarpone|brie|camembert|halloumi|kefir|creme fraiche)\b/],
    ["frigo", "Fruit and veg", /\b(tomates?|carottes?|courgettes?|poivrons?|aubergines?|concombres?|salade|laitue|epinards?|choux?|brocolis?|chou-fleur|poireaux?|celeri|champignons?|haricots? verts|petits pois|asperges?|radis|betteraves?|navets?|panais|potirons?|courges?|potimarron|butternut|fenouil|artichauts?|avocats?|citrons?|oranges?|pommes?|poires?|bananes?|fraises?|framboises?|myrtilles?|cerises?|peches?|abricots?|kiwis?|mangues?|ananas|raisins?|melons?|pasteque|grenade|figues?|persil|ciboulette|coriandre|basilic|menthe|aneth|cerfeuil|estragon|thym|romarin|ciboules?|gingembre|citronnelle|roquette|mache|cresson|blettes?|endives?|edamame|pousses?|germes?|tomato(es)?|carrots?|courgettes?|zucchinis?|peppers?|aubergines?|cucumbers?|lettuce|salad|spinach|cabbages?|broccoli|cauliflower|leeks?|celery|mushrooms?|green beans|peas|asparagus|radish(es)?|beetroots?|turnips?|parsnips?|pumpkins?|squash|lemons?|limes?|apples?|bananas?|oranges?|berries|strawberr(y|ies)|herbs|parsley|coriander|basil|mint|ginger|avocados?)\b/],
    ["frigo", "Drinks", /\b(jus|biere|vin|cidre|soda|limonade|eau gazeuse|smoothie|juice|beer|wine|cider|soda|lemonade|sparkling water)\b/],
  ];
  const zoneOf = (w) => { const n = Guide.norm(w); for (const [z, r, re] of RAYONS) if (re.test(n)) return [z, r]; return ["frigo", "Leftovers and other"]; };
  // vocabulaire : les ingrédients des recettes, nettoyés (« poivre, noir, moulu » → « Poivre »), du plus courant au plus rare
  function fridgeVocab() {
    if (S.frVocab) return S.frVocab;
    const cnt = new Map();
    for (const r of S.recipes) for (const x of r.ing || []) {
      let w = String(x).replace(/[’`]/g, "'").split(/[,(]/)[0].replace(/^(?:(?:brins?|gousses?|feuilles?|pincées?|tranches?|morceaux?|bâtons?|cuillères?|sachets?|zestes?) (?:de |d')|(?:sprigs?|cloves?|leaves|leaf|pinch(?:es)?|slices?|pieces?|sticks?|spoons?|sachets?|zest) of )/i, "").trim();
      if (w.length < 2 || w.length > 34 || /^(eau|glaçons?|water|ice( cubes?)?)$/i.test(w)) continue;
      w = w[0].toUpperCase() + w.slice(1);
      const k = stemF(w); const o = cnt.get(k); if (o) o.n++; else cnt.set(k, { w, n: 1 });
    }
    return (S.frVocab = [...new Set([...Guide.POTS.map((p) => p.pot), ...[...cnt.values()].sort((a, b) => b.n - a.n).map((o) => o.w)])]);
  }
  function pageFridge() {
    S.fridge = S.fridge || (() => { try { return JSON.parse(store.get("fridge") || "[]"); } catch (_) { return []; } })();
    S.frOpen = S.frOpen || "frigo";
    const save = () => { store.set("fridge", JSON.stringify(S.fridge)); clearTimeout(S.frT); S.frT = setTimeout(shareFridge, 700); };
    const add = (w) => { w = w.trim(); if (!w) return; w = w[0].toUpperCase() + w.slice(1);
      if (S.fridge.some((x) => stemF(x) === stemF(w))) return toast("« " + w + "” is already there");
      S.fridge.push(w); save(); const [z, r] = zoneOf(w); S.frOpen = z;
      refresh(); toast("« " + w + "” put away: " + (z === "frigo" ? "frigo" : "placard") + ", " + r.toLowerCase()); };
    const del = (w) => { S.fridge = S.fridge.filter((x) => x !== w); save(); refresh(); };
    const inp = h("input", { type: "text", enterkeyhint: "done", autocomplete: "off", autocapitalize: "sentences", placeholder: "Add: salt, chicken, leftover curry…", id: "fridge-q", "aria-label": "Add an ingredient" });
    const sugg = h("div", { class: "fr-sugg", role: "listbox", "aria-label": "Suggestions" });
    const addTyped = () => { if (!inp.value.trim()) return; inp.value.split(/,| et |\band\b/).forEach(add); inp.value = ""; fillEl(sugg); };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { addTyped(); inp.blur(); } });
    inp.addEventListener("input", () => {
      const q = stemF(inp.value); if (q.length < 2) return fillEl(sugg);
      const re = new RegExp("(^|\\s)" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      const got = fridgeVocab().filter((w) => re.test(stemF(w)) && !S.fridge.some((x) => stemF(x) === stemF(w))).slice(0, 6);
      fillEl(sugg, got.map((w) => { const [z] = zoneOf(w);
        return h("button", { class: "chip", role: "option", onclick: () => { add(w); inp.value = ""; fillEl(sugg); } }, w, h("span", { class: "fr-z " + z }, z === "frigo" ? "frigo" : "placard")); }));
    });
    // les deux meubles dessinés : le meuble choisi a la porte ouverte
    const cabinet = (z) => {
      const n = S.fridge.filter((w) => zoneOf(w)[0] === z).length;
      return h("button", { class: "cab " + z + (S.frOpen === z ? " open" : ""), "aria-expanded": String(S.frOpen === z), "aria-label": (z === "frigo" ? "Fridge" : "Cupboard") + " : " + n + " item" + (n > 1 ? "s" : ""),
        onclick: () => { S.frOpen = z; refresh(); } },
        h("span", { class: "cab-in" }, h("i"), h("i"), h("i"), h("b", { class: "num" }, n), h("small", null, "item" + (n > 1 ? "s" : ""))),
        h("span", { class: "cab-door" }, h("span", { class: "cab-h" }), h("span", { class: "cab-name" }, z === "frigo" ? "Fridge" : "Cupboard"), h("span", { class: "cab-n num" }, n + " item" + (n > 1 ? "s" : ""))));
    };
    const cabs = h("div", { class: "cabs" });
    const content = h("section", { class: "fr-content", "aria-live": "polite" });
    const resBox = h("div", { class: "fr-res" });
    const eyebrow = h("span", { class: "eyebrow" });
    const card = (x) => { const c = recipeCard(x.r); c.querySelector(".ct").append(h("span", { class: "why" }, x.got.slice(0, 3).map((g) => h("span", { class: "ok" }, g)),
      x.miss.length ? h("span", { class: "no" }, "missing: " + x.miss.slice(0, 3).join(", ")) : null)); return c; };
    const lim = (list, key, n) => [h("div", { class: "grid" }, list.slice(0, S["fm" + key] ? 30 : n).map(card)),
      !S["fm" + key] && list.length > n ? h("button", { class: "btn ghost more-btn", onclick: () => { S["fm" + key] = true; refresh(); } }, "Show the " + (Math.min(list.length, 30) - n) + " others") : null];
    function refresh() {
      eyebrow.textContent = S.fridge.length ? S.fridge.length + " item" + (S.fridge.length > 1 ? "s" : "") + " at home" : "Empty for now";
      fillEl(cabs, cabinet("frigo"), cabinet("placard"));
      // contenu du meuble ouvert, par rayon
      const z = S.frOpen, mine = S.fridge.filter((w) => zoneOf(w)[0] === z);
      const groups = new Map(); for (const w of mine) { const r = zoneOf(w)[1]; if (!groups.has(r)) groups.set(r, []); groups.get(r).push(w); }
      const order = RAYONS.filter(([zz]) => zz === z).map(([, r]) => r).concat("Leftovers and other");
      fillEl(content,
        h("div", { class: "fr-ch" }, h("h2", null, z === "frigo" ? "In the fridge" : "In the cupboard"),
          mine.length > 1 ? h("button", { class: "link small", onclick: () => { S.fridge = S.fridge.filter((w) => zoneOf(w)[0] !== z); save(); refresh(); } }, "Empty all") : null),
        !mine.length ? h("p", { class: "muted small" }, z === "frigo" ? "Empty. Add what you have: meat, dairy, veg, leftovers…" : "Empty. Salt, spices, rice, pasta, tins: what you always have to hand.") : null,
        order.filter((r) => groups.has(r)).map((r) => h("div", { class: "fr-ray" }, h("span", { class: "fr-rl" }, r),
          h("div", { class: "fr-items" }, groups.get(r).map((w) => h("button", { class: "fr-it", "aria-label": "Remove " + w, onclick: () => del(w) }, w, svg(ICON.x)))))));
      // recettes possibles (sel, poivre, huile, épices sont toujours supposés là)
      const have = S.fridge.map(stemF).filter(Boolean), res = [];
      if (have.length) for (const r of S.recipes) {
        if (!/Plats|Soupes|Entrées|Accompagnements|Desserts|Gâteaux|Tartes/.test(r.plat || "")) continue;
        const m = fridgeMatch(have, r); if (!m) continue;
        if (m.got.length + m.miss.length < 3 || /^(emincer|faire|cuisson|preparer|hacher|mixer|creme fouettee|chop|make|cook|prepare|blend|whipped cream)/.test(r.tN)) continue;
        if (have.length >= 2 && m.got.length < 2) continue;
        res.push({ r, got: m.got, miss: m.miss, score: m.got.length * 3 - m.miss.length * 1.6 + (m.miss.length === 0 ? 10 : 0) + (r.image ? 1 : 0) });
      }
      res.sort((x, y) => y.score - x.score);
      const all = res.filter((x) => !x.miss.length), few = res.filter((x) => x.miss.length && x.miss.length <= 2);
      fillEl(resBox,
        have.length && (all.length || !few.length) ? h("h2", null, all.length ? all.length + " recipe" + (all.length > 1 ? "s" : "") + " with what you have" : "No recipe with just that") : null,
        all.length ? lim(all, "all", 12) : null,
        few.length ? h("h2", { class: all.length ? "sub-h" : "" }, "Missing 1 or 2 things · " + few.length) : null,
        few.length ? lim(few, "few", 6) : null);
      setTimeout(() => Guide.observe(view), 0);
    }
    refresh();
    return [
      h("header", { class: "top sub" }, backBtn("#accueil"), h("div", { class: "left" }, eyebrow, h("h1", null, "My fridge")), robotChip()),
      cabs,
      h("div", { class: "fr-addw" }, h("div", { class: "fr-add" }, h("label", { class: "search big" }, svg(ICON.plus), inp), h("button", { class: "btn primary", onclick: addTyped }, "Ranger")), sugg),
      content,
      resBox,
    ];
  }

  // ------------------------------------------------------------------ RÉGLAGES PARTAGÉS (gardés par le robot)
  S.settings = { ntfy: { on: false, topic: "" }, nutrition: { kcal: 2000, dinnerShare: 35, protein: 0 }, kid: false, household: 0 };
  async function loadShared() {
    try { const d = S.settings; S.settings = (await api.get("/api/settings")).settings || d; if (!S.settings.nutrition) S.settings.nutrition = d.nutrition; adoptDiet(); } catch (_) {}
    try { const w = (await api.get("/api/week")).week; if (w) { S.week = Object.assign({}, S.week || {}, w); store.set("week", JSON.stringify(S.week)); } } catch (_) {}
    document.body.classList.toggle("kid", !!S.settings.kid);
    applyDiet();
  }
  // régime et aliments exclus : les mêmes sur le robot et tous les téléphones appairés ; sans jeton, ils restent dans ce téléphone
  function shareDiet() { if (api.token) api.post("/api/settings", { settings: { diet: S.diet || [], exclude: S.exclude || [] } }).then((r) => { if (r.settings) S.settings = r.settings; }).catch(() => {}); }
  // le frigo aussi est celui de la maison : rempli ici, il apparaît sur l'écran du robot (et l'inverse)
  function shareFridge() { if (api.token) api.post("/api/settings", { settings: { fridge: S.fridge || [] } }).then((r) => { if (r.settings) S.settings = r.settings; }).catch(() => {}); }
  function adoptDiet() {
    const st = S.settings || {};
    // première fois : le contenu de ce téléphone s'ajoute à celui de la maison, rien n'est perdu
    let mine = []; try { mine = JSON.parse(store.get("fridge") || "[]"); } catch (_) {}
    const house = Array.isArray(st.fridge) ? st.fridge : [], first = !store.get("frShared");
    S.fridge = first ? [...new Set([...house, ...mine])] : house;
    store.set("fridge", JSON.stringify(S.fridge));
    if (first && api.token) { store.set("frShared", "1"); if (S.fridge.length > house.length) shareFridge(); }
    if (Array.isArray(st.diet)) { S.diet = st.diet; store.set("diet", JSON.stringify(S.diet)); }
    if (Array.isArray(st.exclude)) { S.exclude = st.exclude; store.set("exclude", JSON.stringify(S.exclude)); }
    // première fois : ce téléphone avait déjà un régime, il devient celui de la maison
    if (!Array.isArray(st.diet) && !Array.isArray(st.exclude) && ((S.diet || []).length || (S.exclude || []).length)) shareDiet();
  }
  async function saveSettings(patch) {
    try { S.settings = (await api.post("/api/settings", { settings: patch })).settings; document.body.classList.toggle("kid", !!S.settings.kid); applyDiet(); return true; }
    catch (e) { if (e.auth) pairSheet(); else toast(e.message); return false; }
  }
  // Besoin calorique estimé : formule de Mifflin-St Jeor × activité (heures de sport par semaine) × objectif.
  function kcalFor(p) {
    if (!p || !p.sex || !(p.weight > 0 && p.height > 0 && p.age > 0)) return 0;
    const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === "h" ? 5 : -161);
    const sp = +p.sport || 0, act = sp <= 0 ? 1.2 : sp <= 2 ? 1.375 : sp <= 5 ? 1.55 : sp <= 9 ? 1.725 : 1.9;
    const goal = p.goal === "perdre" ? 0.85 : p.goal === "prendre" ? 1.1 : 1;
    return Math.round(bmr * act * goal / 50) * 50;
  }
  const persons = () => (S.settings.nutrition.persons || []).filter((p) => kcalFor(p) > 0);
  const dinnerOf = (kcal) => Math.round(kcal * S.settings.nutrition.dinnerShare / 100);
  // dîner visé : celui de la personne au plus petit objectif (l'autre prend une plus grosse portion)
  const dinnerKcal = () => { const ps = persons(); return ps.length ? Math.min(...ps.map((p) => dinnerOf(kcalFor(p)))) : dinnerOf(S.settings.nutrition.kcal); };
  function portionAdvice() {
    const ps = persons(); if (ps.length < 2) return "";
    const d = ps.map((p) => dinnerOf(kcalFor(p))), lo = Math.min(...d), i = d.indexOf(Math.max(...d)), k = Math.round(d[i] / lo * 10) / 10;
    const who = ps[i].name || (i === 0 ? "You" : "The 2nd person");
    return k >= 1.1 ? who + (who === "You" ? " can" : " can") + " have a portion × " + String(k).replace(".", ",") + "." : "";
  }

  function pageProfile() {
    const n = S.settings.nutrition, ps = (n.persons && n.persons.length ? n.persons : [{ name: "", sex: "", age: 0, height: 0, weight: 0, sport: 0, goal: "garder" }]).map((p) => Object.assign({}, p));
    let saveT = null;
    const save = () => { clearTimeout(saveT); saveT = setTimeout(async () => {
      const k1 = kcalFor(ps[0]);
      if (await saveSettings({ nutrition: Object.assign({}, S.settings.nutrition, { persons: ps, kcal: k1 || S.settings.nutrition.kcal }) })) render();
    }, 400); };
    const setDiet = (id) => { const d = new Set(S.diet || []); if (d.has(id)) d.delete(id); else d.add(id); S.diet = [...d]; store.set("diet", JSON.stringify(S.diet)); shareDiet(); applyDiet(); render(); };
    const setEx = (list) => { S.exclude = [...new Set(list.map((x) => x.trim().toLowerCase()).filter(Boolean))].slice(0, 40); store.set("exclude", JSON.stringify(S.exclude)); shareDiet(); applyDiet(); render(); };
    const exIn = h("input", { id: "ex-in", enterkeyhint: "done", placeholder: "E.g. mushrooms, coriander, kiwi…", autocomplete: "off", "aria-label": "Food to exclude" });
    const addEx = () => { if (exIn.value.trim()) setEx([...(S.exclude || []), ...exIn.value.split(/[,;]/)]); };
    exIn.addEventListener("keydown", (e) => { if (e.key === "Enter") addEx(); });
    const hidden = (S.all || []).length - S.recipes.length;
    // le choix s'affiche tout de suite ; l'enregistrement suit (400 ms plus tard)
    const seg = (id, val, opts, on, lab) => h("div", { class: "seg small", role: "radiogroup", id, "aria-label": lab || null }, opts.map(([v, l]) => h("button", { role: "radio", "aria-checked": String(val === v),
      onclick: (e) => { e.currentTarget.parentNode.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b === e.currentTarget))); on(v); } }, l)));
    const field = (id, label, val, min, max, suffix, on, ph) => {
      const inp = h("input", { type: "number", id, min, max, step: "any", value: val || "", inputmode: "decimal", placeholder: ph || "" });
      // vide = non renseigné (0), jamais la valeur minimale ; « 70,5 » illisible : on garde l'ancienne valeur
      inp.addEventListener("change", () => {
        if (inp.validity.badInput) { inp.value = val || ""; toast("Number not recognised: write 70.5 or 70"); return; }
        const x = inp.value === "" ? 0 : Number(inp.value);
        on(x ? Math.round(Math.max(min, Math.min(max, x)) * 10) / 10 : 0);
      });
      return h("label", { class: "field", for: id }, h("span", null, label), h("span", { class: "fi" }, inp, suffix ? h("small", null, suffix) : null));
    };
    const personCard = (p, i) => {
      const k = kcalFor(p);
      return h("section", { class: "set person" },
        h("div", { class: "sheet-h" }, h("h2", null, i === 0 ? "Me" : "Second person"),
          i === 1 ? h("button", { class: "link", onclick: () => { ps.splice(1, 1); save(); } }, "Remove") : null),
        h("label", { class: "field", for: "p" + i + "-name" }, h("span", null, "First name (optional)"),
          (() => { const x = h("input", { id: "p" + i + "-name", value: p.name || "", maxlength: "20", autocomplete: "off" }); x.addEventListener("change", () => { p.name = x.value; save(); }); return x; })()),
        seg("p" + i + "-sex", p.sex, [["f", "Woman"], ["h", "Man"]], (v) => { p.sex = v; save(); }, "Sex"),
        h("div", { class: "fields" },
          field("p" + i + "-age", "Age", p.age, 10, 100, "years", (v) => { p.age = v; save(); }, "35"),
          field("p" + i + "-h", "Height", p.height, 100, 230, "cm", (v) => { p.height = v; save(); }, "170"),
          field("p" + i + "-w", "Weight", p.weight, 25, 250, "kg", (v) => { p.weight = v; save(); }, "70"),
          field("p" + i + "-sport", "Exercise per week", p.sport, 0, 30, "h", (v) => { p.sport = v; save(); }, "0")),
        h("span", { class: "eyebrow" }, "Goal"),
        seg("p" + i + "-goal", p.goal || "garder", [["perdre", "Lose"], ["garder", "Maintain"], ["prendre", "Gain"]], (v) => { p.goal = v; save(); }, "Goal"),
        k ? h("div", { class: "kcal-res" }, h("b", { class: "num" }, k.toLocaleString("en-GB") + " kcal"), h("span", null, "per day · dinner ≈ " + dinnerOf(k) + " kcal")) : h("p", { class: "muted small" }, "Choose woman or man and fill in age, height and weight: the result shows here."));
    };
    return [
      h("header", { class: "top sub" }, backBtn("#reglages"), h("div", { class: "left" }, h("h1", null, "My profile")), robotChip()),
      h("p", { class: "muted" }, "Diet, excluded foods and goals: applied everywhere (recipes, ideas, week). " + (hidden > 0 ? hidden.toLocaleString("en-GB") + " recipes hidden." : "")),
      h("section", { class: "set" }, h("h2", null, "Diet"),
        h("div", { class: "chips wrap" }, Courses.DIETS.map((d) => h("button", { class: "chip", "aria-pressed": String((S.diet || []).includes(d.id)), onclick: () => setDiet(d.id) }, d.label)))),
      h("section", { class: "set" }, h("h2", null, "Foods I don't eat, allergies"),
        h("div", { class: "searchbar" }, h("label", { class: "search" }, svg(ICON.plus), exIn), h("button", { class: "btn small", onclick: addEx }, "Add")),
        (S.exclude || []).length ? h("div", { class: "chips wrap" }, S.exclude.map((x) => h("button", { class: "chip active", "aria-label": "Remove " + x, onclick: () => setEx(S.exclude.filter((y) => y !== x)) }, x, svg(ICON.x)))) : null,
        h("span", { class: "eyebrow" }, "One-tap quick add"),
        h("div", { class: "chips wrap" }, ["mushroom", "coriander", "seafood", "chilli", "cheese", "nut", "onion", "olive"]
          .filter((x) => !(S.exclude || []).includes(x)).map((x) => h("button", { class: "chip", onclick: () => setEx([...(S.exclude || []), x]) }, x)))),
      h("h2", null, "Calories"),
      h("p", { class: "muted small" }, "Estimate (Mifflin-St Jeor, based on your exercise). Not medical advice."),
      ...ps.map(personCard),
      ps.length < 2 ? h("button", { class: "btn ghost", onclick: () => { ps.push({ name: "", sex: "", age: 0, height: 0, weight: 0, sport: 0, goal: "garder" }); save(); } }, svg(ICON.plus), "Add a second person") : null,
      h("section", { class: "set" }, h("h2", null, "Dinner"),
        h("div", { class: "fields" }, field("n-share", "Dinner's share of the day", n.dinnerShare, 15, 60, "%", (v) => saveSettings({ nutrition: Object.assign({}, n, { dinnerShare: v || 35 }) }).then((ok) => ok && render())),
          field("n-prot", "Protein per day (empty = no target)", n.protein, 0, 300, "g", (v) => saveSettings({ nutrition: Object.assign({}, n, { protein: v }) }).then((ok) => ok && render()))),
        h("p", { class: "muted small" }, "Target dinners: ≈ " + dinnerKcal() + " kcal per portion. " + portionAdvice())),
      h("div", { class: "cta-space" }),
    ];
  }

  const DON = "https://www.paypal.com/donate?business=rhaizapro%40gmail.com&currency_code=EUR";   // même lien que le projet APOST
  function pageSettings() {
    const st = S.settings, n = st.nutrition;
    const num = (id, label, val, min, max, step, key, suffix) => {
      const inp = h("input", { type: "number", id, min, max, step, value: val, inputmode: "numeric" });
      inp.addEventListener("change", async () => { if (await saveSettings({ nutrition: Object.assign({}, S.settings.nutrition, { [key]: Number(inp.value) }) })) { toast("Saved"); render(); } });
      return h("label", { class: "field", for: id }, h("span", null, label), h("span", { class: "fi" }, inp, h("small", null, suffix)));
    };
    // le robot ne donne le canal qu'aux téléphones appairés : sans lui, pas d'adresse tronquée
    const topic = st.ntfy.topic || "", url = topic ? "https://ntfy.sh/" + topic : "";
    return [
      h("header", { class: "top sub" }, backBtn("#accueil"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "Bae best bae cuisine"), h("h1", null, "Settings")), robotChip()),
      h("section", { class: "set" }, h("h2", null, "Food"),
        h("a", { class: "week-card", href: "#profil" }, svg(ICON.shield), h("span", { class: "tx" }, h("b", null, "My profile"),
          h("span", null, "Diet: " + dietLabel() + ((S.exclude || []).length ? " · " + S.exclude.length + " excluded food(s)" : "") + " · dinner ≈ " + dinnerKcal() + " kcal")), svg(ICON.arrow))),
      h("section", { class: "set" }, h("h2", null, "Household"),
        (() => { const hh = +st.household || 0, set = async (v) => { if (await saveSettings({ household: Math.max(0, Math.min(12, v)) })) render(); };
          return h("div", { class: "fact people hh" }, svg(ICON.users),
            h("div", { class: "ps" }, h("button", { "aria-label": "One person fewer", disabled: hh <= 0, onclick: () => set(hh - 1) }, "−"), h("b", { class: "num" }, hh ? hh : "As written"), h("button", { "aria-label": "One more person", disabled: hh >= 12, onclick: () => set(hh + 1) }, "+")),
            h("span", null, hh ? (hh === 1 ? "person" : "people") : "")); })(),
        h("p", { class: "muted small" }, "Every main dish, soup, starter and side opens at this many servings, on the phone and on the robot. Breads, cakes, jars and drinks stay as written. You can still change it on any recipe.")),
      h("section", { class: "set" }, h("h2", null, "Kids mode"),
        h("label", { class: "toggle", for: "kid" }, h("input", { type: "checkbox", id: "kid", checked: st.kid, onchange: async (e) => { if (await saveSettings({ kid: e.target.checked })) render(); } }),
          h("span", null, h("b", null, "Turn on kids mode. "), h("span", { class: "muted" }, "Easy recipes, bigger text, “with an adult” on steps that heat or cut, badges to earn.")))),
      h("section", { class: "set" }, h("h2", null, "Locked-phone alerts"),
        h("label", { class: "toggle", for: "ntfy" }, h("input", { type: "checkbox", id: "ntfy", checked: st.ntfy.on, onchange: async (e) => { if (await saveSettings({ ntfy: { on: e.target.checked } })) render(); } }),
          h("span", null, h("b", null, "Turn on alerts. "), h("span", { class: "muted" }, "“Your turn: add the cream”, “It's ready”, even with the phone in your pocket."))),
        h("details", { class: "fold", open: st.ntfy.on && !!topic },
          h("summary", null, "Install and test"),
          h("p", { class: "muted small" }, "Free ntfy.sh service, secret channel; the message only contains the alert text."),
          h("ol", { class: "howto" },
            h("li", null, "Install the free “ntfy” app (App Store or Google Play)."),
            h("li", null, "In ntfy: “+”, then subscribe to the channel: ", h("code", { class: "sel" }, topic || "(pair this phone first)"), " ",
              h("button", { class: "link", onclick: async () => { try { await navigator.clipboard.writeText(st.ntfy.topic); toast("Channel copied"); } catch (_) { toast("Select the channel name to copy it"); } } }, "Copy")),
            h("li", null, "Allow notifications, then tap “Send a test”.")),
          h("div", { class: "btn-row" }, h("button", { class: "btn ghost", onclick: async () => { try { await api.post("/api/ntfy-test"); toast("Test sent"); } catch (e) { toast(e.message); } } }, "Send a test"),
            h("button", { class: "btn ghost", onclick: async () => { if (await saveSettings({ ntfy: { on: st.ntfy.on, newTopic: true } })) { toast("New channel: subscribe again in ntfy"); render(); } } }, "Change channel")),
          url ? h("p", { class: "muted small" }, "Channel address: " + url)
            : h("p", { class: "muted small" }, "Pair this phone to see the channel name. ", h("button", { class: "link", onclick: () => pairSheet() }, "Appairer")))),
      h("section", { class: "set" }, h("h2", null, "Voice"), voiceButtons({}, null), h("p", { class: "muted small" }, "Read steps and alerts aloud (this phone).")),
      h("section", { class: "set" }, h("h2", null, "Recipes and maintenance"),
        h("div", { class: "rows" },
          h("a", { class: "row", href: "#creer" }, svg(ICON.plus), h("span", { class: "tx" }, h("b", null, "Create or import a recipe")), svg(ICON.arrow)),
          h("a", { class: "row", href: "#stats" }, svg(ICON.gauge), h("span", { class: "tx" }, h("b", null, "My statistics")), svg(ICON.arrow)),
          h("a", { class: "row", href: "#nettoyage" }, svg(ICON.pot), h("span", { class: "tx" }, h("b", null, "Clean the robot"), h("span", null, "step by step")), svg(ICON.arrow)),
          h("a", { class: "row", href: "#journal" }, svg(ICON.steps), h("span", { class: "tx" }, h("b", null, "Robot log"), h("span", null, "actions, errors, export")), svg(ICON.arrow)),
          h("a", { class: "row", href: "https://github.com/rerem8433/adb_pilot", target: "_blank", rel: "noopener" }, svg(ICON.steps), h("span", { class: "tx" }, h("b", null, "Manage the robot from a PC"), h("span", null, "ADB Pilot: install, clean, back up (Windows, Linux, macOS, Android)")), svg(ICON.arrow)))),
      h("section", { class: "set don" }, h("h2", null, "Support the app"),
        h("p", { class: "muted small" }, "Bae best bae cuisine is free and ad-free. If it helps you, a small donation keeps it going."),
        h("a", { class: "btn don-btn", href: DON, target: "_blank", rel: "noopener" }, svg(ICON.heart), "Donate (PayPal)")),
    ];
  }

  // ------------------------------------------------------------------ CRÉER / IMPORTER UNE RECETTE
  // Lecture d'une recette collée (site web, message) : lignes d'ingrédients (« 200 g de farine ») et étapes ;
  // les réglages robot écrits dans le texte (« 5 min / 100 °C / vitesse 1 », « Turbo », « pétrir 2 min ») sont reconnus.
  const UNIT_RE = /^(\d+(?:[.,]\d+)?|\d+\/\d+)\s*(kg|g|gr|ml|cl|dl|l|c\. ?à ?s\.?|c\. ?à ?c\.?|c\.s\.|c\.c\.|cuill[eè]res? à (?:soupe|café)|pinc[ée]es?|gousses?|sachets?|bo[iî]tes?|tranches?|brins?|bottes?|verres?|tsp|tbsp|teaspoons?|tablespoons?|cups?|oz|lb|pinch(?:es)?|cloves?|tins?|cans?|slices?|sprigs?|bunch(?:es)?)?\.?\s+(?:de\s+|d['’]|of\s+)?(.+)$/i;
  function parseIngredient(line) {
    const m = UNIT_RE.exec(line.trim().replace(/^[-•*·]\s*/, ""));
    return m ? { qty: m[1].replace(",", "."), unit: m[2] || "", name: m[3].trim() } : { qty: "", unit: "", name: line.trim().replace(/^[-•*·]\s*/, "") };
  }
  function parseSetting(text) {
    const t = Guide.norm(text);
    const mn = /(\d+(?:[.,]\d+)?)\s*(min|minutes|mn)\b/.exec(t), sc = /(\d+)\s*(s|sec|secs|secondes?|seconds?)\b/.exec(t);
    // « 5 min 30 sec » : les deux s'additionnent
    const seconds = (mn ? Math.round(parseFloat(mn[1].replace(",", ".")) * 60) : 0) + (sc ? Number(sc[1]) : 0);
    const temp = /(\d{2,3})\s*°/.exec(t), sp = /(?:vitesse|speed)\s*(\d+)/.exec(t);
    if (/turbo/.test(t)) return { program: "turbo", pulses: Math.max(1, Math.min(10, seconds || 2)) };
    if (/petri|malax/.test(t) && seconds) return { program: "petrir", seconds: Math.min(120, seconds) };
    if (/vapeur|varoma|steam/.test(t) && seconds) return { program: "vapeur", seconds: Math.min(99 * 60, seconds) };
    if (!seconds || (!sp && !temp)) return null;
    let tempC = temp ? Math.round(Number(temp[1]) / 5) * 5 : 0; if (tempC > 130) return null;   // four : pas un réglage robot
    if (tempC && tempC < 45) tempC = Number(temp[1]) <= 41 ? 37 : 45;   // le robot propose 37, puis 45 à 130 °C
    // ramené dans les limites du robot (Safety.kt) : la recette collée reste enregistrable, les puces montrent la valeur retenue
    const reverse = /sens inverse|inverse|reverse/.test(t); let speed = Math.max(1, Math.min(10, sp ? Number(sp[1]) : 1)); if (tempC || reverse) speed = Math.min(3, speed);
    return { program: "manuel", seconds: Math.min((speed > 6 ? 15 : 99) * 60, seconds), speed, tempC, reverse };
  }
  function parsePasted(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const out = { title: "", ingredients: [], steps: [] };
    let mode = "";
    for (const l of lines) {
      const n = Guide.norm(l);
      if (/^ingredients?\b/.test(n)) { mode = "ing"; continue; }
      if (/^(preparation|etapes?|instructions?|recette|method|steps?|directions|ingredients)\b/.test(n)) { mode = "step"; continue; }
      if (!out.title && !UNIT_RE.test(l) && l.length < 90 && !mode) { out.title = l; continue; }
      if ((mode === "ing" || (!mode && UNIT_RE.test(l))) && l.length < 90 && !/[.!]$/.test(l)) { out.ingredients.push(parseIngredient(l)); continue; }
      mode = "step";
      for (const sent of l.replace(/^\d+[.)]\s*/, "").replace(/([.!])\s+(?=[A-ZÉÈÀ])/g, "$1\n").split("\n")) if (sent.trim()) out.steps.push({ text: sent.trim(), machine: parseSetting(sent) });
    }
    return out;
  }
  function pageCreate() {
    const D = S.draft || (S.draft = { title: "", servings: 4, totalMinutes: 30, ingredients: [], steps: [] });
    const err = h("p", { class: "err", role: "alert", hidden: true });
    const paste = h("textarea", { id: "paste", "aria-label": "Pasted recipe", rows: 4, placeholder: "Paste a recipe you found online here (title, ingredients, steps)…" });
    const ckUrl = h("input", { id: "ck-url", type: "url", inputmode: "url", "aria-label": "Cookomix link", placeholder: "https://www.cookomix.com/recettes/…" });
    const title = h("input", { id: "c-title", value: D.title, placeholder: "Recipe name", oninput: (e) => (D.title = e.target.value) });
    const serv = h("input", { id: "c-serv", type: "number", min: 1, max: 20, value: D.servings, oninput: (e) => (D.servings = Number(e.target.value)) });
    const mins = h("input", { id: "c-min", type: "number", min: 0, max: 600, value: D.totalMinutes, oninput: (e) => (D.totalMinutes = Number(e.target.value)) });
    const ingTa = h("textarea", { id: "c-ing", rows: 5, placeholder: "One ingredient per line: 200 g flour, 2 eggs, 500 ml milk…", oninput: (e) => (D.ingredients = e.target.value.split(/\n/).filter((x) => x.trim()).map(parseIngredient)) },
      D.ingredients.map((i) => [i.qty, i.unit, i.name].filter(Boolean).join(" ")).join("\n"));
    const stepsBox = h("div", { class: "csteps" });
    const drawSteps = () => fillEl(stepsBox, ...D.steps.map((s, i) => h("div", { class: "cstep" },
      h("span", { class: "no num" }, i + 1),
      h("div", { class: "cb" }, h("textarea", { rows: 2, id: "c-step-" + i, "aria-label": "Step " + (i + 1), oninput: (e) => (s.text = e.target.value) }, s.text),
        s.machine ? h("div", { class: "setting" }, settingChips(Object.assign({ speed: 0, tempC: 0, seconds: 0 }, s.machine)), h("button", { class: "link", onclick: () => { s.machine = null; drawSteps(); } }, "Remove the setting"))
          : h("button", { class: "link", onclick: () => { s.machine = { program: "manuel", seconds: 60, speed: 3, tempC: 100, reverse: false }; drawSteps(); } }, "+ Robot setting (1 min · 100 °C · speed 3)")),
      h("button", { class: "icon-btn", "aria-label": "Delete step " + (i + 1), onclick: () => { D.steps.splice(i, 1); drawSteps(); } }, svg(ICON.x)))));
    drawSteps();
    return [
      h("header", { class: "top sub" }, backBtn("#recettes"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "My recipes"), h("h1", null, D.id ? "Edit" : "Create a recipe")), robotChip()),
      h("section", { class: "set" }, h("h2", null, "Import from Cookomix"),
        h("p", { class: "muted small" }, "Paste the link to a cookomix.com recipe (a French site): the robot reads it, and the settings (“15 sec/vitesse 10”, “100 °C”) become robot settings, checked against its safety limits."),
        ckUrl,
        h("button", { class: "btn ghost", onclick: async (e) => {
          const b = e.currentTarget; if (b.disabled) return; b.disabled = true;
          try {
            const res = await api.post("/api/import/cookomix", { url: ckUrl.value });
            const r = res.recipe;
            Object.assign(D, { title: r.title, servings: r.servings || D.servings, totalMinutes: r.totalMinutes || D.totalMinutes,
              ingredients: r.ingredients.map(parseIngredient), steps: r.steps.map((t) => ({ text: t, machine: parseSetting(t) })), imported: true, source: r.source });
            render();
            toast(D.steps.filter((s) => s.machine).length + " robot setting(s) recognised. Check the steps before saving.");
          } catch (err) { if (err.auth) pairSheet(); else toast(err.message || "Import impossible."); }
          finally { b.disabled = false; }
        } }, svg(ICON.plus), "Import the recipe")),
      h("section", { class: "set" }, h("h2", null, "Import from the web"), paste,
        h("button", { class: "btn ghost", onclick: () => { const p = parsePasted(paste.value); if (!p.steps.length && !p.ingredients.length) return toast("Nothing recognised: check the pasted text.");
          Object.assign(D, { title: p.title || D.title, ingredients: p.ingredients.length ? p.ingredients : D.ingredients, steps: p.steps.length ? p.steps : D.steps, imported: true }); render();
          toast(p.steps.filter((s) => s.machine).length + " robot setting(s) recognised. Check and complete the steps."); } }, "Read the pasted recipe")),
      h("section", { class: "set" }, h("h2", null, "The recipe"),
        h("label", { class: "field", for: "c-title" }, h("span", null, "Title"), title),
        h("div", { class: "fields" }, h("label", { class: "field", for: "c-serv" }, h("span", null, "Servings"), serv), h("label", { class: "field", for: "c-min" }, h("span", null, "Total time (min)"), mins)),
        h("label", { class: "field", for: "c-ing" }, h("span", null, "Ingredients"), ingTa)),
      h("section", { class: "set" }, h("h2", null, "Steps"), stepsBox,
        h("button", { class: "btn ghost", onclick: () => { D.steps.push({ text: "", machine: null }); drawSteps(); } }, svg(ICON.plus), "Add a step"),
        h("p", { class: "muted small" }, "Robot settings are checked against the safety limits (speed 3 maximum when heating, etc.). At least one step must use the robot.")),
      err,
      h("button", { class: "btn primary big", onclick: async () => {
        D.title = title.value; err.hidden = true;
        try {
          const res = await api.post("/api/recipes", { recipe: { id: D.id, title: D.title, servings: D.servings, totalMinutes: D.totalMinutes, ingredients: D.ingredients, steps: D.steps, tags: D.imported ? (D.source ? ["importée", "cookomix"] : ["importée"]) : [] } });
          S.draft = null; toast("Recipe saved"); await loadRecipes(); S.full = {}; openRecipe(res.id);
        } catch (e) { if (e.auth) pairSheet(); else { err.textContent = e.message; err.hidden = false; } }
      } }, svg(ICON.check), "Save the recipe"),
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ ASSISTANT « UN PROBLÈME ? »
  // Conseils concrets ; quand le robot peut aider, un réglage proposé s'ouvre dans la fenêtre du mode manuel
  // (vérifié par les limites de sécurité, et rien ne démarre sans « Démarrer »).
  const FIXES = [
    { t: "It's too runny", why: "Too much water, or not reduced enough.", tips: ["Take the measuring cup out of the lid and put the basket on top: steam escapes and the sauce reduces without splashing.", "For a soup: a small potato in pieces, cooked then blended, thickens it naturally."], act: ["Reduce 5 min at 100 °C, blade in reverse", { program: "manuel", seconds: 300, speed: 1, tempC: 100, reverse: true }] },
    { t: "It's too thick", why: "It has reduced too much, or the starches have soaked up the liquid.", tips: ["Add 50 to 100 ml of hot water or stock, then mix.", "For a cream sauce: a little milk rather than water."], act: ["Mix 20 s (after adding the liquid)", { program: "manuel", seconds: 20, speed: 3, tempC: 0, reverse: true }] },
    { t: "It's sticking or smells burnt", why: "Too hot, too long, or not enough liquid at the bottom.", tips: ["Stop heating straight away. Don't scrape the bottom: transfer what hasn't burnt into another container.", "Next time: a little more liquid at the start, and a lower temperature (95 °C instead of 100 °C)."], act: null },
    { t: "It's not cooked enough", why: "Pieces too big, or vegetables and pulses harder than expected.", tips: ["Cut smaller next time.", "Dried beans: always soak them well the night before."], act: ["Cook 10 more min at 100 °C, blade in reverse", { program: "manuel", seconds: 600, speed: 1, tempC: 100, reverse: true }] },
    { t: "There are lumps", why: "The flour or powder went in all at once, or the mixture wasn't hot enough.", tips: ["For a béchamel or custard: blend a few seconds, then heat gently again."], act: ["Blend 15 s speed 6 (cold or lukewarm)", { program: "manuel", seconds: 15, speed: 6, tempC: 0 }] },
    { t: "Not blended enough", why: "Time too short, or bowl too full.", tips: ["The fuller the bowl, the longer it takes. Raise the speed gradually."], act: ["Blend 30 s speed 8", { program: "manuel", seconds: 30, speed: 8, tempC: 0 }] },
    { t: "It's too salty", why: "Stock cube + salt, or reduced too much.", tips: ["Add unsalted liquid (water, cream, coconut milk) or a starch (potato, rice) that absorbs the salt.", "A squeeze of lemon or a little sugar also balances it."], act: null },
    { t: "It's bland", why: "Not enough salt, acidity or spice.", tips: ["Salt in small pinches and taste.", "A dash of lemon or vinegar livens up a dish, and fresh herbs at the end."], act: null },
    { t: "It's overflowing or splashing", why: "Bowl too full, or speed too high for a hot liquid.", tips: ["Don't go over the bowl's maximum line.", "To blend hot: measuring cup in place, and raise the speed gently."], act: null },
    { t: "It's too spicy or too hot", why: "Too much chilli, harissa or pepper; the heat concentrates as it reduces.", tips: ["Add something rich or mild: cream, yoghurt, coconut milk or 1 tsp sugar, then mix 20 s speed 2 reverse.", "Stretch it with stock or a tin of chopped tomatoes if it's a sauce.", "At the table: serve with rice, bread or plain yoghurt on the side."], act: ["Mix 20 s (after adding)", { program: "manuel", seconds: 20, speed: 2, tempC: 0, reverse: true }] },
    { t: "It's too sweet", why: "Very ripe fruit, or sugar twice over (sugar + honey).", tips: ["Add acidity: a dash of lemon juice or mild vinegar.", "For a cream or dessert: a pinch of salt brings out the rest.", "Dilute with the same unsweetened base (milk, cream, plain fruit)."] },
    { t: "The sauce has split (the fat is separating)", why: "Too hot, or the fat was added all at once.", tips: ["Stop heating and let it cool for 2 minutes.", "Add 1 tbsp cold water (or an ice cube) then blend 10 s speed 4.", "Split mayonnaise: a fresh egg yolk in a clean bowl, then pour the split mayonnaise onto it little by little while mixing."], act: ["Blend again 10 s (speed 4)", { program: "manuel", seconds: 10, speed: 4 }] },
    { t: "The dough is too sticky", why: "Too much water or egg, or weak flour.", tips: ["Add flour a spoonful at a time, knead 20 s between each.", "Let it rest 15 minutes in the fridge before judging: the flour is still absorbing.", "Flour the worktop rather than the dough."], act: ["Knead 30 s", { program: "petrir", seconds: 30 }] },
    { t: "The dough is too dry or crumbly", why: "Not enough liquid, or a very absorbent flour.", tips: ["Add water 1 tbsp at a time, knead 20 s between each.", "For shortcrust: a little soft butter or an egg yolk."], act: ["Knead 20 s", { program: "petrir", seconds: 20 }] },
    { t: "The chocolate has seized or gone grainy", why: "A drop of water or too much heat.", tips: ["Add 1 tsp neutral oil or butter and mix at 37 °C.", "If it has burnt (smell, dry grains): you'll have to start again, it can't be saved."], act: ["Mix 2 min at 37 °C", { program: "manuel", seconds: 120, speed: 2, tempC: 37 }] },
  ];
  // le robot accepte un nouveau réglage seulement sans cuisson en cours (une pause compte comme en cours)
  const robotFree = () => { const run = S.robot && S.robot.run; return !run || ["done", "stopped"].includes(run.phase); };
  function helpSheet() {
    const run = S.robot && S.robot.run, fr = run && run.recipeId !== "manuel" ? S.full[run.recipeId] : null;
    openSheet(h("h2", null, "A problem?"),
      fr ? h("button", { class: "btn ghost left-btn", onclick: () => rescueSheet(fr, run.step) }, svg(ICON.rev), "I forgot an ingredient or missed a step") : null,
      h("p", { class: "muted" }, "Choose what's happening:"),
      h("div", { class: "fixes" }, FIXES.map((f) => h("details", { class: "fix" }, h("summary", null, f.t),
        h("p", { class: "muted small" }, "Why: " + f.why),
        h("ul", null, f.tips.map((t) => h("li", null, t))),
        f.act ? h("button", { class: "btn ghost", onclick: () => { closeSheet(); if (!robotFree()) return toast("The robot is busy: wait until cooking ends, or stop it (Stop), before starting this setting."); manualSheet(f.act[0], f.act[1]); } }, svg(ICON.play), f.act[0]) : null))),
      h("div", { class: "sheet-actions" }, h("button", { class: "btn ghost", onclick: closeSheet }, "Close")));
  }

  // ------------------------------------------------------------------ RATTRAPAGE (oubli d'un ingrédient, étape ratée)
  // conseil selon la nature de l'ingrédient oublié et le moment de la recette
  function rescueAdvice(name, cooked) {
    const n = norm(name);
    if (/sel|poivre|epice|cumin|curry|paprika|cannelle|muscade|herbe|persil|coriandre|basilic|ciboulette|thym|laurier|origan|piment|sauce soja|bouillon cube|salt|pepper|spice|turmeric|cinnamon|nutmeg|herb|parsley|coriander|basil|chives|thyme|bay|oregano|chilli|soy sauce|stock cube/.test(n))
      return { t: "Add it now", d: "Spices, herbs and seasonings can go in at any time: pour through the lid opening, then mix 10 s speed 2 reverse. Fresh herbs: better at the end.", act: ["Mix 10 s", { program: "manuel", seconds: 10, speed: 2, tempC: 0, reverse: true }] };
    if (/huile|vinaigre|sauce|jus de citron|moutarde|concentre de tomate|lait de coco|\bvin\b|oil|vinegar|lemon juice|mustard|tomato puree|coconut milk|\bwine\b/.test(n))
      return { t: "Add it now", d: "Pour through the lid opening and mix 10 s speed 2 reverse; cook 2 min longer if it's a cold liquid.", act: ["Mix 10 s", { program: "manuel", seconds: 10, speed: 2, tempC: 0, reverse: true }] };
    if (/oignon|ail|echalote|onion|garlic|shallot/.test(n) && cooked)
      return { t: "Fry it separately", d: "Thinly sliced, 5 min in a pan with a drizzle of oil, then add it to the bowl: it won't taste raw." };
    if (/carotte|pomme de terre|patate|navet|celeri|courge|potiron|lentille|pois chiche|haricot sec|riz|pates?\b|carrot|potato|turnip|celery|squash|pumpkin|lentil|chickpea|dried bean|\brice\b|pasta/.test(n))
      return { t: "Add it and cook longer", d: "Cut small, then 8 to 12 more min at 100 °C, speed 1 reverse. Taste before serving.", act: ["Cook 10 more min at 100 °C", { program: "manuel", seconds: 600, speed: 1, tempC: 100, reverse: true }] };
    if (/viande|poulet|boeuf|porc|agneau|dinde|saucisse|lardon|poisson|saumon|crevette|cabillaud|meat|chicken|beef|pork|lamb|turkey|sausage|bacon|fish|salmon|prawn|\bcod\b/.test(n))
      return { t: "Cook it separately", d: "In a pan until fully cooked (no pink in the middle for poultry and pork), then add it at the end. Never shorten the cooking time of meat." };
    if (/oeuf|\beggs?\b/.test(n))
      return { t: cooked ? "Add it off the heat" : "Add it now", d: cooked ? "Let it cool 2 min, then stir in the beaten egg at speed 2, without heating above 80 °C (or it scrambles)." : "Mix 15 s speed 3." };
    if (/farine|maizena|fecule|levure|bicarbonate|flour|cornflour|yeast|baking powder|bicarbonate/.test(n))
      return { t: cooked ? "Mix it with liquid first" : "Add it now", d: cooked ? "Mix it into a little cold liquid before adding it, or it goes lumpy. Baking powder forgotten in a cake that's already baked: it can't be saved, serve it as a biscuit." : "Mix 15 s speed 4." };
    if (/creme|lait|beurre|fromage|parmesan|yaourt|cream|milk|butter|cheese|parmesan|yogh?urt/.test(n))
      return { t: "Add it at the end", d: "Dairy is best added at the end of cooking: 1 min at 90 °C, speed 2 reverse, so it doesn't split.", act: ["Mix 1 min at 90 °C", { program: "manuel", seconds: 60, speed: 2, tempC: 90, reverse: true }] };
    if (/sucre|miel|sirop|chocolat|sugar|honey|syrup|chocolate/.test(n))
      return { t: "Add it now", d: "Mix 20 s speed 3; in a hot mixture, it melts by itself." };
    return { t: "Add it now if possible", d: "Cut small, mix 10 to 20 s speed 2 reverse, and cook a little longer if it needs cooking." };
  }
  function rescueSheet(fr, step) {
    const passed = fr.steps.slice(0, Math.max(0, step) + 1).flatMap((s) => Guide.stepIngredients(fr, s));
    const all = fr.ingredients.flatMap((g) => g.items);
    const list = (passed.length ? passed : all).filter((x, i, a) => a.findIndex((y) => y.name === x.name) === i).slice(0, 20);
    const cooked = fr.steps.slice(0, step).some((s) => s.machine && (s.machine.tempC || s.machine.program === "rissoler"));
    const out = h("div", { class: "fixes" }, list.map((it) => {
      const a = rescueAdvice(it.name, cooked);
      return h("details", { class: "fix" }, h("summary", null, it.name),
        h("p", null, h("b", null, a.t)), h("p", { class: "muted small" }, a.d),
        a.act ? h("button", { class: "btn ghost", onclick: () => { closeSheet(); if (!robotFree()) return toast("The robot is busy: wait until cooking ends, or stop it (Stop), before starting this setting."); manualSheet(a.act[0], a.act[1]); } }, svg(ICON.play), a.act[0]) : null);
    }));
    openSheet(h("h2", null, "What did you forget?"), h("p", { class: "muted small" }, passed.length ? "Ingredients from the steps done and in progress:" : "All the recipe's ingredients:"), out,
      h("details", { class: "fix" }, h("summary", null, "I missed a step (setting, time)"),
        h("p", { class: "muted small" }, "Don't panic: let the robot finish the current step, then run the missed step on its own from the recipe's “In pictures” (the “Run on the robot” button under the step). Overcooked or burnt: transfer without scraping the bottom."),
        h("button", { class: "btn ghost", onclick: () => { closeSheet(); openRecipe(fr.id); S.rtab = "steps"; } }, "See the steps")),
      h("div", { class: "sheet-actions" }, h("button", { class: "btn ghost", onclick: closeSheet }, "Close")));
  }

  // ------------------------------------------------------------------ IL ME MANQUE UN INGRÉDIENT
  function missingSheet(r) {
    const items = r.ingredients.flatMap((g) => g.items).filter((x, i, a) => a.findIndex((y) => y.name === x.name) === i && !/^eau( |$)|^water( |$)/.test(norm(x.name)));
    const rows = items.map((it) => {
      // un « remplaçant » déjà nommé dans l'ingrédient (« potiron ou butternut » → butternut) n'en est pas un
      const alts0 = (Guide.subsFor(it.name) || []).filter((t) => !norm(it.name).includes(norm(t).split(" (")[0]));
      const alts = alts0.length ? alts0 : null;
      return h("details", { class: "fix" + (alts ? "" : " none") }, h("summary", null, it.name),
        alts ? h("ul", null, alts.map((t) => h("li", null, t))) : h("p", { class: "muted small" }, "No safe substitute: keep it, or look for another recipe with what you have (My fridge)."));
    });
    openSheet(h("h2", null, "I'm missing…"), h("p", { class: "muted small" }, "Tap the missing ingredient. The robot doesn't change anything by itself: add the substitute at the same moment, same quantity unless stated. Greyed out: no safe substitute."),
      h("div", { class: "fixes" }, rows), h("div", { class: "sheet-actions" }, h("button", { class: "btn ghost", onclick: closeSheet }, "Close")));
  }

  // ------------------------------------------------------------------ PRÊT POUR XX:XX
  // à partir de l'heure du repas : quand commencer, quand lancer le robot, rappels sur le téléphone (gardés par le robot)
  const hm = (d) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  function readyPlan(r, serve) {
    const steps = r.steps || [];
    const robotMin = Math.max(1, Math.round(steps.reduce((a, s) => a + (s.machine ? s.machine.seconds || 0 : 0), 0) / 60
      + steps.filter((s) => s.stop === "add" || s.stop === "hand").length * 1.5 + steps.reduce((a, s) => a + (s.timerMinutes || 0), 0)));
    const total0 = Math.max(r.totalMinutes || r.minutes || 0, robotMin);
    const prep = r.prepMinutes > 0 ? r.prepMinutes : Math.min(20, Math.max(5, Math.round((total0 - robotMin) * 0.4)));
    const total = Math.max(total0, robotMin + prep);
    const after = Math.max(0, total - robotMin - prep);
    const start = new Date(serve - (total + 5) * 60e3), launch = new Date(start.getTime() + prep * 60e3), end = new Date(launch.getTime() + robotMin * 60e3);
    return { robotMin, total, prep, after, start, launch, end, serve: new Date(serve) };
  }
  const readyState = () => { try { return JSON.parse(store.get("ready") || "null"); } catch (_) { return null; } };
  function readySheet(r) {
    const now = new Date();
    const total = Math.max(r.totalMinutes || r.minutes || 30, 5);
    const earliest = new Date(now.getTime() + (total + 10) * 60e3);
    let def = new Date(now); def.setHours(19, 30, 0, 0);
    if (def < earliest) { def = new Date(Math.ceil(earliest.getTime() / 300e3) * 300e3); }
    const input = h("input", { type: "time", value: hm(def), step: 300, "aria-label": "Mealtime", class: "time-in" });
    const box = h("div", { class: "ready-plan" });
    const draw = () => {
      if (!/^\d{1,2}:\d{2}/.test(input.value)) { fillEl(box, h("p", { class: "note warn" }, "Choose a time.")); box.P = null; return; }
      const [H, M] = input.value.split(":").map(Number);
      const serve = new Date(now); serve.setHours(H || 0, M || 0, 0, 0);
      if (serve < now) serve.setDate(serve.getDate() + 1);
      const P = readyPlan(r, serve.getTime());
      const late = P.start < now;
      const row = (t, b, d) => h("div", { class: "rp-row" }, h("b", { class: "num" }, hm(t)), h("span", null, h("b", null, b), d ? h("span", { class: "muted small" }, d) : null));
      fillEl(box,
        late ? h("p", { class: "note warn" }, "Too tight: starting now, it'll be ready around " + hm(new Date(now.getTime() + (P.total + 5) * 60e3)) + ".") : null,
        P.serve.getDate() !== now.getDate() ? h("p", { class: "note" }, "For tomorrow, " + P.serve.toLocaleDateString("en-GB", { weekday: "long", day: "numeric" }) + ".") : null,
        row(P.start, "Start", "Get the ingredients out, peel and chop (≈ " + minutes(P.prep) + ")"),
        row(P.launch, "Start on the robot", "≈ " + minutes(P.robotMin) + (r.stops ? ", " + plural(r.stops, "stop") + " for you" : ", hands-free")),
        P.after >= 5 ? row(P.end, "Finishing", "oven, resting or plating (≈ " + minutes(P.after) + ")") : null,
        row(P.serve, "Time to eat", ""));
      box.P = P; box.late = late;
    };
    input.addEventListener("input", draw); draw();
    const ntfyOn = S.settings && S.settings.ntfy && S.settings.ntfy.on;
    const hot = (r.steps || []).some((s) => s.machine && s.machine.tempC >= 80) && r.theme !== "Sucré";
    openSheet(h("h2", null, "Ready for what time?"), h("p", { class: "muted small" }, r.title), input, box,
      hot ? h("p", { class: "muted small" }, "If it's ready early, the end-of-cooking screen will offer to keep it warm at 60 °C until mealtime.") : null,
      h("p", { class: "muted small" }, ntfyOn ? "You'll be notified on this phone, even when locked." : "Reminders only while the app is open: turn on “Locked-phone alerts” in Settings to be notified anywhere."),
      h("button", { class: "btn primary big", onclick: async (e) => {
        const P = box.P, b = e.currentTarget; if (!P) return;
        const group = "pret-" + r.id.slice(0, 40);
        // le robot n'accepte que des rappels à plus de 30 s : une étape déjà passée n'a pas de rappel
        const rems = [
          { at: P.start.getTime(), title: "Your turn: " + r.title, text: "To be ready at " + hm(P.serve) + ": get the ingredients out and prepare them.", group, recipeId: r.id },
          { at: P.launch.getTime(), title: "Start “" + r.title + "” on the robot", text: "Bowl in place, lid closed. Ready around " + hm(P.serve) + ".", group, recipeId: r.id }]
          .filter((x) => x.at > Date.now() + 40e3)
          .filter((x, i, a) => i === 0 || x.at - a[0].at >= 60e3);   // deux rappels la même minute : un seul
        b.disabled = true;
        // un seul plan à la fois : les rappels d'une autre recette programmée avant sont annulés
        const old = readyState();
        try {
          if (old && old.group && old.group !== group) await api.post("/api/reminders/delete", { group: old.group });
          await api.post("/api/reminders/delete", { group });
          store.set("ready", null);   // si l'ajout échoue, le bandeau ne montre pas un plan sans rappels
          if (rems.length) await api.post("/api/reminders", { reminders: rems });
          store.set("ready", JSON.stringify({ id: r.id, title: r.title, serve: P.serve.getTime(), start: P.start.getTime(), launch: P.launch.getTime(), group, fired: [] }));
          closeSheet(); toast(box.late || !rems.length ? "It's already time: start now, ready around " + hm(new Date(Date.now() + (P.total + 5) * 60e3)) : "Got it: start at " + hm(P.start)); render();
        } catch (err) { b.disabled = false; if (err.auth) { closeSheet(); pairSheet(() => readySheet(r)); } else toast(err.message); }
      } }, svg(ICON.clock), "Remind me"),
      h("button", { class: "btn ghost", onclick: closeSheet }, "Cancel"));
  }
  function readyBanner(r) {
    const R = readyState(); if (!R || R.id !== r.id || R.serve < Date.now() - 3600e3) return null;
    return h("div", { class: "note good ready-note" }, svg(ICON.clock),
      h("span", null, "Ready by " + hm(new Date(R.serve)) + ": start at " + hm(new Date(R.start)) + ", start the robot at " + hm(new Date(R.launch)) + "."),
      h("button", { class: "btn ghost small", onclick: async () => { try { await api.post("/api/reminders/delete", { group: R.group }); } catch (_) {} store.set("ready", null); toast("Reminders cancelled"); render(); } }, "Cancel"));
  }
  // appli ouverte : les rappels s'affichent aussi ici (en plus de ntfy)
  setInterval(() => {
    const R = readyState(); if (!R) return;
    const now = Date.now(); let ch = false;
    for (const [k, t, msg] of [["start", R.start, "Time to start “" + R.title + " »"], ["launch", R.launch, "Start “" + R.title + "” on the robot"]])
      if (t <= now && now - t < 30 * 60e3 && !R.fired.includes(k)) { R.fired.push(k); ch = true; toast(msg); beep(2); try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (_) {} }
    if (R.serve < now - 3600e3) { store.set("ready", null); return; }
    if (ch) store.set("ready", JSON.stringify(R));
  }, 15000);

  // ------------------------------------------------------------------ MAINTIEN AU CHAUD (60 °C, réglage fixé par le robot)
  function warmSheet(after) {
    if (!api.token) return pairSheet(() => warmSheet(after));
    const m = (S.robot && S.robot.machine) || {};
    const err = h("p", { class: "err", role: "alert", hidden: true });
    const go = (min) => async (e) => {
      const b = e.currentTarget; b.disabled = true;
      try {
        // pas d'effacement préalable : si le robot refuse, la recette terminée (et « Recette suivante ») reste là
        const run = S.robot && S.robot.run, inBatch = after && run && batchCurrent() === run.recipeId;
        await api.post("/api/warm", { minutes: min }); if (inBatch) batchNext(); closeSheet(); await poll(); location.hash = "#cuisson"; toast("Keep warm " + min + " min");
      } catch (x) { b.disabled = false; if (x.auth) { closeSheet(); pairSheet(); } else { err.textContent = x.message; err.hidden = false; } }
    };
    openSheet(h("h2", null, "Keep warm"),
      h("p", { class: "muted" }, "60 °C, the blade turns gently in reverse to stir without chopping. The robot refuses if the bowl is empty or missing, or the lid is open."),
      h("div", { class: "checks" }, [["Bowl in place", m.bowl], ["Lid closed", !m.lidOpen]].map(([t, ok]) => h("div", { class: ok ? "ok" : "" }, h("i"), t + (ok ? "" : ": check")))),
      h("p", { class: "muted small" }, "60 minutes at most: beyond that, a dish loses flavour and safety."),
      err,
      h("div", { class: "chips wrap" }, [15, 30, 45, 60].map((n) => h("button", { class: "chip", onclick: go(n) }, n + " min"))),
      h("button", { class: "btn ghost", onclick: closeSheet }, "Cancel"));
  }

  // ------------------------------------------------------------------ HISTORIQUE DU ROBOT
  async function pageHistory() {
    let list = [];
    try { list = (await api.get("/api/history")).history || []; } catch (e) { if (e.auth) { pairSheet(() => render()); } }
    const head = h("header", { class: "top sub" }, backBtn("#cuisson"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "The robot"), h("h1", null, "History")), robotChip());
    if (!list.length) return [head, h("div", { class: "empty" }, h("b", null, "Nothing yet"), h("span", null, "Every cook started from the phone will appear here: what, when, how long, at what temperature."))];
    const days = new Map();
    for (const e of list) { const d = new Date(e.start); const k = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); (days.get(k) || days.set(k, []).get(k)).push(e); }
    const dur = (e) => e.end ? Math.max(1, Math.round((new Date(e.end) - new Date(e.start)) / 60e3)) : null;
    const totalMin = list.reduce((a, e) => a + (dur(e) || 0), 0), heated = list.filter((e) => e.maxC >= 60).length;
    return [head,
      h("div", { class: "bt-sum" },
        h("div", null, h("b", { class: "num" }, String(list.length)), h("span", null, list.length > 1 ? "cooks" : "cook")),
        h("div", null, h("b", { class: "num" }, minutes(totalMin) || "0 min"), h("span", null, "of robot time")),
        h("div", null, h("b", { class: "num" }, String(heated)), h("span", null, "with heating"))),
      [...days.entries()].map(([d, es]) => h("section", { class: "set" }, h("h2", null, d.charAt(0).toUpperCase() + d.slice(1)),
        es.map((e) => h("div", { class: "bt-it" + (e.outcome === "arrêtée" ? " stopped" : "") },
          h("span", { class: "hi-t num" }, hm(new Date(e.start))),
          h("button", { class: "bt-tx", onclick: () => { if (S.byId.has(e.id)) openRecipe(e.id); } },
            h("b", null, e.title.replace(/^(Mode manuel|Manual mode) · /, "Manual · ")),
            h("span", { class: "muted small" }, [dur(e) ? minutes(dur(e)) : "running", e.maxC >= 30 ? "up to " + e.maxC + " °C" : "no heating", e.outcome === "arrêtée" ? "stopped before the end" : e.outcome ? "finished" : ""].filter(Boolean).join(" · "))))))),
      h("div", { class: "cta-space" })];
  }

  // ------------------------------------------------------------------ PRÉPARER À L'AVANCE (pour les repas de la semaine)
  // Ce qui peut se faire le dimanche : épluchages et découpes à la main, hachages au robot (à sec d'abord, pour ne laver
  // le bol qu'une fois), et les bases (sauces, bouillons) qui se gardent.
  async function pagePrep() {
    const W = weekState();
    // plats, entrées et desserts de la semaine
    const recs = [...W.ids, ...(W.starters || []), ...(W.desserts || [])].map((id) => S.byId.get(id)).filter(Boolean);
    const fulls = (await Promise.all(recs.map((r) => prefetch(r.id)))).filter(Boolean);
    const hand = [], chop = [], bases = [];
    // tâches cochées (gardées sur ce téléphone)
    let done; try { done = new Set(JSON.parse(store.get("prepDone") || "[]")); } catch (_) { done = new Set(); }
    const keyOf = (x) => x.r.id + "|" + x.s.text.slice(0, 40);
    for (const r of fulls) {
      r.steps.forEach((s, i) => {
        const t = Guide.norm(s.text);
        if (!s.machine && /eplucher|couper|emincer|laver|peler|tailler|detailler|trancher|rincer|peel|cut|chop|slice|wash|dice|rinse/.test(t) && !/servir|four|poele|serve|oven|frying pan|\bpan\b/.test(t)) hand.push({ r, s });
        // hachage à froid au début de la recette, avant toute cuisson : se garde 2 jours au frais
        const firstHeat = r.steps.findIndex((x) => x.machine && (x.machine.tempC || x.machine.program === "rissoler" || x.machine.program === "vapeur"));
        // jamais de viande, poisson ou œuf crus préparés à l'avance (hygiène)
        const raw = /viande|poulet|boeuf|porc|agneau|veau|dinde|poisson|saumon|crevette|oeuf|hache|meat|chicken|beef|pork|lamb|veal|turkey|fish|salmon|prawn|\beggs?\b|mince/.test(t);
        if (s.machine && s.machine.program === "manuel" && !s.machine.tempC && s.machine.speed >= 4 && s.machine.seconds <= 30 && (firstHeat < 0 || i < firstHeat) && !raw) chop.push({ r, s, dry: !/eau|lait|creme|huile|bouillon|jus|water|milk|cream|oil|stock|juice/.test(t) });
      });
      if (/Sauces|bases/i.test(r.plat || "") || /sauce|pesto|bouillon|pate a pizza|pate brisee|stock|pizza dough|pastry/.test(r.tN)) bases.push(r);
    }
    chop.sort((a, b) => b.dry - a.dry);
    const row = (x) => h("div", { class: "prep-l" + (done.has(keyOf(x)) ? " done" : "") },
      h("button", { class: "box", "aria-label": "Done", "aria-pressed": String(done.has(keyOf(x))), onclick: (e) => {
        const k = keyOf(x); if (done.has(k)) done.delete(k); else done.add(k); store.set("prepDone", JSON.stringify([...done].slice(-200)));
        const on = done.has(k); e.currentTarget.setAttribute("aria-pressed", String(on)); e.currentTarget.closest(".prep-l").classList.toggle("done", on); } }, svg(ICON.check)),
      h("b", null, Guide.plain(x.s.text)), h("span", { class: "muted small" }, x.r.title + " · " + (x.s.machine ? Guide.describe(x.s.machine) : "by hand")),
      x.s.machine ? h("button", { class: "timer-btn", onclick: () => manualSheet(x.r.title, x.s.machine) }, svg(ICON.play), "Run on the robot") : null);
    return [
      h("header", { class: "top sub" }, backBtn("#semaine"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "My week"), h("h1", null, "Prep ahead")), robotChip()),
      h("p", { class: "muted" }, "One weekend session to save time on weeknights. Store each prep in a sealed box in the fridge: 2 to 3 days for chopped veg, 3 to 4 days for sauces and basics."),
      !fulls.length ? h("div", { class: "empty" }, h("b", null, "No meals this week yet"), h("a", { class: "btn primary small", href: "#semaine" }, "Choose my meals")) : null,
      hand.length ? h("section", { class: "set" }, h("h2", null, "1. Peel and chop (by hand)"), hand.map(row)) : null,
      chop.length ? h("section", { class: "set" }, h("h2", null, "2. Chop in the robot"), h("p", { class: "muted small" }, "In this order: dry chopping first, so you only rinse the bowl once."), chop.map(row)) : null,
      bases.length ? h("section", { class: "set" }, h("h2", null, "3. Basics that keep"), bases.map((r) => h("button", { class: "prep-l link-row", onclick: () => openRecipe(r.id) }, h("b", null, r.title), h("span", { class: "muted small" }, "cook completely, keeps 3 to 4 days")))) : null,
      fulls.length && !hand.length && !chop.length && !bases.length ? h("p", { class: "note" }, "This week's meals are mostly made on the day: nothing in particular to prep ahead.") : null,
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ BATCH COOKING
  // plusieurs recettes à la suite, dans l'ordre qui évite de laver le bol ; gardé sur ce téléphone
  function batchState() {
    if (!S.batch) { try { S.batch = JSON.parse(store.get("batch") || "null"); } catch (_) {} }
    S.batch = Object.assign({ sel: [], ids: [], idx: 0, active: false, done: [], at: 0 }, S.batch || {});
    S.batch.sel = S.batch.sel.filter((id, i, a) => S.byId.has(id) && a.indexOf(id) === i);
    return S.batch;
  }
  const saveBatch = () => store.set("batch", JSON.stringify(S.batch));
  // la recette en cours du batch (null si pas de batch lancé)
  const batchCurrent = () => { const B = batchState(); return B.active ? B.ids[B.idx] || null : null; };
  function batchNext() {
    const B = batchState();
    if (!B.done.includes(B.ids[B.idx])) B.done.push(B.ids[B.idx]);
    B.idx++;
    if (B.idx >= B.ids.length) { B.active = false; toast("Batch finished: everything is ready for the week"); }
    saveBatch();
  }

  function batchAddSheet(B) {
    const W = weekState();
    const week = [...W.ids, ...(W.starters || []), ...(W.desserts || [])];
    const pool = S.recipes.filter(Batch.suitable);
    const list = h("div", { class: "bt-pick" });
    const fill = (q) => {
      const n = norm(q || "").trim();
      const rs = (n ? pool.filter((r) => r.kw.includes(n) || r.tN.includes(n)) : pool.filter((r) => week.includes(r.id) || r.favorite).concat(Batch.suggest(S.recipes)))
        .filter((r, i, a) => !B.sel.includes(r.id) && a.indexOf(r) === i).slice(0, 30);
      fillEl(list, rs.length ? rs.map((r) => h("button", { class: "prep-l link-row", onclick: () => { B.sel.push(r.id); saveBatch(); closeSheet(); render(); } },
        h("b", null, r.title), h("span", { class: "muted small" }, [cat(r.plat), minutes(r.minutes), week.includes(r.id) ? "in my week" : r.favorite ? "favourite" : ""].filter(Boolean).join(" · "))))
        : h("p", { class: "muted" }, "No recipe that keeps matches."));
    };
    const input = h("input", { type: "search", placeholder: "Find a recipe", "aria-label": "Find a recipe", oninput: (e) => fill(e.target.value) });
    fill("");
    openSheet(h("h2", null, "Add to the batch"), h("p", { class: "muted small" }, "Only recipes that keep for several days."), input, list,
      h("button", { class: "btn ghost", onclick: closeSheet }, "Close"));
  }

  async function pageBatch() {
    const B = batchState();
    if (!B.active && !B.sel.length && !B.seeded) {
      B.seeded = true;
      // départ : les repas de la semaine qui se gardent, sinon une proposition
      const W = weekState();
      const week = [...W.ids, ...(W.starters || []), ...(W.desserts || [])].map((id) => S.byId.get(id)).filter((r) => r && Batch.suitable(r));
      B.sel = (week.length >= 2 ? week : Batch.suggest(S.recipes)).slice(0, 6).map((r) => r.id);
      saveBatch();
    }
    const ids = B.active ? B.ids : B.sel;
    const fulls = (await Promise.all(ids.map((id) => prefetch(id)))).filter(Boolean);
    const P = Batch.plan(fulls);
    // session : une fiche qui ne se charge pas garde sa place (sinon « Lancer » lancerait la recette suivante)
    const items = B.active ? B.ids.map((id) => P.items.find((it) => it.r.id === id) || { r: { id, title: (S.byId.get(id) || {}).title || "Recipe unavailable" }, p: null, missing: true }) : P.items;
    const head = h("header", { class: "top sub" }, backBtn("#semaine"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "My week"), h("h1", null, "Batch cooking")), robotChip());
    const keepTxt = (k) => (k.fridge ? "fridge up to " + Batch.until(k.fridge) : "not for the fridge") + (k.freezer ? " · freezer " + k.freezer + " months" : " · don't freeze");
    const wash = (b) => b ? h("div", { class: "bt-wash l" + b.level }, svg(b.level === 2 ? ICON.x : ICON.rev), h("span", null, b.text)) : null;

    // ---------- session en cours
    if (B.active) {
      const cur = items[B.idx];
      const row = (it, i) => h("div", { class: "bt-it" + (i < B.idx ? " done" : i === B.idx ? " cur" : "") },
        h("span", { class: "bt-n num" }, i < B.idx ? svg(ICON.check) : String(i + 1)),
        h("button", { class: "bt-tx", onclick: () => openRecipe(it.r.id) }, h("b", null, it.r.title), h("span", { class: "muted small" }, it.missing ? "recipe card not found" : minutes(it.p.robotMin) + " on the robot · " + keepTxt(it.p.keep))));
      return [head,
        h("p", { class: "eyebrow accent" }, "Recipe " + Math.min(B.idx + 1, items.length) + " of " + items.length),
        cur && cur.missing ? h("section", { class: "bt-now" }, h("h2", null, cur.r.title), h("p", { class: "muted" }, "Recipe card not found: it may have been deleted, or the robot isn't responding. Try again, or skip it."),
          h("div", { class: "btn-row" }, h("button", { class: "btn ghost", onclick: () => render() }, "Try again"), h("button", { class: "btn ghost", onclick: () => { batchNext(); render(); } }, "Skip"))) : null,
        cur && !cur.missing ? h("section", { class: "bt-now" }, wash(cur.before), h("h2", null, cur.r.title),
          cur.p.keep.note ? h("p", { class: "muted small" }, "Conservation : " + cur.p.keep.note + ".") : null,
          h("button", { class: "btn primary big", onclick: () => startFlow(cur.r) }, svg(ICON.play), "Start on the robot"),
          h("div", { class: "btn-row" }, h("button", { class: "btn ghost", onclick: () => openRecipe(cur.r.id) }, "See the recipe"),
            h("button", { class: "btn ghost", onclick: () => { batchNext(); render(); } }, "Already done"))) : null,
        h("section", { class: "set" }, h("h2", null, "The plan"), items.map(row)),
        h("button", { class: "btn ghost", onclick: () => openSheet(h("h2", null, "Stop batch cooking?"), h("p", { class: "muted" }, "The plan stops. Dishes already cooked stay done; you can start another later."),
          h("div", { class: "sheet-actions" }, h("button", { class: "btn danger", onclick: () => { B.active = false; B.idx = 0; B.done = []; saveBatch(); closeSheet(); render(); } }, "Stop batch cooking"),
            h("button", { class: "btn ghost", onclick: closeSheet }, "Continue"))) }, "Stop batch cooking"),
        h("div", { class: "cta-space" })];
    }

    // ---------- préparation
    const shop = fulls.length ? Courses.shoppingList(fulls) : { groups: [], total: 0 };
    const nLines = shop.groups.reduce((a, g) => a + (g.title.startsWith("Cupboard") ? 0 : g.lines.length), 0);
    const sel = (it) => h("div", { class: "bt-it" },
      h("button", { class: "bt-tx", onclick: () => openRecipe(it.r.id) }, h("b", null, it.r.title),
        h("span", { class: "muted small" }, cat(it.r.plat) + " · " + minutes(it.p.robotMin) + " on the robot · " + keepTxt(it.p.keep))),
      h("button", { class: "icon-btn", "aria-label": "Remove " + it.r.title, onclick: () => { B.sel = B.sel.filter((x) => x !== it.r.id); saveBatch(); render(); } }, svg(ICON.x)));
    return [head,
      h("p", { class: "muted" }, "Several recipes one after another, in the order that dirties the bowl least. Everything keeps for the week."),
      fulls.length >= 2 ? h("div", { class: "bt-sum" },
        h("div", null, h("b", { class: "num" }, minutes(P.robotMin)), h("span", null, "on the robot")),
        h("div", null, h("b", { class: "num" }, String(fulls.length)), h("span", null, "recipes")),
        h("div", null, h("b", { class: "num" }, String(P.washes)), h("span", null, P.washes > 1 ? "bowl washes" : "bowl wash"))) : null,
      h("section", { class: "set" }, h("h2", null, "In this order"),
        P.items.flatMap((it) => [wash(it.before), sel(it)].filter(Boolean)),
        h("div", { class: "btn-row" },
          B.sel.length < 8 ? h("button", { class: "btn ghost small", onclick: () => batchAddSheet(B) }, svg(ICON.plus), "Add") : null,
          h("button", { class: "btn ghost small", onclick: () => { B.sel = Batch.suggest(S.recipes).map((r) => r.id); saveBatch(); render(); } }, svg(ICON.dice), "Suggest another"))),
      nLines ? h("details", { class: "set bt-shop" }, h("summary", null, h("b", null, "Shopping for the batch"), h("span", { class: "muted small" }, " · " + nLines + " articles · ≈ " + Courses.euro(shop.total))),
        shop.groups.map((g) => h("div", null, h("p", { class: "eyebrow" }, g.title), ...g.lines.map((L) => h("p", { class: "small" }, L.label + (L.qty ? " · " + L.qty : "")))))) : null,
      h("p", { class: "muted small" }, "Let each dish cool (within 2 hours), then keep it in a sealed box in the fridge. A label with the date saves guessing."),
      h("div", { class: "cta-space" }),
      h("div", { class: "cta-bar" }, h("div", { class: "inner" }, h("button", { class: "btn primary big", disabled: fulls.length < 2, onclick: () => {
        Object.assign(B, { ids: P.items.map((it) => it.r.id), idx: 0, active: true, done: [], at: Date.now() }); saveBatch(); render();
      } }, svg(ICON.play), fulls.length < 2 ? "Choose at least 2 recipes" : "Start the batch")))];
  }

  // ------------------------------------------------------------------ STATISTIQUES
  async function pageStats() {
    const made = [];
    for (const [id, n] of Object.entries(S.notes)) for (const d of n.made || []) if (S.byId.has(id)) made.push({ r: S.byId.get(id), d: new Date(d) });
    made.sort((a, b) => b.d - a.d);
    const now = new Date(), d30 = new Date(now - 30 * 864e5);
    const last30 = made.filter((x) => x.d >= d30);
    // coût et calories des 30 derniers jours (fiches complètes chargées à la demande)
    const fulls = await Promise.all([...new Set(last30.map((x) => x.r.id))].slice(0, 40).map((id) => prefetch(id)));
    const byId = new Map(fulls.filter(Boolean).map((f) => [f.id, f]));
    let euros = 0, kcal = 0, kcalN = 0;
    for (const x of last30) { const f = byId.get(x.r.id); if (f) { euros += Courses.recipeCost(f).euros; if (f.nutrition) { kcal += f.nutrition.kcal; kcalN++; } } }
    const count = (key) => { const m = new Map(); for (const x of made) m.set(key(x), (m.get(key(x)) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
    const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return [Courses.MONTHS[d.getMonth()].slice(0, 4), made.filter((x) => x.d.getMonth() === d.getMonth() && x.d.getFullYear() === d.getFullYear()).length]; });
    const maxM = Math.max(1, ...months.map((m) => m[1]));
    const bars = (rows) => { const max = Math.max(1, ...rows.map((r) => r[1])); return h("div", { class: "hbars" }, rows.slice(0, 6).map(([l, n]) => h("div", { class: "hb" }, h("span", { class: "hl" }, l), h("span", { class: "ht" }, h("i", { style: { width: Math.round(100 * n / max) + "%" } })), h("b", { class: "num" }, n)))); };
    return [
      h("header", { class: "top sub" }, backBtn("#reglages"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "Bae best bae cuisine"), h("h1", null, "Statistics")), robotChip()),
      !made.length ? h("div", { class: "empty" }, h("b", null, "No data yet"), h("span", null, "Every recipe the robot finishes (or marked “I made it”) is added here: number of meals, cost, calories, favourite cuisines."),
        h("a", { class: "btn primary small", href: "#recettes" }, "Choose a recipe")) : null,
      made.length ? h("div", { class: "kpis" },
        h("div", null, h("b", { class: "num" }, made.length), h("span", null, "dishes cooked")),
        h("div", null, h("b", { class: "num" }, last30.length), h("span", null, "in the last 30 days")),
        h("div", null, h("b", { class: "num" }, "≈ " + Courses.euro(euros)), h("span", null, "of ingredients over 30 days (estimated)")),
        h("div", null, h("b", { class: "num" }, kcalN ? Math.round(kcal / kcalN) + " kcal" : "—"), h("span", null, "average per portion"))) : null,
      made.length ? h("section", { class: "set" }, h("h2", null, "By month"), h("div", { class: "vbars" }, months.map(([l, n]) => h("div", { class: "vb" }, h("b", { class: "num" }, n || ""), h("span", { class: "vt" }, h("i", { style: { height: Math.round(100 * n / maxM) + "%" } })), h("span", null, l))))) : null,
      made.length ? h("section", { class: "set" }, h("h2", null, "Your favourite dishes"), bars(count((x) => x.r.title))) : null,
      made.length ? h("section", { class: "set" }, h("h2", null, "Your cuisines"), bars(count((x) => cat(x.r.cuisine)))) : null,
      made.length ? h("section", { class: "set" }, h("h2", null, "Recently"), made.slice(0, 5).map((x) => h("button", { class: "prep-l link-row", onclick: () => openRecipe(x.r.id) }, h("b", null, x.r.title), h("span", { class: "muted small" }, x.d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }))))) : null,
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ MODE ENFANT : badges
  function kidBadges() {
    const made = Object.entries(S.notes).filter(([id, n]) => n.made && n.made.length && S.byId.has(id));
    const count = made.reduce((t, [, n]) => t + n.made.length, 0);
    const cuisines = new Set(made.map(([id]) => S.byId.get(id).cuisine)).size;
    const sweets = made.filter(([id]) => S.byId.get(id).theme === "Sucré").length;
    const B = [["First dish", count >= 1, "1 recipe"], ["Apprentice chef", count >= 5, "5 recipes"], ["Chef", count >= 15, "15 recipes"],
      ["Pastry chef", sweets >= 3, "3 desserts"], ["Globe-trotter", cuisines >= 3, "3 cuisines"]];
    return h("section", { class: "badges" }, h("h2", null, "My badges"), h("div", { class: "bgrid" }, B.map(([l, ok, how]) =>
      h("div", { class: "badge" + (ok ? " got" : "") }, svg(ICON.star), h("b", null, l), h("span", null, ok ? "Earned" : how)))));
  }
  const adultNeeded = (s) => (s.machine && ((s.machine.tempC || 0) >= 60 || /vapeur|rissoler|turbo/.test(s.machine.program))) || /four|enfourn|couteau|couper|poele|friture|frire|chaud|bouillant|\d{3}\s*°|oven|bake|knife|\bcut\b|\bpan\b|\bfry|frying|\bhot\b|boiling/.test(Guide.norm(s.text));

  // ------------------------------------------------------------------ RÉGIME (sans porc, halal, végétarien…)
  function dietLabel() {
    const d = (S.diet || []).map((id) => (Courses.DIETS.find((x) => x.id === id) || {}).label).filter(Boolean);
    return d.length ? d.join(", ") : "none";
  }
  function dietButton() {
    const ex = (S.exclude || []).length;
    return h("a", { class: "diet-btn" + ((S.diet || []).length || ex ? " on" : ""), href: "#profil" }, svg(ICON.shield), h("span", null, "Diet: ", h("b", null, dietLabel()), ex ? " · " + ex + " food" + (ex > 1 ? "s" : "") + " excluded" + (ex > 1 ? "s" : "") : ""));
  }
  function dietSheet() {
    const draft = new Set(S.diet || []);
    const count = h("span", { class: "muted small" });
    const refresh = () => { const n = S.all.filter((r) => Courses.dietOK(r, [...draft])).length; count.textContent = n.toLocaleString("en-GB") + " possible recipes"; };
    openSheet(h("h2", null, "My diet"),
      h("p", { class: "muted" }, "Applied everywhere: recipes, ideas, week. Recipes that don't fit are hidden."),
      h("div", { class: "diets" }, Courses.DIETS.map((d) => h("label", { class: "toggle", for: "diet-" + d.id },
        h("input", { type: "checkbox", id: "diet-" + d.id, checked: draft.has(d.id), onchange: (e) => { if (e.target.checked) draft.add(d.id); else draft.delete(d.id); refresh(); } }),
        h("span", null, h("b", null, d.label), d.note ? h("span", { class: "muted small" }, " · " + d.note) : null)))),
      h("div", { class: "sheet-actions" }, count,
        h("button", { class: "btn primary", onclick: () => { S.diet = [...draft]; store.set("diet", JSON.stringify(S.diet)); shareDiet(); applyDiet(); closeSheet(); render(); toast("Diet: " + dietLabel()); } }, "Save"),
        h("button", { class: "btn ghost", onclick: closeSheet }, "Cancel")));
    refresh();
  }

  // ------------------------------------------------------------------ SEMAINE : repas + liste de courses
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  function weekState() {
    if (!S.week) { try { S.week = JSON.parse(store.get("week") || "null"); } catch (_) {} }
    S.week = Object.assign({ n: 5, people: 2, maxMin: 0, ids: [], locked: [], seed: 1, checked: [], themes: [], course: { entree: false, dessert: false }, starters: [], desserts: [] }, S.week || {});
    S.week.course = Object.assign({ entree: false, dessert: false }, S.week.course || {});
    return S.week;
  }
  // la semaine et la liste de courses sont gardées par le robot : tous les téléphones voient la même, cochée en direct
  let weekPost = null;
  const saveWeek = () => {
    store.set("week", JSON.stringify(S.week));
    clearTimeout(weekPost);
    weekPost = setTimeout(() => api.post("/api/week", { week: S.week }).catch((e) => { if (!saveWeek.warned) { saveWeek.warned = true; toast(e.auth ? "Pair this phone to share the list" : e.message); } }), 250);
  };
  function proposeWeek(keepLocked) {
    const W = weekState();
    W.seed = (Date.now() & 0xffffff) | 1;
    const res = Courses.planWeek(S.recipes, { n: W.n, seed: W.seed, maxMin: W.maxMin, locked: keepLocked ? W.locked : [], kcalMax: W.healthy ? dinnerKcal() : 0, themes: W.themes });
    W.ids = res.recipes.map((r) => r.id); if (!keepLocked) W.locked = [];
    W.starters = []; W.desserts = []; fillCourses(W);
    W.checked = []; saveWeek();
  }
  // entrées et desserts : un par soir quand ils sont demandés ; ceux déjà choisis sont gardés
  function fillCourses(W) {
    const mains = W.ids.map((id) => S.byId.get(id)).filter(Boolean);
    for (const [kind, key] of [["entree", "starters"], ["dessert", "desserts"]]) {
      const keep = (W[key] || []).filter((id) => S.byId.has(id) && okFor(S.byId.get(id))).slice(0, W.n);
      W[key] = !W.course[kind] ? [] : keep.length >= W.n ? keep
        : Courses.pickCourses(S.recipes, kind, W.n, { keep, mains, themes: W.themes, seed: W.seed }).map((r) => r.id);
    }
  }
  async function pageWeek() {
    const W = weekState();
    // repas qui ne conviennent plus (régime changé) retirés, puis semaine complétée sans toucher aux repas gardés
    W.ids = W.ids.filter((id) => S.byId.has(id) && okFor(S.byId.get(id)));
    W.locked = W.locked.filter((id) => W.ids.includes(id));
    if (W.ids.length < W.n && S.recipes.length) {
      const res = Courses.planWeek(S.recipes, { n: W.n, seed: (Date.now() & 0xffffff) | 1, maxMin: W.maxMin, locked: W.ids, kcalMax: W.healthy ? dinnerKcal() : 0, themes: W.themes });
      W.ids = res.recipes.map((r) => r.id); saveWeek();
    }
    const wantCourses = (W.course.entree ? W.n : 0) !== (W.starters || []).length || (W.course.dessert ? W.n : 0) !== (W.desserts || []).length;
    if (wantCourses && S.recipes.length) { fillCourses(W); saveWeek(); }
    const recs = W.ids.map((id) => S.byId.get(id)).filter(Boolean);
    const starters = (W.starters || []).map((id) => S.byId.get(id)), desserts = (W.desserts || []).map((id) => S.byId.get(id));
    const allRecs = recs.concat(starters, desserts).filter(Boolean);
    const fulls = (await Promise.all(allRecs.map((r) => prefetch(r.id).then((x) => x || S.full[r.id])))).filter(Boolean);
    const list = Courses.shoppingList(fulls, W.people);
    const stepper = (label, key, min, max) => h("div", { class: "wk-set" }, h("span", null, label),
      h("div", { class: "stepper" }, h("button", { "aria-label": "Less", onclick: () => { W[key] = Math.max(min, W[key] - 1); if (key === "n") { W.ids = W.ids.slice(0, W[key]); W.locked = W.locked.filter((x) => W.ids.includes(x)); } saveWeek(); render(); } }, "−"),
        h("b", { class: "num" }, W[key]),
        h("button", { "aria-label": "More", onclick: () => { W[key] = Math.min(max, W[key] + 1); saveWeek(); render(); } }, "+")));   // la semaine se complète toute seule au rendu
    const swap = (id) => {
      const res = Courses.planWeek(S.recipes, { n: W.ids.length, seed: (Date.now() & 0xffffff) | 1, maxMin: W.maxMin, locked: W.ids.filter((x) => x !== id), exclude: [id], themes: W.themes });
      const fresh = res.recipes.find((r) => !W.ids.includes(r.id));
      if (fresh) W.ids = W.ids.map((x) => x === id ? fresh.id : x);
      W.checked = []; saveWeek(); render();
    };
    // changer une entrée ou un dessert (garde les autres)
    const swapCourse = (key, kind, id) => {
      const keep = W[key].filter((x) => x !== id);
      const pick = Courses.pickCourses(S.recipes, kind, keep.length + 1, { keep, exclude: W[key], mains: recs, themes: W.themes, seed: (Date.now() & 0xffffff) | 1 });
      const fresh = pick.find((r) => !W[key].includes(r.id));
      if (fresh) W[key] = W[key].map((x) => x === id ? fresh.id : x);
      W.checked = []; saveWeek(); render();
    };
    const courseRow = (label, key, kind, r) => !r ? null : h("div", { class: "wk-course " + kind },
      h("span", { class: "wk-cl" }, label),
      h("button", { class: "wk-ct", onclick: () => openRecipe(r.id) }, h("b", null, r.title), h("span", { class: "muted small" }, minutes(r.minutes))),
      h("button", { class: "icon-btn", "aria-label": "Change " + label.toLowerCase(), onclick: () => swapCourse(key, kind, r.id) }, svg(ICON.swap)));
    // produits frais partagés entre plusieurs repas
    const counts = new Map();
    for (const f of fulls) for (const g of f.ingredients) for (const it of g.items) { const s = Courses.shopOf(it); if (s && !s.pantry && /Fruits et légumes|Crèmerie|Boucherie|Poissonnerie|Frais/.test(s.aisle)) { const set = counts.get(s.label) || new Set(); set.add(f.id); counts.set(s.label, set); } }
    const sharedFresh = [...counts.entries()].filter(([, s]) => s.size > 1).map(([l, s]) => l + " (" + s.size + " meals)");
    const checked = new Set(W.checked);
    const costPer = recs.length ? list.total / (recs.length * W.people) : 0;
    // avancement des courses : « 12 / 40 pris », mis à jour à chaque case cochée
    const allKeys = () => [...list.groups.flatMap((g) => g.lines.map((L) => L.label)), ...(W.extra || []).map((x) => "+" + x)];
    const nbAll = allKeys().length, nbDone = () => allKeys().filter((k) => checked.has(k)).length;
    return [
      h("header", { class: "top" }, h("div", { class: "left" }, h("h1", null, "My week")), robotChip()),
      // deux onglets : les repas, ou la liste de courses (un seul appui, pas de défilement entre les deux)
      h("div", { class: "seg wk-tabs", role: "tablist" }, [["repas", "Meals"], ["courses", "Shopping · " + (list.groups.reduce((n, g) => n + g.lines.length, 0) + (W.extra || []).length)]].map(([k, l]) =>
        h("button", { role: "tab", "aria-selected": String((S.wkTab || "repas") === k), onclick: () => { S.wkTab = k; render(); } }, l))),
      ...((S.wkTab || "repas") === "repas" ? [
      // réglages de la semaine : résumés sur une ligne, détaillés si on la touche
      h("details", { class: "wk-conf", open: S.wkConfOpen || null, ontoggle: (e) => { S.wkConfOpen = e.currentTarget.open; } },
        h("summary", null, h("span", null, h("b", null, "Settings"), h("span", { class: "muted small" }, [W.n + " meals", W.people + " people", W.themes.length ? W.themes.map((id) => (Courses.THEMES.find((t) => t.id === id) || {}).label).join(", ") : "all themes", [W.course.entree && "starter", "main", W.course.dessert && "dessert"].filter(Boolean).join(" + "), W.maxMin ? "≤ " + W.maxMin + " min" : null, W.healthy ? "goals" : null].filter(Boolean).join(" · "))), svg(ICON.sliders)),

      dietButton(),
      h("div", { class: "wk-settings" }, stepper("Meals", "n", 1, 7), stepper("People", "people", 1, 10)),
      h("label", { class: "toggle", for: "wk-healthy" }, h("input", { type: "checkbox", id: "wk-healthy", checked: !!W.healthy, onchange: (e) => { W.healthy = e.target.checked; W.locked = []; proposeWeek(false); render(); } }),
        h("span", null, h("b", null, "Stick to our goals. "), h("span", { class: "muted" }, persons().length ? "Dishes of " + dinnerKcal() + " kcal max per portion. " + portionAdvice() : "Dishes around " + dinnerKcal() + " kcal per portion."),
          " ", h("a", { class: "link", href: "#profil" }, persons().length ? "My profile" : "Work out my calories"))),
      h("section", { class: "wk-pref" }, h("h2", null, "Themes for the week"),
        h("p", { class: "muted small" }, W.themes.length > 1 ? "Evenings alternate between your themes." : W.themes.length ? "Dishes follow this theme." : "No theme: a bit of everything. Choose one or more."),
        h("div", { class: "chips wrap" }, Courses.THEMES.map((t) => h("button", { class: "chip", "aria-pressed": String(W.themes.includes(t.id)),
          onclick: () => { W.themes = W.themes.includes(t.id) ? W.themes.filter((x) => x !== t.id) : [...W.themes, t.id]; W.locked = []; proposeWeek(false); render(); } }, t.label)))),
      h("section", { class: "wk-pref" }, h("h2", null, "On the menu every evening"),
        h("div", { class: "chips wrap" },
          h("button", { class: "chip", "aria-pressed": String(W.course.entree), onclick: () => { W.course.entree = !W.course.entree; W.starters = []; fillCourses(W); W.checked = []; saveWeek(); render(); } }, "Starter"),
          h("button", { class: "chip", "aria-pressed": "true", disabled: true, title: "The main is always on the menu" }, "Main"),
          h("button", { class: "chip", "aria-pressed": String(W.course.dessert), onclick: () => { W.course.dessert = !W.course.dessert; W.desserts = []; fillCourses(W); W.checked = []; saveWeek(); render(); } }, "Dessert"))),
      h("div", { class: "chips" }, [[0, "Time: any"], [30, "≤ 30 min"], [45, "≤ 45 min"]].map(([v, l]) => h("button", { class: "chip", "aria-pressed": String(W.maxMin === v), onclick: () => { W.maxMin = v; W.locked = []; proposeWeek(false); render(); } }, l))),
      sharedFresh.length ? h("p", { class: "note good" }, "Meals chosen to share fresh ingredients: " + sharedFresh.slice(0, 6).join(", ") + ". Less waste, less shopping.") : null,
      ),
      h("div", { class: "btn-row" }, h("button", { class: "btn primary", onclick: () => { proposeWeek(true); render(); } }, svg(ICON.dice), "Suggest another"),
        h("button", { class: "btn ghost", onclick: () => { proposeWeek(false); render(); } }, "Start over")),
      h("a", { class: "week-card", href: "#batch" }, svg(ICON.pot), h("span", { class: "tx" }, h("b", null, batchCurrent() ? "Batch cooking in progress" : "Batch cooking"), h("span", null, "All the recipes one after another, in the order that dirties the bowl least")), svg(ICON.arrow)),
      h("a", { class: "week-card", href: "#prep" }, svg(ICON.steps), h("span", { class: "tx" }, h("b", null, "Prep ahead"), h("span", null, "Peeling, chopping and basics to do at the weekend")), svg(ICON.arrow)),
      h("div", { class: "wk-days" }, recs.map((r, i) => {
        const locked = W.locked.includes(r.id);
        const f = S.full[r.id], cost = f ? Courses.recipeCost(f).euros * (W.people / (f.servings || W.people)) : 0;
        return h("div", { class: "wk-day" + (locked ? " locked" : "") },
          h("span", { class: "wk-d" }, DAYS[i] || "Day " + (i + 1)),
          h("button", { class: "wk-rec", onclick: () => openRecipe(r.id) }, h("span", { class: "ph" }, cover(r)),
            h("span", { class: "tx" }, h("b", null, r.title), h("span", { class: "muted small" }, [minutes(r.minutes), cat(r.cuisine), cost ? "≈ " + Courses.euro(cost) : ""].filter(Boolean).join(" · ")))),
          h("div", { class: "wk-act" },
            h("button", { class: "icon-btn" + (locked ? " on" : ""), "aria-label": locked ? "Stop keeping this meal" : "Keep this meal", onclick: () => { W.locked = locked ? W.locked.filter((x) => x !== r.id) : [...W.locked, r.id]; saveWeek(); render(); } }, svg(locked ? ICON.lock : ICON.unlock)),
            h("button", { class: "icon-btn", "aria-label": "Change this meal", onclick: () => swap(r.id) }, svg(ICON.swap))),
          courseRow("Starter", "starters", "entree", starters[i]), courseRow("Dessert", "desserts", "dessert", desserts[i]));
      })),
      ] : [
      h("section", { class: "shop" },
        h("div", { class: "shop-h" }, h("div", { class: "shop-t" }, h("h2", null, "Shopping list"), h("span", { class: "muted small", id: "shop-done" }, nbDone() + " / " + nbAll + " got")), h("div", { class: "tot" }, h("b", { class: "num" }, "≈ " + Courses.euro(list.total)), h("span", { class: "muted small" }, "≈ " + Courses.euro(costPer) + " / person / meal"))),
        (() => { const add = h("input", { id: "wk-extra", enterkeyhint: "done", placeholder: "Add to the list: toilet roll, coffee…" });
          add.addEventListener("keydown", (e) => { if (e.key === "Enter" && add.value.trim()) { W.extra = [...(W.extra || []), add.value.trim()]; saveWeek(); render(); } });
          return h("label", { class: "search" }, svg(ICON.plus), add); })(),
        (W.extra || []).length ? h("div", { class: "shop-g" }, h("span", { class: "eyebrow" }, "Added by hand"), W.extra.map((x) => { const done = checked.has("+" + x);
          return h("div", { class: "shop-l" + (done ? " done" : "") }, h("button", { class: "box", "aria-label": "Tick", onclick: () => { if (checked.has("+" + x)) checked.delete("+" + x); else checked.add("+" + x); W.checked = [...checked]; saveWeek(); render(); } }, svg(ICON.check)),
            h("span", { class: "nm" }, h("b", null, x)), h("button", { class: "icon-btn", "aria-label": "Remove", onclick: () => { W.extra = W.extra.filter((y) => y !== x); saveWeek(); render(); } }, svg(ICON.x))); })) : null,
        h("div", { class: "shop-cols" }, list.groups.map((g) => h("div", { class: "shop-g" }, h("span", { class: "eyebrow" }, g.title),
          g.lines.map((L) => { const key = L.label; const done = checked.has(key);
            return h("button", { class: "shop-l" + (done ? " done" : ""), onclick: (e) => { if (checked.has(key)) checked.delete(key); else checked.add(key); W.checked = [...checked]; saveWeek(); e.currentTarget.classList.toggle("done"); const d = document.getElementById("shop-done"); if (d) d.textContent = nbDone() + " / " + nbAll + " got"; } },
              h("span", { class: "box" }, svg(ICON.check)),
              h("span", { class: "nm" }, h("b", null, L.label), h("small", null, L.recipes.length > 1 ? L.recipes.length + " meals" : L.recipes[0])),
              h("span", { class: "q num" }, L.qty, L.euros ? h("small", null, "≈ " + Courses.euro(L.euros)) : null)); })))),
        h("p", { class: "muted small" }, "Quantities added up for " + W.people + " person" + (W.people > 1 ? "s" : "") + ". Average supermarket prices estimated in France (in €), not checked in store: the real total depends on pack sizes and the shop.")),
      ]),
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ ROBOT : mode manuel (quand aucune recette ne tourne)
  // ⚠ Pilote moteur et chauffe. Les limites ci-dessous reprennent Safety.kt ; le robot (et le simulateur) les revérifient.
  const TEMPS = [0, 37, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130];
  // Les fonctions du Monsieur Cuisine d'origine, avec leurs noms : rien n'est changé à leur fonctionnement.
  const PROGRAMS = [
    { label: "Manuel", sub: "speed, temperature, time, direction", set: { program: "manuel", seconds: 60, speed: 3, tempC: 0 } },
    { label: "Turbo", sub: "very short pulses, cold", set: { program: "turbo", pulses: 3 } },
    { label: "Knead", sub: "bread doughs, 2 min max", set: { program: "petrir", seconds: 60 } },
    { label: "Rissoler", sub: "browning, 14 min max", set: { program: "rissoler", seconds: 180 } },
    { label: "Steaming", sub: "steamer on top of the lid", set: { program: "vapeur", seconds: 1200 } },
  ];
  // Raccourcis : de simples réglages préparés (tout reste modifiable avant de démarrer)
  const M = (seconds, speed, tempC, more) => Object.assign({ program: "manuel", seconds, speed, tempC: tempC || 0 }, more || {});
  const SHORTCUTS = [
    ["Chop", [["Onion", M(5, 5)], ["Garlic", M(3, 7)], ["Fresh herbs", M(4, 7)], ["Carrots", M(5, 5)], ["Grate parmesan", M(10, 8)], ["Walnuts, almonds", M(8, 6)], ["Raw meat", M(10, 6)], ["Breadcrumbs (dry bread)", M(15, 8)]]],
    ["Mixer", [["Smooth soup", M(60, 8)], ["Smoothie", M(45, 8)], ["Compote", M(30, 6)], ["Baby purée", M(40, 7)], ["Pancake batter", M(20, 5)], ["Hummus", M(60, 7)]]],
    ["Heat", [["Fry onion and garlic", M(180, 1, 120)], ["Reheat a soup", M(300, 2, 90)], ["Heat milk", M(300, 2, 80)], ["Melt chocolate", M(180, 2, 50)], ["Melt butter", M(120, 1, 50)], ["Milk at 37 °C (yoghurt)", M(300, 1, 37)]]],
    ["Baking", [["Icing sugar", M(15, 10)], ["Whisk egg whites", M(240, 4, 0, { accessory: "whisk" })], ["Whipped cream", M(90, 4, 0, { accessory: "whisk" })], ["Mix a cake batter", M(30, 4)]]],
    ["Steam", [["Vegetables", { program: "vapeur", seconds: 1200 }], ["Fish", { program: "vapeur", seconds: 900 }], ["Rice in the basket", { program: "vapeur", seconds: 1080 }], ["Hard-boiled eggs", { program: "vapeur", seconds: 840 }]]],
    ["Maintenance", [["Bowl pre-wash (water + washing-up liquid)", M(60, 3, 50)]]],
  ];
  function clampSetting(x) {
    const s = Object.assign({ program: "manuel", seconds: 10, speed: 1, tempC: 0, reverse: false, accessory: "blade", pulses: 0 }, x);
    const notes = [];
    if (s.program === "turbo") { s.pulses = Math.max(1, Math.min(10, s.pulses || 1)); return { s, notes }; }
    s.seconds = Math.max(1, Math.round(s.seconds));
    if (s.program === "petrir" && s.seconds > 120) { s.seconds = 120; notes.push("Knead: 2 minutes maximum."); }
    if (s.program === "rissoler" && s.seconds > 840) { s.seconds = 840; notes.push("Sauté: 14 minutes maximum."); }
    if (s.seconds > 99 * 60) { s.seconds = 99 * 60; notes.push("99 minutes maximum."); }
    if (s.program === "manuel") {
      s.speed = Math.max(1, Math.min(10, s.speed));
      if (s.accessory === "whisk" && s.speed > 4) { s.speed = 4; notes.push("With the whisk: speed 4 maximum."); }
      if ((s.tempC > 0 || s.reverse) && s.speed > 3) { s.speed = 3; notes.push(s.tempC > 0 ? "When heating: speed 3 maximum (safety)." : "Blade in reverse: speed 3 maximum."); }
      if (s.speed > 6 && s.seconds > 900) { s.seconds = 900; notes.push("Above speed 6: 15 minutes maximum."); }
    }
    return { s, notes };
  }
  const durTxt = (sec) => sec < 60 ? sec + " s" : sec % 60 ? Math.floor(sec / 60) + " min " + (sec % 60) + " s" : sec / 60 + " min";
  const stepSec = (sec, dir) => { const st = sec < 60 ? 5 : sec < 600 ? 30 : 60; return Math.max(5, sec + dir * st); };
  const infoOf = (s) => ({ temp: s.program === "vapeur" ? 100 : s.program === "rissoler" ? 130 : s.tempC, time: s.program === "turbo" ? 0 : s.seconds, speed: s.program === "turbo" ? "T" : s.program === "petrir" ? "P" : s.speed, rev: s.reverse });
  const kindOf = (s) => s.program === "turbo" ? "turbo" : Guide.action(Object.assign({ speed: 0, tempC: 0, seconds: 10 }, s)).kind;

  // Page Robot (refonte 23/11) : tout sur un écran de téléphone, sans défiler.
  // En haut l'état en direct ; puis les 6 fonctions, chacune avec le schéma du vrai robot ; les raccourcis par geste
  // (un appui ouvre la liste du geste) ; le minuteur. Les grands schémas détaillés restent sur l'écran de réglage.
  const FN_SCENE = { manuel: ["chop", { speed: 5, time: 10 }], turbo: ["turbo", { pulses: 3 }], petrir: ["knead", { time: 60 }],
    rissoler: ["saute", { temp: 130, time: 180 }], vapeur: ["steam", { time: 1200 }], nettoyer: ["wash", { time: 60, temp: 50, speed: 3 }] };
  // le schéma seul, recadré sur le bol (sans le panneau de texte) ; immobile ici (pas d'animation sur cette page)
  // rendu 3D du vrai robot (img3d/), recadré sur le bol par le CSS
  const miniScene = (k) => '<img src="img3d/' + FN_SCENE[k][0] + '.webp" alt="" decoding="async" width="800" height="940">';
  function gestureSheet(g) {
    const grp = SHORTCUTS.find(([x]) => x === g) || SHORTCUTS[0];
    openSheet(h("div", { class: "rb-sh-h" }, h("span", { class: "rb-sh-ic", html: icoSvg(SC_ICON[grp[0]] || "") }), h("h2", null, grp[0])),
      h("div", { class: "rb-sh-grid" },
        grp[0] === "Maintenance" ? h("a", { class: "sc-btn on", href: "#nettoyage", onclick: closeSheet }, "Step-by-step cleaning, with diagrams") : null,
        grp[0] === "Maintenance" ? h("a", { class: "sc-btn on", href: "#historique", onclick: closeSheet }, "Cooking history") : null,
        grp[0] === "Heat" ? h("button", { class: "sc-btn on", onclick: () => { closeSheet(); warmSheet(false); } }, "Keep warm (60 °C)") : null,
        grp[1].map(([l, set]) => h("button", { class: "sc-btn", onclick: () => { closeSheet(); manualSheet(l, set); } }, l))),
      h("p", { class: "muted small" }, "The setting opens ready to go: you can change anything before starting."),
      h("button", { class: "btn ghost", onclick: closeSheet }, "Close"));
  }
  const SC_ICON = {
    Hacher: '<path d="M4 20l9.5-9.5 3 3L7 23"/><path d="M13.5 10.5l5-5a2.1 2.1 0 0 1 3 3l-5 5"/>',
    Mixer: '<path d="M6 3h12l-1.5 10h-9z"/><path d="M8.5 13v3a3.5 3.5 0 0 0 7 0v-3"/><path d="M9 21h6"/>',
    Chauffer: '<path d="M12 3c2.5 3.5 6 5.5 6 10a6 6 0 0 1-12 0c0-2.6 1.5-4 2.6-6.3.9 1.6 1.8 2.6 3 2.6 .4-2 .4-4 .4-6.3z"/>',
    "Baking": '<path d="M12 13v8"/><path d="M12 13c-3 0-5-3-5-7a5 5 0 0 1 10 0c0 4-2 7-5 7z"/><path d="M12 3v10"/>',
    Vapeur: '<path d="M8 3.5c-1 1.6 1 2.6 0 4.5M12 3c-1 1.6 1 2.6 0 4.5M16 3.5c-1 1.6 1 2.6 0 4.5"/><path d="M4 11h16l-1.6 7.2A2 2 0 0 1 16.4 20H7.6a2 2 0 0 1-2-1.8z"/>',
    Entretien: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  };
  const LV_IC = {
    temp: '<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
    speed: '<path d="M4.5 16a8 8 0 1 1 15 0"/><path d="M12 13l4-4"/>',
    scale: '<path d="M5 9h14l-1.5 10h-11z"/><path d="M9 9a3 3 0 0 1 6 0"/>',
  };
  const icoSvg = (paths) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>";
  function pageManual(m) {
    const lv = liveValues(m), net = Math.max(0, m.weightG - (m.tareG || 0));
    const tare = async () => { try { await api.post("/api/tare"); toast("Scale zeroed"); } catch (e) { if (e.auth) pairSheet(); else toast(e.message); } };
    const TM = [5, 10, 15, 20, 30, 45, 60, 90];
    let tmI = TM.indexOf(S.tmMin || 15); if (tmI < 0) tmI = 2;
    const tmVal = h("b", { class: "num tm-val", "aria-live": "polite" }, minutes(TM[tmI]));
    const tmStep = (d) => () => { tmI = Math.max(0, Math.min(TM.length - 1, tmI + d)); S.tmMin = TM[tmI]; tmVal.textContent = minutes(TM[tmI]); };
    const SHORT = { manuel: "Manuel", turbo: "Turbo", petrir: "Knead", rissoler: "Rissoler", vapeur: "Steam" };
    const tile = (k, label, sub, attrs) => h(attrs.href ? "a" : "button", Object.assign({ class: "rb-fn", "aria-label": label + " : " + sub }, attrs),
      h("span", { class: "rb-art", html: miniScene(k) }), h("b", null, label));
    const gauge = (ic, name, valEl, extra) => h("div", { class: "rb-g" }, h("span", { class: "rb-gi", html: icoSvg(ic) }),
      h("span", { class: "rb-gt" }, h("span", null, name), valEl), extra || null);
    return [
      h("header", { class: "top" }, h("div", { class: "left" }, h("h1", null, "The robot")), robotChip()),
      !m.ready && m.message ? h("p", { class: "note warn" }, m.message) : null,
      h("section", { class: "rb-live", "aria-label": "Robot status" },
        gauge(LV_IC.temp, "Bowl", h("b", { class: "num", "data-v": "temp" }, lv.temp)),
        gauge(LV_IC.speed, "Speed", h("b", { class: "num", "data-v": "speed" }, lv.speed)),
        gauge(LV_IC.scale, "Balance", h("b", { class: "num" }, h("span", { "data-v": "net" }, net), " g"),
          h("button", { class: "rb-zero", onclick: tare, "aria-label": "Zero the scale" }, "0"))),
      h("section", { class: "rb-fns", "aria-label": "Robot functions" },
        PROGRAMS.map((p) => tile(p.set.program, SHORT[p.set.program] || p.label, p.sub, { onclick: () => manualSheet(p.label, p.set) })),
        tile("nettoyer", "Clean", "step by step, with diagrams", { href: "#nettoyage" })),
      h("section", { class: "rb-gest", "aria-label": "Shortcuts by task" },
        SHORTCUTS.map(([g, list]) => h("button", { class: "rb-ge", onclick: () => gestureSheet(g), "aria-label": g + " : " + list.length + " shortcut" + (list.length > 1 ? "s" : "") },
          h("span", { class: "rb-gei", html: icoSvg(SC_ICON[g] || "") }), h("span", { class: "rb-gel" }, g)))),
      h("div", { class: "tm-row rb-tm" }, h("span", { class: "rb-gi", html: icoSvg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9.5 2.5h5"/>') }),
        h("div", { class: "tm-step" }, h("button", { "aria-label": "Shorter", onclick: tmStep(-1) }, "−"), tmVal, h("button", { "aria-label": "Longer", onclick: tmStep(1) }, "+")),
        h("button", { class: "btn primary", onclick: () => { const mn = TM[tmI]; startTimer("Timer " + minutes(mn), mn); } }, "Timer")),
      devBox(),
    ];
  }

  // ------------------------------------------------------------------ JOURNAL DU ROBOT
  // Tout ce que fait le robot (commandes, étapes, refus de sécurité, incohérences, erreurs du téléphone), filtré en un appui,
  // exportable en fichier texte. Le robot le nettoie seul après la durée choisie.
  const LV = { I: ["Info", ""], A: ["Attention", "warn"], E: ["Error", "err"] };
  async function pageJournal() {
    if (!api.token) return [
      h("header", { class: "top sub" }, backBtn("#reglages"), h("div", { class: "left" }, h("h1", null, "Journal")), robotChip()),
      h("p", { class: "note" }, "The log is only visible from a paired phone."),
      h("button", { class: "btn primary", onclick: () => pairSheet(() => render()) }, "Pair this phone")];
    const J = S.journal || (S.journal = { min: "I", q: "" }); let shown = 30;
    const list = h("div", { class: "jr-list", "aria-live": "polite" });
    const sum = h("p", { class: "muted small jr-sum" });
    const keep = h("div", { class: "chips wrap jr-keep" });
    async function load() {
      let d;
      try { d = await api.get("/api/logs?min=" + J.min + "&max=400&q=" + encodeURIComponent(J.q)); }
      catch (e) { if (e.auth) return render(); fillEl(list, h("p", { class: "note warn" }, e.message)); return; }
      fillEl(sum, d.total.toLocaleString("en-GB") + " entries · " + d.counts.A + " alert" + (d.counts.A > 1 ? "s" : "") + " · " + d.counts.E + " error" + (d.counts.E > 1 ? "s" : "") +
        " · " + d.sizeKB + " KB · automatic clean-up after " + d.days + " day" + (d.days > 1 ? "s" : ""));
      fillEl(keep, h("span", { class: "muted small" }, "Keep the log"), [1, 3, 7, 30].map((n) => h("button", { class: "chip", "aria-pressed": String(d.days === n),
        onclick: async () => { try { await api.post("/api/logs/settings", { days: n }); toast("Log kept " + n + " day" + (n > 1 ? "s" : "")); load(); } catch (e) { toast(e.message); } } }, n + " j")));
      if (!d.entries.length) return fillEl(list, h("p", { class: "muted" }, J.q ? "Nothing matches “" + J.q + " »." : "Nothing to show for this filter."));
      fillEl(list, d.entries.slice(0, shown).map((e) => h("div", { class: "jr " + LV[e.level][1] },
        h("span", { class: "jr-t num" }, e.time.slice(8, 10) + "/" + e.time.slice(5, 7) + " " + e.time.slice(11, 19)),
        h("span", { class: "jr-tag" }, (e.level !== "I" ? LV[e.level][0] + " · " : "") + e.tag),
        h("span", { class: "jr-m" }, e.msg))),
        d.entries.length > shown ? h("button", { class: "btn ghost", onclick: () => { shown += 60; load(); } }, "Show more (" + (d.entries.length - shown) + " more)") : null);
    }
    const lvBtn = (k, label) => h("button", { class: "chip", "aria-pressed": String(J.min === k), onclick: (ev) => {
      shown = 30; J.min = k; ev.currentTarget.parentNode.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === ev.currentTarget))); load(); } }, label);
    const q = h("input", { type: "search", placeholder: "Search (e.g. refused, lid, Turbo)", value: J.q, "aria-label": "Search the log" });
    let qt = 0;
    q.addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(() => { shown = 30; J.q = q.value.trim(); load(); }, 300); });
    let armed = 0;
    const clearBtn = h("button", { class: "btn ghost" }, "Clear");
    clearBtn.addEventListener("click", async () => {
      // deux appuis (pas de fenêtre système) : le premier arme, le second efface
      if (Date.now() - armed > 4000) { armed = Date.now(); clearBtn.textContent = "Tap again to clear"; setTimeout(() => { clearBtn.textContent = "Clear"; }, 4000); return; }
      try { await api.post("/api/logs/clear"); toast("Log cleared"); clearBtn.textContent = "Clear"; armed = 0; load(); } catch (e) { toast(e.message); }
    });
    async function exportLog() {
      try {
        const res = await fetch("/api/logs/export", { headers: { Authorization: "Bearer " + api.token }, cache: "no-store" });
        if (!res.ok) throw new Error("Export impossible (" + res.status + ")");
        const name = (/filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") || "") || [])[1] || "journal-robot.txt";
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = h("a", { href: url, download: name });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        toast("Log exported: " + name);
      } catch (e) { toast(e.message); }
    }
    setTimeout(load, 0);
    return [
      h("header", { class: "top sub" }, backBtn("#reglages"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "Settings"), h("h1", null, "Journal")), robotChip()),
      sum,
      h("div", { class: "chips wrap jr-lv", role: "group", "aria-label": "Level" }, lvBtn("I", "All"), lvBtn("A", "Alerts"), lvBtn("E", "Errors")),
      h("label", { class: "search jr-q" }, svg(ICON.search), q),
      keep,
      list,
      h("div", { class: "cta-bar clean-bar" }, clearBtn, h("button", { class: "btn primary", onclick: exportLog }, "Exporter (.txt)")),
      h("div", { class: "cta-space" }),
    ];
  }

  // ------------------------------------------------------------------ NETTOYAGE GUIDÉ (étapes + schémas)
  // Une seule étape à l'écran ; les étapes robot ouvrent le mode manuel déjà réglé (on démarre soi-même, comme d'habitude).
  const CLEAN = [
    { t: "Pour in soapy water", d: "Bowl in place on the robot: pour in 1 litre of lukewarm water and 2 or 3 drops of washing-up liquid, then close the lid.",
      kind: "add", info: { grams: 1000, labels: ["Lukewarm water", "Washing-up liquid"] } },
    { t: "Start the pre-wash", d: "1 minute at 50 °C, speed 3: the water loosens what's left on the blade and walls. Stuck-on bits (dough, caramel): run it once more.",
      kind: "wash", info: { time: 60, temp: 50, speed: 3 }, run: ["Bowl pre-wash", M(60, 3, 50)] },
    { t: "Empty the bowl", d: "Unplug the robot. Lift the bowl out by its handle and empty the water into the sink.", kind: "rinse", info: { part: "vider" } },
    { t: "Take out the blade unit", d: "With the bowl upside down, turn the lock under the bowl and remove the blade unit. Hold it by the top, never by the blades.",
      kind: "blade", info: { warn: "Blades are very sharp" } },
    { t: "Wash the parts", d: "Bowl, blades, lid, measuring cup, whisk, spatula and steamer basket: hot water and a soft sponge. Remove the lid seal to rinse underneath.",
      kind: "rinse", info: {} },
    { t: "Wipe the robot", d: "The base (motor, screen, scale): a barely damp cloth, robot unplugged. Never under water.", kind: "wipe", info: {} },
    { t: "Dry and reassemble", d: "Dry everything, refit the seal, then the blade unit firmly locked: without it, the robot won't start.", kind: "hand", info: { part: "remonter" } },
  ];
  function pageCleaning() {
    const n = CLEAN.length, i = Math.max(0, Math.min(n - 1, S.cleanStep || 0)), c = CLEAN[i];
    const go = (k) => { S.cleanStep = k; render(); };
    return [
      h("header", { class: "top sub" }, backBtn("#cuisson"), h("div", { class: "left" }, h("span", { class: "eyebrow" }, "Maintenance"), h("h1", null, "Cleaning")), robotChip()),
      h("ol", { class: "clean-dots", "aria-label": "Steps" }, CLEAN.map((x, k) => h("li", null, h("button", { class: k === i ? "on" : k < i ? "done" : "", "aria-label": "Step " + (k + 1) + " : " + x.t, "aria-current": k === i ? "step" : null, onclick: () => go(k) }, String(k + 1))))),
      h("section", { class: "clean-step" },
        h("div", { class: "clean-ill", html: Guide.sceneSvg(c.kind, c.info) }),
        h("div", { class: "clean-tx" }, h("span", { class: "eyebrow" }, "Step " + (i + 1) + " of " + n), h("h2", null, c.t), h("p", null, c.d),
          c.run ? h("button", { class: "btn primary big", onclick: () => manualSheet(c.run[0], c.run[1]) }, svg(ICON.play), "Set the robot") : null)),
      h("details", { class: "clean-more" }, h("summary", null, "Smells or white marks (limescale)"),
        h("p", null, "500 ml of water and 2 tablespoons of white vinegar, 5 min at 60 °C, speed 2, then rinse with clean water."),
        h("button", { class: "btn ghost", onclick: () => manualSheet("Descaling with vinegar", M(300, 2, 60)) }, "Set the robot")),
      h("div", { class: "cta-bar clean-bar" },
        h("button", { class: "btn ghost", disabled: i === 0, onclick: () => go(i - 1) }, "Previous"),
        i < n - 1 ? h("button", { class: "btn primary", onclick: () => go(i + 1) }, "Next step")
          : h("button", { class: "btn primary", onclick: () => { S.cleanStep = 0; toast("Robot clean"); location.hash = "#cuisson"; } }, "Finished")),
      h("div", { class: "cta-space" }),
    ];
  }

  // ouvrir le mode manuel avec un réglage de départ (fonction d'origine, raccourci, étape de recette)
  function manualSheet(label, preset) { S.manual = { label, preset }; location.hash = "#manuel"; }
  function pageManualSet() {
    const { label, preset } = S.manual || { label: PROGRAMS[0].label, preset: PROGRAMS[0].set };
    let cur = clampSetting(preset).s;
    const body = h("div", { class: "msheet" });
    const err = h("p", { class: "err", role: "alert", hidden: true });
    const hot = h("input", { type: "checkbox", id: "mhot" });
    const start = h("button", { class: "btn primary big" }, svg(ICON.play), "Start");
    function draw() {
      const { s, notes } = clampSetting(cur); cur = s;
      const st = (S.robot && S.robot.machine) || {};
      const hotBlend = ((s.program === "manuel" && !s.tempC && s.speed >= 4) || s.program === "petrir") && (st.tempC || 0) >= 60;
      const rows = [];
      if (s.program === "turbo") {
        rows.push(h("div", { class: "mrow" }, h("span", null, "Pulses"), h("div", { class: "stepper" },
          h("button", { "aria-label": "Less", onclick: () => { cur.pulses--; draw(); } }, "−"), h("b", { class: "num" }, s.pulses), h("button", { "aria-label": "More", onclick: () => { cur.pulses++; draw(); } }, "+"))));
        if ((st.tempC || 0) >= 60) rows.push(h("p", { class: "note" }, "Turbo not possible: the bowl is at " + st.tempC + " °C (60 °C maximum)."));
      } else if (s.program !== "manuel") {
        rows.push(h("div", { class: "mrow" }, h("span", null, "Time"), h("div", { class: "stepper" },
          h("button", { "aria-label": "Less", onclick: () => { cur.seconds = stepSec(cur.seconds, -1); draw(); } }, "−"), h("b", { class: "num" }, durTxt(s.seconds)), h("button", { "aria-label": "More", onclick: () => { cur.seconds = stepSec(cur.seconds, 1); draw(); } }, "+"))));
      }
      if (s.program === "manuel") {
        // les trois réglages du Monsieur Cuisine côte à côte : + au-dessus, − en dessous, rien à faire glisser.
        // La vitesse s'arrête d'elle-même à la limite de sécurité (3 en chauffant ou lame à l'envers, 4 avec le fouet).
        const ti = Math.max(0, TEMPS.indexOf(s.tempC));
        const vmax = s.tempC > 0 || s.reverse ? 3 : s.accessory === "whisk" ? 4 : 10;
        const dial = (name, val, sub, cls, minus, plus, canMinus, canPlus) => h("div", { class: "dial " + (cls || ""), role: "group", "aria-label": name },
          h("span", { class: "dl" }, name),
          h("button", { class: "dp", "aria-label": name + ": more", disabled: !canPlus, onclick: plus }, "+"),
          h("b", { class: "num", "aria-live": "polite" }, val), h("span", { class: "ds" }, sub || " "),
          h("button", { class: "dp", "aria-label": name + ": less", disabled: !canMinus, onclick: minus }, "−"));
        rows.push(h("div", { class: "dials" },
          dial("Time", s.seconds < 60 ? String(s.seconds) : Math.floor(s.seconds / 60) + ":" + String(s.seconds % 60).padStart(2, "0"), s.seconds < 60 ? "seconds" : "minutes", "", () => { cur.seconds = stepSec(cur.seconds, -1); draw(); }, () => { cur.seconds = stepSec(cur.seconds, 1); draw(); }, s.seconds > 5, s.seconds < 99 * 60),
          dial("Temperature", s.tempC ? s.tempC + "°" : "Cold", s.tempC ? "°C" : "no heating", "hot", () => { cur.tempC = TEMPS[Math.max(0, ti - 1)]; draw(); }, () => { cur.tempC = TEMPS[Math.min(TEMPS.length - 1, ti + 1)]; draw(); }, ti > 0, ti < TEMPS.length - 1),
          dial("Speed", (s.reverse ? "↺ " : "") + s.speed, s.speed <= 3 ? "mix" : s.speed <= 6 ? "chop" : "blend fine", "", () => { cur.speed = Math.max(1, s.speed - 1); draw(); }, () => { cur.speed = Math.min(vmax, s.speed + 1); draw(); }, s.speed > 1, s.speed < vmax)));
        rows.push(h("div", { class: "chips wrap quickdur" }, [30, 60, 300, 600].map((v) => h("button", { class: "chip", "aria-pressed": String(s.seconds === v), onclick: () => { cur.seconds = v; draw(); } }, durTxt(v)))));
        rows.push(h("div", { class: "opts" },
          h("button", { class: "opt", "aria-pressed": String(!!s.reverse), onclick: () => { cur.reverse = !s.reverse; draw(); } }, svg(ICON.rev), h("span", null, h("b", null, "Blade in reverse"), h("small", null, "stirs without cutting"))),
          h("button", { class: "opt", "aria-pressed": String(s.accessory === "whisk"), onclick: () => { cur.accessory = s.accessory === "whisk" ? "blade" : "whisk"; draw(); } }, svg(ICON.whisk), h("span", null, h("b", null, "Whisk"), h("small", null, "speed 4 max.")))));
      } else if (s.program !== "turbo") {
        rows.push(h("div", { class: "chips" }, [10, 30, 60, 180, 300, 600, 1200].map((v) => h("button", { class: "chip", "aria-pressed": String(s.seconds === v), onclick: () => { cur.seconds = v; draw(); } }, durTxt(v)))));
      }
      if (hotBlend) rows.push(h("label", { class: "toggle", for: "mhot" }, hot, h("span", null, h("b", null, "I allow hot blending. "), h("span", { class: "muted" }, "The bowl is still at " + st.tempC + " °C. Measuring cup in the lid."))));
      fillEl(body, 
        h("div", { class: "ill mid", html: Guide.sceneSvg(kindOf(s), infoOf(s)) }),
        s.program === "manuel" ? null : h("p", { class: "plain-big" }, s.program === "turbo" ? "The robot gives " + s.pulses + " pulse" + (s.pulses > 1 ? "s" : "") + " of Turbo (blade at full speed, one second each)." : Guide.describe(s)),
        ...rows,
        notes.length ? h("p", { class: "note" }, notes.join(" ")) : null);
      Guide.observe(body);
      start.onclick = async () => {
        if (hotBlend && !hot.checked) { err.textContent = "Tick the hot-blending permission."; err.hidden = false; return; }
        start.disabled = true;
        try { const done = S.robot && S.robot.run && S.robot.run.phase === "done" && batchCurrent() === S.robot.run.recipeId;
          await api.post("/api/manual", Object.assign({}, cur, { label, hotBlendOk: hotBlend && hot.checked })); if (done) batchNext(); S.cookKey = null; location.hash = "#cuisson"; }
        catch (e) { start.disabled = false; if (e.auth) pairSheet(() => start.click()); else { err.textContent = e.message; err.hidden = false; } }
      };
    }
    draw();
    return [
      h("header", { class: "top sub" }, backBtn("#cuisson"), h("div", { class: "left" }, h("h1", null, label)), robotChip()),
      body, err,
      h("p", { class: "muted small" }, "Lid closed, bowl in place. You can pause or stop at any time."),
      h("div", { class: "cta-bar" }, start),
      h("div", { class: "cta-space" }),
    ];
  }

  function settingChips(m) {
    if (m.program === "turbo") return [h("span", null, "Turbo" + (m.pulses ? " × " + m.pulses : ""))];
    const label = { petrir: "Knead", vapeur: "Steam", rissoler: "Rissoler" }[m.program];
    const sec = m.seconds, dur = sec < 60 ? sec + " s" : sec % 60 ? Math.floor(sec / 60) + " min " + (sec % 60) + " s" : sec / 60 + " min";
    const out = [h("span", null, svg(ICON.clock), dur)];
    if (label) out.unshift(h("span", null, label));
    if (m.tempC) out.push(h("span", { class: "hot" }, m.tempC + " °C"));
    if (m.program === "manuel") out.push(h("span", null, (m.reverse ? "Reverse " : "Speed ") + m.speed));
    if (m.accessory === "whisk") out.push(h("span", null, "Whisk"));
    return out;
  }

  function startFlow(r) {
    if (!api.token) return pairSheet(() => startFlow(r));
    const st = S.robot || { machine: {} };
    if (st.run) { toast("Something is already cooking."); location.hash = "#cuisson"; return; }
    const hot = h("input", { type: "checkbox", id: "hot-ok" });
    const err = h("p", { class: "err", role: "alert", hidden: true });
    const first = r.steps[0];
    const checks = [["Robot ready", st.machine.ready], ["Bowl in place", st.machine.bowl], ["Lid closed", !st.machine.lidOpen]];
    openSheet(
      h("h2", null, r.title),
      h("div", { class: "checks" }, checks.map(([t, ok]) => h("div", { class: ok ? "ok" : "" }, h("i"), t + (ok ? "" : ": check")))),
      h("p", { class: "muted" }, first && (first.stop === "add" || first.stop === "hand")
        ? "The robot will first ask you: “" + first.text + "”. It starts by itself when the lid is closed."
        : "The robot beeps then starts 5 seconds later. You can cancel during the countdown."),
      h("p", { class: "muted small" }, "You follow everything from this phone: it beeps at every stop."),
      r.hotBlend ? h("label", { class: "toggle", for: "hot-ok" }, hot, h("span", null, h("b", null, "I allow hot blending. "), h("span", { class: "muted" }, "The recipe blends contents above 60 °C. The speed will rise gradually, measuring cup in place."))) : null,
      err,
      h("button", { class: "btn primary big", onclick: async () => {
        if (r.hotBlend && !hot.checked) { err.textContent = "Tick the hot-blending permission to start this recipe."; err.hidden = false; return; }
        try { await api.post("/api/cook", { id: r.id, hotBlendOk: !!(r.hotBlend && hot.checked), scale: factorOf(r) }); closeSheet(); await poll(); location.hash = "#cuisson"; }
        catch (e) { if (e.auth) { closeSheet(); pairSheet(() => startFlow(r)); } else { err.textContent = e.message; err.hidden = false; } }
      } }, svg(ICON.play), "Start"),
      h("button", { class: "btn ghost", onclick: closeSheet }, "Cancel"));
  }

  // ------------------------------------------------------------------ CUISSON
  function control(action, extra) {
    return async (ev) => {
      const b = ev && ev.currentTarget; if (b) { b.disabled = true; b.classList.add("busy"); }
      try { await api.post("/api/control", Object.assign({ action }, extra || {})); if (!live.connected) await poll(); }
      catch (e) { if (b) { b.disabled = false; b.classList.remove("busy"); } if (e.auth) pairSheet(); else toast(e.message); }
    };
  }
  function confirmStop() {
    openSheet(h("h2", null, "Stop cooking?"), h("p", { class: "muted" }, "The motor and heating stop straight away. The recipe will be abandoned."),
      h("button", { class: "btn danger", onclick: () => { closeSheet(); control("stop")(); } }, svg(ICON.stop), "Stop"),
      h("button", { class: "btn ghost", onclick: closeSheet }, "Keep cooking"));
  }

  function pageCook() {
    const st = S.robot;
    const head = h("header", { class: "top" }, h("div", { class: "left" }, h("span", { class: "eyebrow" }, st && st.run ? "Cooking" : "Bae best bae cuisine"), h("h1", null, st && st.run ? String(st.run.title).replace(/^Mode manuel · .*/, "Mode manuel") : "The robot")), robotChip());
    if (!S.online || !st) return [head, h("div", { class: "empty" }, h("b", null, "Can't reach the robot"), h("span", null, "The phone must be on the home Wi-Fi."))];
    const m = st.machine, run = st.run;
    const lv = liveValues(m);
    const live = h("div", { class: "live" },
      h("div", null, h("b", { class: "num", "data-v": "temp" }, lv.temp), h("span", null, "bowl")),
      h("div", null, h("b", { class: "num", "data-v": "speed" }, lv.speed), h("span", null, "speed")),
      h("div", null, h("b", { class: "num", "data-v": "weight" }, lv.weight), h("span", null, "balance")));
    if (!run) return pageManual(m);
    if (false) return [head, h("div", { class: "phase idle" }, h("div", { class: "what" }, m.ready ? "Ready to cook" : "Not ready"),
      h("p", { class: "muted" }, m.ready ? "Choose a recipe and tap “Start on the robot”." : m.message || ""), live,
      h("a", { class: "btn primary", href: "#recettes" }, "Choose a recipe")), devBox()];

    const timeline = h("div", { class: "timeline", "aria-label": "Step " + (run.step + 1) + " of " + run.steps },
      Array.from({ length: run.steps }, (_, i) => h("i", { class: i < run.step ? "d" : i === run.step ? "c" : "" })));
    const box = h("div", { class: "phase " + run.phase });
    const ph = run.phase;
    let bar = null;
    if (ph === "cooking" || ph === "starting") {
      const p = run.stepMs ? Math.round(100 * (1 - run.remainingMs / run.stepMs)) : 0;
      addTo(box, run.steps > 1 ? h("span", { class: "eyebrow" }, "Step " + (run.step + 1) + " of " + run.steps + (run.chained > 1 ? " · " + run.chained + " settings in a row" : "")) : null,
        run.setting ? h("div", { class: "ill mid", html: Guide.sceneSvg(Guide.action(run.setting).kind, { temp: run.setting.tempC || (run.setting.program === "vapeur" ? 100 : run.setting.program === "rissoler" ? 130 : 0), time: run.setting.seconds, speed: run.setting.program === "turbo" ? "T" : run.setting.speed, rev: run.setting.reverse }) }) : null,
        h("div", { class: "what" }, Guide.plain(run.text)),
        // le réglage est déjà écrit à côté du schéma : pas de phrase ni de puces en plus
        h("div", { class: "bigring", "data-v": "ring", style: { "--p": p } }, h("div", null, h("b", { class: "num", "data-v": "remain" }, clock(run.remainingMs)), h("span", { class: "muted small" }, "remaining · nothing to do"))),
        live);
      // Pause et Stop toujours visibles, en bas, sans défiler
      bar = h("div", { class: "cta-bar" }, h("div", { class: "inner btn-row" }, h("button", { class: "btn ghost big", onclick: control("pause") }, svg(ICON.pause), "Pause"), h("button", { class: "btn danger big", onclick: confirmStop }, svg(ICON.stop), "Stop")));
    } else if (ph === "add" || ph === "hand") {
      const a = run.add;
      const fr = S.full[run.recipeId], st = fr && fr.steps[run.step];
      if (!fr) prefetch(run.recipeId).then(() => { S.cookKey = null; if (route().name === "cuisson") render(); });
      // le titre du schéma dit déjà « Ajouter » / « À toi » : pas d'étiquette en plus
      addTo(box, st ? null : h("span", { class: "eyebrow accent" }, ph === "add" ? "Your turn · add" : "Your turn"),
        st ? (() => { const sc = Guide.scene(st, fr); return h("div", { class: "ill mid", html: Guide.sceneSvg(sc.kind, sc.info) }); })() : null,
        h("div", { class: "what" }, Guide.plain(run.text)),
        st ? ingChips(fr, st) : null,
        h("p", { class: "plain-big" }, ph === "add" ? "Open the lid, add, close: the robot restarts by itself. Or tap “Added”." : "Do it, then tap “Done”."));
      if (a && a.grams) {
        const got = Math.max(0, m.weightG - a.startWeight), ok = got >= a.grams * 0.95;
        addTo(box, h("div", { class: "weigh" }, h("div", { class: "val num" }, h("span", { "data-v": "got" }, got), " ", h("small", null, "/ " + a.grams + " g" + (a.label ? " " + a.label.toLowerCase() : ""))),
          h("div", { class: "bar" + (ok ? " ok" : ""), "data-v": "bar" }, h("i", { style: { width: Math.min(100, Math.round(100 * got / a.grams)) + "%" } })),
          h("p", { class: "muted small", "data-v": "weighmsg", "aria-live": "polite" }, ok ? "That's the right weight: close the lid" : got > 0 ? "Still " + Math.max(0, Math.round(a.grams - got)) + " g" : "Pour straight into the bowl on the robot")));
      }
      if (ph === "add") addTo(box, h("div", { class: "checks" },
        h("div", { class: run.lidCycled ? "ok" : "" }, h("i"), run.lidCycled ? "Lid opened then closed" : m.lidOpen ? "Lid open: add, then close" : "Open the lid to add"),
        a && a.grams ? (() => { const g = Math.max(0, m.weightG - a.startWeight), okW = g >= a.grams * 0.95;
          return h("div", { class: okW ? "ok" : "" }, h("i"), okW ? "Weight reached" : "Weight: still " + Math.round(a.grams - g) + " g"); })() : null));
      if (run.timerMinutes && ph === "hand") addTo(box, h("button", { class: "btn ghost", onclick: control("timer", { minutes: run.timerMinutes }) }, svg(ICON.clock), "Timer " + minutes(run.timerMinutes)));
      if (run.next) addTo(box, h("p", { class: "muted small" }, "Next: " + run.next));
      // étape facultative (« si nécessaire », « sinon »…) : on peut la sauter sans lancer son réglage
      const optional = /si n[ée]cessaire|si besoin|sinon|le cas échéant|if necessary|if needed|otherwise/i.test(run.text || "");
      if (optional) addTo(box, h("button", { class: "btn ghost", onclick: control("skip") }, svg(ICON.next), "Skip this step"));
      bar = h("div", { class: "cta-bar" }, h("div", { class: "inner two" },
        h("button", { class: "btn danger big", onclick: confirmStop }, svg(ICON.stop), "Stop"),
        h("button", { class: "btn primary big", onclick: control("added") }, svg(ICON.check), ph === "add" ? "Added" : "Done")));
    } else if (ph === "countdown") {
      addTo(box, h("span", { class: "eyebrow" }, "Restarting automatically"), h("div", { class: "what" }, "The robot is restarting"),
        h("div", { class: "bigring count", "data-v": "ring", style: { "--p": 100 - (run.countdown / 5) * 100 } }, h("div", null, h("b", { class: "num", "data-v": "count" }, run.countdown), h("span", { class: "muted small" }, "seconds"))),
        run.next ? h("p", { class: "muted" }, run.next) : null,
        h("button", { class: "btn ghost", onclick: control("wait") }, "Wait"));
      bar = h("div", { class: "cta-bar" }, h("div", { class: "inner" }, h("button", { class: "btn danger big", onclick: confirmStop }, svg(ICON.stop), "Stop")));
    } else if (ph === "timer") {
      const p = run.stepMs ? Math.round(100 * (1 - run.remainingMs / run.stepMs)) : 0;
      addTo(box, h("span", { class: "eyebrow" }, "Timer"), h("div", { class: "what" }, run.text),
        h("div", { class: "bigring", "data-v": "ring", style: { "--p": p } }, h("div", null, h("b", { class: "num", "data-v": "remain" }, clock(run.remainingMs)), h("span", { class: "muted small" }, "remaining"))),
        h("button", { class: "btn ghost", onclick: control("added") }, "Skip"));
    } else if (ph === "paused") {
      addTo(box, h("span", { class: "eyebrow" }, "Paused"), h("div", { class: "what" }, run.text), live);
      bar = h("div", { class: "cta-bar" }, h("div", { class: "inner two" }, h("button", { class: "btn danger big", onclick: confirmStop }, svg(ICON.stop), "Stop"), h("button", { class: "btn primary big", onclick: control("resume") }, svg(ICON.play), "Resume")));
    } else if (ph === "done") {
      // recette d'un batch : on enchaîne sur la suivante (consigne de bol comprise)
      const inBatch = batchCurrent() === run.recipeId;
      const B = inBatch ? batchState() : null, nextId = inBatch ? B.ids[B.idx + 1] : null, nextR = nextId && S.byId.get(nextId);
      addTo(box, h("span", { class: "eyebrow ok" }, "Finished"), h("div", { class: "what" }, "It's ready"),
        (run.finish || []).length ? h("div", { class: "upnext" }, h("b", null, "To finish"), ...(run.finish.map((t) => h("p", { class: "muted" }, t)))) : null,
        (() => { const R = readyState(); const early = R && R.id === run.recipeId && R.serve - Date.now() > 10 * 60e3;
          const fr = S.full[run.recipeId], hotDish = fr && fr.theme !== "Sucré" && (fr.steps || []).some((s) => s.machine && s.machine.tempC >= 80);
          return hotDish ? h("button", { class: "btn ghost", onclick: () => warmSheet(true) }, svg(ICON.clock), early ? "Keep warm until " + hm(new Date(R.serve)) : "Keep warm (60 °C)") : null; })(),
        inBatch ? h("div", { class: "upnext" }, h("span", { class: "eyebrow" }, "Batch · " + (B.idx + 1) + " of " + B.ids.length), h("p", null, nextR ? "Next: " + nextR.title : "That was the last recipe in the batch.")) : null,
        // le batch n'avance que si le robot a bien libéré la recette terminée
        inBatch ? h("button", { class: "btn primary big", onclick: async (e) => {
          const b = e.currentTarget; b.disabled = true;
          try { await api.post("/api/control", { action: "clear" }); batchNext(); await poll(); location.hash = "#batch"; }
          catch (err) { b.disabled = false; if (err.auth) pairSheet(); else toast(err.message); }
        } }, svg(ICON.next), nextR ? "Next recipe" : "Finish the batch")
          : h("button", { class: "btn primary big", onclick: control("clear") }, svg(ICON.check), "Finish"));
    } else {
      addTo(box, h("div", { class: "what" }, run.message || "Cooking stopped"), h("button", { class: "btn ghost", onclick: control("clear") }, "Close"));
    }
    return [head, timeline, box,
      h("button", { class: "btn ghost", onclick: helpSheet }, "A problem? (too runny, sticking…)"),
      run.nextStop && ph === "cooking" ? h("div", { class: "upnext" }, h("span", { class: "eyebrow" }, "Next stop"), h("p", null, run.nextStop.text), h("span", { class: "muted small num", "data-v": "next" }, "in " + clock(run.nextStop.inMs))) : null,
      devBox(), bar, bar ? h("div", { class: "cta-space" }) : null];
  }

  // ------------------------------------------------------------------ simulateur (seulement sur le PC de développement)
  function devBox() {
    if (!S.info || !S.info.simulator || !(S.robot && S.robot.run)) return null;
    const sim = (action, extra) => async () => { try { await api.post("/api/sim", Object.assign({ action }, extra || {})); await poll(); } catch (e) { toast(e.message); } };
    const m = (S.robot && S.robot.machine) || {};
    return h("details", { class: "devbox", open: !!(S.robot && S.robot.run) },
      h("summary", { class: "eyebrow" }, "Simulator · virtual robot on the PC"),
      h("div", { class: "grid3" },
        h("button", { class: "btn ghost", onclick: sim(m.lidOpen ? "close" : "open") }, m.lidOpen ? "Close lid" : "Open lid"),
        h("button", { class: "btn ghost", onclick: sim("pour", { grams: 100 }) }, "Pour 100 g"),
        h("button", { class: "btn ghost", onclick: sim("pourAll") }, "Pour all")),
      h("div", { class: "grid3" }, [1, 10, 60].map((x) => h("button", { class: "btn " + (S.info.speedup === x ? "primary" : "ghost"), onclick: async () => { await sim("speed", { x })(); S.info.speedup = x; render(); } }, "Speed ×" + x))));
  }

  // ------------------------------------------------------------------ routeur
  let renderToken = 0;
  const route = () => { const [name, arg] = (location.hash || "#accueil").slice(1).split("/"); return { name, arg }; };
  // garder l'écran allumé pendant le pas à pas et la cuisson : on a les mains sales, on ne veut pas le déverrouiller.
  // Refus silencieux (navigateur trop ancien, batterie faible) ; le verrou tombe tout seul quand l'appli passe en arrière-plan.
  let wake = null, wantWake = false;
  async function keepAwake(on) {
    wantWake = on;
    try {
      if (on && !wake && "wakeLock" in navigator && document.visibilityState === "visible") {
        wake = await navigator.wakeLock.request("screen");
        wake.addEventListener("release", () => { wake = null; });
      } else if (!on && wake) { await wake.release(); wake = null; }
    } catch (_) { wake = null; }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && wantWake) keepAwake(true); });

  async function render() {
    const my = ++renderToken;
    const hash = location.hash || "#accueil";
    const { name, arg } = route();
    const tabOf = { recette: "recettes", guide: "recettes", envie: "accueil", frigo: "accueil", profil: "accueil", manuel: "cuisson", nettoyage: "cuisson", journal: "accueil", filtres: "recettes", batch: "semaine", prep: "semaine", historique: "cuisson" };
    if (name === "semaine") document.body.dataset.page = "semaine";
    document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === (tabOf[name] || name)));
    document.body.dataset.page = name;
    let nodes;
    view.setAttribute("aria-busy", "true");
    try {
      if (name === "recettes") nodes = pageRecipes();
      else if (name === "recette" && arg) nodes = await pageRecipe(decodeURIComponent(arg));
      else if (name === "cuisson") nodes = pageCook();
      else if (name === "guide" && arg) nodes = await pageGuide(decodeURIComponent(arg), Number(hash.split("/")[2] || 0));
      else if (name === "envie") nodes = pageEnvie();
      else if (name === "semaine") nodes = await pageWeek();
      else if (name === "frigo") nodes = pageFridge();
      else if (name === "reglages") nodes = pageSettings();
      else if (name === "creer") nodes = pageCreate();
      else if (name === "profil") nodes = pageProfile();
      else if (name === "nettoyage") nodes = pageCleaning();
      else if (name === "journal") nodes = await pageJournal();
      else if (name === "manuel") nodes = pageManualSet();
      else if (name === "filtres") nodes = pageFilters();
      else if (name === "prep") nodes = await pagePrep();
      else if (name === "batch") nodes = await pageBatch();
      else if (name === "historique") nodes = await pageHistory();
      else if (name === "stats") nodes = await pageStats();
      else nodes = pageHome();
    } catch (e) {
      nodes = [h("div", { class: "empty" }, h("b", null, "Can't show the page"), h("span", null, e.message), h("button", { class: "btn ghost", onclick: render }, "Try again"))];
    }
    if (my !== renderToken) return;
    view.removeAttribute("aria-busy");
    keepAwake(name === "guide" || (name === "cuisson" && !!(S.robot && S.robot.run)));
    const y = window.scrollY, ae = document.activeElement, focusId = ae && ae.id, selStart = ae && ae.selectionStart;
    fillEl(view, nodes);
    Guide.observe(view);
    if (render.sameRoute === hash) { window.scrollTo(0, y); if (focusId) { const f = document.getElementById(focusId); if (f) { f.focus({ preventScroll: true }); try { f.setSelectionRange(selStart, selStart); } catch (_) {} } } }
    else window.scrollTo(0, 0);
    render.sameRoute = hash;
  }
  window.addEventListener("hashchange", () => { S.navCount = (S.navCount || 0) + 1; render.sameRoute = null; S.cookKey = null; closeSheet(); render(); });

  // ------------------------------------------------------------------ suivi du robot en direct
  function liveValues(m) {
    return { temp: m.tempC + "°", speed: m.speed ? (m.reverse ? "↺ " : "") + m.speed : "—",
      weight: (m.weightG / 1000).toFixed(m.weightG < 10000 ? 2 : 1).replace(".", ",") + " kg" };
  }
  // la page Cuisson n'est reconstruite que si sa structure change (phase, étape, couvercle…) ;
  // le reste du temps seuls les chiffres bougent : aucun saut, aucun clignotement
  function cookKey() {
    const st = S.robot; if (!S.online || !st) return "off";
    const m = st.machine, r = st.run;
    const okW = r && r.add && r.add.grams ? Math.max(0, m.weightG - r.add.startWeight) >= r.add.grams * 0.95 : null;
    return [m.ready, m.bowl, m.lidOpen, m.message, r && r.phase, r && r.step, r && r.lidCycled, r && r.text, r && !!r.nextStop, okW, r && r.message].join("|");
  }
  function updateCookLive() {
    const st = S.robot; if (!st) return;
    const set = (k, v) => view.querySelectorAll('[data-v="' + k + '"]').forEach((el) => { if (el.textContent !== String(v)) el.textContent = v; });
    const lv = liveValues(st.machine);
    set("temp", lv.temp); set("speed", lv.speed); set("weight", lv.weight);
    set("net", Math.max(0, st.machine.weightG - (st.machine.tareG || 0)));
    const run = st.run; if (!run) return;
    const p = run.phase === "countdown" ? 100 - (run.countdown / 5) * 100 : run.stepMs ? Math.round(100 * (1 - run.remainingMs / run.stepMs)) : 0;
    view.querySelectorAll('[data-v="ring"]').forEach((el) => el.style.setProperty("--p", p));
    set("remain", clock(run.remainingMs)); set("count", run.countdown);
    if (run.nextStop) set("next", "in " + clock(run.nextStop.inMs));
    if (run.add && run.add.grams) {
      const got = Math.max(0, st.machine.weightG - run.add.startWeight);
      set("got", got);
      view.querySelectorAll('[data-v="bar"] i').forEach((el) => (el.style.width = Math.min(100, Math.round(100 * got / run.add.grams)) + "%"));
      // balance : poids atteint → un bip, une vibration et la barre passe au vert (une seule fois par ajout)
      const reached = got >= run.add.grams * 0.95, over = got > run.add.grams * 1.15 + 5, key = run.startedAt + ":" + run.step;
      view.querySelectorAll('[data-v="bar"]').forEach((el) => { el.classList.toggle("ok", reached && !over); el.classList.toggle("over", over); });
      if (reached && S.weighDone !== key) {
        S.weighDone = key; beep(1); try { navigator.vibrate && navigator.vibrate(120); } catch (_) {}
      }
      if (over) set("weighmsg", "Too much: " + Math.round(got - run.add.grams) + " g more than planned (remove the excess if you can)");
      else if (reached) set("weighmsg", "That's the right weight: close the lid");
      else {
        const left = Math.max(0, Math.round(run.add.grams - got));
        set("weighmsg", got > 0 ? "Still " + left + " g" : "Pour straight into the bowl on the robot");
      }
    }
  }
  function onState(st) {
    S.robot = st; S.online = !!st;
    // un autre téléphone a changé la semaine, la liste ou les réglages : on recharge
    if (st && st.rev && st.rev !== S.rev) { const first = !S.rev; S.rev = st.rev;
      const hh0 = S.settings.household;
      if (!first) loadShared().then(() => { if ((["semaine", "reglages"].includes(route().name) || (route().name === "recette" && S.settings.household !== hh0)) && sheet.hidden && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) render(); }); }
    const run = st ? st.run : null;
    const phase = run ? run.phase + ":" + run.step : null;
    const alertPhase = run && ["add", "hand", "done"].includes(run.phase);
    if (phase !== S.lastPhase) {
      if (alertPhase) { beep(3); document.title = "● Your turn · Bae Cuisine"; toast(run.phase === "done" ? "It's ready" : "Your turn: " + Guide.plain(run.text)); say(run.phase === "done" ? "It's ready" : "Your turn: " + Guide.plain(run.text)); }
      else if (run && run.phase === "countdown") beep(1);
      else document.title = "Bae best bae cuisine";
      S.lastPhase = phase;
    }
    const typing = document.activeElement && document.activeElement.tagName === "INPUT";
    if (route().name === "cuisson") {
      const k = cookKey();
      if (k !== S.cookKey && !typing && sheet.hidden) { S.cookKey = k; render(); } else updateCookLive();
    }
    refreshLive();
    const badge = $("#cook-badge");
    badge.hidden = !run; badge.classList.toggle("alert", !!alertPhase);
  }
  async function poll() {
    let st = null;
    try { st = await api.get("/api/state"); } catch (e) { st = null; }
    onState(st);
  }
  // flux SSE : le robot pousse son état dès qu'il change ; repli sur l'interrogation chaque seconde s'il coupe
  const live = { connected: false, es: null, timer: null };
  function connectLive() {
    if (!("EventSource" in window)) return startPolling();
    const es = new EventSource(api.base + "/api/events"); live.es = es;
    es.onopen = () => { live.connected = true; stopPolling(); };
    es.onmessage = (e) => { try { onState(JSON.parse(e.data)); } catch (_) {} };
    es.onerror = () => { live.connected = false; startPolling(); };   // le navigateur se reconnecte tout seul
  }
  function startPolling() { if (!live.timer) live.timer = setInterval(poll, 1000); }
  function stopPolling() { clearInterval(live.timer); live.timer = null; }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });

  async function boot() {
    // 1) affichage immédiat depuis la liste gardée sur le téléphone
    if (cachedRecipes()) render();
    connectLive();
    drawTimers();
    const hh0 = S.settings.household;
    await loadShared();
    // fiche ouverte avant de connaître le foyer : on la redessine aux bonnes parts
    if (route().name === "recette" && S.settings.household !== hh0) render();
    loadNotes().then(() => { if (route().name === "accueil" || !location.hash) render(); });
    // 2) mise à jour depuis le robot
    try {
      S.info = await api.get("/api/info");
      const had = S.recipes.length;
      await loadRecipes();
      await poll();
      if (!had || route().name !== "recette") render();
    } catch (e) { S.online = false; render(); }
  }
  boot();
})();
