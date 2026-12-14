/* BLACKFOX TV — navigation télécommande, rubriques, lancement des applis. */
(function () {
  "use strict";

  var K = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13, BACK: 10009, ESC: 27, BACKSPACE: 8 };
  var CFG = window.BFTV_CONFIG;
  var $ = function (id) { return document.getElementById(id); };

  var state = {
    zone: "menu",      // "menu" | "content" | "dialog"
    menuIndex: 0,
    rubrique: CFG.menu[0].id,
    rows: [],          // [{ titre, items: [...] }]
    row: 0,
    col: [],           // index focalisé par rangée
    loadId: 0
  };

  /* ---------- Touches de la télécommande ---------- */
  function registerKeys() {
    try {
      var keys = ["MediaPlayPause", "MediaPlay", "MediaPause", "MediaStop",
                  "ColorF0Red", "ColorF1Green", "ColorF2Yellow", "ColorF3Blue"];
      keys.forEach(function (k) { tizen.tvinputdevice.registerKey(k); });
    } catch (e) { /* hors Tizen : ignoré */ }
  }

  /* ---------- Utilitaires ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function tick() {
    var d = new Date();
    $("clock").textContent = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }

  function setHero(kicker, title, text, bg) {
    $("hero-kicker").textContent = kicker || "";
    $("hero-title").textContent = title || "";
    $("hero-text").textContent = text || "";
    var b = $("bg");
    if (bg) { b.style.backgroundImage = "url('" + bg + "')"; b.classList.add("has-image"); }
    else { b.style.backgroundImage = ""; b.classList.remove("has-image"); }
  }

  /* ---------- Menu latéral ---------- */
  function renderMenu() {
    var ul = $("menu");
    ul.innerHTML = "";
    CFG.menu.forEach(function (m, i) {
      var li = el("li");
      li.appendChild(el("span", "ico", m.ico));
      li.appendChild(el("span", null, m.label));
      if (m.id === state.rubrique) li.classList.add("active");
      if (state.zone === "menu" && i === state.menuIndex) li.classList.add("focus");
      ul.appendChild(li);
    });
  }

  /* ---------- Rubriques ---------- */
  function openRubrique(id) {
    state.rubrique = id;
    state.rows = [];
    state.row = 0;
    state.col = [];
    var myLoad = ++state.loadId;
    var label = CFG.menu.filter(function (m) { return m.id === id; })[0].label;

    if (id === "applis") {
      setHero("Applications", "Vos applis", "Lancez Netflix, YouTube, Crunchyroll et les autres sans repasser par l'accueil Samsung.");
      state.rows = [{ titre: "Applications", items: CFG.applis.map(function (a) { return { type: "app", app: a }; }) }];
      return renderRows();
    }

    if (id === "reglages") {
      var hasKey = !!TMDB.getKey();
      setHero("Réglages", "BLACKFOX TV",
        hasKey ? "Clé TMDB enregistrée sur la télé. Les affiches officielles sont actives."
               : "Ajoutez votre clé TMDB pour afficher les affiches officielles des films, séries et animes.");
      state.rows = [{ titre: "Affiches TMDB", items: [
        { type: "action", ico: "⚿", label: hasKey ? "Changer la clé" : "Saisir la clé", action: askKey },
        { type: "action", ico: "✕", label: "Effacer la clé", action: function () { TMDB.setKey(""); toast("Clé effacée"); openRubrique("reglages"); } },
        { type: "action", ico: "↻", label: "Recharger", action: function () { location.reload(); } }
      ] }];
      return renderRows();
    }

    var defs = CFG.rubriques[id] || [];
    setHero(label, label, "Chargement…");
    state.rows = defs.map(function (d) { return { titre: d.titre, items: null }; });
    renderRows();

    if (!TMDB.getKey()) {
      setHero(label, label, "Affiches indisponibles : ajoutez votre clé TMDB dans Réglages.");
      state.rows = [{ titre: "Configuration", items: [
        { type: "action", ico: "⚙", label: "Ouvrir les réglages", action: function () { goMenu("reglages"); } }
      ] }];
      return renderRows();
    }

    defs.forEach(function (d, i) {
      TMDB.query(d.path, d.params).then(function (list) {
        if (myLoad !== state.loadId) return;
        state.rows[i].items = list.filter(function (x) { return x.poster_path; }).slice(0, 20)
          .map(function (x) { return { type: "media", data: x }; });
        renderRows();
        if (i === 0 && state.rows[0].items.length) showMedia(state.rows[0].items[0].data, label);
      }).catch(function (err) {
        if (myLoad !== state.loadId) return;
        state.rows[i].items = [];
        renderRows();
        if (String(err.message).indexOf("HTTP_401") === 0) toast("Clé TMDB refusée — vérifiez-la dans Réglages");
      });
    });
  }

  function goMenu(id) {
    for (var i = 0; i < CFG.menu.length; i++) if (CFG.menu[i].id === id) state.menuIndex = i;
    state.zone = "menu";
    openRubrique(id);
    renderMenu();
  }

  function showMedia(m, kicker) {
    var title = m.title || m.name || "";
    var year = (m.release_date || m.first_air_date || "").slice(0, 4);
    var note = m.vote_average ? "★ " + m.vote_average.toFixed(1) : "";
    setHero([kicker, year, note].filter(Boolean).join("  ·  "), title, m.overview || "", TMDB.backdrop(m));
  }

  /* ---------- Rangées de cartes ---------- */
  function renderCard(item) {
    var c;
    if (item.type === "media") {
      c = el("div", "card");
      var img = el("img");
      img.src = TMDB.poster(item.data);
      img.alt = "";
      c.appendChild(img);
    } else {
      c = el("div", "card wide app");
      var box = el("div");
      box.appendChild(el("div", "app-ico", item.type === "app" ? item.app.ico : item.ico));
      box.appendChild(el("div", "label", item.type === "app" ? item.app.nom : item.label));
      c.appendChild(box);
    }
    return c;
  }

  function renderRows() {
    var wrap = $("rows");
    wrap.innerHTML = "";
    state.rows.forEach(function (r, ri) {
      var row = el("section", "row");
      var h = el("h2");
      h.appendChild(el("span", null, "◆ "));
      h.appendChild(document.createTextNode(r.titre));
      row.appendChild(h);
      var track = el("div", "track");
      if (r.items === null) row.appendChild(el("div", "empty", "Chargement…"));
      else if (!r.items.length) row.appendChild(el("div", "empty", "Rien à afficher pour le moment."));
      else r.items.forEach(function (it, ci) {
        var c = renderCard(it);
        if (state.zone === "content" && ri === state.row && ci === (state.col[ri] || 0)) c.classList.add("focus");
        track.appendChild(c);
      });
      row.appendChild(track);
      wrap.appendChild(row);
    });
    position();
  }

  function position() {
    var rows = $("rows").children;
    var offY = 0;
    for (var i = 0; i < state.row && i < rows.length; i++) offY += rows[i].offsetHeight + 36;
    $("rows").style.transform = "translateY(" + (-offY) + "px)";
    for (var r = 0; r < rows.length; r++) {
      var track = rows[r].querySelector(".track");
      if (!track || !track.children.length) continue;
      var ci = state.col[r] || 0;
      var card = track.children[Math.min(ci, track.children.length - 1)];
      var visible = $("content").clientWidth - 120;
      var shift = Math.max(0, card.offsetLeft + card.offsetWidth - visible);
      track.style.transform = "translateX(" + (-shift) + "px)";
    }
  }

  function navigableRows() {
    return state.rows.map(function (r) { return !!(r.items && r.items.length); });
  }

  function focusedItem() {
    var r = state.rows[state.row];
    return r && r.items ? r.items[state.col[state.row] || 0] : null;
  }

  function onFocusChange() {
    var it = focusedItem();
    if (it && it.type === "media") {
      var label = CFG.menu[state.menuIndex].label;
      showMedia(it.data, label);
    }
    renderRows();
  }

  /* ---------- Actions ---------- */
  function launchApp(a) {
    try {
      tizen.application.launch(a.appId, function () {}, function () {
        toast(a.nom + " n'est pas installée sur cette télé");
      });
    } catch (e) {
      toast("Lancement de " + a.nom + " disponible sur la télé uniquement");
    }
  }

  function activate() {
    var it = focusedItem();
    if (!it) return;
    if (it.type === "app") launchApp(it.app);
    else if (it.type === "action") it.action();
    else if (it.type === "media") {
      var m = it.data;
      toast((m.title || m.name) + " — cherchez-le dans Netflix, Crunchyroll ou Prime depuis Applications");
    }
  }

  /* ---------- Boîte de saisie (clé TMDB) ---------- */
  function askKey() {
    state.zone = "dialog";
    var d = el("div", "dialog");
    d.id = "dialog";
    d.appendChild(el("h3", null, "Clé TMDB"));
    d.appendChild(el("p", null, "Collez ou tapez votre clé API (v3) ou votre jeton d'accès (v4). Elle reste enregistrée sur cette télé."));
    var inp = el("input");
    inp.type = "text";
    inp.value = TMDB.getKey();
    inp.setAttribute("autocomplete", "off");
    d.appendChild(inp);
    d.appendChild(el("p", "hint", "OK : enregistrer   ·   Retour : annuler"));
    document.body.appendChild(d);
    setTimeout(function () { inp.focus(); }, 50);
  }

  function closeDialog(save) {
    var d = $("dialog");
    if (!d) return;
    if (save) {
      var v = d.querySelector("input").value;
      TMDB.setKey(v);
      toast(v.trim() ? "Clé enregistrée" : "Clé effacée");
    }
    d.parentNode.removeChild(d);
    state.zone = "content";
    openRubrique("reglages");
    state.zone = "content";
    renderRows();
  }

  /* ---------- Gestion des touches ---------- */
  function onKey(e) {
    var k = e.keyCode;

    if (state.zone === "dialog") {
      if (k === K.ENTER || k === 65376) { e.preventDefault(); closeDialog(true); }
      else if (k === K.BACK || k === K.ESC || k === 65385) { e.preventDefault(); closeDialog(false); }
      return;
    }

    if (state.zone === "menu") {
      if (k === K.UP && state.menuIndex > 0) { state.menuIndex--; openRubrique(CFG.menu[state.menuIndex].id); }
      else if (k === K.DOWN && state.menuIndex < CFG.menu.length - 1) { state.menuIndex++; openRubrique(CFG.menu[state.menuIndex].id); }
      else if (k === K.RIGHT || k === K.ENTER) {
        var nav = navigableRows();
        var first = nav.indexOf(true);
        if (first >= 0) { state.zone = "content"; state.row = first; onFocusChange(); }
      }
      else return;
      e.preventDefault();
      renderMenu();
      return;
    }

    // zone "content"
    var r = state.row, nav2 = navigableRows(), items = state.rows[r].items || [];
    var c = state.col[r] || 0;
    if (k === K.LEFT) {
      if (c > 0) state.col[r] = c - 1;
      else { state.zone = "menu"; renderMenu(); renderRows(); e.preventDefault(); return; }
    } else if (k === K.RIGHT) {
      if (c < items.length - 1) state.col[r] = c + 1;
    } else if (k === K.UP) {
      for (var u = r - 1; u >= 0; u--) if (nav2[u]) { state.row = u; break; }
    } else if (k === K.DOWN) {
      for (var dn = r + 1; dn < nav2.length; dn++) if (nav2[dn]) { state.row = dn; break; }
    } else if (k === K.ENTER) {
      e.preventDefault(); activate(); return;
    } else if (k === K.BACK || k === K.ESC) {
      state.zone = "menu"; renderMenu(); renderRows(); e.preventDefault(); return;
    } else return;
    e.preventDefault();
    onFocusChange();
  }

  /* ---------- Démarrage ---------- */
  registerKeys();
  document.addEventListener("keydown", onKey);
  tick();
  setInterval(tick, 15000);
  renderMenu();
  openRubrique(state.rubrique);
})();
