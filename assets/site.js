/* SP Mobility — small progressive enhancements. No frameworks. */
(function () {
  // scroll reveal
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('is-in'); }); }

  // 버튼·메뉴 글자 굴림 (Axion 호버 실측: 글자가 위로 넘어가며 같은 글자가 올라온다, 화살표는 -45°)
  document.querySelectorAll('.btn').forEach(function (b) {
    var ar = b.querySelector('.ar');
    if (ar && !ar.querySelector('i')) ar.innerHTML = ar.textContent.trim() === '→'
      ? '<i class="go"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5"/></svg></i>'
      : '<i>' + ar.innerHTML + '</i>';
    var txt = [].filter.call(b.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (txt.length !== 1) return;
    var t = txt[0].textContent.trim(), lb = document.createElement('span');
    lb.className = 'lb'; lb.innerHTML = '<span></span><span aria-hidden="true"></span>';
    lb.children[0].textContent = t; lb.children[1].textContent = t;
    b.replaceChild(lb, txt[0]);
  });
  document.querySelectorAll('.hdr nav .item > a').forEach(function (a) {
    if (a.children.length) return;
    var t = a.textContent; a.innerHTML = '<span class="lb"><span></span><span aria-hidden="true"></span></span>';
    a.querySelectorAll('.lb > span').forEach(function (s) { s.textContent = t; });
  });

  // mobile nav
  var btn = document.querySelector('.hdr .menu');
  if (btn) btn.addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
  // 같은 쪽 안의 #앵커로 갈 때는 문서가 다시 뜨지 않아 메뉴가 열린 채 남는다 — 링크를 누르면 닫는다
  var mnav = document.querySelector('.mnav');
  if (mnav) mnav.addEventListener('click', function (e) {
    if (e.target.closest('a')) document.body.classList.remove('nav-open');
  });

  // current nav highlight
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.hdr nav .item > a').forEach(function (a) {
    if (a.getAttribute('href').replace('./', '') === here) a.classList.add('on');
  });

  // consult page: preselect type from ?type=rent
  var t = new URLSearchParams(location.search).get('type');
  if (t) { var r = document.querySelector('input[name="상담유형"][value="' + (t === 'rent' ? '렌트/리스' : '신차 구매') + '"]'); if (r) r.checked = true; }

  // forms: netlify handles POST in production; on file:// preview just show the done state
  document.querySelectorAll('form[data-netlify]').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      if (location.protocol === 'file:') { ev.preventDefault(); var box = f.closest('.cform') || f.closest('.form'); box.classList.add('sent'); window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' }); }
    });
  });


  // product: gallery thumbs, quantity, tab scrollspy
  var gmain = document.querySelector('.gmain');
  var buildGallery = function () {
    var slides = [].filter.call(gmain.children, function (c) { return c.matches('.spin, img, video'); }), thumbs = document.querySelectorAll('.thumbs button'), gi = 0;
    var gnum = gmain.querySelector('.gnum'), gcap = gmain.querySelector('.gcap');
    var load = function (k) { var s = slides[(k + slides.length) % slides.length]; if (s && s.dataset && s.dataset.src) { s.src = s.dataset.src; s.removeAttribute('data-src'); } };
    var go = function (i, user) {
      gi = (i + slides.length) % slides.length;
      load(gi); load(gi + 1); if (user) load(gi - 1);
      slides.forEach(function (s, k) { s.classList.toggle('on', k === gi); }); thumbs.forEach(function (x, k) { x.classList.toggle('on', k === gi); });
      if (gnum) gnum.textContent = (gi + 1) + ' / ' + slides.length; if (gcap) gcap.textContent = slides[gi].dataset.cap || '';
      // 썸네일 줄만 가로로 맞춘다 (scrollIntoView 는 iOS 에서 페이지까지 세로로 튀게 해서 쓰지 않음). 첫 로딩(go(0))에는 움직이지 않는다.
      if (user && thumbs[gi]) { var th = thumbs[gi].parentElement, tb = thumbs[gi].getBoundingClientRect(), tr = th.getBoundingClientRect(); th.scrollTo({ left: th.scrollLeft + (tb.left - tr.left) - (tr.width - tb.width) / 2, behavior: 'smooth' }); }
    };
    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { go(i, 1); }); });
    gmain.querySelectorAll('[data-g]').forEach(function (b) { b.addEventListener('click', function () { go(gi + +b.dataset.g, 1); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(gi + 1, 1); if (e.key === 'ArrowLeft') go(gi - 1, 1); });
    var tx = 0; gmain.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    gmain.addEventListener('touchend', function (e) { if (gi === 0) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) go(gi + (dx < 0 ? 1 : -1), 1); }, { passive: true });
    var qi = document.querySelector('.qty input');
    document.querySelectorAll('.qty button').forEach(function (b) { b.addEventListener('click', function () { qi.value = Math.max(1, Math.min(99, (+qi.value || 1) + (+b.dataset.d))); }); });
    var tabs = document.querySelectorAll('.ptabs a'), secs = [].map.call(tabs, function (a) { return document.querySelector(a.getAttribute('href')); });
    var spy = function () { var y = window.scrollY + 170, cur = 0; secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; }); tabs.forEach(function (a, i) { a.classList.toggle('on', i === cur); }); };
    window.addEventListener('scroll', spy, { passive: true }); spy();
    go(0);
    // 나머지 사진은 첫 화면 로딩이 끝난 뒤 천천히 받아 둔다
    var rest = function () { slides.forEach(function (_, k) { setTimeout(function () { load(k); }, k * 250); }); };
    var restLater = function () { if (window.requestIdleCallback) requestIdleCallback(rest, { timeout: 4000 }); else setTimeout(rest, 2000); };
    if (document.readyState === 'complete') restLater(); else window.addEventListener('load', restLater, { once: true });
  };
  if (gmain) { buildGallery(); window.addEventListener('gallery:rebuild', buildGallery); }

  // product: color picker (swatch <-> buy panel select)
  var cpick = document.querySelector('.cpick');
  if (cpick) {
    var cside = document.querySelector('.cview .cs'), cfront = document.querySelector('.cview .cf'), csel = document.getElementById('p-color');
    var cnames = { white: '화이트', grey: '다크 그레이', black: '무광 블랙' };
    var pick = function (c) {
      cpick.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === c); });
      cside.src = './assets/img/colors/campeon-' + c + '-side.jpg'; cside.alt = '캄페온 ' + cnames[c] + ' 측면';
      cfront.src = './assets/img/colors/campeon-' + c + '-front.jpg'; cfront.alt = '캄페온 ' + cnames[c] + ' 정면';
      if (csel && csel.value !== cnames[c]) csel.value = cnames[c];
    };
    cpick.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.c); }); });
    if (csel) csel.addEventListener('change', function () { for (var k in cnames) if (cnames[k] === csel.value) pick(k); });
  }

  // hero video: only fetch when the file exists (HEAD), then fade in over the photo
  var hv = document.querySelector('.hero video.bg');
  if (hv && location.protocol !== 'file:') {
    fetch(hv.dataset.src, { method: 'HEAD' }).then(function (r) {
      if (!r.ok) return; hv.src = hv.dataset.src;
      hv.addEventListener('canplay', function () { hv.classList.add('ready'); hv.play().catch(function () {}); }, { once: true });
    }).catch(function () {});
  }

  // product gallery video slot (data-video on .gmain): adds a first slide + thumb when the file exists
  var gm = document.querySelector('.gmain[data-video]');
  if (gm && location.protocol !== 'file:') {
    fetch(gm.dataset.video, { method: 'HEAD' }).then(function (r) {
      if (!r.ok) return;
      var v = document.createElement('video'); v.src = gm.dataset.video; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.dataset.cap = '360° 영상';
      gm.insertBefore(v, gm.firstElementChild);
      var t = document.createElement('button'); t.type = 'button'; t.className = 'tvid'; t.innerHTML = 'VIDEO<br>360°'; t.setAttribute('aria-label', '360도 영상');
      var th = document.querySelector('.thumbs'); th.insertBefore(t, th.firstElementChild);
      window.dispatchEvent(new Event('gallery:rebuild'));
    }).catch(function () {});
  }

  // home hero: subtle mouse parallax on the background photo
  var hero = document.querySelector('.hero'), hbg = document.querySelector('.hero .bg');
  if (hero && hbg && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      hbg.style.transform = 'scale(1.02) translate(' + (-x * 14) + 'px,' + (-y * 10) + 'px)';
    });
    hero.addEventListener('mouseleave', function () { hbg.style.transform = ''; });
  }

  // product: 360° spin (drag / swipe / auto-rotate)
  var spin = document.querySelector('.spin');
  if (spin) {
    var fr = spin.querySelectorAll('img'), cur = 0, startX = 0, startIdx = 0, drag = false, idle;
    var set = function (i) { cur = ((i % fr.length) + fr.length) % fr.length; fr.forEach(function (im, k) { im.classList.toggle('on', k === cur); }); };
    var auto = setInterval(function () { if (!drag) set(cur + 1); }, 1400);
    var stopAuto = function () { clearInterval(auto); clearTimeout(idle); idle = setTimeout(function () { auto = setInterval(function () { if (!drag) set(cur + 1); }, 1400); }, 4000); };
    var down = function (x) { drag = true; startX = x; startIdx = cur; stopAuto(); };
    var move = function (x) { if (!drag) return; var d = Math.round((x - startX) / 40); set(startIdx - d); };
    spin.addEventListener('mousedown', function (e) { down(e.clientX); e.preventDefault(); });
    window.addEventListener('mousemove', function (e) { move(e.clientX); });
    window.addEventListener('mouseup', function () { drag = false; });
    spin.addEventListener('touchstart', function (e) { down(e.touches[0].clientX); }, { passive: true });
    spin.addEventListener('touchmove', function (e) { move(e.touches[0].clientX); }, { passive: true });
    spin.addEventListener('touchend', function () { drag = false; });
    spin.addEventListener('mouseenter', stopAuto);
  }

  // home: 흐르는 띠 — 카드를 복제해 오른쪽으로 계속 흐른다 (Axion Ticker 실측 약 35px/s)
  var tk = document.querySelector('.ticker .track');
  if (tk && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var orig = [].slice.call(tk.children), setW = 0;
    var fill = function () {
      setW = tk.scrollWidth / (tk.children.length / orig.length);
      while (tk.scrollWidth < setW + tk.parentElement.clientWidth * 2) orig.forEach(function (c) { var d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); tk.appendChild(d); });
    };
    fill(); window.addEventListener('resize', fill);
    var x = 0, last = 0;
    var step = function (t) { if (last) { x += (t - last) * 0.035; if (x >= 0) x -= setW + 8; } else { x = -(setW + 8); } last = t; tk.style.transform = 'translateX(' + x + 'px)'; requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // home: photo carousel
  var car = document.querySelector('.car');
  if (car) {
    var imgs = car.querySelectorAll('img'), cnt = car.querySelector('.cnt'), idx = 0;
    var show = function (n) { idx = (n + imgs.length) % imgs.length; imgs.forEach(function (im, i) { im.classList.toggle('on', i === idx); }); if (cnt) cnt.textContent = (idx + 1) + ' / ' + imgs.length; };
    document.querySelectorAll('[data-car]').forEach(function (b) { b.addEventListener('click', function () { show(idx + parseInt(b.dataset.car, 10)); }); });
    setInterval(function () { show(idx + 1); }, 5000);
  }

  // support page: dealer list + map (data from assets/dealers.js). Kakao map when KAKAO_APP_KEY is set, else OpenStreetMap.
  var list = document.querySelector('#dealerList');
  if (list && window.DEALERS) {
    var chips = document.querySelectorAll('.chip[data-region]'), q = document.querySelector('#dealerq'), empty = document.querySelector('#dealerEmpty');
    var mapEl = document.querySelector('#map'), D = window.DEALERS, api = null;
    var pinSvg = function (hq) {
      var c = hq ? '#E5322D' : '#1470A8';
      return '<svg viewBox="0 0 34 44" width="34" height="44" xmlns="http://www.w3.org/2000/svg"><path d="M17 43C17 43 3 27.5 3 16.5A14 14 0 0 1 31 16.5C31 27.5 17 43 17 43Z" fill="' + c + '" stroke="#fff" stroke-width="2"/><path d="M19.5 8.5 12 18.5h5l-1.2 8 7.7-10.5h-5z" fill="#fff"/></svg>';
    };
    var popupHtml = function (d) { return '<b>' + d.name + '</b>' + d.addr + '<br><a href="tel:' + d.tel + '">' + d.tel + '</a>'; };
    // --- Leaflet backend
    var leaflet = function () {
      if (typeof L === 'undefined' || !mapEl) return null;
      var map = L.map('map', { scrollWheelZoom: false }).setView([36.5, 127.8], 7), ms = {};
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
      D.forEach(function (d, i) {
        if (typeof d.lat !== 'number') return;
        var m = L.marker([d.lat, d.lng], { icon: L.divIcon({ className: 'evpin', html: pinSvg(d.type === 'hq'), iconSize: [34, 44], iconAnchor: [17, 43], popupAnchor: [0, -40] }) }).addTo(map);
        m.bindPopup(popupHtml(d)); m.on('click', function () { select(i, false); }); ms[i] = m;
      });
      return {
        show: function (vis) {
          Object.keys(ms).forEach(function (k) { var on = vis.indexOf(+k) > -1; if (on && !map.hasLayer(ms[k])) ms[k].addTo(map); if (!on && map.hasLayer(ms[k])) map.removeLayer(ms[k]); });
          var shown = vis.map(function (i) { return ms[i]; }).filter(Boolean);
          if (shown.length > 1) map.fitBounds(L.featureGroup(shown).getBounds().pad(.3)); else if (shown.length === 1) map.setView(shown[0].getLatLng(), 11); else map.setView([36.5, 127.8], 7);
        },
        focus: function (i, fly) { var m = ms[i]; if (!m) return; if (fly) map.flyTo(m.getLatLng(), 13, { duration: .8 }); m.openPopup(); Object.keys(ms).forEach(function (k) { var el = ms[k].getElement(); if (el) el.classList.toggle('on', +k === i); }); }
      };
    };
    // --- Kakao backend
    var kakaoMap = function (done) {
      var sc = document.createElement('script');
      sc.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + window.KAKAO_APP_KEY + '&autoload=false';
      sc.onerror = function () { done(leaflet()); };
      sc.onload = function () {
        kakao.maps.load(function () {
          var map = new kakao.maps.Map(mapEl, { center: new kakao.maps.LatLng(36.5, 127.8), level: 12 }), ov = {}, info = null;
          map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.TOPLEFT);
          D.forEach(function (d, i) {
            if (typeof d.lat !== 'number') return;
            var el = document.createElement('div'); el.className = 'evpin kpin'; el.innerHTML = pinSvg(d.type === 'hq');
            el.addEventListener('click', function () { select(i, false); });
            ov[i] = { o: new kakao.maps.CustomOverlay({ position: new kakao.maps.LatLng(d.lat, d.lng), content: el, yAnchor: 1 }), el: el, pos: new kakao.maps.LatLng(d.lat, d.lng) };
            ov[i].o.setMap(map);
          });
          done({
            show: function (vis) {
              Object.keys(ov).forEach(function (k) { ov[k].o.setMap(vis.indexOf(+k) > -1 ? map : null); });
              var pts = vis.map(function (i) { return ov[i] && ov[i].pos; }).filter(Boolean);
              if (pts.length > 1) { var b = new kakao.maps.LatLngBounds(); pts.forEach(function (p) { b.extend(p); }); map.setBounds(b, 60); }
              else if (pts.length === 1) { map.setCenter(pts[0]); map.setLevel(6); } else { map.setCenter(new kakao.maps.LatLng(36.5, 127.8)); map.setLevel(12); }
            },
            focus: function (i, fly) {
              var o = ov[i]; if (!o) return;
              if (fly) { map.setLevel(4); map.panTo(o.pos); }
              if (info) info.setMap(null);
              var box = document.createElement('div'); box.className = 'kinfo'; box.innerHTML = popupHtml(D[i]);
              info = new kakao.maps.CustomOverlay({ position: o.pos, content: box, yAnchor: 1.55 }); info.setMap(map);
              Object.keys(ov).forEach(function (k) { ov[k].el.classList.toggle('on', +k === i); });
            }
          });
        });
      };
      document.head.appendChild(sc);
    };
    var cards = [];
    D.forEach(function (d, i) {
      var el = document.createElement('button'); el.type = 'button'; el.className = 'dcard'; el.dataset.region = d.region; el.dataset.idx = i;
      el.innerHTML = '<div class="tag">#' + d.region + (d.type === 'hq' ? ' 본사' : ' 협력점') + '</div><h3>' + d.name + (d.type === 'hq' ? '<span class="hqmark">HQ</span>' : '') + '</h3><a class="tel" href="tel:' + d.tel + '">' + d.tel + '</a><p>' + d.addr + '</p>';
      el.addEventListener('click', function (e) { if (e.target.tagName !== 'A') select(i, true); });
      list.appendChild(el); cards.push(el);
    });
    function select(i, fly) { cards.forEach(function (c) { c.classList.toggle('on', +c.dataset.idx === i); }); if (api) api.focus(i, fly); }
    function apply() {
      var on = document.querySelector('.chip.on'); var region = on ? on.dataset.region : '전체';
      var kw = q ? q.value.trim() : ''; var vis = [];
      cards.forEach(function (c, i) { var d = D[i]; var ok = (region === '전체' || d.region === region) && (!kw || (d.name + d.addr).indexOf(kw) > -1); c.hidden = !ok; if (ok) vis.push(i); });
      if (empty) empty.hidden = vis.length > 0;
      if (api) api.show(vis);
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { chips.forEach(function (x) { x.classList.remove('on'); }); c.classList.add('on'); apply(); }); });
    if (q) q.addEventListener('input', apply);
    if (window.KAKAO_APP_KEY && mapEl) kakaoMap(function (a) { api = a; apply(); }); else { api = leaflet(); apply(); }
  }
})();
