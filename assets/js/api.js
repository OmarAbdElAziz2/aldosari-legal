/* Data layer for the Aldosari Legal site.
 *
 * One switch controls where the data comes from:
 *
 *   window.API_BASE = ""            -> seeded module (assets/js/data.js) + browser storage
 *   window.API_BASE = "https://..." -> `${API_BASE}/api/aldosari-legal/...`
 *
 * If the API is unreachable, or returns an error, every call silently falls back
 * to the local store so the demo link is never broken. Nothing else in the site
 * needs to know which mode it is running in.
 *
 * The admin dashboard writes through the same methods, so an edit made in the
 * panel is what the public page renders on the next read.
 */
window.API_BASE = "";               /* set to the live service base when it exists */
window.API_SLUG = "aldosari-legal";

(function () {
  "use strict";

  var LS_CONTENT = "aldosari.content.v3";
  var LS_REQUESTS = "aldosari.requests.v1";
  var LS_SESSION = "aldosari.session.v1";

  var COLLECTIONS = {
    practice_areas: "/practice-areas",
    team: "/team",
    branches: "/branches",
    insights: "/insights",
    testimonials: "/testimonials"
  };

  /* ---------- storage helpers ---------- */
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* private mode: keep going with the in-memory copy */
    }
  }

  /* ---------- local content store, seeded on first visit ---------- */
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function localContent() {
    var stored = read(LS_CONTENT, null);
    if (stored && stored.version === 3) return stored;

    var seed = window.SEED;
    var store = {
      version: 3,
      settings: clone(seed.settings),
      stats: clone(seed.stats),
      navigation: clone(seed.navigation),
      hero: clone(seed.hero),
      management_message: clone(seed.management_message),
      about: clone(seed.about),
      values: clone(seed.values),
      practice_areas: clone(seed.practice_areas),
      team: clone(seed.team),
      branches: clone(seed.branches),
      insights: clone(seed.insights),
      testimonials: clone(seed.testimonials)
    };
    write(LS_CONTENT, store);
    return store;
  }

  function saveContent(store) {
    write(LS_CONTENT, store);
    return store;
  }

  function newId(prefix) {
    return (prefix || "item") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ---------- requests store ---------- */
  function localRequests() {
    var stored = read(LS_REQUESTS, null);
    if (stored && Array.isArray(stored.items)) return stored;
    var areas = window.SEED.practice_areas || [];
    var items = clone(window.SEED.consultations).map(function (item) {
      if (!item.area_title) {
        var match = areas.filter(function (a) { return a.slug === item.area; })[0];
        if (match) item.area_title = match.title;
      }
      return item;
    });
    var seeded = { items: items, next: 118 };
    write(LS_REQUESTS, seeded);
    return seeded;
  }

  function nextReference() {
    var store = localRequests();
    var ref = "REQ-2026-0" + store.next;
    store.next += 1;
    write(LS_REQUESTS, store);
    return ref;
  }

  /* ---------- tiny token used by the static build ---------- */
  function makeToken(user) {
    return btoa(unescape(encodeURIComponent(JSON.stringify({
      sub: user.id, email: user.email, role: user.role, name: user.name,
      exp: Date.now() + 1000 * 60 * 60 * 12
    }))));
  }
  function readToken(token) {
    try {
      var payload = JSON.parse(decodeURIComponent(escape(atob(token))));
      if (!payload.exp || payload.exp < Date.now()) return null;
      return payload;
    } catch (e) {
      return null;
    }
  }

  function currentSession() {
    var session = read(LS_SESSION, null);
    if (!session || !session.token) return null;
    var payload = readToken(session.token);
    if (!payload) {
      window.localStorage.removeItem(LS_SESSION);
      return null;
    }
    return { token: session.token, user: { id: payload.sub, email: payload.email, role: payload.role, name: payload.name } };
  }

  function authHeader() {
    var session = currentSession();
    return session ? { Authorization: "Bearer " + session.token } : {};
  }

  /* ---------- remote transport ---------- */
  function remoteUrl(path) {
    var base = String(window.API_BASE || "").replace(/\/+$/, "");
    return base + "/api/" + window.API_SLUG + path;
  }

  function remote(method, path, body) {
    if (!window.API_BASE) return Promise.reject(new Error("no_api_base"));
    var headers = { Accept: "application/json" };
    if (body) headers["Content-Type"] = "application/json";
    var auth = authHeader();
    Object.keys(auth).forEach(function (k) { headers[k] = auth[k]; });

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 6000) : null;

    return fetch(remoteUrl(path), {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller ? controller.signal : undefined
    }).then(function (response) {
      if (timer) clearTimeout(timer);
      return response.json().catch(function () { return null; }).then(function (json) {
        if (!response.ok) {
          var error = new Error((json && json.error) || ("http_" + response.status));
          error.status = response.status;
          error.payload = json;
          throw error;
        }
        return json;
      });
    }, function (error) {
      if (timer) clearTimeout(timer);
      throw error;
    });
  }

  /* ---------- local equivalents ---------- */
  function sitePayload() {
    var store = localContent();
    return {
      settings: store.settings, stats: store.stats, navigation: store.navigation,
      hero: store.hero, management_message: store.management_message,
      about: store.about, values: store.values
    };
  }

  function localLogin(body) {
    var user = (window.SEED.users || []).filter(function (u) {
      return u.email.toLowerCase() === String(body.email || "").toLowerCase() && u.password === body.password;
    })[0];
    if (!user) {
      var error = new Error("invalid_credentials");
      error.status = 401;
      throw error;
    }
    return {
      token: makeToken(user),
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    };
  }

  function localCreateRequest(body) {
    var store = localRequests();
    var area = (localContent().practice_areas || []).filter(function (a) { return a.slug === body.area || a.id === body.area; })[0];
    var record = {
      id: nextReference(),
      name: String(body.name || "").trim(),
      email: String(body.email || "").trim(),
      phone: String(body.phone || "").trim(),
      area: body.area || "",
      area_title: area ? area.title : "استشارة عامة",
      branch: body.branch || "",
      message: String(body.message || "").trim(),
      status: "جديد",
      created_at: new Date().toISOString()
    };
    store = localRequests();
    store.items.unshift(record);
    write(LS_REQUESTS, store);
    return record;
  }

  /* ---------- public interface ---------- */
  var api = {
    /* site-wide content */
    getSite: function () {
      return remote("GET", "/site").catch(function () { return sitePayload(); });
    },
    getPracticeAreas: function () {
      return remote("GET", "/practice-areas").catch(function () { return clone(localContent().practice_areas); });
    },
    getTeam: function () {
      return remote("GET", "/team").catch(function () { return clone(localContent().team); });
    },
    getBranches: function () {
      return remote("GET", "/branches").catch(function () { return clone(localContent().branches); });
    },
    getInsights: function () {
      return remote("GET", "/insights").catch(function () { return clone(localContent().insights); });
    },
    getTestimonials: function () {
      return remote("GET", "/testimonials").catch(function () { return clone(localContent().testimonials); });
    },

    /* content management used by the admin dashboard */
    createItem: function (collection, data) {
      var path = COLLECTIONS[collection];
      if (!path) return Promise.reject(new Error("unknown_collection"));
      return remote("POST", path, data).catch(function () {
        var store = localContent();
        var item = Object.assign({}, data, { id: data.id || newId(collection) });
        if (collection === "practice_areas" && !item.slug) item.slug = item.id;
        if (collection === "insights" && !item.slug) item.slug = item.id;
        store[collection] = store[collection].concat([item]);
        saveContent(store);
        return item;
      });
    },

    updateItem: function (collection, id, data) {
      var path = COLLECTIONS[collection];
      if (!path) return Promise.reject(new Error("unknown_collection"));
      return remote("PATCH", path + "/" + encodeURIComponent(id), data).catch(function () {
        var store = localContent();
        var updated = null;
        store[collection] = store[collection].map(function (item) {
          if (String(item.id) !== String(id)) return item;
          updated = Object.assign({}, item, data, { id: item.id });
          return updated;
        });
        saveContent(store);
        return updated;
      });
    },

    deleteItem: function (collection, id) {
      var path = COLLECTIONS[collection];
      if (!path) return Promise.reject(new Error("unknown_collection"));
      return remote("DELETE", path + "/" + encodeURIComponent(id)).catch(function () {
        var store = localContent();
        store[collection] = store[collection].filter(function (item) {
          return String(item.id) !== String(id);
        });
        saveContent(store);
        return { deleted: true };
      });
    },

    updateSettings: function (payload) {
      return remote("PUT", "/settings", payload).catch(function () {
        var store = localContent();
        Object.keys(payload || {}).forEach(function (key) {
          if (key === "settings") store.settings = Object.assign({}, store.settings, payload.settings);
          else if (key === "hero") store.hero = Object.assign({}, store.hero, payload.hero);
          else if (key === "about") store.about = Object.assign({}, store.about, payload.about);
          else if (key === "management_message") store.management_message = Object.assign({}, store.management_message, payload.management_message);
        });
        saveContent(store);
        return sitePayload();
      });
    },

    /* reset the local content back to the seeded defaults */
    resetContent: function () {
      window.localStorage.removeItem(LS_CONTENT);
      return localContent();
    },

    /* auth */
    login: function (email, password) {
      return remote("POST", "/auth/login", { email: email, password: password })
        .then(function (data) {
          write(LS_SESSION, { token: data.token, user: data.user });
          return data;
        })
        .catch(function (error) {
          if (error && error.status === 401 && window.API_BASE) throw error;
          var data = localLogin({ email: email, password: password });
          write(LS_SESSION, { token: data.token, user: data.user });
          return data;
        });
    },
    logout: function () {
      window.localStorage.removeItem(LS_SESSION);
    },
    session: currentSession,

    /* the main action */
    createConsultation: function (payload) {
      return remote("POST", "/consultations", payload).catch(function () {
        return localCreateRequest(payload);
      });
    },
    myConsultations: function () {
      var session = currentSession();
      return remote("GET", "/consultations").catch(function () {
        if (!session) return [];
        return localRequests().items.filter(function (item) {
          return item.email && session.user.email && item.email.toLowerCase() === session.user.email.toLowerCase();
        });
      });
    },

    /* admin */
    adminConsultations: function () {
      return remote("GET", "/admin/consultations").catch(function () {
        return localRequests().items;
      });
    },
    updateConsultation: function (id, patch) {
      return remote("PATCH", "/admin/consultations/" + encodeURIComponent(id), patch).catch(function () {
        var store = localRequests();
        var updated = null;
        store.items = store.items.map(function (item) {
          if (item.id !== id) return item;
          updated = Object.assign({}, item, patch);
          return updated;
        });
        write(LS_REQUESTS, store);
        return updated;
      });
    },
    deleteConsultation: function (id) {
      return remote("DELETE", "/admin/consultations/" + encodeURIComponent(id)).catch(function () {
        var store = localRequests();
        store.items = store.items.filter(function (item) { return item.id !== id; });
        write(LS_REQUESTS, store);
        return { deleted: true };
      });
    },

    /* helpers used by the views */
    statuses: ["جديد", "قيد المراجعة", "مغلق"],
    formatMoney: function (value) {
      var number = Number(value);
      if (!isFinite(number)) return String(value || "");
      return new Intl.NumberFormat("en-US").format(number) + " ر.س";
    },
    formatDate: function (iso) {
      try {
        return new Intl.DateTimeFormat("ar-SA-u-ca-gregory", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
      } catch (e) {
        return String(iso).slice(0, 10);
      }
    },
    formatDateTime: function (iso) {
      try {
        return new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
          day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
        }).format(new Date(iso));
      } catch (e) {
        return String(iso);
      }
    }
  };

  window.AldosariAPI = api;
})();
