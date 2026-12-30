// Failsafe preloader state
let isPreloaderDismissed = false;

function dismissPreloader() {
  if (isPreloaderDismissed) return;
  isPreloaderDismissed = true;
  const preloader = document.getElementById('preloader');
  if (preloader) {
    preloader.classList.add('fade-out');
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 750);
  }
  document.body.classList.remove('no-scroll');
}

function initPreloader() {
  const preloader = document.getElementById('preloader');
  const counterEl = document.getElementById('preloader-counter-val');
  const fillEl = document.getElementById('preloader-progress-fill');

  if (!preloader) {
    document.body.classList.remove('no-scroll');
    return;
  }

  preloader.addEventListener('click', dismissPreloader);
  window.addEventListener('keydown', dismissPreloader, { once: true });

  const safetyTimer = setTimeout(() => {
    if (counterEl) counterEl.textContent = '100';
    if (fillEl) fillEl.style.width = '100%';
    dismissPreloader();
  }, 1450);

  if (!counterEl) {
    dismissPreloader();
    return;
  }

  let start = null;
  const duration = 950;

  function step(timestamp) {
    if (isPreloaderDismissed) return;
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const easeOutVal = 1 - Math.pow(1 - progress, 3);
    const count = Math.round(easeOutVal * 100);
    counterEl.textContent = count;
    if (fillEl) fillEl.style.width = `${count}%`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      clearTimeout(safetyTimer);
      setTimeout(dismissPreloader, 100);
    }
  }

  requestAnimationFrame(step);
}

function initApp() {
  initPreloader();
  initLiveClock();
  initHeaderAndScrollProgress();
  initMobileNav();
  initScrollReveal();
  initSpotlightHover();
  initProjectFilters();
  initModals();
  initCopyChips();
  initContactForm();
  initScrollSpy();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

/* ==========================================================================
   Toast Utility
   ========================================================================== */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('studio-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/* ==========================================================================
   Real-Time Studio Clock (IST Mumbai)
   ========================================================================== */
function initLiveClock() {
  const clockEl = document.getElementById('live-clock');
  if (!clockEl) return;

  function tick() {
    const now = new Date();
    const options = {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    };
    const timeString = new Intl.DateTimeFormat('en-GB', options).format(now);
    clockEl.textContent = `${timeString} IST`;
  }

  tick();
  setInterval(tick, 1000);
}

/* ==========================================================================
   Header Scrolled State & Top Scroll Progress Bar
   ========================================================================== */
function initHeaderAndScrollProgress() {
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 36);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min((scrollY / docHeight) * 100, 100) : 0;
      progressBar.style.width = `${pct}%`;
    }
  }

  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });
}

/* ==========================================================================
   Mobile Navigation Drawer
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const closeBtn = document.getElementById('mobile-drawer-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !drawer) return;

  function openDrawer() {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function closeDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  mobileLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });
}

/* ==========================================================================
   Scroll-Triggered Reveal Animations
   ========================================================================== */
function initScrollReveal() {
  const targets = Array.from(document.querySelectorAll('.reveal-on-scroll'));
  if (!targets.length) return;

  function revealVisible() {
    const cutoff = window.innerHeight + 120;
    targets.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < cutoff) {
          el.classList.add('is-visible');
        }
      }
    });
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '120px 0px 120px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
  window.addEventListener('scroll', revealVisible, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisible, 60));
  revealVisible();
}

/* ==========================================================================
   Mouse-Tracking Card Spotlight Glow
   ========================================================================== */
function initSpotlightHover() {
  const cards = document.querySelectorAll('.spotlight-hover');
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    });
  });
}

/* ==========================================================================
   Projects Category Filter Tabs
   ========================================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filterVal === 'all' || category === filterVal) {
          card.style.display = 'flex';
          card.style.animation = 'cardFadeIn 0.42s cubic-bezier(0.16, 1, 0.3, 1) forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   Interactive Project & Bio Modals
   ========================================================================== */
