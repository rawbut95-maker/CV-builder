/* أدوات السيرة العامة: أزرار وسط أسفل الشاشة، أيقونات واضحة، وإخفاء بعد السكون. */
(() => {
  const $ = s => document.querySelector(s);
  const svg = (name) => {
    const paths = {
      phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.8L8.1 11a16 16 0 0 0 4.9 4.9l1.7-1.9a2 2 0 0 1 1.8-.6l2.8.5a2 2 0 0 1 1.7 2z"/>',
      whatsapp: '<path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20l.9-4.7a8.5 8.5 0 1 1 16.6-3.5z"/><path d="M8.5 8.2c.3-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.3 1.6 2.2 2.1.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.4-1.1.6-1.8.5-1-.1-2.3-.7-3.7-1.9-1.2-1.1-2-2.4-2.2-3.4-.2-.9.1-1.7.5-2.2z"/>' ,
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      translate: '<path d="m5 8 6 0M8 5v3c0 4-2 6-5 8M5 12c1 2 3 3 5 4M13 19l4-10 4 10M14.5 16h5"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  };
  const waitForCv = () => {
    const root = $('#cvRoot');
    if (!root) return;
    let lastRendered = '';
    const setup = () => {
      if (!root.classList.contains('hidden') && (root.innerHTML !== lastRendered || window.__cvContactsNeedRefresh)) {
        lastRendered = root.innerHTML; window.__cvContactsNeedRefresh = false;
        const old = document.querySelector('.cv-contacts-float'); old?.remove();
        const nav = document.createElement('nav'); nav.className = 'cv-contacts-float'; nav.setAttribute('aria-label','Contact');
        const phone = root.querySelector('.cv-contact a[href^="tel:"]');
        const email = root.querySelector('.cv-contact a[href^="mailto:"]');
        // Read the contact URLs from the already-rendered CV header.
        if (phone) nav.insertAdjacentHTML('beforeend', `<a href="${phone.getAttribute('href')}" aria-label="Call">${svg('phone')}</a>`);
        const wa = window.__cvWhatsAppLink;
        if (wa) nav.insertAdjacentHTML('beforeend', `<a href="${wa}" target="_blank" rel="noopener" aria-label="WhatsApp">${svg('whatsapp')}</a>`);
        if (email) nav.insertAdjacentHTML('beforeend', `<a href="${email.getAttribute('href')}" aria-label="Email">${svg('mail')}</a>`);
        document.body.append(nav);
      }
    };
    new MutationObserver(setup).observe(root, { childList:true, subtree:true, attributes:true, attributeFilter:['class'] }); setup();
  };
  const show = () => { document.body.classList.remove('cv-idle'); clearTimeout(window.__cvIdleTimer); window.__cvIdleTimer = setTimeout(() => document.body.classList.add('cv-idle'), 3000); };
  ['pointermove','touchstart','scroll','keydown','click'].forEach(evt => window.addEventListener(evt, show, {passive:true}));
  show(); waitForCv();
  // Load saved CV language after the existing CV renderer has fetched the record.
  const slug = new URLSearchParams(location.search).get('slug');
  if (slug && window.firebase?.firestore && window.FIREBASE_CONFIG) {
    try {
      if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
      firebase.firestore().collection('cvs').where('slug','==',slug).where('published','==',true).limit(1).get().then(snap => {
        if (!snap.empty) {
          const cvData = snap.docs[0].data().data || {};
          window.__cvWhatsAppLink = cvData.whatsapp ? `https://wa.me/${String(cvData.whatsapp).replace(/\D/g,'')}` : '';
          window.__cvContactsNeedRefresh = true;
          if (cvData.cvLanguage === 'ar' && document.documentElement.lang !== 'ar') $('#cvLang')?.click();
          waitForCv();
        }
      }).catch(() => {});
    } catch (_) {}
  }
  const translateBtn = $('#browserTranslateBtn'), help = $('#translateHelp');
  translateBtn?.addEventListener('click', () => help?.classList.remove('hidden'));
  $('#closeTranslateHelp')?.addEventListener('click', () => help?.classList.add('hidden'));
  help?.addEventListener('click', e => { if (e.target === help) help.classList.add('hidden'); });
  // Relocate existing language and PDF controls to the bottom-center toolbar.
  const tools = $('.public-tools');
  if (tools) {
    tools.classList.add('public-tools-bottom');
    const lang = $('#cvLang'); if (lang) lang.title = 'Switch Arabic / English';
    const pdf = $('#pdfBtn'); if (pdf) pdf.insertAdjacentHTML('afterbegin', svg('translate').replace('translate','translate'));
    if (translateBtn) translateBtn.innerHTML = svg('translate');
  }
})();
