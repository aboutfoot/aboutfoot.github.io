/* 어바웃풋 스토어 - 비트팩토리 파트너센터 / 어바웃풋 관리자 */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var won = AFS.won, esc = AFS.esc;
  var KEY = sessionStorage.getItem('afs_pkey') || '', DATA = null, TAB = 'ship';
  var CARRIERS = ['로젠택배', 'CJ대한통운', '한진택배', '롯데택배', '우체국택배'];

  function stCls(s) { return /결제대기/.test(s) ? 's1' : /발주완료|배송준비중/.test(s) ? 's2' : /배송중|배송완료|교환완료/.test(s) ? 's3' : 's4'; }
  function call(p) { p.key = KEY; return AFS.api(p); }
  function toast(t, bad) { var m = $('#pc-msg'); m.className = 'msg ' + (bad ? 'err' : 'ok'); m.textContent = t; }

  function login(ev) {
    if (ev) ev.preventDefault();
    KEY = $('#pkey').value.trim() || KEY;
    if (!KEY) return;
    if (!$('#pc-msg').textContent) toast('불러오는 중...');
    call({ action: 'partner.list' }).then(function (d) {
      DATA = d; sessionStorage.setItem('afs_pkey', KEY);
      $('#login').style.display = 'none'; $('#pc').style.display = '';
      $('#who').textContent = d.role === 'admin' ? '어바웃풋 관리자' : '비트팩토리 파트너센터';
      $$('.admin-only').forEach(function (e) { e.style.display = d.role === 'admin' ? '' : 'none'; });
      if ($('#pc-msg').textContent === '불러오는 중...') toast('');
      draw();
    }).catch(function (e) { toast(e.message, true); sessionStorage.removeItem('afs_pkey'); $('#login').style.display = ''; $('#pc').style.display = 'none'; });
  }
  function reload() { return login(); }

  function lines(o) { return o.lines.map(function (l) { return esc(l.name) + (l.option ? ' [' + esc(l.option) + ']' : '') + ' × <b>' + l.qty + '</b>'; }).join('<br>'); }
  function addr(o) { return esc(o.receiver) + ' · ' + esc(o.receiverPhone) + '<br>(' + esc(o.zip) + ') ' + esc(o.addr) + ' ' + esc(o.addr2) + (o.memo ? '<br><span style="color:#b03a2e">메모: ' + esc(o.memo) + '</span>' : ''); }

  function draw() {
    $$('.pc-tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === TAB); });
    var d = DATA, out = $('#pc-body'), admin = d.role === 'admin';
    var toShip = d.orders.filter(function (o) { return /발주완료|배송준비중/.test(o.status); });
    var openCs = d.cs.filter(function (c) { return c.status !== '답변완료'; });
    $('#n-ship').textContent = toShip.length; $('#n-cs').textContent = openCs.length;
    var pend = d.orders.filter(function (o) { return o.status === '결제대기'; });
    if ($('#n-pay')) $('#n-pay').textContent = pend.length;

    if (TAB === 'ship') {
      out.innerHTML = '<p style="margin-bottom:12px">결제가 끝나 발송해야 할 주문입니다. 보내는 분은 <b>어바웃풋 (055-256-7396)</b>으로 적어 주세요. ' +
        '<button class="sbtn" id="csv">송장출력용 엑셀(CSV) 받기</button> <label class="sbtn" style="display:inline-block">송장 일괄 업로드(CSV)<input type="file" id="csvup" accept=".csv,text/csv" style="display:none"></label></p>' +
        table(toShip, true);
      $('#csv').onclick = function () { csv(toShip); };
      $('#csvup').onchange = upload;
    } else if (TAB === 'all') {
      out.innerHTML = table(d.orders, false);
    } else if (TAB === 'pay') {
      out.innerHTML = '<p style="margin-bottom:12px">결제 확인 전 주문입니다. 고객에게 결제를 받은 뒤 [결제확인]을 누르면 비트팩토리로 자동 발주됩니다.</p>' + table(pend, false);
    } else if (TAB === 'cs') {
      out.innerHTML = d.cs.length ? d.cs.map(function (c) {
        var o = d.orders.filter(function (x) { return x.id === c.orderId; })[0];
        return '<div class="box"><b>[' + esc(c.type) + ']</b> ' + esc(c.orderId) + ' <span class="st ' + (c.status === '답변완료' ? 's3' : 's1') + '">' + esc(c.status) + '</span> <span style="color:var(--muted);font-size:13px">' + esc(c.date) + ' · 고객 ' + esc(c.phone) + '</span>' +
          (o ? '<div style="font-size:13.5px;color:var(--muted);margin-top:4px">' + lines(o) + ' · 상태 ' + esc(o.status) + (o.tracking ? ' · ' + esc(o.carrier) + ' ' + esc(o.tracking) : '') + '</div>' : '') +
          '<div style="white-space:pre-line;margin:8px 0">' + esc(c.message) + '</div>' +
          (c.reply ? '<div class="cs-item"><div class="rep"><b>' + esc(c.by) + '</b> ' + esc(c.replyAt) + '<div style="white-space:pre-line">' + esc(c.reply) + '</div></div></div>' : '') +
          '<div class="frm"><textarea data-cs="' + esc(c.id) + '" placeholder="고객에게 보낼 답변 (교환·반품 회수 안내, 배송 일정 등)"></textarea><button class="sbtn fill" data-reply="' + esc(c.id) + '">답변 등록</button></div></div>';
      }).join('') : '<p class="empty">접수된 문의가 없습니다.</p>';
      $$('[data-reply]').forEach(function (b) {
        b.onclick = function () {
          var t = $('textarea[data-cs="' + b.dataset.reply + '"]').value; b.disabled = true;
          call({ action: 'partner.csReply', csId: b.dataset.reply, reply: t }).then(function () { toast('답변을 등록했습니다. 고객에게 알림이 갑니다.'); reload(); }).catch(function (e) { toast(e.message, true); b.disabled = false; });
        };
      });
    } else if (TAB === 'settle') {
      var months = {};
      d.orders.forEach(function (o) {
        if (o.test || !o.paidAt || /취소완료|반품완료/.test(o.status)) return;
        var m = String(o.paidAt).slice(0, 7); months[m] = months[m] || { n: 0, goods: 0, ship: 0, total: 0 };
        months[m].n++; months[m].goods += Number(o.goods || 0); months[m].ship += Number(o.ship || 0); months[m].total += Number(o.total || 0);
      });
      var keys = Object.keys(months).sort().reverse();
      out.innerHTML = '<div class="box"><h2>월별 판매 (테스트·취소·반품 제외)</h2>' + (keys.length ? '<table class="pc-table"><tr><th>월</th><th>주문수</th><th>상품금액</th><th>배송비</th><th>결제금액</th></tr>' + keys.map(function (k) { var x = months[k]; return '<tr><td>' + k + '</td><td>' + x.n + '</td><td>' + won(x.goods) + '</td><td>' + won(x.ship) + '</td><td><b>' + won(x.total) + '</b></td></tr>'; }).join('') + '</table>' : '<p>아직 판매가 없습니다.</p>') +
        '<p style="font-size:14px;color:var(--muted);margin-top:10px">비트팩토리에 보낼 금액 = 상품별 공급가 × 수량 (+ 배송비 정산 방식은 계약대로). 주문 상세는 구글 시트에서 엑셀로 받을 수 있습니다.</p></div>' +
        '<div class="box"><h2>설정</h2><div class="frm">' +
        field('PARTNER_EMAIL', '비트팩토리 발주·CS 메일 주소', '발주서와 CS 문의가 이 메일로 자동 발송됩니다') +
        field('OWNER_EMAIL', '어바웃풋 알림 메일', '') +
        field('OWNER_PHONE', '원장님 휴대폰 (문자 알림)', '솔라피 설정 후 새 주문을 문자로 받습니다') +
        field('BANK_INFO', '무통장 입금 계좌 (서버)', '예: 농협 000-0000-0000-00 김민경. 홈페이지 config.js 의 bankInfo 도 함께 넣어야 결제수단에 보입니다') +
        field('TOSS_SECRET_KEY', '토스페이먼츠 시크릿 키 (live_gsk_...)', '설정 여부만 표시됩니다. 바꿀 때만 입력') +
        field('SOLAPI_API_KEY', '솔라피 API Key', '') + field('SOLAPI_API_SECRET', '솔라피 API Secret', '') + field('SMS_FROM', '문자 발신번호', '솔라피에 등록된 번호') +
        '<button class="btn btn-green" id="save-set" style="margin-top:14px">설정 저장</button> <a class="sbtn" target="_blank" href="' + esc(d.settings.SHEET) + '">주문 DB 시트 열기</a></div></div>';
      $('#save-set').onclick = function () {
        var set = {};
        $$('[data-set]').forEach(function (i) { if (i.value !== i.defaultValue) set[i.dataset.set] = i.value; });
        if (!Object.keys(set).length) return toast('바뀐 값이 없습니다.');
        call({ action: 'admin.settings', set: set }).then(function (r) { toast('저장했습니다: ' + r.changed.join(', ')); reload(); }).catch(function (e) { toast(e.message, true); });
      };
    }
    bind();
  }
  function field(k, label, help) {
    var v = DATA.settings[k] || ''; var secret = /SECRET|API_KEY/.test(k);
    return '<label>' + esc(label) + (secret && v ? ' <span class="badge">설정됨</span>' : '') + '</label><input data-set="' + k + '" value="' + (secret ? '' : esc(v)) + '" placeholder="' + esc(help || '') + '">';
  }
  function table(list, shipMode) {
    var admin = DATA.role === 'admin';
    if (!list.length) return '<p class="empty">해당 주문이 없습니다.</p>';
    return '<div class="pc-wrap"><table class="pc-table"><tr><th>주문</th><th>상품</th><th>받는 분 · 주소</th><th>상태 · 송장</th>' + (admin ? '<th>결제</th>' : '') + '<th>처리</th></tr>' +
      list.map(function (o) {
        var canShip = /발주완료|배송준비중|배송중/.test(o.status);
        return '<tr><td><b>' + esc(o.id) + '</b>' + (o.test ? ' <span class="badge red">테스트</span>' : '') + '<br><span style="color:var(--muted)">' + esc(o.date) + '</span><br>주문자 ' + esc(o.orderer) + ' ' + esc(o.ordererPhone) + '</td>' +
          '<td>' + lines(o) + '</td><td>' + addr(o) + '</td>' +
          '<td><span class="st ' + stCls(o.status) + '">' + esc(o.status) + '</span>' + (o.tracking ? '<br>' + esc(o.carrier) + ' <a style="text-decoration:underline" target="_blank" rel="noopener" href="' + AFS.trackUrl(o.carrier || '', o.tracking) + '">' + esc(o.tracking) + '</a>' : '') +
          (canShip ? '<div style="margin-top:6px"><select data-car="' + esc(o.id) + '">' + CARRIERS.map(function (c) { return '<option' + (c === (o.carrier || '로젠택배') ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select><br><input data-tn="' + esc(o.id) + '" placeholder="송장번호" value="' + esc(o.tracking) + '"> <button class="sbtn fill" data-ship="' + esc(o.id) + '">' + (o.tracking ? '송장수정' : '발송처리') + '</button></div>' : '') + '</td>' +
          (admin ? '<td>' + won(o.total) + '<br><span style="color:var(--muted);font-size:13px">' + esc(o.pay) + (o.paidAt ? '<br>' + esc(o.paidAt) : '') + (o.refund ? '<br>' + esc(o.refund) : '') + '</span></td>' : '') +
          '<td>' + actions(o, admin) + '</td></tr>';
      }).join('') + '</table></div>';
  }
  function actions(o, admin) {
    var h = '';
    if (admin && o.status === '결제대기') h += '<button class="sbtn fill" data-paid="' + esc(o.id) + '">결제확인→발주</button><br>';
    if (o.status === '발주완료') h += '<button class="sbtn" data-st="배송준비중" data-id="' + esc(o.id) + '">주문 확인(포장중)</button><br>';
    if (o.status === '배송중') h += '<button class="sbtn" data-st="배송완료" data-id="' + esc(o.id) + '">배송완료</button><br>';
    if (/교환요청/.test(o.status)) h += '<button class="sbtn" data-st="교환처리중" data-id="' + esc(o.id) + '">교환 처리중</button><br>';
    if (/교환처리중/.test(o.status)) h += '<button class="sbtn" data-st="교환완료" data-id="' + esc(o.id) + '">교환 완료</button><br>';
    if (/반품요청/.test(o.status)) h += '<button class="sbtn" data-st="반품처리중" data-id="' + esc(o.id) + '">반품 회수중</button><br>';
    if (/반품처리중/.test(o.status)) h += '<button class="sbtn" data-st="반품완료" data-id="' + esc(o.id) + '">반품 완료(입고)</button><br>';
    if (admin && !/취소완료/.test(o.status)) h += '<button class="sbtn red" data-cancel="' + esc(o.id) + '">취소·환불</button>';
    return h || '-';
  }
  function bind() {
    $$('[data-ship]').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.ship, tn = $('input[data-tn="' + id + '"]').value, car = $('select[data-car="' + id + '"]').value; b.disabled = true;
        call({ action: 'partner.ship', items: [{ orderId: id, carrier: car, tracking: tn }] }).then(function (r) { if (r.fail.length) toast('송장번호를 확인해 주세요 (8자리 이상 숫자)', true); else toast('발송 처리했습니다. 고객에게 송장번호가 안내됩니다.'); reload(); }).catch(function (e) { toast(e.message, true); b.disabled = false; });
      };
    });
    $$('[data-st]').forEach(function (b) { b.onclick = function () { b.disabled = true; call({ action: 'partner.status', orderId: b.dataset.id, status: b.dataset.st }).then(function () { toast('상태를 바꿨습니다: ' + b.dataset.st); reload(); }).catch(function (e) { toast(e.message, true); b.disabled = false; }); }; });
    $$('[data-paid]').forEach(function (b) { b.onclick = function () { if (!confirm(b.dataset.paid + ' 결제를 확인했나요? 비트팩토리로 바로 발주됩니다.')) return; b.disabled = true; call({ action: 'admin.markPaid', orderId: b.dataset.paid }).then(function () { toast('결제확인 → 비트팩토리 발주 완료'); reload(); }).catch(function (e) { toast(e.message, true); b.disabled = false; }); }; });
    $$('[data-cancel]').forEach(function (b) { b.onclick = function () { var why = prompt('취소 사유를 적어 주세요 (카드 결제는 자동 환불됩니다)', '고객 요청'); if (why === null) return; b.disabled = true; call({ action: 'admin.cancel', orderId: b.dataset.cancel, reason: why }).then(function (r) { toast('취소했습니다: ' + r.note); reload(); }).catch(function (e) { toast(e.message, true); b.disabled = false; }); }; });
  }
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csv(list) {
    var head = ['주문번호', '받는분', '받는분전화', '우편번호', '주소', '상세주소', '품목', '수량', '배송메모', '보내는분', '보내는분전화', '택배사', '송장번호'];
    var rows = list.map(function (o) {
      return [o.id, o.receiver, o.receiverPhone, o.zip, o.addr, o.addr2, o.lines.map(function (l) { return l.name + (l.option ? '[' + l.option + ']' : '') + ' x' + l.qty; }).join(' / '), o.lines.reduce(function (a, l) { return a + l.qty; }, 0), o.memo, '어바웃풋', '055-256-7396', o.carrier || '로젠택배', o.tracking];
    });
    var text = '\ufeff' + [head].concat(rows).map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = '어바웃풋_발송목록_' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
  }
  function parseCsv(t) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var ch = t[i];
      if (q) { if (ch === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  function upload(ev) {
    var file = ev.target.files[0]; if (!file) return;
    var rd = new FileReader();
    rd.onload = function () {
      var rows = parseCsv(String(rd.result).replace(/^\ufeff/, '')), h = rows.shift() || [];
      var iId = h.indexOf('주문번호'), iTn = h.findIndex(function (x) { return /송장|운송장/.test(x); }), iCar = h.indexOf('택배사');
      if (iId < 0 || iTn < 0) return toast('CSV 첫 줄에 "주문번호"와 "송장번호" 열이 있어야 합니다.', true);
      var items = rows.filter(function (r) { return r[iId] && AFS.digits(r[iTn]).length >= 8; }).map(function (r) { return { orderId: r[iId].trim(), tracking: r[iTn], carrier: iCar > -1 && r[iCar] ? r[iCar] : '로젠택배' }; });
      if (!items.length) return toast('송장번호가 들어 있는 줄이 없습니다.', true);
      toast(items.length + '건 송장 등록 중...');
      call({ action: 'partner.ship', items: items }).then(function (r) { toast(r.done.length + '건 발송 처리' + (r.fail.length ? ', 실패 ' + r.fail.length + '건: ' + r.fail.join(', ') : '')); reload(); }).catch(function (e) { toast(e.message, true); });
    };
    rd.readAsText(file, 'utf-8');
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('#login').addEventListener('submit', login);
    $$('.pc-tabs button').forEach(function (b) { b.onclick = function () { TAB = b.dataset.tab; draw(); }; });
    $('#refresh').onclick = reload;
    $('#logout').onclick = function () { sessionStorage.removeItem('afs_pkey'); location.reload(); };
    if (KEY) login();
  });
})();