const projectData = {
  rajputregiment: {
    title: "RAJPUT REGIMENT",
    category: "Upcoming Feature Film • Military Drama",
    poster: "images/rajput%20regiment.jpeg",
    logline: "An emotionally powerful fictional military drama exploring the bond of duty, honour, and unconditional love between a father and son serving in the Indian Army.",
    synopsis: "RAJPUT REGIMENT is an emotionally powerful fictional military drama that explores the bond between a father and son, both portrayed as serving in the Indian Army. Set against the backdrop of military discipline, courage, sacrifice and patriotism, the film tells a compelling story of duty, family, honour and unconditional love. Through an inspiring journey of truth and determination, it highlights the human emotions behind a soldier's uniform.",
    meta: {
      "Genre": "Fictional Military Drama",
      "Produced By": "Faizuddin Siddiqui",
      "Presented By": "Side Hero Entertainment Pvt. Ltd.",
      "Status": "Upcoming Production"
    }
  },
  kaliyamardan: {
    title: "KALIYA MARDAN",
    category: "Upcoming Feature Film",
    poster: "images/kaliya_mardan.jpeg",
    logline: "An upcoming theatrical project created by Faizuddin Siddiqui and presented by Side Hero Entertainment.",
    synopsis: "KALIYA MARDAN is an upcoming Side Hero Entertainment production created by Faizuddin Siddiqui.",
    meta: {
      "Created By": "Faizuddin Siddiqui",
      "Presented By": "Side Hero Entertainment",
      "Status": "Upcoming Production"
    }
  },
  kadamtaal: {
    title: "KADAM TAAL",
    category: "Upcoming Feature Film",
    poster: "images/kadam_taal.jpg",
    logline: "An upcoming Side Hero Entertainment production created by Faizuddin Siddiqui.",
    synopsis: "KADAM TAAL is an upcoming Side Hero Entertainment production created by Faizuddin Siddiqui.",
    meta: {
      "Created By": "Faizuddin Siddiqui",
      "Presented By": "Side Hero Entertainment",
      "Status": "Upcoming Production"
    }
  },
  bangkokmehanuman: {
    title: "BANGKOK ME HANUMAN",
    category: "Upcoming Feature Film",
    poster: "images/bangkok_me_hanuman.jpeg",
    logline: "An upcoming action-drama created by Faizuddin Siddiqui and presented by Side Hero Entertainment.",
    synopsis: "BANGKOK ME HANUMAN is an upcoming Side Hero Entertainment production created by Faizuddin Siddiqui.",
    meta: {
      "Created By": "Faizuddin Siddiqui",
      "Presented By": "Side Hero Entertainment",
      "Status": "Upcoming Production"
    }
  },
  farar: {
    title: "THE GREAT ESCAPE FARAAR",
    category: "Upcoming Feature Film",
    poster: "images/faraar.jpg",
    logline: "An upcoming Side Hero Entertainment feature film starring Nawazuddin Siddiqui.",
    synopsis: "The Great Escape Faraar (Farar) is an upcoming Side Hero Entertainment production featuring Nawazuddin Siddiqui.",
    meta: {
      "Cast": "Nawazuddin Siddiqui",
      "Presented By": "Side Hero Entertainment",
      "IMDb": "tt38735977",
      "Status": "Upcoming Production"
    }
  },
  golkabaddi: {
    title: "GOL KABADDI",
    category: "Upcoming Feature Film • Romantic Thriller",
    poster: "images/gol_kabaddi.jpeg",
    logline: "A romantic thriller movie by Faizuddin Siddiqui, presented by Side Hero Entertainment.",
    synopsis: "GOL KABADDI is an upcoming romantic thriller feature film by Faizuddin Siddiqui under Side Hero Entertainment.",
    meta: {
      "Genre": "Romantic Thriller",
      "By": "Faizuddin Siddiqui",
      "Presented By": "Side Hero Entertainment",
      "Status": "Upcoming Production"
    }
  },
  shantivahan: {
    title: "SHANTI VAHAN",
    category: "Upcoming Feature Film",
    poster: "images/shanti_vahan.jpeg",
    logline: "Goli Se Goli Tak Ka Safar — concept by Faizuddin Siddiqui, presented by Side Hero Entertainment.",
    synopsis: "SHANTI VAHAN (Goli Se Goli Tak Ka Safar) is an upcoming Side Hero Entertainment presentation, concept by Faizuddin Siddiqui.",
    meta: {
      "Tagline": "Goli Se Goli Tak Ka Safar",
      "Concept By": "Faizuddin Siddiqui",
      "Presented By": "Side Hero Entertainment",
      "Status": "Upcoming Production"
    }
  },
  naqaab: {
    title: "Naqaab",
    category: "Live Comedy-Thriller • Stage Play",
    poster: "images/NAQAAB POSTER_CLEAN.png",
    logline: "A live comedy-thriller stage experience starring Nawazuddin Siddiqui, blending drama, suspense, and humor.",
    synopsis: "Naqaab is a Hindi and Urdu theatrical production marking Nawazuddin Siddiqui's return to stage acting after 25 years. Siddiqui performs multiple characters alongside Shora Siddiqui and Shri Deshpande. The stage play toured the USA from mid-July through August 1, 2026, with stops including Chicago/Naperville, Hempstead, Stafford/Houston, Dallas, and San Jose.",
    meta: {
      "Lead Performer": "Nawazuddin Siddiqui",
      "Cast": "Nawazuddin Siddiqui, Shora Siddiqui, Shri Deshpande",
      "Format": "Live Theatre • Comedy-Thriller",
      "Languages": "Hindi & Urdu",
      "USA Tour": "July-August 2026",
      "Tour Stops": "Chicago, New York, Houston, Dallas, San Jose"
    }
  },
  section108: {
    title: "Section 108",
    category: "Thriller / Feature Film",
    poster: "images/section108_thumb.jpg",
    logline: "A high-stakes investigative thriller delving into financial deception, corporate disappearance, and clandestine judicial loopholes.",
    synopsis: "Section 108 presents an intense investigative narrative led by Nawazuddin Siddiqui and Regina Cassandra. When a high-profile case involving sudden disappearances and corporate insurance scams unravels, an unconventional investigator pieces together clues that defy legal statutes.",
    meta: {
      "Director": "Rasikh Khan",
      "Producers": "Cinemawala & Side Hero Entertainment",
      "Starring": "Nawazuddin Siddiqui, Regina Cassandra",
      "Genre": "Investigative Thriller",
      "Status": "Theatrical Release"
    }
  },
  arthi: {
    title: "Arthi",
    category: "Acclaimed Debut Feature",
    poster: "images/arthi_poster.jpg",
    logline: "A soul-stirring drama unravelling human fragility, deep-seated family expectations, and the silence between spoken words.",
    synopsis: "Penned and created by Faizuddin Siddiqui and directed by Utkarsh Kakaria, Arthi earned critical acclaim across national and international film festivals. The story captures raw human relationships with empathy, authentic pacing, and unflinching realism.",
    meta: {
      "Director": "Utkarsh Kakaria",
      "Created By": "Faizuddin Siddiqui",
      "Producer": "Side Hero Entertainment Pvt. Ltd.",
      "Accolades": "Official Festival Selections & Critical Acclaim",
      "Genre": "Human Drama"
    }
  },
  adhurakhvaab: {
    title: "Adhura Khvaab",
    category: "Feature Film",
    poster: "images/adhura_poster.jpg",
    logline: "An evocative story of unfulfilled ambitions, heartbreaks, and quiet resilience in an unforgiving urban world.",
    synopsis: "Created by Faizuddin Siddiqui and directed by Shadab Khan, Adhura Khvaab explores the contrast between youthful romanticism and the bitter compromises of adult survival. Starring Sonia Sharma and Ali Merchant, it was showcased at prestigious film festivals in India and abroad.",
    meta: {
      "Director": "Shadab Khan",
      "Created By": "Faizuddin Siddiqui",
      "Producer": "Side Hero Entertainment Pvt. Ltd.",
      "Starring": "Sonia Sharma & Ali Merchant",
      "Genre": "Drama / Romance"
    }
  },
  costao: {
    title: "COSTAO",
    category: "Crime Drama / Feature Film",
    poster: "images/costao.jpg",
    logline: "A gritty, atmospheric descent into the corridors of power, unspoken codes, and inevitable reckonings.",
    synopsis: "A collaboration between Bhanushali Studios, Side Hero Entertainment, and Bombay Fables. Starring Nawazuddin Siddiqui and Priya Bapat, COSTAO combines sharp cinematic storytelling with a powerful ensemble cast under the visionary direction of Sejal Shah and Bhavesh Mandalia.",
    meta: {
      "Directors": "Sejal Shah & Bhavesh Mandalia",
      "Producers": "Bhanushali Studios, Side Hero Entertainment, Bombay Fables",
      "Starring": "Nawazuddin Siddiqui & Priya Bapat",
      "Platform": "ZEE5 Original Film"
    }
  },
  mainactor: {
    title: "Main Actor Nahi Hu",
    category: "Meta-Cinema / Drama",
    poster: "images/main_actor.jpg",
    logline: "A reflective deconstruction of fame, artistic integrity, and the blurred boundaries between reel and real life.",
    synopsis: "Directed by acclaimed filmmaker Aditya Kripalani, Main Actor Nahi Hu stars Nawazuddin Siddiqui and Chitrangda Chakraborty. The film offers an intimate, piercing look at performance, ego, and vulnerability in Indian cinema.",
    meta: {
      "Director": "Aditya Kripalani",
      "Producers": "Side Hero Entertainment & Mumba Devi Films",
      "Starring": "Nawazuddin Siddiqui & Chitrangda Chakraborty",
      "Genre": "Independent Feature"
    }
  },
  sonekichhadi: {
    title: "Sone Ki Chhadi (The Gold Stick)",
    category: "Social Impact Documentary",
    poster: "images/sone_ki_chhadi.jpg",
    logline: "The untold plight of sugarcane farmers in Western Uttar Pradesh, exploring how an agricultural heartland turned into an agrarian crisis.",
    synopsis: "Produced by Side Hero Entertainment and spearheaded by Faizuddin Siddiqui's NGO Lihaaz Foundation, Sone Ki Chhadi documents the reality of sugarcane farmers in Budhana, Muzaffarnagar. A decade ago, a 7-8 acre landowner was considered self-reliant and joyful, but today even 30-40 acre owners battle severe economic and systemic hardship. The documentary has become an urgent voice for agrarian reform.",
    meta: {
      "Director": "Faizuddin Siddiqui",
      "Producer": "Side Hero Entertainment Pvt. Ltd.",
      "Initiative": "Lihaaz Foundation",
      "Focus Area": "Sugarcane Farmers Advocacy, Agrarian Economics"
    }
  },
  ishqbayan: {
    title: "Ishq Bayan Nahi Hota",
    category: "Original Music Video",
    poster: "images/ishq_bayan.png",
    logline: "A lyrical ode to silent yearning, poetic romance, and the profound depth of unexpressed devotion.",
    synopsis: "An evocative musical production blending lush orchestral arrangements with contemporary cinematic visuals, produced by Side Hero Entertainment.",
    meta: {
      "Producer": "Side Hero Entertainment",
      "Format": "4K Ultra HD Music Video",
      "Distribution": "Global Digital Streaming"
    }
  },
  yanta: {
    title: "Yanta",
    category: "Music Single",
    poster: "images/yanta.jpg",
    logline: "A rhythmic, electrifying sonic and visual exploration fusing avant-garde beats with visual storytelling.",
    synopsis: "Yanta showcases Side Hero Entertainment's commitment to pushing stylistic boundaries across modern music composition and experimental music video directing.",
    meta: {
      "Producer": "Side Hero Entertainment",
      "Genre": "Contemporary / Electronic Indie"
    }
  },
  satbet: {
    title: "SATBET.COM Commercial",
    category: "Celebrity Digital Campaign",
    poster: "images/ad_satbet.jpg",
    logline: "High-impact digital commercial campaign starring Nawazuddin Siddiqui, engineered for nationwide brand recall.",
    synopsis: "Produced and executed by Side Hero Entertainment, the SATBET.COM campaign pairs sharp comedic timing and cinematic lighting with Nawazuddin Siddiqui's unmistakable screen presence across broadcast and digital channels.",
    meta: {
      "Client": "Satbet.com",
      "Talent": "Nawazuddin Siddiqui",
      "Production": "Side Hero Entertainment Pvt. Ltd.",
      "Format": "Digital & Broadcast Commercial"
    }
  },
  hdfc1: {
    title: "HDFC ERGO Campaign 01",
    category: "BFSI Commercial Film",
    poster: "images/ad_hdfc1.jpg",
    logline: "Trust-driven television and digital storytelling crafted for one of India's leading general insurance brands.",
    synopsis: "Executed for HDFC ERGO General Insurance, this commercial series translates everyday family security and financial peace of mind into warm, relatable visual narratives.",
    meta: {
      "Client": "HDFC ERGO General Insurance",
      "Sector": "BFSI / Insurance",
      "Production": "Side Hero Entertainment Pvt. Ltd.",
      "Format": "TV & Digital Campaign"
    }
  },
  hdfc2: {
    title: "HDFC ERGO Campaign 02",
    category: "BFSI Commercial Film",
    poster: "images/ad_hdfc2.jpg",
    logline: "Continuation of the multi-film brand awareness series highlighting seamless claims and customer protection.",
    synopsis: "Second flagship film in the HDFC ERGO commercial campaign suite, featuring crisp production design, high-speed camera work, and concise narrative delivery.",
    meta: {
      "Client": "HDFC ERGO General Insurance",
      "Sector": "BFSI / Insurance",
      "Production": "Side Hero Entertainment Pvt. Ltd.",
      "Format": "Television Commercial"
    }
  },
  vodafone: {
    title: "Vodafone Telecom Campaign",
    category: "National TV Commercial",
    poster: "images/ad_vodafone.jpg",
    logline: "Prime-time national telecom commercial celebrating seamless connectivity across India.",
    synopsis: "Produced with end-to-end line production and studio execution by Side Hero Entertainment, the Vodafone commercial brings human warmth and visual clarity to nationwide telecom storytelling.",
    meta: {
      "Client": "Vodafone Telecom",
      "Sector": "Telecommunications",
      "Production": "Side Hero Entertainment Pvt. Ltd.",
      "Format": "Prime-Time TVC"
    }
  }
};

