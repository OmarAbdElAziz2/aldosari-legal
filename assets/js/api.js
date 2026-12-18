/* Data layer for the Aldosari Legal site.
 *
 * One switch controls where the data comes from:
 *
 *   window.API_BASE = ""            -> seeded module (assets/js/data.js) + localStorage
 *   window.API_BASE = "https://..." -> `${API_BASE}/api/aldosari-legal/...`
 *
 * If the API is unreachable, or returns an error, every call silently falls back
 * to the seeded module so the demo link is never broken. Nothing else in the
 * site needs to know which mode it is running in.
 */
window.API_BASE = "";               /* set to the live service base when it exists */
window.API_SLUG = "aldosari-legal";

(function () {
  "use strict";

  var LS_REQUESTS = "aldosari.requests.v1";
  var LS_SESSION = "aldosari.session.v1";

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

  /* ---------- local store seeded on first visit ---------- */
  function localRequests() {
    var stored = read(LS_REQUESTS, null);
    if (stored && Array.isArray(stored.items)) return stored;
    var areas = window.SEED.practice_areas || [];
    var items = JSON.parse(JSON.stringify(window.SEED.consultations)).map(function (item) {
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

  function remote(method, path, body, extraHeaders) {
    if (!window.API_BASE) return Promise.reject(new Error("no_api_base"));
    var headers = { Accept: "application/json" };
    if (body) headers["Content-Type"] = "application/json";
    var auth = authHeader();
    Object.keys(auth).forEach(function (k) { headers[k] = auth[k]; });
    Object.keys(extraHeaders || {}).forEach(function (k) { headers[k] = extraHeaders[k]; });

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

  /* ---------- local equivalents of each route ---------- */
  var local = {
    "/site": function () {
      var s = window.SEED;
      return {
        settings: s.settings, stats: s.stats, navigation: s.navigation, hero: s.hero,
        management_message: s.management_message, about: s.about, values: s.values
      };
    },
    "/practice-areas": function () { return window.SEED.practice_areas; },
    "/team": function () { return window.SEED.team; },
    "/branches": function () { return window.SEED.branches; },
    "/insights": function () { return window.SEED.insights; },
    "/testimonials": function () { return window.SEED.testimonials; }
  };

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
    var area = (window.SEED.practice_areas || []).filter(function (a) { return a.slug === body.area; })[0];
    var record = {
      id: nextReference(),
      name: String(body.name || "").trim(),
      email: String(body.email || "").trim(),
      phone: String(body.phone || "").trim(),
      area: body.area || "",
      area_title: area ? area.title : body.area,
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
      return remote("GET", "/site").catch(function () { return local["/site"](); });
    },
    getPracticeAreas: function () {
      return remote("GET", "/practice-areas").catch(function () { return local["/practice-areas"](); });
    },
    getTeam: function () {
      return remote("GET", "/team").catch(function () { return local["/team"](); });
    },
    getBranches: function () {
      return remote("GET", "/branches").catch(function () { return local["/branches"](); });
    },
    getInsights: function () {
      return remote("GET", "/insights").catch(function () { return local["/insights"](); });
    },
    getTestimonials: function () {
      return remote("GET", "/testimonials").catch(function () { return local["/testimonials"](); });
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

    /* helpers used by the views */
    statuses: ["جديد", "قيد المراجعة", "مغلق"],
    formatMoney: function (value) {
      return new Intl.NumberFormat("en-US").format(value) + " ر.س";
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
