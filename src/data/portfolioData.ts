import {
  CertificateItem,
  EducationItem,
  Language,
  ProjectItem,
  SkillTierGroup,
} from '../types';

export const contactInfo = {
  name: 'Javohirbek Maxmutov',
  github: 'https://github.com/javohirbek207',
  githubUsername: 'javohirbek207',
  email: 'javohirbekandjam@gmail.com',
  telegram: 'https://t.me/Javohirbek_Maxmutov',
  telegramUsername: '@Javohirbek_Maxmutov',
  domain: 'https://javohirbek.me',
  cvUrl: '/Javohirbek_Maxmutov_CV.pdf',
  locationUz: 'Toshkent, O‘zbekiston',
  locationEn: 'Tashkent, Uzbekistan',
};

// TODO: Replace these constants with your actual repository & certificate URLs
export const CARETRACK_REPO_URL = contactInfo.github;
export const TELEGRAM_BOT_REPO_URL = contactInfo.github;

export const ANTHROPIC_CERT_URL_1 = 'ANTHROPIC_CERT_URL_1';
export const GOOGLE_ADS_CERT_URL_1 = 'GOOGLE_ADS_CERT_URL_1';

export interface PortfolioLocaleContent {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    skipToContent: string;
    logo: string;
    about: string;
    skills: string;
    projects: string;
    education: string;
    contact: string;
    talkBtn: string;
    downloadCv: string;
    switchLangAria: string;
    toggleMenuAria: string;
    homeAria: string;
  };
  hero: {
    badge: string;
    intro: string;
    headlineLine1: string;
    headlineLine2: string;
    positionLine: string;
    description: string;
    btnPrimary: string;
    btnSecondary: string;
    btnCv: string;
    portraitAlt: string;
  };
  about: {
    tag: string;
    title: string;
    description: string;
    details: { label: string; value: string }[];
  };
  skills: {
    tag: string;
    title: string;
    subtitle: string;
    note: string;
    tiers: SkillTierGroup[];
  };
  projects: {
    tag: string;
    title: string;
    subtitle: string;
    contributionLabel: string;
    previewLabel: string;
    viewDemo: string;
    viewCode: string;
    items: ProjectItem[];
  };
  educationSection: {
    tag: string;
    title: string;
    subtitle: string;
    downloadCvBtn: string;
    items: EducationItem[];
    certTag: string;
    certTitle: string;
    certificates: CertificateItem[];
  };
  contact: {
    tag: string;
    title: string;
    subtitle: string;
    directLabel: string;
    copyEmailAria: string;
    copySuccess: string;
    form: {
      title: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      charCountSuffix: string;
      sendBtn: string;
      sending: string;
      successMsg: string;
      sendAnother: string;
      errors: {
        required: string;
        nameLength: string;
        invalidEmail: string;
        messageMin: string;
        messageMax: string;
        rateLimited: string;
        notConfigured: string;
        activationNeeded: string;
        generic: string;
      };
    };
  };
  footer: {
    role: string;
    topBtn: string;
    topAria: string;
    rights: string;
    status: string;
  };
}