const teamData = {
  faizuddin: {
    name: "Faizuddin Siddiqui",
    role: "Producer & Writer",
    photo: "images/faizuddin.png",
    bio: "Coming from a rich journalism background and being the younger brother of veteran actor Nawazuddin Siddiqui, Faizuddin started his journey in the film industry as a writer with 'Arthi' and 'Adhura Khvaab'. These two stories were nurtured into full-length feature films, and Faiz decided to produce both under his banner, Side Hero Entertainment Pvt. Ltd.\n\nBoth debut films achieved critical acclaim and were officially screened at multiple prestigious film festivals across India and internationally. A visionary storyteller, Faiz dreams of making cinema intimately rooted in human relationships, empathy, and social values.\n\nHe is also passionately committed to social upliftment through his NGO, Lihaaz Foundation. Under these efforts, he has served as a fearless voice for sugarcane farmers in his hometown of Budhana, Muzaffarnagar, producing impactful documentaries like 'Sone Ki Chhadi' (The Gold Stick) to champion agrarian justice."
  },
  saba: {
    name: "Saba Siddiqui",
    role: "Producer",
    photo: "images/saba_modal.jpg",
    bio: "Saba started her career as an educator in Dehradun, bringing over 10 years of leadership and deep pedagogical insight from the education industry. Deeply empathetic to pressing social causes, she has been actively working for community development and rural welfare for years.\n\nTo institutionalize these social upliftment efforts, she co-founded Lihaaz Foundation. As a producer at Side Hero Entertainment, Saba is committed to backing meaningful, responsible cinema that honors human values, family dynamics, and real social realities."
  }
};

