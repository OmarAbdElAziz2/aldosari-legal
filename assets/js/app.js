/* Renders the public site from the data layer. No content lives here:
   every label, price, branch, name and rating comes from window.AldosariAPI. */
(function () {
  "use strict";
  var api = window.AldosariAPI;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function icon(name) {
    return '<svg aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function stars(rating) {
    var full = Math.round(rating);
    var out = '<span class="stars" aria-label="التقييم ' + rating + ' من 5">';
    for (var i = 0; i < 5; i++) {
      out += '<svg style="opacity:' + (i < full ? 1 : 0.28) + '"><use href="#i-star"></use></svg>';
    }
    return out + "</span>";
  }

  function renderTopbar(settings, branches) {
    $("#topbar-primary").innerHTML =
      '<a href="tel:' + esc(settings.phone.replace(/\s/g, "")) + '">' + icon("phone") + '<span class="ltr">' + esc(settings.phone) + "</span></a>" +
      '<span class="topbar__divider"></span>' +
      '<a href="mailto:' + esc(settings.email) + '">' + icon("mail") + esc(settings.email) + "</a>" +
      '<span class="topbar__divider topbar__hours-divider"></span>' +
      '<span class="topbar__hours" style="display:inline-flex;align-items:center;gap:7px">' + icon("clock") + esc(settings.hours) + "</span>";

    $("#topbar-secondary").innerHTML = branches.map(function (b) {
      return '<a class="topbar__branch" href="#contact">' + esc(b.city) + "</a>";
    }).join('<span class="topbar__divider"></span>');
  }

  function renderNav(navigation) {
    $("#nav").innerHTML = navigation.map(function (item) {
      return '<a href="' + esc(item.href) + '">' + esc(item.label) + "</a>";
    }).join("");
  }

  function renderHero(hero) {
    $("#hero-kicker").textContent = hero.kicker;
    $("#hero-title").textContent = hero.title;
    $("#hero-text").textContent = hero.text;
    $("#hero-actions").innerHTML =
      '<a class="btn btn--solid" href="' + esc(hero.primary_cta.href) + '">' + esc(hero.primary_cta.label) + "</a>" +
      '<a class="btn btn--ghost" href="' + esc(hero.secondary_cta.href) + '">' + esc(hero.secondary_cta.label) + "</a>";
  }

  function renderStats(stats) {
    $("#stats").innerHTML = stats.map(function (s) {
      return '<div class="stat"><div class="stat__value">' + esc(s.value) + '</div>' +
             '<div class="stat__label">' + esc(s.label) + "</div></div>";
    }).join("");
  }

  function renderMessage(message) {
    $("#message-title").textContent = message.title;
    $("#message-body").innerHTML = message.paragraphs.map(function (p) {
      return "<p>" + esc(p) + "</p>";
    }).join("");
    $("#message-signature").textContent = message.signature;
    $("#message-signature-role").textContent = message.signature_role;
  }

  function renderAbout(about, values) {
    $("#about-title").textContent = about.title;
    $("#about-lead").textContent = about.lead;
    $("#about-points").innerHTML = about.points.map(function (p) {
      return "<li>" + icon("check") + esc(p) + "</li>";
    }).join("");

    $("#values").innerHTML = values.map(function (v) {
      return '<article class="value-card">' +
        '<div class="value-card__icon">' + icon(v.icon) + "</div>" +
        "<h3>" + esc(v.title) + "</h3>" +
        "<p>" + esc(v.text) + "</p>" +
        "</article>";
    }).join("");
  }

  function renderPractice(areas) {
    $("#practice-grid").innerHTML = areas.map(function (a) {
      return '<article class="practice-card">' +
        '<div class="practice-card__icon">' + icon(a.icon) + "</div>" +
        "<div>" +
          "<h3>" + esc(a.title) + "</h3>" +
          "<p>" + esc(a.summary) + "</p>" +
          '<div class="practice-card__meta">' +
            '<span class="practice-card__fee">من ' + esc(api.formatMoney(a.fee)) + "</span>" +
            '<span class="practice-card__unit">/ ' + esc(a.unit) + "</span>" +
            '<span class="practice-card__matters">' + esc(a.matters) + " ملفاً</span>" +
            '<a class="practice-card__link" href="#contact" data-area="' + esc(a.slug) + '">اطلب استشارة ' + icon("arrow") + "</a>" +
          "</div>" +
        "</div>" +
      "</article>";
    }).join("");

    /* clicking a practice card preselects that area in the form */
    $("#practice-grid").addEventListener("click", function (event) {
      var link = event.target.closest("[data-area]");
      if (!link) return;
      var select = $("#f-area");
      if (select) select.value = link.getAttribute("data-area");
    });
  }

  function renderTeam(team) {
    $("#team-grid").innerHTML = team.map(function (m) {
      return '<article class="team-card">' +
        '<div class="team-card__photo"><img src="assets/img/' + esc(m.photo) + '" alt="' + esc(m.name) + '" loading="lazy" width="620" height="760"></div>' +
        "<h3>" + esc(m.name) + "</h3>" +
        '<div class="team-card__role">' + esc(m.role) + "</div>" +
        '<div class="team-card__meta">' + esc(m.focus) + " · " + esc(m.years) + " سنة خبرة</div>" +
      "</article>";
    }).join("");
  }

  function renderInsights(insights) {
    $("#insight-grid").innerHTML = insights.map(function (post) {
      return '<article class="insight-card">' +
        '<div class="insight-card__img"><img src="assets/img/' + esc(post.image) + '" alt="' + esc(post.title) + '" loading="lazy" width="900" height="560"></div>' +
        '<div class="insight-card__body">' +
          '<div class="insight-card__top"><span class="chip">' + esc(post.category) + "</span>" +
            '<span class="insight-card__date">' + esc(post.date) + " · " + esc(post.read_minutes) + " دقائق قراءة</span></div>" +
          "<h3>" + esc(post.title) + "</h3>" +
          "<p>" + esc(post.excerpt) + "</p>" +
          '<span class="insight-card__more">اقرأ التحليل ' + icon("arrow") + "</span>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  function renderQuotes(quotes) {
    $("#quote-grid").innerHTML = quotes.map(function (q) {
      return '<figure class="quote">' +
        stars(q.rating) +
        "<p>" + esc(q.quote) + "</p>" +
        "<footer><strong>" + esc(q.author) + "</strong>" + esc(q.title) + "</footer>" +
      "</figure>";
    }).join("");
  }

  function renderContact(settings, branches, areas) {
    $("#f-area").innerHTML = areas.map(function (a) {
      return '<option value="' + esc(a.slug) + '">' + esc(a.title) + "</option>";
    }).join("");
    $("#f-branch").innerHTML = branches.map(function (b) {
      return '<option value="' + esc(b.city) + '">' + esc(b.city) + " — " + esc(b.label) + "</option>";
    }).join("");

    $("#branches").innerHTML = branches.map(function (b) {
      return '<article class="branch">' +
        '<div class="branch__top"><h3>' + esc(b.city) + '</h3><span class="branch__label">' + esc(b.label) + "</span></div>" +
        "<p>" + esc(b.address) + "</p>" +
        "<p>" + esc(b.hours) + "</p>" +
        '<div class="branch__links">' +
          '<a href="tel:' + esc(String(b.phone).replace(/\s/g, "")) + '">' + icon("phone") + '<span class="ltr">' + esc(b.phone) + "</span></a>" +
          '<a href="' + esc(b.map) + '" target="_blank" rel="noopener">' + icon("pin") + "الموقع على الخريطة</a>" +
        "</div>" +
      "</article>";
    }).join("");

    $("#contact-details").innerHTML =
      '<div><dt>الهاتف</dt><dd><span class="ltr">' + esc(settings.phone) + "</span></dd></div>" +
      '<div><dt>الجوال / واتساب</dt><dd><span class="ltr">' + esc(settings.whatsapp) + "</span></dd></div>" +
      '<div><dt>البريد</dt><dd><span class="ltr">' + esc(settings.email) + "</span></dd></div>" +
      "<div><dt>ساعات العمل</dt><dd>" + esc(settings.hours) + "</dd></div>" +
      "<div><dt>الترخيص</dt><dd>" + esc(settings.license) + "</dd></div>";
  }

  function renderFooter(settings, navigation, areas) {
    $("#footer-about").textContent = settings.legal_name + " — " + settings.address;
    $("#footer-links").innerHTML = navigation.map(function (n) {
      return '<li><a href="' + esc(n.href) + '">' + esc(n.label) + "</a></li>";
    }).join("");
    $("#footer-areas").innerHTML = areas.slice(0, 5).map(function (a) {
      return '<li><a href="#practice">' + esc(a.title) + "</a></li>";
    }).join("");
    $("#footer-contact").innerHTML =
      '<li><a href="tel:' + esc(settings.phone.replace(/\s/g, "")) + '"><span class="ltr">' + esc(settings.phone) + "</span></a></li>" +
      '<li><a href="mailto:' + esc(settings.email) + '">' + esc(settings.email) + "</a></li>" +
      "<li>" + esc(settings.hours) + "</li>";
    $("#footer-copy").textContent = "© " + new Date().getFullYear() + " " + settings.legal_name + " · " + settings.license;
  }

  /* ------------------------------------------------------------- the form */
  function wireForm(areas) {
    var form = $("#consult-form");
    var status = $("#form-status");
    var button = $("#submit-btn");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var payload = {
        name: $("#f-name").value.trim(),
        phone: $("#f-phone").value.trim(),
        email: $("#f-email").value.trim(),
        area: $("#f-area").value,
        branch: $("#f-branch").value,
        message: $("#f-message").value.trim()
      };

      if (!payload.name || !payload.phone || !payload.email || !payload.message) {
        status.className = "form-status is-error";
        status.textContent = "يرجى تعبئة الاسم والجوال والبريد وتفاصيل الطلب.";
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) {
        status.className = "form-status is-error";
        status.textContent = "صيغة البريد الإلكتروني غير صحيحة.";
        return;
      }

      button.disabled = true;
      button.textContent = "جارٍ الإرسال…";

      api.createConsultation(payload).then(function (record) {
        status.className = "form-status is-ok";
        status.innerHTML = "تم تسجيل طلبك برقم <strong>" + esc(record.id) + "</strong>. " +
          "سيصلك رد من الفريق خلال يوم عمل واحد على " + esc(payload.email) + ".<br>" +
          '<a href="account.html" style="color:var(--green-800);font-weight:600;text-decoration:underline">متابعة الطلب في حساب العميل</a>';
        form.reset();
        $("#f-area").value = payload.area;
        $("#f-branch").value = payload.branch;
        status.scrollIntoView({ behavior: "smooth", block: "center" });
      }).catch(function () {
        status.className = "form-status is-error";
        status.textContent = "تعذر إرسال الطلب الآن. يرجى المحاولة مرة أخرى أو الاتصال بالمكتب مباشرة.";
      }).then(function () {
        button.disabled = false;
        button.textContent = "إرسال الطلب";
      });
    });
  }

  /* ---------------------------------------------------------------- boot */
  function boot() {
    var navToggle = $("#nav-toggle");
    navToggle.addEventListener("click", function () {
      var open = $("#nav").classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $("#nav").addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        $("#nav").classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });

    Promise.all([
      api.getSite(), api.getPracticeAreas(), api.getTeam(),
      api.getBranches(), api.getInsights(), api.getTestimonials()
    ]).then(function (results) {
      var site = results[0], areas = results[1], team = results[2];
      var branches = results[3], insights = results[4], quotes = results[5];

      document.title = site.settings.legal_name + " | " + site.settings.brand_latin;
      $("#brand-name").textContent = site.settings.brand_latin;
      $("#brand-tagline").textContent = site.settings.tagline;

      renderTopbar(site.settings, branches);
      renderNav(site.navigation);
      renderHero(site.hero);
      renderStats(site.stats);
      renderMessage(site.management_message);
      renderAbout(site.about, site.values);
      renderPractice(areas);
      renderTeam(team);
      renderInsights(insights);
      renderQuotes(quotes);
      renderContact(site.settings, branches, areas);
      renderFooter(site.settings, site.navigation, areas);
      wireForm(areas);
    }).catch(function (error) {
      console.error("Failed to render site", error);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
