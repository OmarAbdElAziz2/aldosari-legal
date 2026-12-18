/* Seeded content for the Aldosari Legal site.
   Every value the interface shows comes from this module through the data layer
   in api.js — templates never hard-code prices, branches, names or ratings.
   The admin dashboard edits a copy of this content that lives in the browser
   (or in MongoDB when API_BASE is set); this file stays the factory default. */
window.SEED = {
  settings: {
    brand_ar: "مكتب هلا الدوسري للمحاماة",
    brand_latin: "Hala M. Aldosari",
    tagline: "SAUDI LEGAL GROUP",
    legal_name: "مكتب هلا محمد الدوسري للمحاماة والاستشارات القانونية",
    license: "ترخيص وزارة العدل رقم 4231",
    phone: "+966 11 405 7722",
    phone_local: "011 405 7722",
    whatsapp: "+966 55 218 4477",
    email: "info@aldosari-legal.sa",
    hours: "الأحد – الخميس، 8:30 صباحاً – 5:00 مساءً",
    address: "طريق الملك فهد، برج المملكة، الدور 24، الرياض 12214",
    founded: 2008
  },

  stats: [
    { key: "years", value: "18", label: "سنة من الممارسة القانونية" },
    { key: "cases", value: "640+", label: "ملف وقضية أُنجزت" },
    { key: "clients", value: "210", label: "عميل من الشركات والمستثمرين" },
    { key: "lawyers", value: "12", label: "محامياً ومستشاراً" }
  ],

  navigation: [
    { label: "الرئيسية", href: "#home" },
    { label: "من نحن", href: "#about" },
    { label: "مجالات الممارسة", href: "#practice" },
    { label: "فريقنا", href: "#team" },
    { label: "الرؤى", href: "#insights" },
    { label: "اتصل بنا", href: "#contact" }
  ],

  hero: {
    kicker: "مكتب محاماة سعودي — الرياض وجدة والدمام",
    title: "شريك قانوني استراتيجي في بيئة أعمال متغيّرة",
    text: "نقف مع الشركات والمستثمرين في المملكة عند صياغة العقود، والتحكيم التجاري، وإدارة المخاطر التنظيمية، بقراءة عملية للأنظمة وتعديلاتها.",
    primary_cta: { label: "تواصل معنا", href: "#contact" },
    secondary_cta: { label: "تعرّف علينا", href: "#about" }
  },

  management_message: {
    title: "رسالة الإدارة",
    paragraphs: [
      "في مكتب هلا الدوسري للمحاماة نبدأ بالفهم قبل الرأي: نقرأ نشاط العميل التجاري، ثم نضع الحل الذي يخدم نموّه ويحمي موقفه النظامي في الوقت نفسه.",
      "نبني العلاقة على الوضوح: نطاق عمل مكتوب، وتقدير للأتعاب قبل البدء، وتقرير دوري عن مسار الملف. لا مفاجآت في الفواتير، ولا مصطلحات بلا تفسير.",
      "ونحرص أن يكون كل رأي نُصدره قابلاً للتنفيذ أمام الجهات القضائية والتنظيمية في المملكة، لا صياغة نظرية على الورق."
    ],
    signature: "هلا محمد الدوسري",
    signature_role: "الشريك الإداري"
  },

  about: {
    title: "من نحن",
    lead: "مكتب محاماة سعودي متخصص في أعمال الشركات والتحكيم التجاري، تأسّس في الرياض عام 2008، ويعمل اليوم من ثلاثة مكاتب في المملكة بفريق من 12 محامياً ومستشاراً.",
    body: "نتولى ملفات الشركات المحلية والأجنبية أمام المحاكم التجارية واللجان شبه القضائية ومراكز التحكيم، ونقدّم استشارات الامتثال والحوكمة للشركات التي تستعد للطرح أو التوسع في السوق السعودي.",
    points: [
      "فريق مرخّص من وزارة العدل وهيئة المحامين السعوديين",
      "تمثيل أمام المحاكم التجارية والعمالية ومراكز التحكيم",
      "استشارات بالعربية والإنجليزية خلال أيام العمل"
    ]
  },

  values: [
    {
      icon: "target",
      title: "الرؤية",
      text: "أن نكون الشريك القانوني الأول للمؤسسات السعودية النامية في بيئة اقتصادية متغيّرة، وأن يُقاس أثرنا بنجاح ملفات عملائنا لا بعددها."
    },
    {
      icon: "bulb",
      title: "الرسالة",
      text: "تقديم حلول قانونية مبنية على فهم عميق للنشاط التجاري، تحمي موقف العميل النظامي وتفتح له طريقاً واضحاً للنمو داخل المملكة."
    },
    {
      icon: "medal",
      title: "القيم",
      text: "النزاهة، والسرية التامة، والالتزام بمعايير الأخلاقيات المهنية، والصراحة في تقدير الأتعاب ومسارات الملف من اليوم الأول."
    }
  ],

  practice_areas: [
    {
      id: "corporate",
      slug: "corporate",
      title: "الشركات والاستثمار",
      icon: "building",
      summary: "تأسيس الشركات، والاتفاقيات التجارية، وعمليات الاستحواذ، وهيكلة الاستثمار الأجنبي.",
      fee: 1200,
      unit: "استشارة",
      matters: 186
    },
    {
      id: "arbitration",
      slug: "arbitration",
      title: "التحكيم وفض المنازعات",
      icon: "scales",
      summary: "تمثيل أمام المحاكم التجارية ومراكز التحكيم، وصياغة شروط التحكيم، وتنفيذ الأحكام.",
      fee: 2500,
      unit: "جلسة",
      matters: 142
    },
    {
      id: "real-estate",
      slug: "real-estate",
      title: "العقارات والتطوير",
      icon: "key",
      summary: "مراجعة عقود التطوير والبيع على الخارطة، والتراخيص، ونزاعات الملكية والإيجار.",
      fee: 1000,
      unit: "استشارة",
      matters: 97
    },
    {
      id: "employment",
      slug: "employment",
      title: "العمل والتوظيف",
      icon: "people",
      summary: "لوائح العمل الداخلية، وإنهاء الخدمة، والتقاضي العمالي، وإجراءات الاستقدام.",
      fee: 850,
      unit: "استشارة",
      matters: 118
    },
    {
      id: "ip",
      slug: "ip",
      title: "الملكية الفكرية",
      icon: "shield",
      summary: "تسجيل العلامات التجارية، وتراخيص الاستخدام، وحماية الأسرار التجارية.",
      fee: 900,
      unit: "استشارة",
      matters: 63
    },
    {
      id: "compliance",
      slug: "compliance",
      title: "الامتثال والحوكمة",
      icon: "check",
      summary: "سياسات الامتثال، وحماية البيانات الشخصية، والتحقيقات الداخلية، والجزاءات التأديبية.",
      fee: 1500,
      unit: "استشارة",
      matters: 74
    }
  ],

  team: [
    {
      id: "hala",
      name: "هلا محمد الدوسري",
      role: "الشريك الإداري",
      focus: "الشركات والاستحواذ",
      years: 18,
      photo: "team-1.jpg",
      bio: "قادت أكثر من 40 صفقة استحواذ وهيكلة في قطاعي التجزئة والخدمات المالية."
    },
    {
      id: "abdulaziz",
      name: "عبدالعزيز ناصر القحطاني",
      role: "شريك، التحكيم",
      focus: "التحكيم التجاري",
      years: 14,
      photo: "team-2.jpg",
      bio: "ممثل معتمد في النزاعات التجارية أمام المركز السعودي للتحكيم التجاري."
    },
    {
      id: "noura",
      name: "نورة سعد العتيبي",
      role: "مستشارة، الامتثال",
      focus: "حماية البيانات والحوكمة",
      years: 11,
      photo: "team-3.jpg",
      bio: "تتولى ملفات الامتثال لنظام حماية البيانات الشخصية وخطط الاستعداد للطرح."
    },
    {
      id: "faisal",
      name: "فيصل عبدالله الحربي",
      role: "محامٍ أول، العقارات",
      focus: "التطوير العقاري",
      years: 9,
      photo: "team-4.jpg",
      bio: "يتولى عقود البيع على الخارطة ونزاعات الملكية في الرياض والمنطقة الشرقية."
    }
  ],

  insights: [
    {
      id: "companies-law-amendment",
      slug: "companies-law-amendment",
      category: "تحليل تنظيمي",
      date: "12 ديسمبر 2026",
      read_minutes: 7,
      title: "تعديلات نظام الشركات: ما يتغيّر على المستثمر الأجنبي",
      excerpt: "قراءة عملية في التعديلات الأخيرة، وأثرها على هيكلة الفروع والمكاتب الإقليمية للشركات الأجنبية.",
      image: "insight-1.jpg"
    },
    {
      id: "arbitration-clause-mistakes",
      slug: "arbitration-clause-mistakes",
      category: "تحكيم",
      date: "28 نوفمبر 2026",
      read_minutes: 5,
      title: "شرط التحكيم في العقود السعودية: خمسة أخطاء متكررة",
      excerpt: "أخطاء في الصياغة تُبطل شرط التحكيم أو تحوّل النزاع إلى القضاء، وكيف تتجنبها في العقد.",
      image: "insight-2.jpg"
    },
    {
      id: "pdpl-90-days",
      slug: "pdpl-90-days",
      category: "امتثال",
      date: "15 نوفمبر 2026",
      read_minutes: 9,
      title: "حماية البيانات الشخصية: خطة امتثال في 90 يوماً",
      excerpt: "خطوات عملية لسجل المعالجة، وسياسة الخصوصية، وآلية التعامل مع طلبات أصحاب البيانات.",
      image: "insight-3.jpg"
    }
  ],

  testimonials: [
    {
      id: "t1",
      quote: "تعاملنا مع المكتب في صفقة استحواذ معقّدة، وكان الفريق واضحاً في كل مرحلة: النطاق، والتكلفة، والمخاطر. أنهينا الصفقة في موعدها دون مفاجآت.",
      author: "تركي العسيري",
      title: "الرئيس التنفيذي، شركة تجزئة",
      rating: 5.0
    },
    {
      id: "t2",
      quote: "رأي قانوني مكتوب ومؤسَّس على أنظمة محدّثة، وصل في يومين. هذا مستوى لا نجده كثيراً في السوق.",
      author: "ريم الشهري",
      title: "مديرة الشؤون القانونية، مجموعة صناعية",
      rating: 4.8
    },
    {
      id: "t3",
      quote: "مثلونا أمام اللجنة العمالية ووصلنا إلى تسوية أفضل مما توقعنا. والتواصل كان مباشراً مع المحامي المسؤول، بلا وسطاء.",
      author: "ماجد القرني",
      title: "مدير الموارد البشرية، شركة مقاولات",
      rating: 4.9
    }
  ],

  branches: [
    {
      id: "riyadh",
      city: "الرياض",
      label: "المقر الرئيسي",
      address: "طريق الملك فهد، برج المملكة، الدور 24، الرياض 12214",
      phone: "011 405 7722",
      hours: "الأحد – الخميس، 8:30 صباحاً – 5:00 مساءً",
      map: "https://maps.google.com/?q=Kingdom+Centre+Riyadh"
    },
    {
      id: "jeddah",
      city: "جدة",
      label: "مكتب جدة",
      address: "شارع الأمير سلطان، مركز التحلية، الدور 9، جدة 23425",
      phone: "012 284 5199",
      hours: "الأحد – الخميس، 9:00 صباحاً – 5:00 مساءً",
      map: "https://maps.google.com/?q=Tahlia+Street+Jeddah"
    },
    {
      id: "dammam",
      city: "الدمام",
      label: "مكتب المنطقة الشرقية",
      address: "طريق الملك سعود، مجمع الأعمال، الدور 5، الدمام 32241",
      phone: "013 834 6200",
      hours: "الأحد – الخميس، 9:00 صباحاً – 4:30 مساءً",
      map: "https://maps.google.com/?q=King+Saud+Road+Dammam"
    }
  ],

  /* Accounts for the demo build. The server version keeps the same addresses
     with bcrypt hashes and issues a signed token instead. */
  users: [
    { id: "usr_admin", name: "إدارة المكتب", email: "admin@aldosari-legal.sa", password: "Admin@2026", role: "admin" },
    { id: "usr_client", name: "خالد المطيري", email: "client@aldosari-legal.sa", password: "Client@2026", role: "client" }
  ],

  /* Two requests already in the pipeline so the admin board and the client
     portal are not empty on first open. */
  consultations: [
    {
      id: "REQ-2026-0114",
      name: "خالد المطيري",
      email: "client@aldosari-legal.sa",
      phone: "055 421 9083",
      area: "arbitration",
      area_title: "التحكيم وفض المنازعات",
      branch: "الرياض",
      message: "لدينا نزاع مع مورّد على دفعة مقدمة، والعقد يحتوي شرط تحكيم. نحتاج رأياً في جدوى التحكيم قبل الجلسة الأولى.",
      status: "قيد المراجعة",
      created_at: "2026-12-15T09:20:00+03:00"
    },
    {
      id: "REQ-2026-0117",
      name: "خالد المطيري",
      email: "client@aldosari-legal.sa",
      phone: "055 421 9083",
      area: "corporate",
      area_title: "الشركات والاستثمار",
      branch: "جدة",
      message: "استفسار عن متطلبات تأسيس فرع لشركة أجنبية في جدة، والمدة المتوقعة لإصدار الترخيص.",
      status: "جديد",
      created_at: "2026-12-17T14:05:00+03:00"
    },
    {
      id: "REQ-2026-0112",
      name: "منى الزهراني",
      email: "mona@example.com",
      phone: "050 118 6644",
      area: "employment",
      area_title: "العمل والتوظيف",
      branch: "الرياض",
      message: "نحتاج مراجعة لوائح العمل الداخلية قبل تحديثها وفق التعديلات الأخيرة.",
      status: "مغلق",
      created_at: "2026-12-11T11:42:00+03:00"
    }
  ]
};
