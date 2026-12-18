/* Admin board: login, then the list of consultation requests that visitors
   submitted from the public form. */
(function () {
  "use strict";
  var api = window.AldosariAPI;
  var filter = "all";
  var rows = [];

  function $(sel) { return document.querySelector(sel); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function badgeClass(status) {
    if (status === "جديد") return "badge--new";
    if (status === "قيد المراجعة") return "badge--open";
    return "badge--closed";
  }

  function showLogin() {
    $("#login-view").hidden = false;
    $("#dash-view").hidden = true;
  }

  function showDash(user) {
    $("#login-view").hidden = true;
    $("#dash-view").hidden = false;
    $("#admin-name").textContent = user.name + " · " + user.email;
    load();
  }

  function metrics() {
    var total = rows.length;
    var fresh = rows.filter(function (r) { return r.status === "جديد"; }).length;
    var review = rows.filter(function (r) { return r.status === "قيد المراجعة"; }).length;
    var closed = rows.filter(function (r) { return r.status === "مغلق"; }).length;
    var cards = [
      { value: total, label: "إجمالي الطلبات" },
      { value: fresh, label: "طلبات جديدة" },
      { value: review, label: "قيد المراجعة" },
      { value: closed, label: "مغلقة" }
    ];
    $("#metrics").innerHTML = cards.map(function (c) {
      return '<div class="metric"><div class="metric__value">' + esc(c.value) + '</div><div class="metric__label">' + esc(c.label) + "</div></div>";
    }).join("");
  }

  function renderTable() {
    var list = filter === "all" ? rows : rows.filter(function (r) { return r.status === filter; });
    if (!list.length) {
      $("#requests-body").innerHTML = '<tr><td colspan="6"><div class="empty">لا توجد طلبات في هذه الحالة.</div></td></tr>';
      return;
    }
    $("#requests-body").innerHTML = list.map(function (r) {
      var area = r.area_title || r.area;
      return "<tr>" +
        '<td class="ref">' + esc(r.id) + "</td>" +
        "<td><strong>" + esc(r.name) + "</strong><div class=\"msg\">" + esc(r.phone) + " · " + esc(r.email) + "</div></td>" +
        "<td>" + esc(area) + '<div class="msg">' + esc(r.message) + "</div></td>" +
        "<td>" + esc(r.branch) + "</td>" +
        "<td>" + esc(api.formatDateTime(r.created_at)) + "</td>" +
        '<td><select class="status-select" data-id="' + esc(r.id) + '">' +
          api.statuses.map(function (s) {
            return '<option value="' + esc(s) + '"' + (s === r.status ? " selected" : "") + ">" + esc(s) + "</option>";
          }).join("") +
        "</select></td>" +
      "</tr>";
    }).join("");
  }

  function renderContent(areas, branches) {
    var cities = branches.map(function (b) { return b.city; }).join(" · ");
    $("#content-body").innerHTML = areas.map(function (a) {
      return "<tr><td>" + esc(a.title) + "</td><td>" + esc(api.formatMoney(a.fee)) + "</td><td>" + esc(a.matters) + "</td><td>" + esc(cities) + "</td></tr>";
    }).join("");
  }

  function load() {
    api.adminConsultations().then(function (list) {
      rows = list;
      metrics();
      renderTable();
    });
    Promise.all([api.getPracticeAreas(), api.getBranches()]).then(function (r) {
      renderContent(r[0], r[1]);
    });
  }

  function wire() {
    $("#login-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var status = $("#login-status");
      var email = $("#l-email").value.trim();
      var password = $("#l-password").value;
      var button = $("#login-btn");
      button.disabled = true;
      api.login(email, password).then(function (data) {
        if (data.user.role !== "admin") {
          api.logout();
          throw new Error("not_admin");
        }
        showDash(data.user);
      }).catch(function () {
        status.className = "form-status is-error";
        status.textContent = "بيانات الدخول غير صحيحة، أو أن الحساب ليس حساب إدارة.";
      }).then(function () {
        button.disabled = false;
      });
    });

    $("#logout-btn").addEventListener("click", function () {
      api.logout();
      showLogin();
    });

    $("#filters").addEventListener("click", function (event) {
      var btn = event.target.closest(".filter-btn");
      if (!btn) return;
      filter = btn.getAttribute("data-status");
      Array.prototype.forEach.call(document.querySelectorAll(".filter-btn"), function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderTable();
    });

    $("#requests-body").addEventListener("change", function (event) {
      var select = event.target.closest(".status-select");
      if (!select) return;
      var id = select.getAttribute("data-id");
      var status = select.value;
      select.disabled = true;
      api.updateConsultation(id, { status: status }).then(function (updated) {
        rows = rows.map(function (r) {
          return r.id === id ? Object.assign({}, r, updated || { status: status }) : r;
        });
        metrics();
        renderTable();
      }).catch(function () {
        select.disabled = false;
      });
    });
  }

  function boot() {
    $("#filters").innerHTML = [{ key: "all", label: "الكل" }].concat(
      api.statuses.map(function (s) { return { key: s, label: s }; })
    ).map(function (f) {
      return '<button class="filter-btn' + (f.key === "all" ? " is-active" : "") + '" data-status="' + esc(f.key) + '">' + esc(f.label) + "</button>";
    }).join("");

    wire();

    var session = api.session();
    if (session && session.user.role === "admin") showDash(session.user);
    else showLogin();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
