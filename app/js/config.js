/*
 * BLACKFOX TV — configuration générique.
 * Aucune clé ni donnée privée ici : la clé TMDB se saisit sur la télé
 * (rubrique Réglages) et reste stockée localement sur l'appareil.
 */
window.BFTV_CONFIG = {
  langue: "fr-FR",
  region: "FR",

  // Rubriques du menu latéral, dans l'ordre d'affichage
  menu: [
    { id: "accueil",   ico: "⌂", label: "Accueil" },
    { id: "animes",    ico: "✦", label: "Japon & Animes" },
    { id: "films",     ico: "▶", label: "Films" },
    { id: "series",    ico: "▤", label: "Séries" },
    { id: "coree",     ico: "◎", label: "Corée" },
    { id: "chine",     ico: "◇", label: "Chine" },
    { id: "monde",     ico: "◍", label: "International" },
    { id: "applis",    ico: "▦", label: "Applications" },
    { id: "reglages",  ico: "⚙", label: "Réglages" }
  ],

  // Requêtes TMDB par rubrique (endpoint + paramètres)
  rubriques: {
    accueil: [
      { titre: "Tendances de la semaine", path: "/trending/all/week" },
      { titre: "Animes populaires", path: "/discover/tv", params: { with_genres: "16", with_original_language: "ja", sort_by: "popularity.desc" } },
      { titre: "Films à l'affiche", path: "/movie/now_playing" }
    ],
    animes: [
      { titre: "Animes populaires", path: "/discover/tv", params: { with_genres: "16", with_original_language: "ja", sort_by: "popularity.desc" } },
      { titre: "Animes les mieux notés", path: "/discover/tv", params: { with_genres: "16", with_original_language: "ja", sort_by: "vote_average.desc", "vote_count.gte": "300" } },
      { titre: "Films d'animation japonais", path: "/discover/movie", params: { with_genres: "16", with_original_language: "ja", sort_by: "popularity.desc" } },
      { titre: "Drames japonais", path: "/discover/tv", params: { with_original_language: "ja", without_genres: "16", sort_by: "popularity.desc" } }
    ],
    films: [
      { titre: "Films populaires", path: "/movie/popular" },
      { titre: "Les mieux notés", path: "/movie/top_rated" },
      { titre: "Bientôt", path: "/movie/upcoming" }
    ],
    series: [
      { titre: "Séries populaires", path: "/tv/popular" },
      { titre: "Les mieux notées", path: "/tv/top_rated" },
      { titre: "En cours de diffusion", path: "/tv/on_the_air" }
    ],
    coree: [
      { titre: "K-dramas populaires", path: "/discover/tv", params: { with_original_language: "ko", sort_by: "popularity.desc" } },
      { titre: "Films coréens", path: "/discover/movie", params: { with_original_language: "ko", sort_by: "popularity.desc" } }
    ],
    chine: [
      { titre: "C-dramas populaires", path: "/discover/tv", params: { with_original_language: "zh", sort_by: "popularity.desc" } },
      { titre: "Donghua (animation chinoise)", path: "/discover/tv", params: { with_original_language: "zh", with_genres: "16", sort_by: "popularity.desc" } },
      { titre: "Films chinois", path: "/discover/movie", params: { with_original_language: "zh", sort_by: "popularity.desc" } }
    ],
    monde: [
      { titre: "Tendances mondiales — films", path: "/trending/movie/day" },
      { titre: "Tendances mondiales — séries", path: "/trending/tv/day" }
    ]
  },

  // Applications lançables depuis BLACKFOX TV (identifiants Tizen publics)
  applis: [
    { nom: "Netflix",     ico: "N", appId: "3201907018807" },
    { nom: "YouTube",     ico: "▶", appId: "111299001912" },
    { nom: "Crunchyroll", ico: "◐", appId: "3201507004202" },
    { nom: "Prime Video", ico: "P", appId: "3201910019365" },
    { nom: "Disney+",     ico: "D", appId: "3201901017640" }
  ]
};