function initModals() {
  const modalOverlay = document.getElementById('project-modal');
  const modalBackdrop = document.getElementById('modal-backdrop-blur');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalPoster = document.getElementById('modal-poster');
  const modalLogline = document.getElementById('modal-logline');
  const modalSynopsis = document.getElementById('modal-synopsis');
  const modalMetaTable = document.getElementById('modal-meta-table');
  const closeBtn = document.getElementById('modal-close-btn');
  const inquireBtn = document.getElementById('modal-inquire-btn');

  if (!modalOverlay) return;

  function setBackdrop(imageSrc) {
    if (modalBackdrop && imageSrc) {
      modalBackdrop.style.backgroundImage = `url('${imageSrc}')`;
    }
  }

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data) return;

    modalTitle.textContent = data.title;
    modalCategory.textContent = data.category;
    modalPoster.src = data.poster;
    modalPoster.alt = data.title;
    setBackdrop(data.poster);
    modalLogline.textContent = data.logline || '';
    modalSynopsis.textContent = data.synopsis || '';

    modalMetaTable.innerHTML = '';
    if (data.meta) {
      for (const [k, v] of Object.entries(data.meta)) {
        const tr = document.createElement('tr');
        const tdKey = document.createElement('td');
        const tdVal = document.createElement('td');
        tdKey.textContent = k;
        tdVal.textContent = v;
        tr.appendChild(tdKey);
        tr.appendChild(tdVal);
        modalMetaTable.appendChild(tr);
      }
    }

    modalOverlay.classList.add('open');
    document.body.classList.add('no-scroll');
  }

  function openTeamModal(key) {
    const team = teamData[key];
    if (!team) return;

    modalTitle.textContent = team.name;
    modalCategory.textContent = team.role;
    modalPoster.src = team.photo;
    modalPoster.alt = team.name;
    setBackdrop(team.photo);
    modalLogline.textContent = `${team.role} — Side Hero Entertainment Pvt. Ltd.`;
    modalSynopsis.innerHTML = team.bio
      .split('\n\n')
      .map((p) => `<p style="margin-bottom:0.85rem;">${p}</p>`)
      .join('');
    modalMetaTable.innerHTML = `
      <tr><td>Organization</td><td>Side Hero Entertainment Pvt. Ltd.</td></tr>
      <tr><td>Initiative</td><td>Lihaaz Foundation</td></tr>
      <tr><td>Location</td><td>Mumbai / Uttar Pradesh</td></tr>
    `;

    modalOverlay.classList.add('open');
    document.body.classList.add('no-scroll');
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  function bindTrigger(el, handler) {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      handler();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  }

  document.querySelectorAll('[data-project-key]').forEach((el) => {
    bindTrigger(el, () => openProjectModal(el.getAttribute('data-project-key')));
  });

  document.querySelectorAll('[data-team-key]').forEach((el) => {
    bindTrigger(el, () => openTeamModal(el.getAttribute('data-team-key')));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (inquireBtn) inquireBtn.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });
}

