/* Admin dashboard: consultation requests plus full create / edit / delete for
   the content the public page is built from. Every write goes through the same
   data layer the site reads from, so a change shows up on the next read. */
(function () {
  "use strict";
  var api = window.AldosariAPI;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  var IMAGES = ["team-1.jpg", "team-2.jpg", "team-3.jpg", "team-4.jpg",
    "insight-1.jpg", "insight-2.jpg", "insight-3.jpg",
    "hero.jpg", "mission-justice.jpg", "mission-counsel.jpg", "mission-gavel.jpg", "office.jpg"];
  var IMAGE_LABELS = {
    "team-1.jpg": "فريق 1 (سيدة ببدلة رمادية)", "team-2.jpg": "فريق 2 (رجل بالثوب والغترة)",
    "team-3.jpg": "فريق 3 (سيدة ببدلة زرقاء)", "team-4.jpg": "فريق 4 (رجل ببدلة فاتحة)",
    "insight-1.jpg": "رؤى 1 (الرياض)", "insight-2.jpg": "رؤى 2 (مراجعة مستندات)",
    "insight-3.jpg": "رؤى 3 (توقيع مستند)", "hero.jpg": "الواجهة (اجتماع عمل)",
    "mission-justice.jpg": "ميزان العدالة", "mission-counsel.jpg": "مستشار يراجع ملفاً",
    "mission-gavel.jpg": "مطرقة القضاء", "office.jpg": "مكتب اجتماعات"
  };
  var IMAGES_LABELLED = IMAGES.map(function (name) { return { value: name, label: IMAGE_LABELS[name] || name }; });

  var ICONS = [
    { value: "building", label: "مبنى (شركات)" },
    { value: "scales", label: "ميزان (تحكيم)" },
    { value: "key", label: "مفتاح (عقارات)" },
    { value: "people", label: "أشخاص (عمل)" },
    { value: "shield", label: "درع (ملكية فكرية)" },
    { value: "check", label: "علامة صح (امتثال)" },
    { value: "target", label: "هدف (رؤية)" },
    { value: "bulb", label: "مصباح (رسالة)" },
    { value: "medal", label: "وسام (قيم)" }
  ];

  var SCHEMAS = {
    practice_areas: {
      label: "مجالات الممارسة", singular: "مجال", titleKey: "title",
      columns: [
        { key: "title", label: "المجال" },
        { key: "fee", label: "الأتعاب", money: true },
        { key: "unit", label: "الوحدة" },
        { key: "matters", label: "الملفات" }
      ],
      fields: [
        { key: "title", label: "اسم المجال", type: "text", required: true },
        { key: "summary", label: "الوصف المختصر", type: "textarea", required: true },
        { key: "fee", label: "الأتعاب (ريال)", type: "number", required: true, min: 0 },
        { key: "unit", label: "وحدة الأتعاب", type: "text", placeholder: "استشارة" },
        { key: "matters", label: "عدد الملفات", type: "number", min: 0 },
        { key: "icon", label: "الأيقونة", type: "select", options: ICONS, labelled: true }
      ]
    },
    team: {
      label: "الفريق", singular: "عضو", titleKey: "name",
      columns: [
        { key: "name", label: "الاسم" },
        { key: "role", label: "الصفة" },
        { key: "focus", label: "التخصص" },
        { key: "years", label: "الخبرة" }
      ],
      fields: [
        { key: "name", label: "الاسم الكامل", type: "text", required: true },
        { key: "role", label: "الصفة", type: "text", required: true },
        { key: "focus", label: "التخصص", type: "text" },
        { key: "years", label: "سنوات الخبرة", type: "number", min: 0, max: 60 },
        { key: "photo", label: "الصورة", type: "select", options: IMAGES_LABELLED, labelled: true },
        { key: "bio", label: "نبذة", type: "textarea" }
      ]
    },
    branches: {
      label: "الفروع", singular: "فرع", titleKey: "city",
      columns: [
        { key: "city", label: "المدينة" },
        { key: "label", label: "الوصف" },
        { key: "phone", label: "الهاتف", ltr: true },
        { key: "hours", label: "ساعات العمل" }
      ],
      fields: [
        { key: "city", label: "المدينة", type: "text", required: true },
        { key: "label", label: "وصف المكتب", type: "text", placeholder: "المقر الرئيسي" },
        { key: "address", label: "العنوان", type: "text", required: true },
        { key: "phone", label: "الهاتف", type: "text", required: true, ltr: true },
        { key: "hours", label: "ساعات العمل", type: "text" },
        { key: "map", label: "رابط الخريطة", type: "text" }
      ]
    },
    insights: {
      label: "الرؤى", singular: "مقال", titleKey: "title",
      columns: [
        { key: "title", label: "العنوان" },
        { key: "category", label: "التصنيف" },
        { key: "date", label: "التاريخ" },
        { key: "read_minutes", label: "دقائق القراءة" }
      ],
      fields: [
        { key: "title", label: "العنوان", type: "text", required: true },
        { key: "category", label: "التصنيف", type: "text", required: true },
        { key: "date", label: "التاريخ", type: "text", placeholder: "12 ديسمبر 2026" },
        { key: "read_minutes", label: "دقائق القراءة", type: "number", min: 1, max: 60 },
        { key: "excerpt", label: "المقدمة", type: "textarea", required: true },
        { key: "image", label: "الصورة", type: "select", options: IMAGES_LABELLED, labelled: true }
      ]
    },
    testimonials: {
      label: "آراء العملاء", singular: "رأي", titleKey: "author",
      columns: [
        { key: "author", label: "الاسم" },
        { key: "title", label: "الصفة" },
        { key: "rating", label: "التقييم" }
      ],
      fields: [
        { key: "author", label: "اسم العميل", type: "text", required: true },
        { key: "title", label: "الصفة والجهة", type: "text" },
        { key: "rating", label: "التقييم من 5", type: "number", min: 0, max: 5, step: "0.1" },
        { key: "quote", label: "نص الرأي", type: "textarea", required: true }
      ]
    }
  };

  var SETTINGS_GROUPS = [
    {
      title: "هوية المكتب",
      fields: [
        { key: "brand_ar", label: "الاسم العربي", type: "text", required: true },
        { key: "brand_latin", label: "الاسم اللاتيني", type: "text", required: true, ltr: true },
        { key: "tagline", label: "السطر التعريفي", type: "text", ltr: true },
        { key: "legal_name", label: "الاسم النظامي", type: "text" },
        { key: "license", label: "الترخيص", type: "text" }
      ]
    },
    {
      title: "بيانات التواصل",
      fields: [
        { key: "phone", label: "الهاتف", type: "text", required: true, ltr: true },
        { key: "whatsapp", label: "الجوال / واتساب", type: "text", ltr: true },
        { key: "email", label: "البريد الإلكتروني", type: "email", required: true, ltr: true },
        { key: "hours", label: "ساعات العمل", type: "text" },
        { key: "address", label: "العنوان", type: "text" }
      ]
    },
    {
      title: "الواجهة الرئيسية",
      fields: [
        { key: "hero.kicker", label: "السطر العلوي", type: "text" },
        { key: "hero.title", label: "العنوان الرئيسي", type: "text", required: true },
        { key: "hero.text", label: "النص التعريفي", type: "textarea", required: true }
      ]
    }
  ];

  var state = { tab: "requests", filter: "all", rows: [], content: {}, site: null, pendingDelete: null, editing: null };

  /* ------------------------------------------------------------ helpers */
  function toast(message, tone) {
    var el = $("#toast");
    el.textContent = message;
    el.className = "toast" + (tone === "error" ? " is-error" : "");
    el.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function openLayer(id) { $("#" + id).hidden = false; document.body.classList.add("is-locked"); }
  function closeLayer(id) { $("#" + id).hidden = true; document.body.classList.remove("is-locked"); }

  function valueAt(object, path) {
    return path.split(".").reduce(function (acc, part) {
      return acc && acc[part] != null ? acc[part] : "";
    }, object);
  }

  function badgeClass(status) {
    if (status === "جديد") return "badge--new";
    if (status === "قيد المراجعة") return "badge--open";
    return "badge--closed";
  }

  /* ------------------------------------------------------------ metrics */
  function renderMetrics() {
    var total = state.rows.length;
    var fresh = state.rows.filter(function (r) { return r.status === "جديد"; }).length;
    var review = state.rows.filter(function (r) { return r.status === "قيد المراجعة"; }).length;
    var cards = [
      { value: total, label: "إجمالي الطلبات" },
      { value: fresh, label: "طلبات جديدة" },
      { value: review, label: "قيد المراجعة" },
      { value: (state.content.practice_areas || []).length, label: "مجالات الممارسة" },
      { value: (state.content.team || []).length, label: "أعضاء الفريق" },
      { value: (state.content.branches || []).length, label: "الفروع" }
    ];
    $("#metrics").innerHTML = cards.map(function (c) {
      return '<div class="metric"><div class="metric__value">' + esc(c.value) + '</div><div class="metric__label">' + esc(c.label) + "</div></div>";
    }).join("");
  }

  /* --------------------------------------------------------------- tabs */
  function renderTabs() {
    var tabs = [{ key: "requests", label: "طلبات الاستشارة" }].concat(
      Object.keys(SCHEMAS).map(function (key) { return { key: key, label: SCHEMAS[key].label }; })
    ).concat([{ key: "settings", label: "إعدادات الموقع" }]);

    $("#tabs").innerHTML = tabs.map(function (t) {
      return '<button class="tab' + (t.key === state.tab ? " is-active" : "") + '" role="tab" data-tab="' + esc(t.key) + '" aria-selected="' + (t.key === state.tab) + '">' + esc(t.label) + "</button>";
    }).join("");
  }

  /* ----------------------------------------------------------- requests */
  function renderRequests() {
    $("#panel-title").textContent = "سجل الطلبات";
    $("#add-btn").hidden = true;
    $("#filters").hidden = false;
    $("#settings-panel").hidden = true;
    $("#panel").hidden = false;
    $("#table-head").innerHTML = "<tr><th>الرقم</th><th>العميل</th><th>مجال الممارسة</th><th>المكتب</th><th>التاريخ</th><th>الحالة</th><th></th></tr>";

    var list = state.filter === "all" ? state.rows : state.rows.filter(function (r) { return r.status === state.filter; });
    if (!list.length) {
      $("#table-body").innerHTML = '<tr><td colspan="7"><div class="empty">لا توجد طلبات في هذه الحالة.</div></td></tr>';
      return;
    }
    $("#table-body").innerHTML = list.map(function (r) {
      return "<tr>" +
        '<td class="ref">' + esc(r.id) + "</td>" +
        '<td class="cell-client"><strong>' + esc(r.name) + '</strong><div class="contact-line">' +
          '<span class="ltr">' + esc(r.phone) + '</span><span class="sep">·</span><span class="ltr">' + esc(r.email) + "</span></div></td>" +
        "<td>" + esc(r.area_title || r.area) + '<div class="msg">' + esc(r.message) + "</div></td>" +
        "<td>" + esc(r.branch) + "</td>" +
        '<td class="cell-date">' + esc(api.formatDateTime(r.created_at)) + "</td>" +
        '<td><select class="status-select" data-status-for="' + esc(r.id) + '">' +
          api.statuses.map(function (s) {
            return '<option value="' + esc(s) + '"' + (s === r.status ? " selected" : "") + ">" + esc(s) + "</option>";
          }).join("") +
        "</select></td>" +
        '<td class="row-actions"><button class="icon-btn" data-delete-request="' + esc(r.id) + '" title="حذف الطلب" aria-label="حذف الطلب">✕</button></td>' +
      "</tr>";
    }).join("");
  }

  /* ---------------------------------------------------------- collection */
  function renderCollection(key) {
    var schema = SCHEMAS[key];
    var items = state.content[key] || [];
    $("#panel-title").textContent = schema.label;
    $("#add-btn").hidden = false;
    $("#add-btn").textContent = "إضافة " + schema.singular;
    $("#filters").hidden = true;
    $("#panel").hidden = false;
    $("#settings-panel").hidden = true;

    $("#table-head").innerHTML = "<tr>" + schema.columns.map(function (c) {
      return "<th>" + esc(c.label) + "</th>";
    }).join("") + "<th></th></tr>";

    if (!items.length) {
      $("#table-body").innerHTML = '<tr><td colspan="' + (schema.columns.length + 1) + '"><div class="empty">لا توجد عناصر بعد. أضف أول ' + esc(schema.singular) + ".</div></td></tr>";
      return;
    }

    $("#table-body").innerHTML = items.map(function (item) {
      return "<tr>" + schema.columns.map(function (c) {
        var value = item[c.key];
        if (c.money) value = api.formatMoney(value);
        var cell = c.ltr ? '<span class="ltr">' + esc(value) + "</span>" : esc(value);
        if (c.key === schema.titleKey) cell = "<strong>" + cell + "</strong>";
        return "<td>" + cell + "</td>";
      }).join("") +
        '<td class="row-actions">' +
          '<button class="link-btn" data-edit="' + esc(item.id) + '">تعديل</button>' +
          '<button class="icon-btn" data-delete-item="' + esc(item.id) + '" title="حذف" aria-label="حذف">✕</button>' +
        "</td></tr>";
    }).join("");
  }

  /* ------------------------------------------------------------ settings */
  function renderSettings() {
    $("#panel").hidden = true;
    $("#settings-panel").hidden = false;

    /* settings live under site.settings; hero fields under site.hero */
    var flat = Object.assign({}, (state.site && state.site.settings) || {}, { hero: (state.site && state.site.hero) || {} });

    $("#settings-form").innerHTML = SETTINGS_GROUPS.map(function (group) {
      return '<fieldset class="settings-group"><legend>' + esc(group.title) + '</legend><div class="settings-fields">' +
        group.fields.map(function (f) {
          var value = valueAt(flat, f.key);
          var id = "s-" + f.key.replace(/\./g, "-");
          if (f.type === "textarea") {
            return '<div class="field field--wide"><label for="' + id + '">' + esc(f.label) + "</label>" +
              '<textarea id="' + id + '" data-setting="' + esc(f.key) + '">' + esc(value) + "</textarea></div>";
          }
          return '<div class="field"><label for="' + id + '">' + esc(f.label) + '</label>' +
            '<input id="' + id + '" data-setting="' + esc(f.key) + '" type="' + (f.type === "number" ? "number" : f.type === "email" ? "email" : "text") + '" value="' + esc(value) + '"' + (f.ltr ? ' dir="ltr" class="ltr-input"' : "") + "></div>";
        }).join("") +
      "</div></fieldset>";
    }).join("") +
      '<div class="settings-actions">' +
        '<button class="btn btn--green" id="settings-save" type="button">حفظ الإعدادات</button>' +
        '<button class="btn btn--ghost" id="settings-reset" type="button">استعادة المحتوى الأصلي</button>' +
      "</div>";

    $("#settings-save").addEventListener("click", saveSettings);
    $("#settings-reset").addEventListener("click", function () {
      askConfirm("استعادة المحتوى الأصلي", "سيتم حذف كل التعديلات على محتوى الموقع والعودة إلى البيانات الأصلية. هل تريد المتابعة؟", function () {
        api.resetContent();
        toast("تمت استعادة المحتوى الأصلي");
        loadAll();
      });
    });
  }

  function saveSettings() {
    var settings = {};
    var hero = {};
    var errors = [];

    SETTINGS_GROUPS.forEach(function (group) {
      group.fields.forEach(function (f) {
        var input = document.querySelector('[data-setting="' + f.key + '"]');
        if (!input) return;
        var value = input.value.trim();
        if (f.required && !value) errors.push(f.label + " مطلوب");
        if (f.type === "email" && value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) errors.push("صيغة البريد الإلكتروني غير صحيحة");
        if (f.key.indexOf("hero.") === 0) hero[f.key.slice(5)] = value;
        else settings[f.key] = value;
      });
    });

    if (errors.length) { toast(errors[0], "error"); return; }

    api.updateSettings({ settings: settings, hero: hero }).then(function (site) {
      state.site = site;
      toast("تم حفظ إعدادات الموقع");
    }).catch(function () {
      toast("تعذر حفظ الإعدادات", "error");
    });
  }

  /* -------------------------------------------------------------- editor */
  function openEditor(key, item) {
    var schema = SCHEMAS[key];
    state.editing = { key: key, id: item ? item.id : null };
    $("#drawer-title").textContent = (item ? "تعديل " : "إضافة ") + schema.singular;
    $("#editor-status").className = "form-status";

    $("#editor-fields").innerHTML = schema.fields.map(function (f) {
      var value = item ? item[f.key] : "";
      var id = "f-" + f.key;
      var label = '<label for="' + id + '">' + esc(f.label) + (f.required ? ' <span class="req">*</span>' : "") + "</label>";
      if (f.type === "textarea") {
        return '<div class="field">' + label + '<textarea id="' + id + '" data-field="' + esc(f.key) + '">' + esc(value) + "</textarea>" +
          '<span class="field__error" data-error-for="' + esc(f.key) + '"></span></div>';
      }
      if (f.type === "select") {
        return '<div class="field">' + label + '<select id="' + id + '" data-field="' + esc(f.key) + '">' +
          f.options.map(function (o) {
            var optionValue = f.labelled ? o.value : o;
            var optionLabel = f.labelled ? o.label : o;
            return '<option value="' + esc(optionValue) + '"' + (String(optionValue) === String(value) ? " selected" : "") + ">" + esc(optionLabel) + "</option>";
          }).join("") + "</select></div>";
      }
      var attrs = 'type="' + (f.type === "number" ? "number" : "text") + '"';
      if (f.min != null) attrs += ' min="' + f.min + '"';
      if (f.max != null) attrs += ' max="' + f.max + '"';
      if (f.step) attrs += ' step="' + f.step + '"';
      return '<div class="field">' + label + '<input id="' + id + '" ' + attrs + ' data-field="' + esc(f.key) + '" value="' + esc(value) + '"' + (f.ltr ? ' dir="ltr" class="ltr-input"' : "") +
        (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + ">" +
        '<span class="field__error" data-error-for="' + esc(f.key) + '"></span></div>';
    }).join("");

    openLayer("drawer");
    var first = document.querySelector("#editor-fields input, #editor-fields textarea");
    if (first) setTimeout(function () { first.focus(); }, 60);
  }

  function saveEditor(event) {
    event.preventDefault();
    var schema = SCHEMAS[state.editing.key];
    var payload = {};
    var errors = [];
    var firstBad = null;

    schema.fields.forEach(function (f) {
      var input = document.querySelector('[data-field="' + f.key + '"]');
      var errorEl = document.querySelector('[data-error-for="' + f.key + '"]');
      if (errorEl) errorEl.textContent = "";
      if (!input) return;

      var raw = input.value.trim();
      if (f.required && !raw) {
        errors.push(f.label + " مطلوب");
        if (errorEl) errorEl.textContent = "هذا الحقل مطلوب";
        if (!firstBad) firstBad = input;
        return;
      }
      if (f.type === "number" && raw !== "") {
        var number = Number(raw);
        if (!isFinite(number)) {
          errors.push(f.label + " يجب أن يكون رقماً");
          if (errorEl) errorEl.textContent = "أدخل رقماً صحيحاً";
          if (!firstBad) firstBad = input;
          return;
        }
        if (f.min != null && number < f.min) {
          errors.push(f.label + " لا يقل عن " + f.min);
          if (errorEl) errorEl.textContent = "أقل قيمة " + f.min;
          if (!firstBad) firstBad = input;
          return;
        }
        if (f.max != null && number > f.max) {
          errors.push(f.label + " لا يزيد عن " + f.max);
          if (errorEl) errorEl.textContent = "أعلى قيمة " + f.max;
          if (!firstBad) firstBad = input;
          return;
        }
        payload[f.key] = number;
      } else {
        payload[f.key] = raw;
      }
    });

    if (errors.length) {
      $("#editor-status").className = "form-status is-error";
      $("#editor-status").textContent = errors[0];
      if (firstBad) firstBad.focus();
      return;
    }

    var promise = state.editing.id
      ? api.updateItem(state.editing.key, state.editing.id, payload)
      : api.createItem(state.editing.key, payload);

    promise.then(function () {
      closeLayer("drawer");
      toast(state.editing.id ? "تم حفظ التعديلات" : "تمت إضافة العنصر");
      return loadAll();
    }).catch(function () {
      $("#editor-status").className = "form-status is-error";
      $("#editor-status").textContent = "تعذر الحفظ. حاول مرة أخرى.";
    });
  }

  /* ------------------------------------------------------------- confirm */
  function askConfirm(title, text, onYes) {
    $("#confirm-title").textContent = title;
    $("#confirm-text").textContent = text;
    state.pendingDelete = onYes;
    openLayer("confirm");
  }

  /* ---------------------------------------------------------------- load */
  function loadAll() {
    return Promise.all([
      api.adminConsultations(),
      api.getSite(),
      api.getPracticeAreas(),
      api.getTeam(),
      api.getBranches(),
      api.getInsights(),
      api.getTestimonials()
    ]).then(function (results) {
      state.rows = results[0];
      state.site = results[1];
      state.content = {
        practice_areas: results[2], team: results[3], branches: results[4],
        insights: results[5], testimonials: results[6]
      };
      renderMetrics();
      renderTabs();
      if (state.tab === "requests") renderRequests();
      else if (state.tab === "settings") renderSettings();
      else renderCollection(state.tab);
    });
  }

  /* ---------------------------------------------------------------- wire */
  function wire() {
    $("#login-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var status = $("#login-status");
      var button = $("#login-btn");
      button.disabled = true;
      api.login($("#l-email").value.trim(), $("#l-password").value).then(function (data) {
        if (data.user.role !== "admin") {
          api.logout();
          throw new Error("not_admin");
        }
        showDash(data.user);
      }).catch(function () {
        status.className = "form-status is-error";
        status.textContent = "بيانات الدخول غير صحيحة، أو أن الحساب ليس حساب إدارة.";
      }).then(function () { button.disabled = false; });
    });

    $("#logout-btn").addEventListener("click", function () {
      api.logout();
      $("#login-view").hidden = false;
      $("#dash-view").hidden = true;
    });

    $("#tabs").addEventListener("click", function (event) {
      var btn = event.target.closest(".tab");
      if (!btn) return;
      state.tab = btn.getAttribute("data-tab");
      renderTabs();
      if (state.tab === "requests") renderRequests();
      else if (state.tab === "settings") renderSettings();
      else renderCollection(state.tab);
    });

    $("#filters").addEventListener("click", function (event) {
      var btn = event.target.closest(".filter-btn");
      if (!btn) return;
      state.filter = btn.getAttribute("data-status");
      Array.prototype.forEach.call(document.querySelectorAll(".filter-btn"), function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderRequests();
    });

    $("#add-btn").addEventListener("click", function () {
      if (SCHEMAS[state.tab]) openEditor(state.tab, null);
    });

    $("#table-body").addEventListener("change", function (event) {
      var select = event.target.closest(".status-select");
      if (!select) return;
      var id = select.getAttribute("data-status-for");
      select.disabled = true;
      api.updateConsultation(id, { status: select.value }).then(function (updated) {
        state.rows = state.rows.map(function (r) {
          return r.id === id ? Object.assign({}, r, updated || { status: select.value }) : r;
        });
        toast("تم تحديث حالة الطلب");
        renderMetrics();
        renderRequests();
      }).catch(function () {
        select.disabled = false;
        toast("تعذر تحديث الحالة", "error");
      });
    });

    $("#table-body").addEventListener("click", function (event) {
      var edit = event.target.closest("[data-edit]");
      if (edit) {
        var id = edit.getAttribute("data-edit");
        var item = (state.content[state.tab] || []).filter(function (x) { return String(x.id) === id; })[0];
        if (item) openEditor(state.tab, item);
        return;
      }
      var delItem = event.target.closest("[data-delete-item]");
      if (delItem) {
        var itemId = delItem.getAttribute("data-delete-item");
        var target = (state.content[state.tab] || []).filter(function (x) { return String(x.id) === itemId; })[0];
        var name = target ? (target[SCHEMAS[state.tab].titleKey] || target.title || target.name || target.city) : "هذا العنصر";
        askConfirm("حذف " + SCHEMAS[state.tab].singular, "سيتم حذف «" + name + "» نهائياً من الموقع. هل تريد المتابعة؟", function () {
          api.deleteItem(state.tab, itemId).then(function () {
            toast("تم الحذف");
            return loadAll();
          }).catch(function () { toast("تعذر الحذف", "error"); });
        });
        return;
      }
      var delReq = event.target.closest("[data-delete-request]");
      if (delReq) {
        var reqId = delReq.getAttribute("data-delete-request");
        askConfirm("حذف الطلب", "سيتم حذف الطلب " + reqId + " من السجل نهائياً. هل تريد المتابعة؟", function () {
          api.deleteConsultation(reqId).then(function () {
            toast("تم حذف الطلب");
            return loadAll();
          }).catch(function () { toast("تعذر الحذف", "error"); });
        });
      }
    });

    document.addEventListener("click", function (event) {
      var closer = event.target.closest("[data-close]");
      if (closer) closeLayer(closer.getAttribute("data-close"));
    });

    $("#confirm-yes").addEventListener("click", function () {
      var action = state.pendingDelete;
      closeLayer("confirm");
      state.pendingDelete = null;
      if (typeof action === "function") action();
    });

    $("#editor-form").addEventListener("submit", saveEditor);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (!$("#drawer").hidden) closeLayer("drawer");
        if (!$("#confirm").hidden) closeLayer("confirm");
      }
    });
  }

  function showDash(user) {
    $("#login-view").hidden = true;
    $("#dash-view").hidden = false;
    $("#admin-name").textContent = user.name + " · " + user.email;
    $("#filters").innerHTML = [{ key: "all", label: "الكل" }].concat(
      api.statuses.map(function (s) { return { key: s, label: s }; })
    ).map(function (f) {
      return '<button class="filter-btn' + (f.key === "all" ? " is-active" : "") + '" data-status="' + esc(f.key) + '">' + esc(f.label) + "</button>";
    }).join("");
    loadAll();
  }

  function boot() {
    wire();
    var session = api.session();
    if (session && session.user.role === "admin") showDash(session.user);
    else $("#login-view").hidden = false;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
