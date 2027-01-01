/* شركة سار القانونية — سكربت الموقع */
(function () {
  'use strict';

  var WHATSAPP = '966594949105'; // رقم التواصل (واتساب)

  /* ---------- قائمة الجوال ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'فتح القائمة');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeNav();
    });
  }

  /* ---------- الهيدر: شفاف فوق الهيرو ثم أبيض ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-solid', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- ظهور العناصر ---------- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealables.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- السنة في الفوتر ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- نموذج التواصل → واتساب ---------- */
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');

  function setStatus(msg, kind) {
    if (!status) return;
    status.textContent = msg;
    status.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = form.elements.name;
      var phone = form.elements.phone;
      var message = form.elements.message;
      var service = form.elements.service;

      [name, phone, message].forEach(function (el) {
        el.removeAttribute('aria-invalid');
      });

      var invalid = [];
      if (!name.value.trim()) invalid.push(name);
      if (!/^(05|5)\d{8}$/.test(phone.value.replace(/[\s-]/g, ''))) invalid.push(phone);
      if (message.value.trim().length < 10) invalid.push(message);

      if (invalid.length) {
        invalid.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); });
        invalid[0].focus();
        setStatus('تحقّق من الاسم ورقم الجوال (يبدأ بـ 05) ووصف الموضوع قبل الإرسال.', 'err');
        return;
      }

      var text = [
        'استفسار قانوني — ' + name.value.trim(),
        'الجوال: ' + phone.value.trim(),
        'نوع الطلب: ' + (service.value || 'لم أحدّد بعد'),
        '',
        message.value.trim()
      ].join('\n');

      setStatus('جارٍ فتح واتساب برسالتك…', 'ok');
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }
  /* ---------- المنشورات ---------- */
  var posts = window.SAAR_POSTS || [];
  var grid = document.getElementById('postsGrid');
  var modal = document.getElementById('postModal');
  var lastFocus = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return iso;
    try {
      return d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) { return iso; }
  }

  function openPost(p) {
    if (!modal) return;
    lastFocus = document.activeElement;
    var meta = document.getElementById('postModalMeta');
    var title = document.getElementById('postModalTitle');
    var body = document.getElementById('postModalBody');
    var bits = [p.category, fmtDate(p.date)].filter(Boolean);
    meta.textContent = bits.join(' · ');
    meta.hidden = !bits.length;
    title.textContent = p.title || '';
    body.innerHTML = '';
    (p.body || []).forEach(function (par) { body.appendChild(el('p', '', par)); });
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var closeBtn = modal.querySelector('.post-modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closePost() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var shownCount = 0;
  var STEP = 6;
  var moreBtn = null;

  function revealMore() {
    shownCount = Math.min(shownCount + STEP, grid.children.length);
    Array.prototype.forEach.call(grid.children, function (c, i) {
      c.hidden = i >= shownCount;
    });
    if (moreBtn) moreBtn.hidden = shownCount >= grid.children.length;
  }

  if (grid && posts.length) {
    posts.forEach(function (p) {
      var card = el('article', 'post-card is-visible');
      var top = el('div', 'post-card-top');
      top.appendChild(el('span', 'post-tag', p.category || 'منشور'));
      if (p.status === 'draft') top.appendChild(el('span', 'post-state', 'قيد الإعداد'));
      card.appendChild(top);
      card.appendChild(el('h3', 'post-card-title', p.title || 'منشور'));
      card.appendChild(el('p', 'post-card-excerpt', p.excerpt || ''));
      var btn = el('button', 'post-open', 'اقرأ المنشور');
      btn.type = 'button';
      btn.addEventListener('click', function () { openPost(p); });
      card.appendChild(btn);
      grid.appendChild(card);
    });

    if (grid.children.length > STEP) {
      moreBtn = el('button', 'posts-more', 'عرض المزيد من المنشورات');
      moreBtn.type = 'button';
      moreBtn.addEventListener('click', revealMore);
      grid.parentNode.insertBefore(moreBtn, grid.nextSibling);
      revealMore();
    }
  }

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close-post')) closePost();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePost();
    });
  }

  // قائمة الجهات الحكومية والمنصات
  var govModal = document.getElementById('govModal');
  if (govModal) {
    var govOpenBtns = document.querySelectorAll('[data-open-gov]');
    var gsSearch = document.getElementById('govSearch');
    var gsItems = Array.prototype.slice.call(document.querySelectorAll('#govGrid .gs-item'));
    var gsEmpty = document.getElementById('govEmpty');
    var govLastFocus = null;

    function openGov() {
      govLastFocus = document.activeElement;
      govModal.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      if (gsSearch) { gsSearch.value = ''; filterGov(''); gsSearch.focus(); }
    }
    function closeGov() {
      govModal.hidden = true;
      document.documentElement.style.overflow = '';
      if (govLastFocus) govLastFocus.focus();
    }
    function filterGov(q) {
      var shown = 0;
      gsItems.forEach(function (item) {
        var text = item.textContent || '';
        var ok = !q || text.indexOf(q) > -1;
        item.hidden = !ok;
        if (ok) shown++;
      });
      if (gsEmpty) gsEmpty.hidden = shown > 0;
    }

    Array.prototype.forEach.call(govOpenBtns, function (b) { b.addEventListener('click', openGov); });
    govModal.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close-gov')) closeGov();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !govModal.hidden) closeGov();
    });
    if (gsSearch) {
      gsSearch.addEventListener('input', function () { filterGov(gsSearch.value.trim()); });
    }
  }
})();