/* ==========================================================================
   Copy-to-Clipboard Chips
   ========================================================================== */
function initCopyChips() {
  const chips = document.querySelectorAll('[data-copy]');
  if (!chips.length) return;

  chips.forEach((chip) => {
    chip.addEventListener('click', async () => {
      const value = chip.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const orig = chip.textContent;
        chip.textContent = 'Copied';
        showToast(`Copied to clipboard: ${value}`);
        setTimeout(() => {
          chip.textContent = orig;
        }, 1600);
      } catch {
        showToast(value);
      }
    });
  });
}

/* ==========================================================================
   Contact Form Handling
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const textarea = document.getElementById('form-message');
  const charCount = document.getElementById('char-count');
  const submitBtn = document.getElementById('form-submit-btn');
  const successBanner = document.getElementById('form-success-banner');

  if (textarea && charCount) {
    textarea.addEventListener('input', () => {
      charCount.textContent = `${textarea.value.length} / 1000 symbols`;
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="red-dot"></span> Sending Message...`;
      if (successBanner) successBanner.hidden = true;

      const payload = {
        name: document.getElementById('form-name').value.trim(),
        email: document.getElementById('form-email').value.trim(),
        service: document.getElementById('form-service').selectedOptions[0]?.textContent || '',
        message: textarea.value.trim()
      };

      try {
        await fetch('https://script.google.com/macros/s/AKfycbxEPCuzEmfu-vQIHpzvWRIWoaS6qck8fQUC6IuE3uBW06sqj6xHgRE0VPuJXcj-oYfs6g/exec', {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload)
        });

        form.reset();
        if (charCount) charCount.textContent = '0 / 1000 symbols';
        if (successBanner) successBanner.hidden = false;
        showToast('Inquiry submitted to Side Hero Entertainment.');
      } catch (error) {
        showToast('Could not submit your inquiry. Please email us directly.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }
}

/* ==========================================================================
   Active Nav Link on Scroll
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  window.addEventListener(
    'scroll',
    () => {
      let current = '';
      const scrollY = window.pageYOffset;

      sections.forEach((section) => {
        const sectionTop = section.offsetTop - 160;
        const sectionHeight = section.offsetHeight;
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          current = section.getAttribute('id');
        }
      });

      navLinks.forEach((link) => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
    },
    { passive: true }
  );
}
