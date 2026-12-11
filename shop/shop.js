/* 어바웃풋 스토어 공통 스크립트 */
(function () {
  var CFG = window.AF_SHOP || {};
  var BASE = window.SHOP_BASE || '';           // shop/ 기준 상대 경로 ('' 또는 '../')
  var qs = new URLSearchParams(location.search);
  if (qs.get('paytest') === '1') sessionStorage.setItem('afs_paytest', '1');
  if (qs.get('paytest') === '0') sessionStorage.removeItem('afs_paytest');
  var TEST = sessionStorage.getItem('afs_paytest') === '1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function won(n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(s) { return String(s || '').replace(/[^0-9]/g, ''); }

  /* ── 장바구니 ── */
  function getCart() { try { return JSON.parse(localStorage.getItem('afs_cart') || '[]'); } catch (e) { return []; } }
  function setCart(c) { localStorage.setItem('afs_cart', JSON.stringify(c)); badge(); }
  function addCart(id, option, qty) {
    var c = getCart(), f = c.filter(function (x) { return x.id === id && (x.option || '') === (option || ''); })[0];
    if (f) f.qty = Math.min(99, f.qty + qty); else c.push({ id: id, option: option || '', qty: qty });
    setCart(c);
  }
  function badge() {
    var n = getCart().reduce(function (a, x) { return a + x.qty; }, 0);
    $$('.cart-count').forEach(function (el) { el.textContent = n; el.style.display = n ? '' : 'none'; });
  }

  /* ── 상품 데이터 ── */
  var _cat = null;
  function catalog() {
    if (_cat) return Promise.resolve(_cat);
    return fetch(BASE + 'products.json?v=' + (window.SHOP_VER || '')).then(function (r) { return r.json(); }).then(function (d) {
      _cat = {}; d.products.forEach(function (p) { _cat[p.id] = p; }); return _cat;
    });
  }
  function isRemote(zip) { var z = Number(digits(zip)); return (z >= 63000 && z <= 63644) || (z >= 40200 && z <= 40240); }
  function calc(cart, cat, zip) {
    var S = CFG.ship || { base: 3000, freeOver: 50000, remote: 5000 }, goods = 0, lines = [];
    cart.forEach(function (c) {
      var p = cat[c.id]; if (!p) return;
      var extra = 0; if (p.options && p.options.length) { var o = p.options.filter(function (x) { return x.name === c.option; })[0]; extra = o ? o.extra : 0; }
      var unit = p.price + extra; goods += unit * c.qty; lines.push({ c: c, p: p, unit: unit, sum: unit * c.qty });
    });
    var fee = goods === 0 ? 0 : (goods >= S.freeOver ? 0 : S.base), remote = goods && isRemote(zip) ? S.remote : 0;
    return { lines: lines, goods: goods, fee: fee, remote: remote, total: goods + fee + remote };
  }

  /* ── 서버 호출 ── */
  function api(payload) {
    if (!CFG.api) return Promise.reject(new Error('주문 서버 연결 전입니다. 055-256-7396 으로 전화 주세요.'));
    return fetch(CFG.api, { method: 'POST', body: JSON.stringify(payload) }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.error || '요청을 처리하지 못했습니다');
      return j;
    });
  }

  /* ── 목록 페이지 ── */
  function initList() {
    var grid = $('#pgrid'); if (!grid) return;
    var cards = $$('.pcard', grid), cur = 'all';
    function apply() {
      var q = ($('#q').value || '').trim().toLowerCase(), n = 0;
      cards.forEach(function (c) {
        var okCat = cur === 'all' || (' ' + c.dataset.cats + ' ').indexOf(' ' + cur + ' ') > -1;
        var okQ = !q || c.dataset.search.indexOf(q) > -1;
        c.style.display = okCat && okQ ? '' : 'none'; if (okCat && okQ) n++;
      });
      $('#empty').style.display = n ? 'none' : '';
      $('#count').textContent = n + '개 상품';
    }
    $$('.cat-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { $$('.cat-tabs button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); cur = b.dataset.cat; apply(); history.replaceState(null, '', cur === 'all' ? location.pathname : '?c=' + cur); });
    });
    $('#q').addEventListener('input', apply);
    $('#sort').addEventListener('change', function () {
      var v = this.value;
      cards.sort(function (a, b) {
        if (v === 'low') return a.dataset.price - b.dataset.price;
        if (v === 'high') return b.dataset.price - a.dataset.price;
        return a.dataset.rank - b.dataset.rank;
      }).forEach(function (c) { grid.appendChild(c); });
    });
    var pre = qs.get('c'); if (pre) { var b = $('.cat-tabs button[data-cat="' + pre + '"]'); if (b) b.click(); }
    apply();
  }

  /* ── 상세 페이지 ── */
  function initProduct() {
    var box = $('#buybox'); if (!box) return;
    var id = box.dataset.id, price = Number(box.dataset.price), sel = $('#opt'), qty = $('#qty');
    $$('.thumbs button').forEach(function (b) {
      b.addEventListener('click', function () { $('.main-img img').src = b.dataset.src; $$('.thumbs button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); });
    });
    function extra() { if (!sel || !sel.value) return 0; return Number(sel.selectedOptions[0].dataset.extra || 0); }
    function upd() { var q = Math.max(1, Math.min(99, parseInt(qty.value, 10) || 1)); qty.value = q; $('#total').textContent = won((price + extra()) * q); }
    $('#minus').onclick = function () { qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) - 1); upd(); };
    $('#plus').onclick = function () { qty.value = Math.min(99, (parseInt(qty.value, 10) || 1) + 1); upd(); };
    qty.addEventListener('input', upd); if (sel) sel.addEventListener('change', upd);
    function put() {
      if (sel && !sel.value) { alert('옵션을 선택해 주세요.'); sel.focus(); return false; }
      addCart(id, sel ? sel.value : '', parseInt(qty.value, 10) || 1); return true;
    }
    $('#addcart').onclick = function () { if (put()) { if (confirm('장바구니에 담았습니다. 장바구니로 이동할까요?')) location.href = BASE + 'cart.html'; } };
    $('#buynow').onclick = function () { if (put()) location.href = BASE + 'cart.html#checkout'; };
    upd();
  }

  /* ── 장바구니 + 주문서 ── */
  var widgets = null, widgetAmount = 0;
  function payMode() {
    var r = $('input[name=pay]:checked'); return r ? r.value : 'request';
  }
  function tossKey() { return TEST ? CFG.tossTestClientKey : CFG.tossClientKey; }
  function initCart() {
    var wrap = $('#cart'); if (!wrap) return;
    if (TEST) document.body.insertAdjacentHTML('afterbegin', '<div class="testbar">테스트 결제 모드입니다. 실제로 돈이 빠져나가지 않으며, 비트팩토리로 발주되지 않습니다. <a href="?paytest=0" style="text-decoration:underline">끄기</a></div>');
    // 결제수단 구성
    var pm = $('#pay-methods'), opts = [];
    if (tossKey()) opts.push(['toss', '카드 · 간편결제 · 계좌이체', '토스페이먼츠 안전결제']);
    if (CFG.bankInfo && !TEST) opts.push(['bank', '무통장 입금', CFG.bankInfo]);
    if (!opts.length) opts.push(['request', '주문 접수 후 결제 안내', '주문을 남기시면 어바웃풋이 확인 후 결제 방법(계좌·카드)을 문자/전화로 안내해 드립니다. 결제 확인 즉시 발송 준비가 시작됩니다.']);
    pm.innerHTML = opts.map(function (o, i) { return '<label><input type="radio" name="pay" value="' + o[0] + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></span></label>'; }).join('');
    $$('input[name=pay]').forEach(function (r) { r.addEventListener('change', render); });

    function render() {
      catalog().then(function (cat) {
        var cart = getCart().filter(function (c) { return cat[c.id]; }); setCart(cart);
        var z = $('#zip') ? $('#zip').value : '', r = calc(cart, cat, z);
        var list = $('#cart-lines');
        if (!cart.length) { list.innerHTML = '<div class="empty">장바구니가 비어 있습니다.<br><br><a class="btn btn-green" href="' + BASE + 'index.html">상품 보러 가기</a></div>'; $('#checkout').style.display = 'none'; }
        else {
          $('#checkout').style.display = '';
          list.innerHTML = r.lines.map(function (l, i) {
            return '<div class="cline"><a href="' + BASE + 'p/' + l.p.id + '.html"><img src="' + BASE + l.p.images[0] + '" alt=""></a><div><div class="nm">' + esc(l.p.name) + '</div>' + (l.c.option ? '<div class="op">옵션: ' + esc(l.c.option) + '</div>' : '') + '<div class="op">' + won(l.unit) + '</div></div><div class="rt"><div class="qty"><button type="button" data-i="' + i + '" data-d="-1">−</button><input value="' + l.c.qty + '" data-i="' + i + '" inputmode="numeric"><button type="button" data-i="' + i + '" data-d="1">+</button></div><b>' + won(l.sum) + '</b><button class="del" type="button" data-del="' + i + '">삭제</button></div></div>';
          }).join('');
          $$('.qty button', list).forEach(function (b) { b.onclick = function () { var c = getCart(); var it = c[b.dataset.i]; it.qty = Math.max(1, Math.min(99, it.qty + Number(b.dataset.d))); setCart(c); render(); }; });
          $$('.qty input', list).forEach(function (inp) { inp.onchange = function () { var c = getCart(); c[inp.dataset.i].qty = Math.max(1, Math.min(99, parseInt(inp.value, 10) || 1)); setCart(c); render(); }; });
          $$('[data-del]', list).forEach(function (b) { b.onclick = function () { var c = getCart(); c.splice(b.dataset.del, 1); setCart(c); render(); }; });
        }
        $('#s-goods').textContent = won(r.goods);
        $('#s-fee').textContent = r.fee ? won(r.fee) : (r.goods ? '무료' : '0원');
        $('#s-remote-row').style.display = r.remote ? '' : 'none';
        $('#s-remote').textContent = won(r.remote);
        $('#s-total').textContent = won(r.total);
        var S = CFG.ship || { freeOver: 50000 };
        $('#free-hint').textContent = r.goods && r.goods < S.freeOver ? won(S.freeOver - r.goods) + ' 더 담으면 무료배송' : '';
        $('#paybtn').textContent = won(r.total) + ' 주문하기';
        // 토스 결제위젯
        var toss = payMode() === 'toss';
        $('#toss-box').style.display = toss ? '' : 'none';
        if (toss && r.total > 0) mountToss(r.total);
      });
    }
    function mountToss(amount) {
      if (!window.TossPayments) { var s = document.createElement('script'); s.src = 'https://js.tosspayments.com/v2/standard'; s.onload = function () { mountToss(amount); }; document.head.appendChild(s); return; }
      if (!widgets) {
        widgets = TossPayments(tossKey()).widgets({ customerKey: TossPayments.ANONYMOUS });
        widgets.setAmount({ currency: 'KRW', value: amount }).then(function () {
          widgetAmount = amount;
          return Promise.all([widgets.renderPaymentMethods({ selector: '#toss-methods', variantKey: 'DEFAULT' }), widgets.renderAgreement({ selector: '#toss-agree', variantKey: 'AGREEMENT' })]);
        }).catch(function (e) { $('#toss-methods').innerHTML = '<p class="msg err">결제창을 불러오지 못했습니다: ' + esc(e.message) + '</p>'; });
      } else if (widgetAmount !== amount) { widgetAmount = amount; widgets.setAmount({ currency: 'KRW', value: amount }); }
    }
    // 주소 찾기
    $('#zipbtn').onclick = function () {
      function open() {
        new daum.Postcode({ oncomplete: function (d) { $('#zip').value = d.zonecode; $('#addr').value = d.roadAddress || d.jibunAddress; $('#addr2').focus(); render(); } }).open();
      }
      if (window.daum && daum.Postcode) open();
      else { var s = document.createElement('script'); s.src = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'; s.onload = open; document.head.appendChild(s); }
    };
    $('#same').onchange = function () { if (this.checked) { $('#r-name').value = $('#o-name').value; $('#r-phone').value = $('#o-phone').value; } };
    $('#o-name').oninput = $('#o-phone').oninput = function () { if ($('#same').checked) { $('#r-name').value = $('#o-name').value; $('#r-phone').value = $('#o-phone').value; } };

    $('#order-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = $('#order-msg'), btn = $('#paybtn');
      function err(t) { msg.className = 'msg err'; msg.textContent = t; }
      var cart = getCart(); if (!cart.length) return err('장바구니가 비어 있습니다.');
      var o = { name: $('#o-name').value.trim(), phone: $('#o-phone').value.trim(), email: $('#o-email').value.trim() };
      var r = { name: $('#r-name').value.trim(), phone: $('#r-phone').value.trim(), zip: $('#zip').value.trim(), addr: $('#addr').value.trim(), addr2: $('#addr2').value.trim(), memo: $('#memo').value.trim() };
      if (!o.name || digits(o.phone).length < 10) return err('주문자 이름과 휴대폰 번호를 확인해 주세요.');
      if (!r.name || digits(r.phone).length < 9) return err('받는 분 이름과 연락처를 확인해 주세요.');
      if (!r.zip || !r.addr) return err('주소 찾기로 주소를 입력해 주세요.');
      if (!$('#agree').checked) return err('구매 조건 확인 및 개인정보 제공에 동의해 주세요.');
      catalog().then(function (cat) {
        var c = calc(cart, cat, r.zip), mode = payMode();
        btn.disabled = true; btn.textContent = '주문 접수 중...'; msg.className = 'msg'; msg.textContent = '';
        return api({ action: 'order.create', items: cart, orderer: o, receiver: r, agree: true, payMethod: mode, test: TEST && mode === 'toss', expectTotal: c.total, source: sessionStorage.getItem('af_src') || '', hp: $('#hp').value }).then(function (res) {
          sessionStorage.setItem('afs_last', JSON.stringify({ orderId: res.orderId, phone: o.phone, amount: res.amount, mode: res.mode, bank: res.bank }));
          if (res.mode === 'toss' || res.mode === 'toss-test') {
            btn.textContent = '결제창 여는 중...';
            var base = location.href.replace(/cart\.html.*$/, '');
            return widgets.requestPayment({ orderId: res.orderId, orderName: res.orderName, successUrl: base + 'complete.html', failUrl: base + 'complete.html?fail=1', customerName: o.name, customerEmail: o.email || undefined, customerMobilePhone: digits(o.phone) });
          }
          localStorage.removeItem('afs_cart');
          location.href = BASE + 'complete.html?orderId=' + encodeURIComponent(res.orderId) + '&mode=' + res.mode;
        });
      }).catch(function (e) { err(e.message || String(e)); btn.disabled = false; render(); });
    });
    render();
    if (location.hash === '#checkout') setTimeout(function () { var el = $('#checkout'); if (el) el.scrollIntoView(); }, 300);
  }

  /* ── 주문 완료 ── */
  function initComplete() {
    var box = $('#complete'); if (!box) return;
    var last = {}; try { last = JSON.parse(sessionStorage.getItem('afs_last') || '{}'); } catch (e) {}
    function show(h) { box.innerHTML = h; }
    function lookupBtn(id) { return '<p style="margin-top:22px"><a class="btn btn-green" href="order.html?o=' + encodeURIComponent(id) + '">주문조회 · 배송 확인</a> <a class="btn btn-outline" href="index.html">쇼핑 계속하기</a></p>'; }
    if (qs.get('fail')) {
      show('<h1>결제가 완료되지 않았습니다</h1><p class="msg err">' + esc(qs.get('message') || '결제가 취소되었습니다.') + '</p><p style="margin-top:20px"><a class="btn btn-green" href="cart.html">장바구니로 돌아가기</a></p>');
      return;
    }
    if (qs.get('paymentKey')) {
      show('<h1>결제를 확인하고 있습니다...</h1><p>창을 닫지 말고 잠시만 기다려 주세요.</p>');
      api({ action: 'pay.confirm', paymentKey: qs.get('paymentKey'), orderId: qs.get('orderId'), amount: Number(qs.get('amount')) }).then(function (r) {
        localStorage.removeItem('afs_cart'); badge();
        show('<span class="eyebrow">ORDER COMPLETE</span><h1>결제가 완료되었습니다</h1><p>주문번호 <b>' + esc(r.orderId) + '</b> · 결제금액 <b>' + won(r.amount) + '</b></p><div class="notice-box" style="margin-top:18px">주문은 공급사 <b>' + esc((CFG.partner || {}).name || '비트팩토리') + '</b>로 바로 전달되었습니다. 비트팩토리에서 직접 포장·발송하며, 발송되면 송장번호를 문자로 알려드려요. 배송·교환·반품 문의는 주문조회 화면에서 남겨 주시면 비트팩토리가 답변합니다.</div>' + lookupBtn(r.orderId));
      }).catch(function (e) {
        show('<h1>결제 확인 중 문제가 생겼습니다</h1><p class="msg err">' + esc(e.message) + '</p><p>결제가 되었는데 이 화면이 보인다면 주문번호 <b>' + esc(qs.get('orderId')) + '</b>와 함께 055-256-7396 으로 연락 주세요.</p>');
      });
      return;
    }
    var id = qs.get('orderId') || last.orderId, mode = qs.get('mode') || last.mode;
    if (!id) { show('<h1>주문 정보가 없습니다</h1>' + lookupBtn('')); return; }
    badge();
    if (mode === 'bank') show('<span class="eyebrow">ORDER RECEIVED</span><h1>주문이 접수되었습니다</h1><p>주문번호 <b>' + esc(id) + '</b> · 입금하실 금액 <b>' + won(last.amount) + '</b></p><div class="notice-box" style="margin-top:18px"><b>입금 계좌</b><br>' + esc(last.bank || CFG.bankInfo || '') + '<br><br>입금이 확인되면 공급사 비트팩토리로 바로 발주되어 발송이 시작됩니다. 주문 후 3일 안에 입금되지 않으면 주문이 취소될 수 있습니다.</div>' + lookupBtn(id));
    else show('<span class="eyebrow">ORDER RECEIVED</span><h1>주문이 접수되었습니다</h1><p>주문번호 <b>' + esc(id) + '</b>' + (last.amount ? ' · 결제하실 금액 <b>' + won(last.amount) + '</b>' : '') + '</p><div class="notice-box" style="margin-top:18px">어바웃풋이 주문을 확인한 뒤 <b>결제 방법을 문자 또는 전화로 안내</b>해 드립니다(영업시간 기준 당일). 결제가 확인되면 공급사 비트팩토리로 바로 발주되어 발송이 시작됩니다. 급하시면 <a href="tel:055-256-7396" style="text-decoration:underline">055-256-7396</a> 으로 전화 주세요.</div>' + lookupBtn(id));
  }

  /* ── 주문조회 + CS ── */
  var STEPS = ['결제대기', '발주완료', '배송준비중', '배송중', '배송완료'];
  function trackUrl(carrier, no) {
    no = digits(no);
    if (/CJ|대한통운/.test(carrier)) return 'https://trace.cjlogistics.com/next/tracking.html?wblNo=' + no;
    if (/한진/.test(carrier)) return 'https://www.hanjin.com/kor/CMS/DeliveryMgr/WaybillResult.do?mCode=MN038&schLang=KR&wblnumText2=' + no;
    if (/우체국/.test(carrier)) return 'https://service.epost.go.kr/trace.RetrieveDomRigiTraceList.comm?sid1=' + no;
    if (/롯데/.test(carrier)) return 'https://www.lotteglogis.com/home/reservation/tracking/linkView?InvNo=' + no;
    return 'https://www.ilogen.com/web/personal/trace/' + no;
  }
  function initOrder() {
    var f = $('#lookup'); if (!f) return;
    var last = {}; try { last = JSON.parse(sessionStorage.getItem('afs_last') || '{}'); } catch (e) {}
    if (qs.get('o')) f.oid.value = qs.get('o');
    if (last.orderId && f.oid.value === last.orderId && last.phone) f.phone.value = last.phone;
    function load() {
      var out = $('#order-out'), m = $('#lookup-msg');
      m.textContent = '조회 중...'; m.className = 'msg';
      api({ action: 'order.lookup', orderId: f.oid.value.trim(), phone: f.phone.value }).then(function (r) {
        m.textContent = '';
        var o = r.order, idx = STEPS.indexOf(o.status);
        var h = '<div class="box"><h2>주문 ' + esc(o.id) + (o.test ? ' <span class="badge red">테스트</span>' : '') + '</h2><p style="color:var(--muted);font-size:14px">' + esc(o.date) + ' · ' + esc(o.pay) + '</p>';
        if (idx > -1) h += '<div class="steps">' + STEPS.map(function (s, i) { return '<div class="' + (i <= idx ? 'on' : '') + '">' + s + '</div>'; }).join('') + '</div>';
        else h += '<p style="margin:12px 0"><span class="st s4">' + esc(o.status) + '</span></p>';
        if (o.bank) h += '<div class="notice-box" style="margin:12px 0"><b>입금 계좌</b> ' + esc(o.bank) + ' · ' + won(o.total) + '</div>';
        if (o.tracking) h += '<div class="notice-box" style="margin:12px 0"><b>' + esc(o.carrier || '로젠택배') + '</b> ' + esc(o.tracking) + ' <a class="sbtn fill" target="_blank" rel="noopener" href="' + trackUrl(o.carrier || '', o.tracking) + '">배송조회</a></div>';
        h += o.lines.map(function (l) { return '<div class="sum-row"><span>' + esc(l.name) + (l.option ? ' [' + esc(l.option) + ']' : '') + ' × ' + l.qty + '</span><span>' + won(l.sum) + '</span></div>'; }).join('');
        h += '<div class="sum-row"><span>배송비</span><span>' + won(o.ship) + '</span></div><div class="sum-row total"><span>결제금액</span><b>' + won(o.total) + '</b></div>';
        h += '<p style="font-size:14px;color:var(--muted);margin-top:10px">받는 분 ' + esc(o.receiver) + ' · ' + esc(o.addr) + '</p></div>';
        h += '<div class="box"><h2>배송 · 교환 · 반품 문의</h2><p style="font-size:14.5px;color:var(--muted)">이 상품의 배송과 교환·반품은 공급사 <b>' + esc((CFG.partner || {}).name || '비트팩토리') + '</b>가 직접 처리합니다. 남겨 주신 문의는 비트팩토리와 어바웃풋에 동시에 전달되고, 답변이 등록되면 문자로 알려드립니다.' + ((CFG.partner || {}).phone ? ' 급한 배송 문의: ' + esc(CFG.partner.phone) : '') + '</p>';
        h += (r.cs.length ? r.cs.map(function (c) { return '<div class="cs-item"><b>[' + esc(c.type) + ']</b> <span style="color:var(--muted);font-size:13px">' + esc(c.date) + ' · ' + esc(c.status) + '</span><div style="white-space:pre-line">' + esc(c.message) + '</div>' + (c.reply ? '<div class="rep"><b>' + esc(c.by || '답변') + '</b> <span style="color:var(--muted);font-size:13px">' + esc(c.replyAt) + '</span><div style="white-space:pre-line">' + esc(c.reply) + '</div></div>' : '') + '</div>'; }).join('') : '');
        h += '<form id="csf" class="frm" style="margin-top:12px"><label>문의 유형</label><select name="type"><option>배송문의</option><option>교환</option><option>반품</option><option>주문취소</option><option>상품문의</option><option>기타</option></select><label>내용</label><textarea name="message" placeholder="예) 받은 비트 중 하나가 파손되어 교환을 원합니다. (사진은 문자로 보내드릴게요)"></textarea><button class="btn btn-green" style="margin-top:12px">문의 남기기</button><p class="msg" id="cs-msg"></p></form></div>';
        out.innerHTML = h;
        $('#csf').onsubmit = function (ev) {
          ev.preventDefault(); var cm = $('#cs-msg'), b = this.querySelector('button');
          b.disabled = true; cm.className = 'msg'; cm.textContent = '보내는 중...';
          api({ action: 'cs.create', orderId: o.id, phone: f.phone.value, type: this.type.value, message: this.message.value }).then(function (x) {
            cm.className = 'msg ok'; cm.textContent = x.cancelled ? '결제 전 주문이라 바로 취소되었습니다.' : '문의가 접수되었습니다. 비트팩토리·어바웃풋이 확인 후 답변드립니다.'; setTimeout(load, 900);
          }).catch(function (e) { cm.className = 'msg err'; cm.textContent = e.message; b.disabled = false; });
        };
      }).catch(function (e) { m.className = 'msg err'; m.textContent = e.message; $('#order-out').innerHTML = ''; });
    }
    f.addEventListener('submit', function (ev) { ev.preventDefault(); load(); });
    if (f.oid.value && f.phone.value) load();
  }

  window.AFS = { api: api, won: won, esc: esc, digits: digits, catalog: catalog, trackUrl: trackUrl, getCart: getCart, setCart: setCart, badge: badge, TEST: TEST };
  document.addEventListener('DOMContentLoaded', function () { badge(); initList(); initProduct(); initCart(); initComplete(); initOrder(); });
})();
