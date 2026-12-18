/* Client portal: the seeded demo customer sees the consultation requests
   attached to their email, with the status the office set. */
(function () {
  "use strict";
  var api = window.AldosariAPI;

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

  function render(user, items) {
    $("#welcome").textContent = "مرحباً " + user.name + " — هذه الطلبات المسجلة على " + user.email;
    var open = items.filter(function (i) { return i.status !== "مغلق"; }).length;
    $("#metrics").innerHTML = [
      { value: items.length, label: "إجمالي طلباتك" },
      { value: open, label: "طلبات مفتوحة" },
      { value: items.length - open, label: "طلبات مغلقة" }
    ].map(function (c) {
      return '<div class="metric"><div class="metric__value">' + esc(c.value) + '</div><div class="metric__label">' + esc(c.label) + "</div></div>";
    }).join("");

    if (!items.length) {
      $("#list").innerHTML = '<div class="panel"><div class="empty">لا توجد طلبات بعد. <a href="index.html#contact" style="color:var(--green-800);font-weight:600;text-decoration:underline">أرسل طلباً جديداً</a></div></div>';
      return;
    }

    $("#list").innerHTML = items.map(function (r) {
      return '<article class="panel" style="margin-bottom:16px">' +
        '<div class="panel__head">' +
          '<h2>' + esc(r.area_title || r.area) + " · " + esc(r.branch) + "</h2>" +
          '<span class="badge ' + badgeClass(r.status) + '">' + esc(r.status) + "</span>" +
        "</div>" +
        '<div style="padding:20px 22px">' +
          '<p style="margin:0 0 10px;font-size:14px;line-height:2;color:var(--ink-soft)">' + esc(r.message) + "</p>" +
          '<div style="display:flex;gap:22px;flex-wrap:wrap;font-size:12.5px;color:var(--muted)">' +
            "<span>رقم الطلب: <strong style=\"color:var(--green-800)\">" + esc(r.id) + "</strong></span>" +
            "<span>تاريخ الإرسال: " + esc(api.formatDateTime(r.created_at)) + "</span>" +
          "</div>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  function showDash(user) {
    $("#login-view").hidden = true;
    $("#dash-view").hidden = false;
    api.myConsultations().then(function (items) { render(user, items); });
  }

  function boot() {
    $("#login-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var status = $("#login-status");
      var button = $("#login-btn");
      button.disabled = true;
      api.login($("#l-email").value.trim(), $("#l-password").value).then(function (data) {
        showDash(data.user);
      }).catch(function () {
        status.className = "form-status is-error";
        status.textContent = "بيانات الدخول غير صحيحة. جرّب الحساب التجريبي الموضح أدناه.";
      }).then(function () { button.disabled = false; });
    });

    $("#logout-btn").addEventListener("click", function () {
      api.logout();
      $("#login-view").hidden = false;
      $("#dash-view").hidden = true;
    });

    var session = api.session();
    if (session && session.user.role === "client") showDash(session.user);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
