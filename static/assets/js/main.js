/* End2End Interior — tiny vanilla JS, no dependencies. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };


  /* Mobile menu */
  var burger = $('.burger');
  var setMenu = function (open) {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    var scrim = $('.nav-scrim'); if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1120) setMenu(false); });
  }

  /* Scroll reveal: fade up once, stagger siblings */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add('is-in'); }); }
  $$('[data-stagger]').forEach(function (group) {
    $$('[data-reveal]', group).forEach(function (el, i) { el.style.setProperty('--i', i); });
  });

  /* Count-up stats, once, 1.2s */
  var counters = $$('[data-count]');
  var runCount = function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10), start = el.hasAttribute('data-from') ? parseInt(el.getAttribute('data-from'), 10) : 0;
    if (reduce) { el.textContent = end; return; }
    var t0 = null, dur = 1200;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(start + (end - start) * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
      }, { threshold: 0.5 });
      counters.forEach(function (c) { co.observe(c); });
    } else counters.forEach(runCount);
  }

  /* Hero carousel: crossfade every 4s, 800ms fade, slow zoom */
  $$('[data-carousel]').forEach(function (root) {
    var slides = $$('.carousel__slide', root), dots = $$('.dots button', root), cap = $('.carousel__caption', root);
    var i = 0, timer = null, n = slides.length;
    var go = function (k) {
      slides[i].classList.remove('is-active'); dots[i] && dots[i].setAttribute('aria-current', 'false');
      i = (k + n) % n;
      slides[i].classList.add('is-active'); dots[i] && dots[i].setAttribute('aria-current', 'true');
      if (cap) cap.textContent = slides[i].getAttribute('data-caption');
    };
    var play = function () { if (reduce) return; stop(); timer = setInterval(function () { go(i + 1); }, 4000); };
    var stop = function () { clearInterval(timer); };
    $('[data-prev]', root).addEventListener('click', function () { go(i - 1); play(); });
    $('[data-next]', root).addEventListener('click', function () { go(i + 1); play(); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); play(); }); });
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    root.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; play(); });
    play();
  });

  /* Video testimonial row: arrows + progress */
  $$('[data-vt]').forEach(function (root) {
    var track = $('.vt-track', root), prev = $('[data-vt-prev]', root), next = $('[data-vt-next]', root), bar = $('.progress__bar span', root);
    if (!track) return;
    var update = function () {
      var max = track.scrollWidth - track.clientWidth;
      var vis = track.clientWidth / track.scrollWidth;
      if (bar) { bar.style.width = (Math.min(vis, 1) * 100) + '%'; bar.style.transform = 'translateX(' + (max > 0 ? (track.scrollLeft / max) * ((1 / Math.min(vis, 1)) - 1) * 100 : 0) + '%)'; }
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= max - 4;
    };
    var by = function (dir) { var card = $('.vt-card', track); track.scrollBy({ left: dir * (card ? card.offsetWidth + 40 : 400), behavior: reduce ? 'auto' : 'smooth' }); };
    prev && prev.addEventListener('click', function () { by(-1); });
    next && next.addEventListener('click', function () { by(1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* Video lightbox */
  var lb = $('#lightbox'), lastFocus = null;
  var closeLb = function () {
    if (!lb) return;
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    var v = $('video', lb); if (v) v.pause();
    setTimeout(function () { $('.lightbox__player', lb).innerHTML = ''; }, 250);
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  };
  $$('[data-video]').forEach(function (card) {
    card.addEventListener('click', function () {
      if (!lb) return;
      lastFocus = card;
      $('[data-lb-name]', lb).textContent = card.getAttribute('data-name');
      $('[data-lb-sub]', lb).textContent = card.getAttribute('data-sub');
      lb.classList.toggle('is-landscape', card.getAttribute('data-shape') === 'landscape');
      var src = card.getAttribute('data-video'), poster = card.getAttribute('data-poster'), player = $('.lightbox__player', lb);
      if (src) {
        player.innerHTML = '<video controls autoplay playsinline preload="metadata" poster="' + poster + '"><source src="' + src + '" type="video/mp4"></video>';
      } else {
        player.innerHTML = '<img src="' + poster + '" alt=""><p class="lightbox__note">' + card.getAttribute('data-quote') + '</p>';
      }
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      $('.lightbox__close', lb).focus();
    });
  });
  if (lb) {
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    $('.lightbox__close', lb).addEventListener('click', closeLb);
  }

  /* Gallery zoom */
  var zoom = $('#img-zoom');
  $$('.gallery figure, .photo-grid figure').forEach(function (f) {
    f.setAttribute('tabindex', '0'); f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Enlarge photo');
    var open = function () { if (!zoom) return; var img = $('img', f); $('img', zoom).src = img.currentSrc || img.src; zoom.classList.add('is-open'); zoom.setAttribute('aria-hidden', 'false'); };
    f.addEventListener('click', open);
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  if (zoom) zoom.addEventListener('click', function () { zoom.classList.remove('is-open'); zoom.setAttribute('aria-hidden', 'true'); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (lb && lb.classList.contains('is-open')) closeLb();
    if (zoom && zoom.classList.contains('is-open')) zoom.click();
    if (document.body.classList.contains('menu-open')) setMenu(false);
  });

  /* Filter chips */
  $$('[data-filter]').forEach(function (group) {
    var target = $(group.getAttribute('data-filter'));
    $$('button', group).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var cat = b.getAttribute('data-cat');
        $$('[data-cat]', target).forEach(function (card) {
          var show = cat === 'all' || card.getAttribute('data-cat') === cat;
          card.classList.toggle('is-hidden-by-filter', !show);
        });
      });
    });
  });

  /* FAQ: smooth open/close */
  $$('.faq details').forEach(function (d) {
    var s = $('summary', d), a = $('.ans', d);
    s.addEventListener('click', function (e) {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        a.style.height = a.scrollHeight + 'px';
        requestAnimationFrame(function () { a.style.height = '0px'; });
        setTimeout(function () { d.open = false; a.style.height = ''; }, 350);
      } else {
        d.open = true; a.style.height = '0px';
        requestAnimationFrame(function () { a.style.height = a.scrollHeight + 'px'; });
        setTimeout(function () { a.style.height = ''; }, 360);
      }
    });
  });

  /* Toast */
  var toast = $('#toast'), tt;
  var showToast = function (title, text) {
    if (!toast) return;
    $('b', toast).textContent = title; $('span', toast).textContent = text;
    toast.classList.add('is-on'); clearTimeout(tt);
    tt = setTimeout(function () { toast.classList.remove('is-on'); }, 4000);
  };

  /* Copy link */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () { showToast('Link copied', 'Paste it anywhere to share.'); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
    });
  });

  /* Forms: validate, then post to Netlify Forms (works on any static host that accepts form POSTs). */
  var encode = function (form) { return new URLSearchParams(new FormData(form)).toString(); };
  $$('form[data-netlify]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    var msg = $('.form-msg', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('.field', form).forEach(function (f) {
        var input = $('input,select', f); if (!input) return;
        var bad = !input.checkValidity();
        f.classList.toggle('has-error', bad);
        if (bad && ok) { input.focus(); ok = false; }
      });
      var email = $('input[type=email]', form);
      if (email && !email.closest('.field') && !email.checkValidity()) { email.focus(); ok = false; showToast('Check your email', 'That address does not look right.'); }
      if (!ok) return;
      var btn = $('button[type=submit]', form), label = btn.innerHTML;
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch(form.getAttribute('data-endpoint') || '/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: encode(form) })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          if (form.getAttribute('data-success') === 'toast') { showToast("You're subscribed", 'First issue lands next month.'); form.reset(); }
          else window.location.href = form.getAttribute('action') || '/thank-you/';
        })
        .catch(function () { if (msg) msg.textContent = 'Something went wrong. Please call us or try again.'; else showToast('Could not send', 'Please try again in a moment.'); })
        .finally(function () { btn.disabled = false; btn.innerHTML = label; });
    });
    $$('input,select', form).forEach(function (i) { i.addEventListener('input', function () { var f = i.closest('.field'); if (f && i.checkValidity()) f.classList.remove('has-error'); }); });
  });
})();
