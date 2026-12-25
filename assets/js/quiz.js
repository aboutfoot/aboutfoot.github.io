/* 어바웃풋 발 테스트 엔진 */
(function () {
  var Q = window.AF_QUIZZES || {}, ORDER = window.AF_QUIZ_ORDER || [], TAGS = window.AF_TAGS || {}, FL = window.AF_FLAGS || {};
  function B() { return window.AF_BASE || ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var LET = ['A', 'B', 'C', 'D', 'E'];
  function track(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) { } }

  function testCard(id, cls) {
    var d = Q[id]; if (!d) return '';
    return '<a class="qt-card ' + (cls || '') + '" href="' + B() + 'foot-test/' + id + '.html"><div class="ph ic" style="--ic:' + ((window.AF_ICONS || {})[id] || ['#1f3d33'])[0] + '"><svg viewBox="0 0 64 64" aria-hidden="true">' + (((window.AF_ICONS || {})[id] || [])[1] || '') + '</svg><span class="no">TEST ' + d.no + '</span><span class="qn">' + d.questions.length + 'Q</span></div><div class="bd"><b>' + esc(d.title) + '</b><small>' + esc(d.short) + '</small><span class="go">' + d.questions.length + '문항 · ' + d.time + ' <i>시작하기 →</i></span></div></a>';
  }
  window.AFQuizCard = testCard;

  function Quiz(el, id, opt) {
    this.el = el; this.id = id; this.d = Q[id]; this.opt = opt || {};
    this.ans = []; this.i = 0; this.ox = null;
    if (!this.d) { el.innerHTML = ''; return; }
    this.opt.intro === false ? this.render() : this.intro();
  }
  Quiz.prototype.intro = function () {
    var d = this.d, me = this;
    this.el.innerHTML = '<div class="qz qz-intro"><span class="qz-no">TEST ' + d.no + '</span><h2 class="qz-hook">' + esc(d.hook) + '</h2><p class="qz-lead">' + esc(d.lead) + '</p><div class="qz-meta"><span>' + d.questions.length + '문항</span><span>' + d.time + '</span><span>결과 바로 확인</span></div><button class="btn btn-gold qz-start" type="button">테스트 시작하기</button><p class="qz-note">참고용 셀프 체크이며 진단이 아닙니다.</p></div>';
    this.el.querySelector('.qz-start').onclick = function () { track('quiz_start', { quiz: me.id }); me.render(); me.focus(); };
  };
  Quiz.prototype.focus = function () {
    var r = this.el.getBoundingClientRect();
    if (r.top < 70 || r.top > window.innerHeight * 0.5) window.scrollTo({ top: window.scrollY + r.top - 100, behavior: 'smooth' });
  };
  Quiz.prototype.render = function () {
    var d = this.d, me = this, i = this.i, q = d.questions[i], n = d.questions.length;
    var opts = d.mode === 'ox' ? [{ t: 'O' }, { t: 'X' }] : q.opts;
    var h = '<div class="qz' + (d.mode === 'ox' ? ' qz-ox' : '') + '"><div class="qz-head"><span class="qz-step"><b>Q' + (i + 1) + '</b> / ' + n + '</span><span class="qz-title">' + esc(d.title) + '</span></div><div class="qz-bar"><i style="width:' + Math.round(i / n * 100) + '%"></i></div>';
    h += '<h3 class="qz-q">' + esc(q.q) + '</h3>' + (q.sub ? '<p class="qz-sub">' + esc(q.sub) + '</p>' : '');
    h += '<div class="qz-opts">' + opts.map(function (o, k) {
      var on = me.ans[i] === k ? ' on' : '';
      return d.mode === 'ox' ? '<button type="button" class="qz-oxbtn ' + (k ? 'x' : 'o') + on + '" data-k="' + k + '">' + o.t + '</button>' : '<button type="button" class="qz-opt' + on + '" data-k="' + k + '"><b>' + LET[k] + '</b><span>' + esc(o.t) + '</span></button>';
    }).join('') + '</div><div class="qz-fb"></div>';
    h += '<div class="qz-nav">' + (i > 0 ? '<button type="button" class="qz-back">← 이전 문항</button>' : '<span></span>') + '<span class="qz-hint">' + (d.mode === 'ox' ? 'O 또는 X를 눌러 주세요' : '해당하는 답을 눌러 주세요') + '</span></div></div>';
    this.el.innerHTML = h;
    this.el.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { me.pick(+b.getAttribute('data-k')); }; });
    var bk = this.el.querySelector('.qz-back'); if (bk) bk.onclick = function () { me.i--; me.render(); };
  };
  Quiz.prototype.pick = function (k) {
    var d = this.d, me = this;
    this.ans[this.i] = k;
    if (d.mode === 'ox') {
      if (this.el.querySelector('.qz-fb').innerHTML) return;
      var q = d.questions[this.i], ok = (k === 0 ? 'O' : 'X') === q.a;
      this.el.querySelectorAll('[data-k]').forEach(function (b) { b.disabled = true; if ((+b.getAttribute('data-k') === 0 ? 'O' : 'X') === q.a) b.classList.add('ans'); });
      this.el.querySelector('[data-k="' + k + '"]').classList.add(ok ? 'right' : 'wrong');
      var last = this.i === d.questions.length - 1;
      var fb = this.el.querySelector('.qz-fb');
      fb.className = 'qz-fb show ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? '정답입니다' : '아쉬워요, 정답은 ' + q.a + '입니다') + '</b><p>' + esc(q.exp) + '</p><button type="button" class="btn btn-green qz-next">' + (last ? '결과 보기' : '다음 문제 →') + '</button>';
      fb.querySelector('.qz-next').onclick = function () { me.next(); };
      fb.querySelector('.qz-next').focus({ preventScroll: true });
      return;
    }
    this.el.querySelectorAll('[data-k]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-k') === k); });
    setTimeout(function () { me.next(); }, 220);
  };
  Quiz.prototype.next = function () {
    if (this.i < this.d.questions.length - 1) { this.i++; this.render(); } else { this.result(); }
  };
  Quiz.prototype.compute = function () {
    var d = this.d, me = this, raw = 0, max = 0, tags = {}, flags = [], right = 0;
    d.questions.forEach(function (q, i) {
      var k = me.ans[i];
      if (d.mode === 'ox') { if ((k === 0 ? 'O' : 'X') === q.a) right++; return; }
      var o = q.opts[k] || {};
      max += Math.max.apply(null, q.opts.map(function (x) { return x.s || 0; }));
      raw += o.s || 0;
      if (o.flag && flags.indexOf(o.flag) < 0) flags.push(o.flag);
      for (var t in (o.tag || {})) tags[t] = (tags[t] || 0) + o.tag[t];
    });
    var r = { flags: flags, tags: tags };
    if (d.mode === 'ox') { r.right = right; r.pct = right / d.questions.length; r.band = d.bands.filter(function (b) { return r.pct <= b.upTo; })[0]; r.big = right + '<small>/' + d.questions.length + '</small>'; r.label = '맞힌 개수'; r.gauge = r.pct; }
    else if (d.mode === 'score') {
      r.pct = max ? raw / max : 0;
      r.band = d.bands.filter(function (b) { return r.pct <= b.upTo + 1e-9; })[0] || d.bands[d.bands.length - 1];
      if (d.display === 'health') { r.num = Math.max(0, 100 - Math.round(r.pct * 100)); r.big = r.num + '<small>점</small>'; r.label = '발 건강 점수'; r.gauge = r.num / 100; }
      else { r.num = Math.round(r.pct * 100); r.big = r.num + '<small>%</small>'; r.label = '위험도'; r.gauge = r.pct; }
    } else {
      var best = null, bv = -1;
      (d.order || Object.keys(d.results)).forEach(function (t) { var v = tags[t] || 0; if (v > bv) { bv = v; best = t; } });
      if (flags.indexOf('red') > -1 && d.results.hospital) best = 'hospital';
      r.key = best; r.band = d.results[best];
    }
    return r;
  };
  Quiz.prototype.result = function () {
    var d = this.d, me = this, r = this.compute(), b = r.band, base = B();
    var topTag = null;
    if (d.mode === 'score' && d.display === 'health') { var bv = 0; for (var t in r.tags) if (r.tags[t] > bv) { bv = r.tags[t]; topTag = t; } }
    if (d.mode === 'type' && b.tag) topTag = b.tag;
    var concern = d.c && d.c !== '기타' ? d.c : (topTag && TAGS[topTag] ? TAGS[topTag].c : '기타');
    var summary = d.title + ' 결과: ' + b.title + (r.big ? ' (' + r.label + ' ' + r.big.replace(/<[^>]+>/g, '') + ')' : '');
    try { localStorage.setItem('af_quiz_last', JSON.stringify({ id: this.id, title: d.title, result: b.title, summary: summary, c: concern, at: Date.now() })); } catch (e) { }
    track('quiz_complete', { quiz: this.id, result: b.title });

    var h = '<div class="qz qz-res"><span class="qz-no">RESULT · ' + esc(d.title) + '</span>';
    if (r.big) {
      var deg = Math.round(r.gauge * 360), col = d.display === 'risk' ? (r.pct > 0.45 ? '#b5523b' : r.pct > 0.2 ? '#b8955a' : '#2f5a4a') : (d.mode === 'ox' || r.gauge >= 0.6 ? '#2f5a4a' : r.gauge >= 0.4 ? '#b8955a' : '#b5523b');
      h += '<div class="qz-gauge" style="--deg:' + deg + 'deg;--gc:' + col + '"><div><span>' + r.label + '</span><strong>' + r.big + '</strong></div></div>';
    } else { h += '<div class="qz-type">나의 유형</div>'; }
    h += '<h2 class="qz-rt">' + esc(b.title) + '</h2><p class="qz-rd">' + esc(b.desc) + '</p>';
    if (b.service) h += '<div class="qz-svc"><span>추천</span><b>' + esc(b.service) + '</b>' + (b.price ? '<em>' + esc(b.price) + '</em>' : '') + '</div>';
    if (r.flags.length) h += '<div class="qz-flag"><strong>병원이 먼저인지 확인해 주세요</strong>' + r.flags.map(function (f) { return '<p>' + FL[f] + '</p>'; }).join('') + '</div>';
    if (d.mode === 'score' && d.display === 'health' && topTag && TAGS[topTag]) {
      var T = TAGS[topTag];
      h += '<a class="qz-focus" href="' + base + T.link + '"><span>가장 먼저 신경 쓸 부분</span><b>' + esc(T.name) + '</b><i>관련 글 보기 →</i></a>';
    }
    if (b.tips && b.tips.length) h += '<ul class="qz-tips">' + b.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    if (d.mode === 'ox') {
      h += '<details class="qz-review"><summary>문제별 정답 다시 보기</summary><ol>' + d.questions.map(function (q, i) { var ok = ((me.ans[i] === 0 ? 'O' : 'X') === q.a); return '<li class="' + (ok ? 'ok' : 'no') + '"><b>' + esc(q.q) + ' → ' + q.a + '</b><span>' + esc(q.exp) + '</span></li>'; }).join('') + '</ol></details>';
    }
    var links = (b.links || d.links || []);
    if (b.home) links = [['발화장품 가이드 · 하루 15초 루틴', 'foot-cosmetics.html'], ['어바웃풋 스토어', 'shop/index.html']].concat(links);
    if (links.length) h += '<div class="qz-links"><strong>함께 읽으면 좋은 글</strong>' + links.map(function (l) { return '<a href="' + base + l[1] + '">' + esc(l[0]) + ' →</a>'; }).join('') + '</div>';
    h += '<div class="qz-cta"><p>이 결과를 그대로 보내주시면 로라원장이 직접 보고 답해드립니다.</p><div><a class="btn btn-gold" href="' + base + 'contact.html?c=' + encodeURIComponent(concern) + '&from=quiz#form">결과와 사진으로 상담하기</a><button type="button" class="btn btn-green qz-leadbtn">간편 상담 신청</button><a class="btn btn-outline" href="tel:055-256-7396">전화 055-256-7396</a></div></div>';
    h += '<div class="qz-tools"><button type="button" class="qz-retry">↺ 다시 하기</button><button type="button" class="qz-share">결과 공유하기</button><a href="' + base + 'foot-test/index.html">다른 테스트 보기</a></div>';
    h += '<p class="qz-note">이 테스트는 생활 습관을 돌아보기 위한 참고용 셀프 체크이며, 의학적 진단을 대신하지 않습니다. 어바웃풋은 의료기관이 아닌 발 관리 전문 케어샵입니다.</p></div>';
    var others = ORDER.filter(function (x) { return x !== me.id; }).slice(0, 3);
    if (!this.opt.compact) h += '<div class="qz-others"><strong>이런 테스트도 있어요</strong><div class="qt-grid mini">' + others.map(function (x) { return testCard(x, 'mini'); }).join('') + '</div></div>';
    this.el.innerHTML = h;
    this.focus();
    this.el.querySelector('.qz-retry').onclick = function () { me.ans = []; me.i = 0; me.render(); me.focus(); };
    this.el.querySelector('.qz-leadbtn').onclick = function () { if (window.AFUI) AFUI.openLead({ c: concern, note: summary }); };
    this.el.querySelector('.qz-share').onclick = function () {
      var url = location.origin + '/foot-test/' + me.id + '.html', text = '[어바웃풋 발 테스트] 내 결과는 "' + b.title + '". 당신의 발은 어떤가요?';
      if (navigator.share) { navigator.share({ title: d.title, text: text, url: url }).catch(function () { }); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(text + ' ' + url); this.textContent = '링크를 복사했어요'; }
    };
  };
  window.AFQuiz = Quiz;

  function boot() {
    document.querySelectorAll('[data-quiz]').forEach(function (el) {
      new Quiz(el, el.getAttribute('data-quiz'), { intro: el.getAttribute('data-intro') !== 'no', compact: el.hasAttribute('data-compact') });
    });
    document.querySelectorAll('[data-quiz-cards]').forEach(function (el) {
      var ids = (el.getAttribute('data-quiz-cards') || '').split(',').filter(Boolean);
      el.innerHTML = (ids.length ? ids : ORDER).map(function (x) { return testCard(x); }).join('');
    });
    // 메인: OX 카드
    document.querySelectorAll('[data-ox-cards]').forEach(function (el) {
      var qs = (Q['ox-quiz'] || {}).questions || [];
      var pick = el.getAttribute('data-ox-cards').split(',').map(Number);
      el.innerHTML = pick.map(function (n) { var q = qs[n]; return '<div class="ox-card" data-a="' + q.a + '"><span class="tag">발 상식 Q' + (n + 1) + '</span><p class="q">' + esc(q.q) + '</p><div class="ox-btns"><button type="button" data-v="O">O</button><button type="button" data-v="X">X</button></div><div class="ox-ans"><b></b><p>' + esc(q.exp) + '</p></div></div>'; }).join('');
      el.querySelectorAll('.ox-card').forEach(function (c) {
        c.querySelectorAll('button').forEach(function (bt) {
          bt.onclick = function () {
            var ok = bt.getAttribute('data-v') === c.getAttribute('data-a');
            c.classList.add('done', ok ? 'ok' : 'no');
            c.querySelector('.ox-ans b').textContent = (ok ? '정답! ' : '오답, ') + '정답은 ' + c.getAttribute('data-a');
            track('ox_card', { ok: ok });
          };
        });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