export const portfolioContent: Record<Language, PortfolioLocaleContent> = {
  uz: {
    meta: {
      title: 'Javohirbek Maxmutov — Creator va Data Analytics talabasi',
      description:
        'Javohirbek Maxmutov portfoliosi — Creator va Data Analytics talabasi. PDP University Full Stack Development 2-kurs talabasi, Python (Pandas), SQL, Power BI/DAX va veb-dasturlash.',
    },
    nav: {
      skipToContent: 'Asosiy kontentga o‘tish',
      logo: 'Javohirbek Maxmutov.',
      about: 'Men haqimda',
      skills: 'Ko‘nikmalar',
      projects: 'Loyihalar',
      education: 'Ta’lim',
      contact: 'Bog‘lanish',
      talkBtn: 'Bog‘lanish',
      downloadCv: 'CV yuklab olish',
      switchLangAria: 'Tilni almashtirish (UZ / EN)',
      toggleMenuAria: 'Navigatsiya menyusini ochish yoki yopish',
      homeAria: 'Javohirbek Maxmutov — bosh sahifa',
    },
    hero: {
      badge: 'PDP University • 2-kurs talabasi • Toshkent',
      intro: 'Salom, men Javohirbek Maxmutovman',
      headlineLine1: 'Creator',
      headlineLine2: '& Data Analyst',
      positionLine: 'Creator va Data Analytics talabasi',
      description:
        'PDP University’da Full Stack Development yo‘nalishida 2-kursda o‘qiyman. Python, JavaScript hamda ma’lumotlar tahlili (Pandas, SQL, Excel, Power BI/DAX) bo‘yicha amaliy mashg‘ulotlar va o‘quv loyihalari ustida ishlayapman.',
      btnPrimary: 'Loyihalarni ko‘rish',
      btnSecondary: 'Xabar yuborish',
      btnCv: 'CV yuklab olish (PDF)',
      portraitAlt: 'Javohirbek Maxmutov portreti',
    },
    about: {
      tag: 'Men haqimda',
      title: 'O‘rganish, amaliyot va rivojlanish',
      description:
        'Men Javohirbek Maxmutovman, Toshkentdagi PDP University’da Full Stack Development yo‘nalishi 2-kurs talabasiman. Python va JavaScript bo‘yicha amaliy tajribam bor, frontend va backend arxitekturasi bo‘yicha bilimlarim esa o‘qish jarayonida shakllanmoqda. Shu bilan birga Data Analytics yo‘nalishida Python (Pandas), SQL, Excel va Power BI/DAX (supermarket_sales datasetida amaliyot) bilan ishlab kelmoqdaman.',
      details: [
        { label: 'Pozitsiya', value: 'Creator va Data Analytics talabasi' },
        { label: 'Ta’lim', value: 'PDP University — Full Stack Development, 2-kurs' },
        { label: 'Amaliyot dataseti', value: 'supermarket_sales (Pandas, Excel, Power BI / DAX)' },
        { label: 'Joylashuv', value: 'Toshkent, O‘zbekiston • Stajirovka / o‘quv loyihalarga ochiq' },
      ],
    },
    skills: {
      tag: 'Ko‘nikmalar',
      title: 'Texnologiyalar va tajriba',
      subtitle: 'Texnologiyalar amaliyotda qanchalik qo‘llaganim bo‘yicha guruhlangan.',
      note: 'Eslatma: Frontend, backend va ma’lumotlar tahlili bo‘yicha chuqurlashish davom etmoqda.',
      tiers: [
        {
          level: 'good',
          title: 'Yaxshi bilaman',
          subtitle: 'Asosiy mantiq va amaliy vazifalarda ishonchli qo‘llay oladigan tillar.',
          skills: [
            {
              name: 'Python',
              description: 'Asosiy sintaksis, skriptlar yozish va fayl/ma’lumotlar bilan ishlash.',
            },
            {
              name: 'JavaScript',
              description: 'DOM bilan ishlash, funksiyalar, API so‘rovlari va asosiy veb-mantiq.',
            },
            {
              name: 'HTML & CSS / Tailwind CSS',
              description: 'Semantik sahifalar va mobilga mos (responsive) maketlar tuzish.',
            },
          ],
        },
        {
          level: 'practiced',
          title: 'Amaliyotda ishlatganman',
          subtitle: 'O‘quv loyihalari va datasetlar ustida sinab ko‘rgan texnologiyalarim.',
          skills: [
            {
              name: 'Python (Pandas) & Excel',
              description: 'supermarket_sales datasetini tozalash, jadvallar va asosiy agregatsiyalar.',
            },
            {
              name: 'SQL & PostgreSQL',
              description: 'Jadvallar yaratish, SELECT/JOIN so‘rovlar (o‘quv loyihalari doirasida).',
            },
            {
              name: 'React & TypeScript',
              description: 'Komponentlar va UI holatlarini qurish (o‘rganish davom etmoqda).',
            },
            {
              name: 'Node.js & Express.js',
              description: 'Oddiy REST API marshrutlari va server mantiqini yozish amaliyoti.',
            },
            {
              name: 'Telegram Bot API',
              description: 'Node.js orqali buyruqlar va tugmalar bilan bot yozish tajribasi.',
            },
          ],
        },
        {
          level: 'learning',
          title: 'O‘rganmoqdaman',
          subtitle: 'Hozir universitetda va mustaqil ravishda chuqurlashtirayotgan yo‘nalishlarim.',
          skills: [
            {
              name: 'Power BI & DAX',
              description: 'supermarket_sales asosida interaktiv dashboardlar va DAX o‘lchovlari.',
            },
            {
              name: 'Backend arxitekturasi va xavfsizlik',
              description: 'Validatsiya, autentifikatsiya, rate limit va xavfsiz API qurish.',
            },
            {
              name: 'Data Analytics metodlari',
              description: 'Metrikalarni to‘g‘ri talqin qilish va biznes xulosalari tayyorlash.',
            },
          ],
        },
      ],
    },
    projects: {
      tag: 'Portfolio',
      title: 'O‘quv va amaliy loyihalar',
      subtitle: 'O‘qish davomida qilgan loyihalarim va har biridagi hissam.',
      contributionLabel: 'Men bajargan qism:',
      previewLabel: 'Loyiha tuzilmasi / Ko‘rinishi',
      viewDemo: 'Jonli demo',
      viewCode: 'Kodni ko‘rish',
      items: [
        {
          id: 'focusai',
          title: 'FocusAI',
          category: 'Veb-prototip (Base44)',
          categoryKey: 'ai',
          tagline: 'Talabalar uchun o‘qish jarayonini rejalashtirish prototipi',
          description:
            'Talabalarning kunlik o‘quv rejasi va vazifalarini tartibga solishga mo‘ljallangan veb-ilova prototipi. Jonli demo Base44 platformasida yaratilgan.',
          myContribution:
            'Base44’da ilovaning sahifa tuzilmasi, rejalashtirish mantiqi va foydalanuvchi oqimini (UI/UX flow) loyihaladim.',
          stackNote:
            'Izoh: Ilova Base44 veb-platformasida prototip sifatida yaratilgan (alohida Python backend emas).',
          technologies: ['Base44', 'Web Prototype', 'UI/UX Flow'],
          repoUrl: undefined,
          readmeStatus: 'Base44’da yaratilgan — alohida GitHub repo keyin yuklanadi',
          demoUrl: 'https://prophetic-focus-ai-flow.base44.app/',
          isDemoAvailable: true,
          previewHighlights: [
            'O‘quv vazifalarini kiritish va ustuvorlik belgilash',
            'Kunlik fokus sessiyalari oqimi',
            'Base44’da joylashtirilgan ishchi UI prototip',
          ],
        },
        {
          id: 'caretrack',
          title: 'CareTrack Clinic MRMS',
          category: 'O‘quv Full-Stack loyiha',
          categoryKey: 'fullstack',
          tagline: 'Klinikalar uchun bemorlar va qabullarni boshqarish o‘quv tizimi',
          description:
            'Bemorlar ro‘yxati, shifokorlar qabul jadvali va tibbiy yozuvlarni saqlash uchun yozilayotgan o‘quv veb-loyihasi.',
          myContribution:
            'PostgreSQL jadvallari (bemorlar/qabullar) tuzilmasini va Express.js orqali asosiy CRUD API endpointlarini yozdim.',
          stackNote: 'Lokal o‘quv loyihasi — jonli serverga joylanmagan, kod GitHub’ga tayyorlanmoqda.',
          technologies: ['JavaScript', 'Node.js', 'Express.js', 'PostgreSQL'],
          repoUrl: CARETRACK_REPO_URL || contactInfo.github,
          readmeStatus: 'Alohida repo va README havolasi tez orada qo‘shiladi',
          demoUrl: undefined,
          isDemoAvailable: false,
          previewHighlights: [
            'Bemorlar va shifokorlar jadvali modeli (PostgreSQL)',
            'Qabul yaratish / tahrirlash REST marshrutlari',
            'Talabalik amaliyoti doirasidagi backend mashqi',
          ],
        },
        {
          id: 'telegram-bot',
          title: 'Telegram Bot',
          category: 'Backend & Avtomatlashtirish',
          categoryKey: 'bot',
          tagline: 'Node.js va Telegram Bot API asosidagi amaliy bot',
          description:
            'Foydalanuvchi buyruqlarini qayta ishlash, inline tugmalar va oddiy javob oqimlarini sinab ko‘rish uchun yozilgan bot loyihasi.',
          myContribution:
            'Buyruqlar marshrutizatsiyasi, inline klaviatura tugmalari va Telegram Bot API so‘rovlarini o‘zim yozdim.',
          stackNote: 'Amaliyot loyihasi — repo havolasi va README hujjati qo‘shilishi kutilmoqda.',
          technologies: ['Node.js', 'JavaScript', 'Telegram Bot API'],
          repoUrl: TELEGRAM_BOT_REPO_URL || contactInfo.github,
          readmeStatus: 'Alohida repo va README havolasi tez orada qo‘shiladi',
          demoUrl: undefined,
          isDemoAvailable: false,
          previewHighlights: [
            '/start va menyu komandalarini boshqarish',
            'Inline tugmalar va callback javoblar',
            'Node.js orqali API bilan ishlash amaliyoti',
          ],
        },
        {
          id: 'creator-ai-video',
          title: 'Creator AI Video',
          category: 'AI Video Kontent (Telegram)',
          categoryKey: 'content',
          tagline: 'AI Video Kontent (Telegram)',
          description:
            'Telegram kanalimda e’lon qilinadigan sun’iy intellekt yordamida yaratilgan qisqa video kontent.',
          // TODO: edit contribution text
          myContribution:
            'Telegram kanali uchun qisqa AI video kontent yaratish va joylash.',
          technologies: ['AI Video', 'Content Creation', 'Telegram'],
          repoUrl: undefined,
          readmeStatus: 'Telegram: @NEW_GOAT',
          demoUrl: 'https://t.me/NEW_GOAT',
          demoLabel: 'Telegram @NEW_GOAT',
          isDemoAvailable: true,
          previewHighlights: [
            'Qisqa AI video formati',
            'Telegramda joylanadi (@NEW_GOAT)',
            'Davomiy kontent turkumi',
          ],
        },
      ],
    },
    educationSection: {
      tag: 'Ta’lim va Sertifikatlar',
      title: 'Ta’lim',
      subtitle: 'Hozirgi universitet ta’limim va o‘qish jarayonim.',
      downloadCvBtn: 'CV yuklab olish (PDF)',
      items: [
        {
          institution: 'PDP University',
          degree: 'Full Stack Development yo‘nalishi',
          year: '2-kurs talabasi',
          location: 'Toshkent, O‘zbekiston',
          focus:
            'Veb-dasturlash asoslari, ma’lumotlar bazalari va amaliy loyihalar orqali bosqichma-bosqich full-stack bilimlarni egallash.',
          highlights: [
            'Python & JavaScript asoslari',
            'HTML/CSS, React va Node.js bo‘yicha amaliy mashg‘ulotlar',
            'SQL / PostgreSQL va ma’lumotlar tahlili bilan parallel shug‘ullanish',
          ],
        },
      ],
      certTag: 'Sertifikatlar',
      certTitle: 'Qo‘shimcha kurslar va sertifikatlar',
      certificates: [
        {
          issuer: 'Anthropic',
          title: 'Anthropic sertifikatlari (bir nechta)',
          description:
            'Claude va sun’iy intellekt vositalaridan amaliy foydalanish hamda prompt yozish asoslari bo‘yicha yakunlangan kurs sertifikatlari.',
          credentials: [
            { label: 'Sertifikatni ko‘rish', url: ANTHROPIC_CERT_URL_1 },
          ],
        },
        {
          issuer: 'Google',
          title: 'Google Ads sertifikatlari (bir nechta)',
          description:
            'Raqamli reklama, kampaniyalarni sozlash va reklama ko‘rsatkichlarini tahlil qilish bo‘yicha olingan sertifikatlar.',
          credentials: [
            { label: 'Sertifikatni ko‘rish', url: GOOGLE_ADS_CERT_URL_1 },
          ],
        },
      ],
    },
    contact: {
      tag: 'Aloqa',
      title: 'Bog‘lanish',
      subtitle: 'Stajirovka, o‘quv hamkorlik yoki loyiha bo‘yicha xabar qoldiring.',
      directLabel: 'To‘g‘ridan-to‘g‘ri aloqa',
      copyEmailAria: 'Elektron pochtani nusxalash',
      copySuccess: 'Nusxalandi!',
      form: {
        title: 'Xabar yuborish',
        nameLabel: 'Ismingiz',
        namePlaceholder: 'Masalan, Ali Valiyev',
        emailLabel: 'Email',
        emailPlaceholder: 'ism@misol.uz',
        messageLabel: 'Xabar',
        messagePlaceholder: 'Xabaringizni yozing (kamida 10 ta belgi)...',
        charCountSuffix: 'belgi',
        sendBtn: 'Yuborish',
        sending: 'Yuborilmoqda...',
        successMsg: 'Rahmat! Xabaringiz elektron pochta (javohirbekandjam@gmail.com) orqali yuborildi.',
        sendAnother: 'Yana xabar yuborish',
        errors: {
          required: 'Iltimos, ism, email va xabar maydonlarini to‘ldiring.',
          nameLength: 'Ism 2 tadan 80 tagacha belgidan iborat bo‘lishi kerak.',
          invalidEmail: 'Iltimos, to‘g‘ri elektron pochta manzilini kiriting.',
          messageMin: 'Xabar matni kamida 10 ta belgidan iborat bo‘lishi kerak.',
          messageMax: 'Xabar matni 1000 ta belgidan oshmasligi kerak.',
          rateLimited: 'Juda ko‘p so‘rov yuborildi. Iltimos, biroz kutib qayta urinib ko‘ring.',
          notConfigured:
            'Serverda email/Telegram sozlamalari yoqilmagan. Iltimos, to‘g‘ridan-to‘g‘ri Telegram yoki Email orqali bog‘laning.',
          activationNeeded:
            'FormSubmit tasdiqlash xati javohirbekandjam@gmail.com ga yuborildi — iltimos bir marta tasdiqlang.',
          generic:
            'Xabar yuborishda xatolik yuz berdi. Iltimos, to‘g‘ridan-to‘g‘ri Telegram yoki Email orqali yozing.',
        },
      },
    },
    footer: {
      role: 'Creator va Data Analytics talabasi',
      topBtn: 'Yuqoriga',
      topAria: 'Sahifa yuqorisiga qaytish',
      rights: 'Barcha huquqlar himoyalangan.',
      status: 'Stajirovka va o‘quv loyihalar uchun ochiq',
    },
  },
  en: {
    meta: {
      title: 'Javohirbek Maxmutov — Creator & Data Analytics Student',
      description:
        'Portfolio of Javohirbek Maxmutov — Creator & Data Analytics Student. 2nd-year Full Stack Development student at PDP University practicing Python (Pandas), SQL, Excel, Power BI/DAX, and web development.',
    },
    nav: {
      skipToContent: 'Skip to main content',
      logo: 'Javohirbek Maxmutov.',
      about: 'About',
      skills: 'Skills',
      projects: 'Projects',
      education: 'Education',
      contact: 'Contact',
      talkBtn: "Let's talk",
      downloadCv: 'Download CV',
      switchLangAria: 'Switch language (UZ / EN)',
      toggleMenuAria: 'Toggle navigation menu',
      homeAria: 'Javohirbek Maxmutov homepage',
    },
    hero: {
      badge: 'PDP University • 2nd-Year Student • Tashkent',
      intro: "Hi, I'm Javohirbek Maxmutov",
      headlineLine1: 'Creator',
      headlineLine2: '& Data Analyst',
      positionLine: 'Creator & Data Analytics Student',
      description:
        '2nd-year Full Stack Development student at PDP University. I have practical experience with Python and JavaScript while continuing to learn frontend and backend development, alongside Data Analytics with Pandas, SQL, Excel, and Power BI/DAX.',
      btnPrimary: 'View Projects',
      btnSecondary: 'Send a Message',
      btnCv: 'Download CV (PDF)',
      portraitAlt: 'Portrait of Javohirbek Maxmutov',
    },
    about: {
      tag: 'About',
      title: 'Learning, practice, and steady growth',
      description:
        'I am Javohirbek Maxmutov, a 2nd-year Full Stack Development student at PDP University in Tashkent, Uzbekistan. I have hands-on practice with Python, JavaScript, and web fundamentals, while my frontend and backend skills are still developing as part of my studies. On the Data Analytics path, I am building practical skills with Python (Pandas), SQL, Excel, and Power BI/DAX using datasets like supermarket_sales.',
      details: [
        { label: 'Position', value: 'Creator & Data Analytics Student' },
        { label: 'Education', value: 'PDP University — Full Stack Development, 2nd Year' },
        { label: 'Practice Dataset', value: 'supermarket_sales (Pandas, Excel, Power BI / DAX)' },
        { label: 'Location', value: 'Tashkent, Uzbekistan • Open to internships & study projects' },
      ],
    },
    skills: {
      tag: 'Skills',
      title: 'Tech Stack & Experience',
      subtitle: 'Technologies grouped by how much I have used them.',
      note: 'Note: Actively learning deeper frontend, backend, and analytical practices at university and through datasets.',
      tiers: [
        {
          level: 'good',
          title: 'Solid Foundation',
          subtitle: 'Core languages and fundamentals I feel comfortable using in tasks.',
          skills: [
            {
              name: 'Python',
              description: 'Core syntax, scripts, and working with structured files.',
            },
            {
              name: 'JavaScript',
              description: 'Core language logic, DOM updates, and async requests.',
            },
            {
              name: 'HTML & CSS / Tailwind CSS',
              description: 'Semantic layouts and clean responsive styling.',
            },
          ],
        },
        {
          level: 'practiced',
          title: 'Used in Practice',
          subtitle: 'Tools I have applied in study projects and dataset exercises.',
          skills: [
            {
              name: 'Python (Pandas) & Excel',
              description: 'Data cleaning, grouping, and summaries on the supermarket_sales dataset.',
            },
            {
              name: 'SQL & PostgreSQL',
              description: 'Creating tables and writing SELECT/JOIN queries in study projects.',
            },
            {
              name: 'React & TypeScript',
              description: 'Building UI components and state management (still learning).',
            },
            {
              name: 'Node.js & Express.js',
              description: 'Practicing simple REST API routes and basic server handlers.',
            },
            {
              name: 'Telegram Bot API',
              description: 'Practice building bots with commands and inline buttons in Node.js.',
            },
          ],
        },
        {
          level: 'learning',
          title: 'Currently Learning',
          subtitle: 'Areas I am actively studying and strengthening right now.',
          skills: [
            {
              name: 'Power BI & DAX',
              description: 'Building dashboards and DAX measures with supermarket_sales practice data.',
            },
            {
              name: 'Backend Architecture & Security',
              description: 'Input validation, authentication, rate limiting, and safer APIs.',
            },
            {
              name: 'Applied Data Analytics',
              description: 'Turning exploratory analysis into clear, practical business takeaways.',
            },
          ],
        },
      ],
    },
    projects: {
      tag: 'Portfolio',
      title: 'Study & Practice Projects',
      subtitle: 'Projects I built while studying, with my part in each.',
      contributionLabel: 'My contribution:',
      previewLabel: 'Project Overview / Structure',
      viewDemo: 'Live Demo',
      viewCode: 'View Code',
      items: [
        {
          id: 'focusai',
          title: 'FocusAI',
          category: 'Web Prototype (Base44)',
          categoryKey: 'ai',
          tagline: 'Study planning workflow prototype for students',
          description:
            'A web prototype designed to help students organize study schedules and priorities. The live demo is built and hosted on the Base44 platform.',
          myContribution:
            'Designed the study-planning screen layout, task structure, and user flow inside Base44.',
          stackNote:
            'Note: Built and hosted on Base44 as an interactive web prototype (not a separate Python backend).',
          technologies: ['Base44', 'Web Prototype', 'UI/UX Flow'],
          repoUrl: undefined,
          readmeStatus: 'Built on Base44 — dedicated GitHub repository to be added later',
          demoUrl: 'https://prophetic-focus-ai-flow.base44.app/',
          isDemoAvailable: true,
          previewHighlights: [
            'Task input & study priority structure',
            'Focused session workflow UI',
            'Live interactive prototype on base44.app',
          ],
        },
        {
          id: 'caretrack',
          title: 'CareTrack Clinic MRMS',
          category: 'Full-Stack Study Project',
          categoryKey: 'fullstack',
          tagline: 'Medical records and clinic appointment study web app',
          description:
            'A student web project built to practice managing patient lists, doctor schedules, and appointment records.',
          myContribution:
            'Created PostgreSQL table schemas (patients & appointments) and wrote basic Express.js CRUD API routes.',
          stackNote: 'Local study project — not deployed publicly; dedicated repository is being prepared.',
          technologies: ['JavaScript', 'Node.js', 'Express.js', 'PostgreSQL'],
          repoUrl: CARETRACK_REPO_URL || contactInfo.github,
          readmeStatus: 'Dedicated repository & README link coming soon',
          demoUrl: undefined,
          isDemoAvailable: false,
          previewHighlights: [
            'Patients & appointments schema in PostgreSQL',
            'Express.js REST endpoints for CRUD practice',
            'Backend & relational database learning exercise',
          ],
        },
        {
          id: 'telegram-bot',
          title: 'Telegram Bot',
          category: 'Backend & Automation',
          categoryKey: 'bot',
          tagline: 'Practical Node.js bot using the Telegram Bot API',
          description:
            'A practice bot created to handle user commands, interactive inline keyboards, and API request flows.',
          myContribution:
            'Implemented command handlers, inline keyboard callbacks, and Telegram Bot API integration.',
          stackNote: 'Practice project — dedicated repository link and README are being organized.',
          technologies: ['Node.js', 'JavaScript', 'Telegram Bot API'],
          repoUrl: TELEGRAM_BOT_REPO_URL || contactInfo.github,
          readmeStatus: 'Dedicated repository & README link coming soon',
          demoUrl: undefined,
          isDemoAvailable: false,
          previewHighlights: [
            '/start & menu command routing',
            'Inline keyboard interactions',
            'Node.js API request handling practice',
          ],
        },
        {
          id: 'creator-ai-video',
          title: 'Creator AI Video',
          category: 'AI Video Content (Telegram)',
          categoryKey: 'content',
          tagline: 'AI Video Content (Telegram)',
          description:
            'AI-generated short video content published on my Telegram channel.',
          // TODO: edit contribution text
          myContribution:
            'Creating and publishing short AI video content for the Telegram channel.',
          technologies: ['AI Video', 'Content Creation', 'Telegram'],
          repoUrl: undefined,
          readmeStatus: 'Telegram: @NEW_GOAT',
          demoUrl: 'https://t.me/NEW_GOAT',
          demoLabel: 'Telegram @NEW_GOAT',
          isDemoAvailable: true,
          previewHighlights: [
            'Short-form AI video format',
            'Published on Telegram (@NEW_GOAT)',
            'Ongoing content series',
          ],
        },
      ],
    },
    educationSection: {
      tag: 'Education & Certificates',
      title: 'Education',
      subtitle: 'My current university program and ongoing coursework.',
      downloadCvBtn: 'Download CV (PDF)',
      items: [
        {
          institution: 'PDP University',
          degree: 'Full Stack Development',
          year: '2nd-Year Student',
          location: 'Tashkent, Uzbekistan',
          focus:
            'Learning full-stack software development fundamentals, relational databases, and practical web architecture step by step.',
          highlights: [
            'Core programming with Python & JavaScript',
            'Hands-on coursework in HTML/CSS, React, and Node.js',
            'Parallel self-study in SQL, PostgreSQL, Pandas, and Power BI/DAX',
          ],
        },
      ],
      certTag: 'Certificates',
      certTitle: 'Courses & Certificates',
      certificates: [
        {
          issuer: 'Anthropic',
          title: 'Anthropic Certificates (Multiple)',
          description:
            'Completed courses covering practical use of Claude, AI workflows, and prompt engineering fundamentals.',
          credentials: [
            { label: 'View credential', url: ANTHROPIC_CERT_URL_1 },
          ],
        },
        {
          issuer: 'Google',
          title: 'Google Ads Certificates (Multiple)',
          description:
            'Completed training covering digital advertising fundamentals, campaign setup, and performance metrics.',
          credentials: [
            { label: 'View credential', url: GOOGLE_ADS_CERT_URL_1 },
          ],
        },
      ],
    },
    contact: {
      tag: 'Contact',
      title: 'Get in Touch',
      subtitle: 'Reach out for internships, study collaborations, or questions.',
      directLabel: 'Direct Channels',
      copyEmailAria: 'Copy email address',
      copySuccess: 'Copied!',
      form: {
        title: 'Send a message',
        nameLabel: 'Your Name',
        namePlaceholder: 'e.g. Ali Valiyev',
        emailLabel: 'Email Address',
        emailPlaceholder: 'name@example.com',
        messageLabel: 'Message',
        messagePlaceholder: 'Write your message (at least 10 characters)...',
        charCountSuffix: 'chars',
        sendBtn: 'Send Message',
        sending: 'Sending...',
        successMsg: 'Thank you! Your message has been sent to javohirbekandjam@gmail.com.',
        sendAnother: 'Send another message',
        errors: {
          required: 'Please fill out your name, email, and message.',
          nameLength: 'Name must be between 2 and 80 characters.',
          invalidEmail: 'Please enter a valid email address.',
          messageMin: 'Message must be at least 10 characters long.',
          messageMax: 'Message cannot exceed 1000 characters.',
          rateLimited: 'Too many requests sent. Please wait a bit and try again.',
          notConfigured:
            'Contact delivery is not configured yet. Please reach out directly via Telegram or Email.',
          activationNeeded:
            'FormSubmit confirmation email was sent to javohirbekandjam@gmail.com — please activate it once.',
          generic: 'Failed to send message. Please contact directly via Telegram or Email.',
        },
      },
    },
    footer: {
      role: 'Creator & Data Analytics Student',
      topBtn: 'Top',
      topAria: 'Scroll back to top',
      rights: 'All rights reserved.',
      status: 'Open to internships & study projects',
    },
  },
};
