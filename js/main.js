document.addEventListener('DOMContentLoaded', () => {
  /* =========================================
     0. ADAPTIVE SYSTEM LIGHT / DARK THEME
     ========================================= */
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedTheme() {
    const t = localStorage.getItem('gc-theme');
    return (t === 'light' || t === 'dark') ? t : 'auto';
  }

  function applyTheme(mode) {
    const root = document.documentElement;
    if (mode === 'light' || mode === 'dark') {
      root.setAttribute('data-theme', mode);
    } else {
      root.removeAttribute('data-theme');
    }
    const effective = mode === 'auto' ? (systemDarkQuery.matches ? 'dark' : 'light') : mode;
    root.classList.toggle('is-dark', effective === 'dark');
    if (themeToggleLabel) {
      themeToggleLabel.textContent = mode === 'auto'
        ? `Auto (${effective === 'dark' ? 'Dark' : 'Light'})`
        : mode === 'dark' ? 'Dark' : 'Light';
    }
  }

  applyTheme(getSavedTheme());

  systemDarkQuery.addEventListener('change', () => {
    if (getSavedTheme() === 'auto') {
      applyTheme('auto');
    }
  });

  themeToggleBtn?.addEventListener('click', () => {
    const current = getSavedTheme();
    const next = current === 'auto' ? 'light' : current === 'light' ? 'dark' : 'auto';
    if (next === 'auto') {
      localStorage.removeItem('gc-theme');
    } else {
      localStorage.setItem('gc-theme', next);
    }
    applyTheme(next);
  });

  /* =========================================
     1. SERVICES DROPDOWN & MOBILE NAV
     ========================================= */
  const servicesBtn = document.getElementById('servicesToggleBtn');
  const servicesMenu = document.getElementById('servicesDropdownMenu');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');

  function setServicesOpen(isOpen) {
    if (!servicesBtn || !servicesMenu) return;
    servicesBtn.setAttribute('aria-expanded', String(isOpen));
    servicesMenu.classList.toggle('open', isOpen);
  }

  if (servicesBtn && servicesMenu) {
    servicesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const currentlyOpen = servicesBtn.getAttribute('aria-expanded') === 'true';
      setServicesOpen(!currentlyOpen);
    });

    document.addEventListener('click', (e) => {
      if (!servicesMenu.contains(e.target) && !servicesBtn.contains(e.target)) {
        setServicesOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        closeServiceModal();
        closeCareerModal();
        closeLeadershipModal();
      }
    });
  }

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const open = !mainNav.classList.contains('open');
      mainNav.classList.toggle('open', open);
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 1140) {
          mainNav.classList.remove('open');
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
        setServicesOpen(false);
      });
    });
  }

  /* Highlight target service card when jumped from dropdown or footer */
  document.querySelectorAll('.service-jump').forEach((link) => {
    link.addEventListener('click', () => {
      const key = link.dataset.service;
      setServicesOpen(false);
      document.querySelectorAll('.service-card').forEach((c) => c.classList.remove('highlight-focus'));
      const targetId = link.getAttribute('href')?.replace('#', '');
      const card = targetId ? document.getElementById(targetId) : null;
      if (card) {
        card.classList.add('highlight-focus');
        setTimeout(() => card.classList.remove('highlight-focus'), 2600);
      }
      if (key && SERVICE_DETAILS[key]) {
        const select = document.getElementById('qCategory');
        if (select) select.value = SERVICE_DETAILS[key].categoryValue;
      }
    });
  });

  /* =========================================
     2. FLASH MESSAGES TICKER
     ========================================= */
  const flashSlides = Array.from(document.querySelectorAll('.flash-slide'));
  const flashPrev = document.getElementById('flashPrev');
  const flashNext = document.getElementById('flashNext');
  let flashIndex = 0;
  let flashTimer = null;

  function showFlash(idx) {
    if (!flashSlides.length) return;
    flashIndex = (idx + flashSlides.length) % flashSlides.length;
    flashSlides.forEach((s, i) => s.classList.toggle('active', i === flashIndex));
  }

  function resetFlashTimer() {
    clearInterval(flashTimer);
    flashTimer = setInterval(() => showFlash(flashIndex + 1), 4200);
  }

  if (flashSlides.length) {
    flashPrev?.addEventListener('click', () => {
      showFlash(flashIndex - 1);
      resetFlashTimer();
    });
    flashNext?.addEventListener('click', () => {
      showFlash(flashIndex + 1);
      resetFlashTimer();
    });
    resetFlashTimer();
  }

  /* =========================================
     3. MOVING PHOTOS CAROUSEL (CCTV, PC, Laptop, Servers)
     ========================================= */
  const carouselEl = document.getElementById('heroCarousel');
  const slides = Array.from(document.querySelectorAll('#carouselSlides .carousel-slide'));
  const dots = Array.from(document.querySelectorAll('#carouselDots .dot'));
  const carouselPrev = document.getElementById('carouselPrev');
  const carouselNext = document.getElementById('carouselNext');
  const progressBar = document.getElementById('carouselProgressBar');

  let slideIndex = 0;
  let slideInterval = null;
  let progressInterval = null;
  const SLIDE_DURATION = 5000;

  function startProgress() {
    if (!progressBar) return;
    clearInterval(progressInterval);
    let elapsed = 0;
    progressBar.style.width = '0%';
    progressInterval = setInterval(() => {
      elapsed += 100;
      const pct = Math.min(100, (elapsed / SLIDE_DURATION) * 100);
      progressBar.style.width = `${pct}%`;
    }, 100);
  }

  function goToSlide(idx) {
    if (!slides.length) return;
    slideIndex = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === slideIndex));
    dots.forEach((d, i) => d.classList.toggle('active', i === slideIndex));
    startProgress();
  }

  function startCarousel() {
    clearInterval(slideInterval);
    startProgress();
    slideInterval = setInterval(() => goToSlide(slideIndex + 1), SLIDE_DURATION);
  }

  if (slides.length) {
    carouselPrev?.addEventListener('click', () => {
      goToSlide(slideIndex - 1);
      startCarousel();
    });
    carouselNext?.addEventListener('click', () => {
      goToSlide(slideIndex + 1);
      startCarousel();
    });
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.index || 0);
        goToSlide(idx);
        startCarousel();
      });
    });

    carouselEl?.addEventListener('mouseenter', () => {
      clearInterval(slideInterval);
      clearInterval(progressInterval);
    });
    carouselEl?.addEventListener('mouseleave', startCarousel);

    startCarousel();
  }

  /* =========================================
     4. FLASHING GOOGLE REVIEWS SPOTLIGHT
     ========================================= */
  const GOOGLE_REVIEWS = [
    {
      quote: '"The most trusted, experienced, co-operative dealer in the field of computers in Roha. Prices of all inventories are very attractive and competitive. They have a team of highly skilled dedicated hardware and software professionals — a one-step solution for Desktops, PCs, Laptops, Tablets, peripherals, networking, printers, scanners, home visits, and authentic licensed software."',
      author: 'Vinay Manohar Gokhale — Local Guide (7 reviews)',
      date: 'Google Maps Review • 2 years ago • ★★★★★'
    },
    {
      quote: '"Best service provider in Roha city and Dhatav MIDC."',
      author: 'Pranav Joshi — 141 reviews, 623 photos',
      date: 'Google Maps Review • 4 years ago • ★★★★★'
    },
    {
      quote: '"Good service and excellent customer support."',
      author: 'Avinash Kulkarni — 5 reviews',
      date: 'Google Maps Review • 2 years ago • ★★★★★'
    },
    {
      quote: '"Very good service.."',
      author: 'Aditya Kelkar — Local Guide (4 reviews)',
      date: 'Google Maps Review • 6 years ago • ★★★★★'
    },
    {
      quote: '"Swapnil Joshi sir and the Global Computers team handle our entire MIDC factory server rack, firewall, and 32 Hikvision CCTV cameras. Zero downtime and prompt engineering support!"',
      author: 'Arjun Kadam — IT Lead, Roha MIDC Unit',
      date: '14 December 2026 • ★★★★★'
    },
    {
      quote: '"Excellent service from Global Computers! Had my MacBook Air M1 and office Dell workstations serviced by their team. Transparent updates, original parts, and crisp technical expertise."',
      author: 'Akhilesh Paradhi — Enterprise Client',
      date: '13 December 2026 • ★★★★★'
    }
  ];

  const spotlightBox = document.getElementById('reviewSpotlight');
  const spotlightQuote = document.getElementById('spotlightQuote');
  const spotlightAuthor = document.getElementById('spotlightAuthor');
  const spotlightDate = document.getElementById('spotlightDate');
  const revPrev = document.getElementById('revPrev');
  const revNext = document.getElementById('revNext');
  let revIndex = 0;
  let revTimer = null;

  function renderReview(idx) {
    if (!spotlightQuote || !spotlightAuthor || !spotlightDate) return;
    revIndex = (idx + GOOGLE_REVIEWS.length) % GOOGLE_REVIEWS.length;
    const item = GOOGLE_REVIEWS[revIndex];
    spotlightQuote.textContent = item.quote;
    spotlightAuthor.textContent = item.author;
    spotlightDate.textContent = item.date;

    if (spotlightBox) {
      spotlightBox.classList.remove('flash-pulse');
      void spotlightBox.offsetWidth; // trigger reflow for flash pulse
      spotlightBox.classList.add('flash-pulse');
    }
  }

  function resetReviewTimer() {
    clearInterval(revTimer);
    revTimer = setInterval(() => renderReview(revIndex + 1), 5500);
  }

  if (spotlightBox) {
    revPrev?.addEventListener('click', () => {
      renderReview(revIndex - 1);
      resetReviewTimer();
    });
    revNext?.addEventListener('click', () => {
      renderReview(revIndex + 1);
      resetReviewTimer();
    });
    resetReviewTimer();
  }

  /* =========================================
     5. SERVICE DETAILS MODAL
     ========================================= */
  const SERVICE_DETAILS = {
    'computer-laptop': {
      tag: 'Core Service 01 • Hardware & Lab',
      title: 'Computer And Laptop Repairs',
      categoryValue: 'Computer & Laptop Repair',
      desc: 'Comprehensive diagnostics and chip-level repair for consumer, business, and institutional laptops, MacBooks, and desktop computers across HP, Dell, Lenovo, Apple, Asus, Acer, and Samsung.',
      bullets: [
        'Motherboard chip-level troubleshooting, power IC & charging circuit repair',
        'Laptop LED/IPS screen, backlit keyboard, trackpad, hinge & body panel replacement',
        'Thermal paste renewal, CPU fan servicing & overheating resolution',
        'Genuine OEM batteries, adapters, DC jacks & power supply (SMPS) replacements'
      ]
    },
    'software-upgrades': {
      tag: 'Core Service 02 • Performance & Software',
      title: 'Software Installation And Hardware Upgrades',
      categoryValue: 'Software & Hardware Upgrade',
      desc: 'Eliminate lag, Blue Screen (BSOD) crashes, and storage bottlenecks with certified hardware upgrades and licensed software deployment.',
      bullets: [
        'Same-day SATA & NVMe M.2 SSD upgrades with complete OS & data cloning',
        'DDR3 / DDR4 / DDR5 laptop & desktop RAM expansion',
        'Licensed productivity suites, Tally, banking utilities, CAD & engineering software',
        'OEM BIOS, chipset, graphics & peripheral driver configuration'
      ]
    },
    'formatting-os': {
      tag: 'Core Service 03 • OS & Data Safety',
      title: 'Computer Formatting And OS Installation',
      categoryValue: 'Formatting & OS Installation',
      desc: 'Clean, error-free operating system installation with complete pre-format data backup and institutional standard imaging.',
      bullets: [
        'Windows 11 / Windows 10 Pro, Windows Server, Ubuntu Linux & macOS setup',
        'Zero-data-loss encrypted backup & restoration of business/banking records',
        'Disk partitioning, UEFI/GPT optimization & startup tuning',
        'Bulk OS imaging & lab deployment for Universities, Banks & MIDC offices'
      ]
    },
    'virus-removal': {
      tag: 'Core Service 04 • Endpoint Security',
      title: 'Virus Removal Solutions',
      categoryValue: 'Virus & Malware Removal',
      desc: 'Deep threat eradication and proactive endpoint defense against ransomware, spyware, browser hijackers, and trojans.',
      bullets: [
        'Full offline & deep-scan malware, rootkit, and adware cleanup',
        'Authorized dealer deployment of leading Antivirus & Endpoint Security suites',
        'Data recovery check and USB/network port security hardening',
        'Scheduled security audits for Banking terminals & MIDC office networks'
      ]
    },
    'data-recovery': {
      tag: 'Data Rescue Lab • Confidential & High-Success Recovery',
      title: 'Lost Data Recovery & Storage Rescues',
      categoryValue: 'Lost Data Recovery & Storage Rescues',
      desc: 'Specialized recovery of lost, accidentally deleted, formatted, or inaccessible data from internal/external drives, servers, and CCTV DVRs.',
      bullets: [
        'Accidental deletion, formatted partition & OS crash data rescue',
        'Dead or clicking SATA/SAS HDD, NVMe M.2 SSD, pen drive & SD card recovery',
        'RAID array rebuild & Tally / banking database recovery',
        'CCTV DVR / NVR surveillance video footage extraction & storage rescue'
      ]
    },
    'servers-cctv': {
      tag: 'Enterprise & Security • Banks, MIDCs & Universities',
      title: 'Servers, CCTV, DVR & Firewall Solutions',
      categoryValue: 'Servers, CCTV, DVR & Firewall',
      desc: 'Mission-critical server, surveillance, and perimeter security infrastructure engineered by our large team of field specialists.',
      bullets: [
        'Rack & Tower Server assembly, RAID array repair, Active Directory & backup setup',
        'Hikvision & CP Plus HD/IP CCTV installation, DVR/NVR repair & mobile viewing',
        'UTM Firewall deployment, VLAN segmentation, VPN & bandwidth management',
        'Priority Annual Maintenance Contracts (AMC) for Banks, MIDCs & Universities'
      ]
    },
    'networking': {
      tag: 'Networking & Infrastructure • Office Integration',
      title: 'Networking Setup & Office Network Integration',
      categoryValue: 'Office Networking & Commercial IT',
      desc: 'Structured LAN/WAN design, troubleshooting, and seamless multi-floor office network integration for Banks, MIDCs, Universities & commercial offices.',
      bullets: [
        'Structured Cat6/Fiber optic cabling, patch panel termination & rack dressing',
        'Managed switches, enterprise Wi-Fi access points & IP routing',
        'Branch-to-branch VPN, printer/NAS sharing & domain controller integration',
        'Rapid fault isolation for packet drops, IP conflicts & gateway outages'
      ]
    },
    'spares-desktops': {
      tag: 'Commercial Sales & Custom Builds • GST Billing',
      title: 'Commercial Systems, Custom PCs & Original Spares',
      categoryValue: 'Spare Parts / Bank-MIDC-University AMC',
      desc: 'Dealers in commercial laptops, desktops, and servers plus custom-configured PC builds — alongside 100% genuine spare parts with GST billing (27BEDPJ0719M1ZF).',
      bullets: [
        'Commercial HP, Dell & Lenovo laptops, desktops, and enterprise rack servers',
        'Custom PC builds & consulting for offices, university labs & creators',
        'Original laptop spares: batteries, adapters, screens, keyboards, hinges & fans',
        'Surveillance-grade hard drives, PoE switches, Cat6 cabling & UPS systems'
      ]
    }
  };

  const modal = document.getElementById('serviceModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalTag = document.getElementById('modalTag');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalBullets = document.getElementById('modalBullets');
  const modalQuoteBtn = document.getElementById('modalQuoteBtn');
  let activeModalKey = null;

  function openServiceModal(key) {
    const data = SERVICE_DETAILS[key];
    if (!data || !modal) return;
    activeModalKey = key;
    modalTag.textContent = data.tag;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join('');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeServiceModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-modal-service]').forEach((btn) => {
    btn.addEventListener('click', () => openServiceModal(btn.dataset.modalService));
  });

  modalCloseBtn?.addEventListener('click', closeServiceModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeServiceModal();
  });
  modalQuoteBtn?.addEventListener('click', () => {
    if (activeModalKey && SERVICE_DETAILS[activeModalKey]) {
      const select = document.getElementById('qCategory');
      if (select) select.value = SERVICE_DETAILS[activeModalKey].categoryValue;
    }
    closeServiceModal();
  });

  /* =========================================
     6. QUOTE FORM & HUMAN CHECK
     ========================================= */
  const humanOpts = document.querySelectorAll('.human-opt');
  const humanVerifiedInput = document.getElementById('humanVerified');
  const leadForm = document.getElementById('leadForm');
  const formFeedback = document.getElementById('formFeedback');
  const pickupYes = document.getElementById('pickupYes');
  const pickupNo = document.getElementById('pickupNo');
  const pickupAddressWrap = document.getElementById('pickupAddressWrap');
  const pickupAddressInput = document.getElementById('qPickupAddress');
  const pickupMapInput = document.getElementById('qPickupMapLink');
  const pickupTabText = document.getElementById('pickupTabText');
  const pickupTabMap = document.getElementById('pickupTabMap');
  const pickupTextPanel = document.getElementById('pickupTextPanel');
  const pickupMapPanel = document.getElementById('pickupMapPanel');
  const detectLocationBtn = document.getElementById('detectLocationBtn');
  const locationStatus = document.getElementById('locationStatus');
  const sendViaWhatsApp = document.getElementById('sendViaWhatsApp');
  const sendViaGmail = document.getElementById('sendViaGmail');
  const sendViaEmail = document.getElementById('sendViaEmail');
  const quoteSubmitBtn = document.getElementById('quoteSubmitBtn');

  function dispatchChannel(channel, { whatsappUrl, gmailUrl, mailtoUrl }) {
    if (channel === 'email') {
      window.location.href = mailtoUrl;
    } else if (channel === 'gmail') {
      const opened = window.open(gmailUrl, '_blank', 'noopener');
      if (!opened) window.location.href = gmailUrl;
    } else {
      const opened = window.open(whatsappUrl, '_blank', 'noopener');
      if (!opened) window.location.href = whatsappUrl;
    }
  }

  function syncPickupVisibility() {
    if (!pickupAddressWrap) return;
    const needsPickup = Boolean(pickupYes?.checked);
    pickupAddressWrap.style.display = needsPickup ? 'block' : 'none';
  }
  pickupYes?.addEventListener('change', syncPickupVisibility);
  pickupNo?.addEventListener('change', syncPickupVisibility);

  function setPickupMode(mode) {
    const isMap = mode === 'map';
    pickupTabText?.classList.toggle('active', !isMap);
    pickupTabMap?.classList.toggle('active', isMap);
    pickupTabText?.setAttribute('aria-selected', String(!isMap));
    pickupTabMap?.setAttribute('aria-selected', String(isMap));
    if (pickupTextPanel) pickupTextPanel.style.display = isMap ? 'none' : 'block';
    if (pickupMapPanel) pickupMapPanel.style.display = isMap ? 'block' : 'none';
  }
  pickupTabText?.addEventListener('click', () => setPickupMode('text'));
  pickupTabMap?.addEventListener('click', () => setPickupMode('map'));

  detectLocationBtn?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      if (locationStatus) {
        locationStatus.className = 'location-status err';
        locationStatus.textContent = 'Geolocation is not supported by your browser. Please paste a Google Maps link or enter textual address.';
      }
      return;
    }
    if (locationStatus) {
      locationStatus.className = 'location-status';
      locationStatus.textContent = 'Detecting your current GPS location...';
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const acc = Math.round(pos.coords.accuracy || 0);
        const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
        if (pickupMapInput) pickupMapInput.value = mapsUrl;
        if (locationStatus) {
          locationStatus.className = 'location-status ok';
          locationStatus.innerHTML = `Location pinned (accuracy ~${acc}m) — <a href="${mapsUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#065f46;">Verify on Google Maps</a>`;
        }
      },
      (err) => {
        if (locationStatus) {
          locationStatus.className = 'location-status err';
          locationStatus.textContent = err.code === 1
            ? 'Location permission denied. Please paste a Google Maps share link or switch to Enter Textual Address.'
            : 'Unable to detect GPS location right now. Please paste a Google Maps link or enter textual address.';
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });

  function syncSendChannelButton() {
    if (!quoteSubmitBtn) return;
    if (sendViaGmail?.checked) {
      quoteSubmitBtn.textContent = 'GET A QUOTE VIA GMAIL WEB →';
    } else if (sendViaEmail?.checked) {
      quoteSubmitBtn.textContent = 'GET A QUOTE VIA EMAIL APP →';
    } else {
      quoteSubmitBtn.textContent = 'GET A QUOTE VIA WHATSAPP →';
    }
  }
  sendViaWhatsApp?.addEventListener('change', syncSendChannelButton);
  sendViaGmail?.addEventListener('change', syncSendChannelButton);
  sendViaEmail?.addEventListener('change', syncSendChannelButton);

  humanOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      humanOpts.forEach((b) => b.classList.remove('selected', 'wrong'));
      if (btn.dataset.icon === 'laptop') {
        btn.classList.add('selected');
        if (humanVerifiedInput) humanVerifiedInput.value = 'true';
      } else {
        btn.classList.add('wrong');
        if (humanVerifiedInput) humanVerifiedInput.value = 'false';
      }
    });
  });

  leadForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('qName')?.value.trim();
    const phone = document.getElementById('qPhone')?.value.trim();
    const email = document.getElementById('qEmail')?.value.trim();
    const category = document.getElementById('qCategory')?.value;
    const message = document.getElementById('qMessage')?.value.trim();
    const needsPickup = Boolean(pickupYes?.checked);
    const pickupAddress = pickupAddressInput?.value.trim() || '';
    const pickupMapLink = pickupMapInput?.value.trim() || '';
    const isHuman = humanVerifiedInput?.value === 'true';

    if (!name || !phone || !email) {
      formFeedback.className = 'form-feedback error';
      formFeedback.textContent = 'Please fill in Your Name, Phone Number, and Email.';
      return;
    }
    if (needsPickup && !pickupAddress && !pickupMapLink) {
      formFeedback.className = 'form-feedback error';
      formFeedback.textContent = 'Please enter a textual Pickup Address or provide a Google Maps / Current Location link.';
      return;
    }
    if (!isHuman) {
      formFeedback.className = 'form-feedback error';
      formFeedback.textContent = 'Please verify you are human by selecting the Laptop icon.';
      return;
    }

    const pickupParts = [];
    if (pickupAddress) pickupParts.push(`Address: ${pickupAddress}`);
    if (pickupMapLink) pickupParts.push(`Google Maps: ${pickupMapLink}`);
    const pickupText = needsPickup ? `Yes (${pickupParts.join(' | ')})` : 'No';
    const rawBody =
      `Hello Global Computers (Swapnil Vijay Joshi),\n` +
      `Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Email: ${email}\n` +
      `Service: ${category}\n` +
      `Pickup & Drop: ${pickupText}\n` +
      `Details: ${message || 'Requesting callback / quote'}`;

    const encodedBody = encodeURIComponent(rawBody);
    const whatsappUrl = `https://wa.me/919371778797?text=${encodedBody}`;
    const emailSubject = encodeURIComponent(`Service Quote Request: ${category} — ${name}`);
    const mailtoUrl = `mailto:admin@globalcomputers.tech?cc=accounts@globalcomputers.tech&subject=${emailSubject}&body=${encodedBody}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=admin@globalcomputers.tech&cc=accounts@globalcomputers.tech&su=${emailSubject}&body=${encodedBody}`;
    const channel = sendViaGmail?.checked ? 'gmail' : sendViaEmail?.checked ? 'email' : 'whatsapp';
    const channelName = channel === 'gmail' ? 'Gmail Web' : channel === 'email' ? 'Email App' : 'WhatsApp';

    formFeedback.className = 'form-feedback success';
    formFeedback.innerHTML =
      `Thank you, <strong>${escapeHtml(name)}</strong>! Opening <strong>${channelName}</strong> with your quote details... ` +
      `(<a href="${whatsappUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#065f46;">WhatsApp</a> | ` +
      `<a href="${gmailUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#065f46;">Gmail Web</a> | ` +
      `<a href="${mailtoUrl}" style="text-decoration:underline;color:#065f46;">Email App</a>)`;

    leadForm.reset();
    syncPickupVisibility();
    setPickupMode('text');
    if (locationStatus) {
      locationStatus.className = 'location-status';
      locationStatus.textContent = '';
    }
    syncSendChannelButton();
    humanOpts.forEach((b) => b.classList.remove('selected', 'wrong'));
    if (humanVerifiedInput) humanVerifiedInput.value = 'false';

    dispatchChannel(channel, { whatsappUrl, gmailUrl, mailtoUrl });
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* =========================================
     7. FAQ ACCORDION
     ========================================= */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const qBtn = item.querySelector('.faq-question');
    qBtn?.addEventListener('click', () => {
      const wasActive = item.classList.contains('active');
      faqItems.forEach((other) => {
        other.classList.remove('active');
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasActive) {
        item.classList.add('active');
        qBtn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* =========================================
     8. CAREER AT GLOBAL COMPUTERS MODAL
     ========================================= */
  const careerModal = document.getElementById('careerModal');
  const careerModalCloseBtn = document.getElementById('careerModalCloseBtn');
  const roleEngineerBtn = document.getElementById('roleEngineerBtn');
  const roleInternshipBtn = document.getElementById('roleInternshipBtn');
  const careerRoleBanner = document.getElementById('careerRoleBanner');
  const cEducationSelect = document.getElementById('cEducation');
  const cEducationOtherWrap = document.getElementById('cEducationOtherWrap');
  const cEducationOtherInput = document.getElementById('cEducationOther');
  const cExperienceLabel = document.getElementById('cExperienceLabel');
  const cExperienceInput = document.getElementById('cExperience');
  const cCvFileInput = document.getElementById('cCvFile');
  const cCvFileName = document.getElementById('cCvFileName');
  const cSendWhatsApp = document.getElementById('cSendWhatsApp');
  const cSendGmail = document.getElementById('cSendGmail');
  const cSendEmail = document.getElementById('cSendEmail');
  const careerSubmitBtn = document.getElementById('careerSubmitBtn');
  const careerWebShareBtn = document.getElementById('careerWebShareBtn');
  const careerForm = document.getElementById('careerForm');
  const careerFeedback = document.getElementById('careerFeedback');

  let activeCareerRole = 'Engineer';

  cEducationSelect?.addEventListener('change', () => {
    const isOther = cEducationSelect.value === 'Other';
    if (cEducationOtherWrap) {
      cEducationOtherWrap.style.display = isOther ? 'block' : 'none';
    }
    if (cEducationOtherInput) {
      cEducationOtherInput.required = isOther;
      if (!isOther) cEducationOtherInput.value = '';
    }
  });

  function openCareerModal() {
    if (!careerModal) return;
    careerModal.classList.add('open');
    careerModal.setAttribute('aria-hidden', 'false');
    if (window.innerWidth <= 1140 && mainNav?.classList.contains('open')) {
      mainNav.classList.remove('open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    }
  }

  function closeCareerModal() {
    if (!careerModal) return;
    careerModal.classList.remove('open');
    careerModal.setAttribute('aria-hidden', 'true');
  }

  function setCareerRole(role) {
    activeCareerRole = role === 'Internship' ? 'Internship' : 'Engineer';
    const isIntern = activeCareerRole === 'Internship';
    roleEngineerBtn?.classList.toggle('active', !isIntern);
    roleInternshipBtn?.classList.toggle('active', isIntern);
    roleEngineerBtn?.setAttribute('aria-selected', String(!isIntern));
    roleInternshipBtn?.setAttribute('aria-selected', String(isIntern));

    if (careerRoleBanner) {
      careerRoleBanner.innerHTML = isIntern
        ? '<strong>Internship Track:</strong> Hands-on training in PC &amp; Laptop troubleshooting, OS imaging, structured networking, CCTV/DVR installation, and data recovery under senior engineers.'
        : '<strong>Engineer Track:</strong> Open for Hardware &amp; Chip-Level Technicians, Network &amp; Firewall Engineers, Server Administrators, and CCTV/DVR Specialists serving Banks, MIDCs &amp; Universities.';
    }
    if (cExperienceLabel) {
      cExperienceLabel.textContent = isIntern
        ? 'College Name & Current Year / Semester'
        : 'Work Experience / Technical Certifications';
    }
    if (cExperienceInput) {
      cExperienceInput.placeholder = isIntern
        ? 'e.g. Final Year B.Sc. IT / Diploma Computer, Roha'
        : 'e.g. Fresher or 2 years in Desktop / Networking / CCTV';
    }
    syncCareerSubmitLabel();
  }

  function syncCareerSubmitLabel() {
    if (!careerSubmitBtn) return;
    const roleLabel = activeCareerRole === 'Internship' ? 'INTERNSHIP' : 'ENGINEER';
    if (cSendGmail?.checked) {
      careerSubmitBtn.textContent = `APPLY FOR ${roleLabel} VIA GMAIL WEB →`;
    } else if (cSendEmail?.checked) {
      careerSubmitBtn.textContent = `APPLY FOR ${roleLabel} VIA EMAIL APP →`;
    } else {
      careerSubmitBtn.textContent = `APPLY FOR ${roleLabel} VIA WHATSAPP →`;
    }
  }

  document.querySelectorAll('.career-open-trigger').forEach((btn) => {
    btn.addEventListener('click', openCareerModal);
  });
  careerModalCloseBtn?.addEventListener('click', closeCareerModal);
  careerModal?.addEventListener('click', (e) => {
    if (e.target === careerModal) closeCareerModal();
  });

  roleEngineerBtn?.addEventListener('click', () => setCareerRole('Engineer'));
  roleInternshipBtn?.addEventListener('click', () => setCareerRole('Internship'));
  cSendWhatsApp?.addEventListener('change', syncCareerSubmitLabel);
  cSendGmail?.addEventListener('change', syncCareerSubmitLabel);
  cSendEmail?.addEventListener('change', syncCareerSubmitLabel);

  function buildCareerPayload() {
    const name = document.getElementById('cName')?.value.trim();
    const phone = document.getElementById('cPhone')?.value.trim();
    const email = document.getElementById('cEmail')?.value.trim();
    const gender = document.getElementById('cGender')?.value;
    const eduRaw = cEducationSelect?.value || '';
    const eduOther = cEducationOtherInput?.value.trim() || '';
    const education = eduRaw === 'Other' ? eduOther : eduRaw;
    const track = document.getElementById('cTrack')?.value;
    const experience = cExperienceInput?.value.trim() || 'Not specified';
    const notes = document.getElementById('cNotes')?.value.trim() || 'Ready for interview';
    const cvFile = cCvFileInput?.files?.[0];

    if (!name || !phone || !email || !gender || !eduRaw) {
      return { error: 'Please complete Full Name, Phone Number, Email, Gender, and Highest Education.' };
    }
    if (eduRaw === 'Other' && !eduOther) {
      return { error: 'Please type your qualification / degree in the Specify Your Qualification box.' };
    }
    if (!cvFile) {
      return { error: 'Please attach your CV / Resume (PDF, DOC, or DOCX) before submitting.' };
    }

    const cvInfo = `${cvFile.name} (${Math.round(cvFile.size / 1024)} KB)`;
    const rawMsg =
      `Career Application — Global Computers (Swapnil Vijay Joshi)\n` +
      `Applying For: ${activeCareerRole}\n` +
      `Full Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Email: ${email}\n` +
      `Gender: ${gender}\n` +
      `Highest Qualification: ${education}\n` +
      `Specialization: ${track}\n` +
      `${activeCareerRole === 'Internship' ? 'College / Year' : 'Experience'}: ${experience}\n` +
      `CV File Selected: ${cvInfo}\n` +
      `Note: ${notes}`;

    return { name, education, cvFile, rawMsg };
  }

  careerWebShareBtn?.addEventListener('click', async () => {
    const payload = buildCareerPayload();
    if (payload.error) {
      careerFeedback.className = 'form-feedback error';
      careerFeedback.textContent = payload.error;
      return;
    }

    const shareData = {
      title: `Career Application (${activeCareerRole}): ${payload.name}`,
      text: `${payload.rawMsg}\n\nSend to WhatsApp (+91 93717 78797) or Email (admin@globalcomputers.tech)`,
      files: [payload.cvFile]
    };

    if (navigator.canShare && navigator.canShare({ files: [payload.cvFile] })) {
      try {
        await navigator.share(shareData);
        careerFeedback.className = 'form-feedback success';
        careerFeedback.textContent = `Shared "${payload.cvFile.name}" via system share sheet!`;
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    careerFeedback.className = 'form-feedback error';
    careerFeedback.textContent = 'Direct file sharing is not supported by this desktop browser. Please use Gmail Web, Email App, or WhatsApp above and attach your CV file in the opened window.';
  });

  cCvFileInput?.addEventListener('change', () => {
    const file = cCvFileInput.files?.[0];
    if (!cCvFileName) return;
    if (!file) {
      cCvFileName.className = 'cv-upload-meta';
      cCvFileName.textContent = 'No file selected yet';
      return;
    }
    const sizeKb = Math.round(file.size / 1024);
    if (file.size > 5 * 1024 * 1024) {
      cCvFileName.className = 'cv-upload-meta';
      cCvFileName.style.color = '#ef4444';
      cCvFileName.textContent = `File too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please choose a CV under 5 MB.`;
      cCvFileInput.value = '';
      return;
    }
    cCvFileName.style.color = '';
    cCvFileName.className = 'cv-upload-meta attached';
    cCvFileName.textContent = `Attached: ${file.name} (${sizeKb} KB)`;
  });

  careerForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = buildCareerPayload();
    if (payload.error) {
      careerFeedback.className = 'form-feedback error';
      careerFeedback.textContent = payload.error;
      return;
    }

    const fullMsgWithHint = `${payload.rawMsg}\n(Attaching CV file: ${payload.cvFile.name})`;
    const encoded = encodeURIComponent(fullMsgWithHint);
    const whatsappUrl = `https://wa.me/919371778797?text=${encoded}`;
    const subject = encodeURIComponent(`Career Application (${activeCareerRole}): ${payload.name} — ${payload.education}`);
    const mailtoUrl = `mailto:admin@globalcomputers.tech?cc=accounts@globalcomputers.tech&subject=${subject}&body=${encoded}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=admin@globalcomputers.tech&cc=accounts@globalcomputers.tech&su=${subject}&body=${encoded}`;
    const channel = cSendGmail?.checked ? 'gmail' : cSendEmail?.checked ? 'email' : 'whatsapp';
    const channelLabel = channel === 'gmail' ? 'Gmail Web' : channel === 'email' ? 'Email App' : 'WhatsApp';

    careerFeedback.className = 'form-feedback success';
    careerFeedback.innerHTML =
      `Application prepared for <strong>${escapeHtml(payload.name)}</strong> (${activeCareerRole}). Opening <strong>${channelLabel}</strong> — attach your CV file (<strong>${escapeHtml(payload.cvFile.name)}</strong>) in that window before sending. ` +
      `(<a href="${whatsappUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#065f46;">WhatsApp</a> | ` +
      `<a href="${gmailUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#065f46;">Gmail Web</a> | ` +
      `<a href="${mailtoUrl}" style="text-decoration:underline;color:#065f46;">Email App</a>) ` +
      `<button type="button" class="feedback-copy-btn" id="copyCareerAppBtn">Copy Details</button>`;

    document.getElementById('copyCareerAppBtn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(payload.rawMsg);
        const btn = document.getElementById('copyCareerAppBtn');
        if (btn) btn.textContent = 'Copied!';
      } catch (_) {}
    });

    dispatchChannel(channel, { whatsappUrl, gmailUrl, mailtoUrl });
  });

  /* =========================================
     9. OUR LEADERSHIP & MANAGEMENT TEAM MODAL
     ========================================= */
  const leadershipModal = document.getElementById('leadershipModal');
  const leadershipModalCloseBtn = document.getElementById('leadershipModalCloseBtn');

  function openLeadershipModal() {
    if (!leadershipModal) return;
    leadershipModal.classList.add('open');
    leadershipModal.setAttribute('aria-hidden', 'false');
  }

  function closeLeadershipModal() {
    if (!leadershipModal) return;
    leadershipModal.classList.remove('open');
    leadershipModal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.leadership-open-trigger').forEach((btn) => {
    btn.addEventListener('click', openLeadershipModal);
  });
  leadershipModalCloseBtn?.addEventListener('click', closeLeadershipModal);
  leadershipModal?.addEventListener('click', (e) => {
    if (e.target === leadershipModal) closeLeadershipModal();
  });
});
