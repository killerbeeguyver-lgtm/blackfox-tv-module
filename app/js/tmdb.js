/* Client TMDB minimal — la clé est lue sur l'appareil, jamais dans le code. */
window.TMDB = (function () {
  var API = "https://api.themoviedb.org/3";
  var IMG = "https://image.tmdb.org/t/p/";
  var STORE = "bftv_tmdb_key";
  var cache = {};

  function getKey() {
    try { return localStorage.getItem(STORE) || ""; } catch (e) { return ""; }
  }
  function setKey(k) {
    try { localStorage.setItem(STORE, (k || "").trim()); } catch (e) {}
    cache = {};
  }

  function query(path, params) {
    var key = getKey();
    if (!key) return Promise.reject(new Error("NO_KEY"));
    var q = ["language=" + encodeURIComponent(BFTV_CONFIG.langue),
             "region=" + encodeURIComponent(BFTV_CONFIG.region)];
    params = params || {};
    for (var p in params) q.push(encodeURIComponent(p) + "=" + encodeURIComponent(params[p]));

    // Clé v4 (jeton long) en en-tête, clé v3 (32 caractères) en paramètre
    var headers = {};
    if (key.length > 40) headers.Authorization = "Bearer " + key;
    else q.push("api_key=" + encodeURIComponent(key));

    var url = API + path + "?" + q.join("&");
    if (cache[url]) return Promise.resolve(cache[url]);
    return fetch(url, { headers: headers })
      .then(function (r) { if (!r.ok) throw new Error("HTTP_" + r.status); return r.json(); })
      .then(function (j) { cache[url] = j.results || []; return cache[url]; });
  }

  function poster(item, size) {
    return item.poster_path ? IMG + (size || "w342") + item.poster_path : "";
  }
  function backdrop(item) {
    return item.backdrop_path ? IMG + "w1280" + item.backdrop_path : "";
  }

  return { getKey: getKey, setKey: setKey, query: query, poster: poster, backdrop: backdrop };
})();
