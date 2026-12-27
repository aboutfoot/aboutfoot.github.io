/* 어바웃풋 AboutFoot - 공통 스크립트 */
(function(){
  /* ===== 팝업 · 간편상담 · 퀵메뉴 (가연·듀오식 UI) ===== */
  var BASE=window.AF_BASE||'', P=location.pathname, isShop=/\/shop\//.test(P);
  var isHome=/^\/(index\.html)?$/.test(P), isTest=/\/foot-test\//.test(P), isContact=/contact\.html$/.test(P);
  function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild;}
  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function lastQuiz(){try{return JSON.parse(lsGet('af_quiz_last')||'null')}catch(e){return null}}
  var CH=['내성발톱','두꺼운 발톱','티눈·굳은살','뒤꿈치 각질','부모님 발','발화장품 문의','기타'];
  var openModal=null;
  function closeAny(){if(openModal){openModal.classList.remove('show');document.body.classList.remove('af-lock');var m=openModal;openModal=null;setTimeout(function(){m.style.display='none'},250);}}
  function show(m){if(openModal&&openModal!==m)closeAny();m.style.display='flex';requestAnimationFrame(function(){m.classList.add('show')});document.body.classList.add('af-lock');openModal=m;var f=m.querySelector('[data-close]');if(f)f.focus({preventScroll:true});}
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAny();});

  // 간편 상담 모달
  var lead=el('<div class="af-modal" id="af-lead" role="dialog" aria-modal="true" aria-labelledby="af-lead-t" style="display:none"><div class="af-dim" data-close></div><div class="af-box af-lead-box"><button type="button" class="af-x" data-close aria-label="닫기">×</button>'+
   '<span class="eyebrow">Quick Consult</span><h3 id="af-lead-t">간편 상담 신청</h3><p class="af-sub">성함과 연락처만 남겨주세요. 로라원장이 영업시간 안에 직접 연락드립니다.</p>'+
   '<form class="lead-form af-lead-form" novalidate><div class="hp"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>'+
   '<div class="af-quiz-note" style="display:none"></div>'+
   '<div class="form-row"><label class="lb">어떤 고민이세요?</label><div class="chips">'+CH.map(function(c){return '<label><input type="checkbox" name="concern" value="'+c+'"><span>'+c+'</span></label>'}).join('')+'</div></div>'+
   '<div class="af-2"><div class="form-row"><label class="lb">성함 <i>*</i></label><input type="text" name="name_" placeholder="홍길동" autocomplete="name"></div><div class="form-row"><label class="lb">연락처 <i>*</i></label><input type="tel" name="phone" placeholder="010-0000-0000" autocomplete="tel"></div></div>'+
   '<div class="form-row"><label class="lb">연락 받기 편한 시간</label><select name="time"><option>언제든 괜찮아요</option><option>오전 (10–12시)</option><option>오후 (12–15시)</option><option>늦은 오후 (15–19시)</option></select></div>'+
   '<input type="hidden" name="type_" value="간편 상담(팝업)"><textarea name="message" hidden></textarea>'+
   '<label class="agree"><input type="checkbox" name="agree"> <span>상담을 위한 개인정보(성함, 연락처) 수집·이용과 접수 안내 문자 발송에 동의합니다. 상담 종료 후 1년 뒤 파기합니다. <a href="'+BASE+'privacy.html" target="_blank">자세히</a></span></label>'+
   '<button type="submit" class="btn btn-green" style="width:100%;margin-top:16px">상담 신청하기</button><p class="form-msg"></p>'+
   '<p class="af-alt">발 사진도 보내고 싶으시면 <a href="'+BASE+'contact.html#form">사진 상담</a> · 급하시면 <a href="tel:055-256-7396">055-256-7396</a></p></form></div></div>');
  document.body.appendChild(lead);
  lead.addEventListener('click',function(e){if(e.target.hasAttribute('data-close'))closeAny();});
  function openLead(o){
    o=o||{};var lq=lastQuiz(),f=lead.querySelector('form'),note=lead.querySelector('.af-quiz-note');
    var txt=o.note||(lq&&Date.now()-lq.at<864e5?lq.summary:'');var c=o.c||(lq&&!o.note?lq.c:'');
    if(txt){note.style.display='block';note.innerHTML='<b>함께 전달돼요</b> '+txt.replace(/</g,'&lt;');f.message.value=(o.tag||'[발 테스트]')+' '+txt;}else{note.style.display='none';f.message.value='';}
    if(c){f.querySelectorAll('input[name=concern]').forEach(function(i){if(i.value===c)i.checked=true});}
    show(lead);
  }

  // 나가려고 할 때 한 번 띄우는 팝업 (세션당 1회, 오늘 하루 보지 않기)
  function exitPopup(){
    if(isContact||lsGet('af_exit_hide')===today()||sessionStorage.getItem('af_exit_seen'))return;
    var m=el('<div class="af-modal af-entry af-exit af-exit2" role="dialog" aria-modal="true" aria-labelledby="af-exit-t" style="display:none"><div class="af-dim" data-close></div><div class="af-box fx-box" style="background-image:url('+BASE+'assets/img/nature-2step-a.jpg)">'+
      '<button type="button" class="fx-x" data-close aria-label="닫기">×</button>'+
      '<div class="fx-in"><span class="fx-k">FIRST VISIT COUPON</span><h3 id="af-exit-t">첫 관리<br>5,000원 할인</h3><p class="fx-love">당신을 사랑합니다. 제가 무엇을 기여할 수 있을까요?</p>'+
      '<form class="lead-form fx-form" novalidate><div class="hp"><input type="text" name="website" tabindex="-1" autocomplete="off"></div><span class="af-cp-badge" hidden></span>'+
      '<input type="hidden" name="type_" value="나가기 팝업 쿠폰"><textarea name="message" hidden></textarea>'+
      '<input class="fx-hide" type="text" name="name_" placeholder="성함" autocomplete="name" aria-label="성함">'+
      '<input class="fx-hide" type="tel" name="phone" placeholder="연락처 (010-0000-0000)" autocomplete="tel" aria-label="연락처">'+
      '<label class="fx-agree fx-hide"><input type="checkbox" name="agree"> <span>상담을 위한 성함·연락처 수집·이용에 동의합니다. 1년 뒤 파기. <a href="'+BASE+'privacy.html" target="_blank">자세히</a></span></label>'+
      '<button type="submit" class="fx-btn fx-hide">쿠폰 받기</button><p class="form-msg"></p></form>'+
      '<p class="fx-alt"><a href="'+BASE+'contact.html#form">사진으로 상담</a> · <a href="tel:055-256-7396">055-256-7396</a></p>'+
      '<div class="fx-foot"><label><input type="checkbox" class="af-pop-today"> 오늘 하루 보지 않기</label><button type="button" data-close>닫기</button></div></div></div></div>');
    document.body.appendChild(m);
    function seen(){sessionStorage.setItem('af_exit_seen','1');}
    m.addEventListener('click',function(e){if(e.target.hasAttribute('data-close')){if(m.querySelector('.af-pop-today').checked)lsSet('af_exit_hide',today());seen();closeAny();}});
    m.querySelector('form').addEventListener('submit',seen);
    m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',seen)});
    var armed=false,fired=false;setTimeout(function(){armed=true},4000);
    function fire(){if(!armed||fired||openModal||sessionStorage.getItem('af_exit_seen'))return;fired=true;seen();show(m);}
    // PC: 마우스가 브라우저 위쪽(탭·주소창)으로 나갈 때
    document.addEventListener('mouseout',function(e){if(!e.relatedTarget&&e.clientY<=8)fire();});
    // 모바일: 충분히 읽은 뒤 빠르게 위로 올릴 때(주소창·뒤로가기 쪽으로)
    var maxY=0,lastY=window.scrollY,lastT=Date.now();
    window.addEventListener('scroll',function(){var y=window.scrollY,t=Date.now(),h=document.documentElement.scrollHeight-window.innerHeight;if(y>maxY)maxY=y;
      if(h>0&&maxY>h*0.35&&lastY-y>90&&t-lastT<260&&('ontouchstart' in window))fire();lastY=y;lastT=t;},{passive:true});
    window.AFUI_exit=function(){armed=true;fire();};
  }

  // 퀵메뉴(PC 오른쪽) + 하단 바(모바일)
  function quick(){
    document.body.classList.add('af-ui');
    var qm=el('<aside class="af-quick" aria-label="빠른 메뉴"><a class="q-test" href="'+BASE+'foot-test/index.html"><i>✓</i>발 테스트</a><button type="button" class="q-lead"><i>✎</i>간편 상담</button><a href="'+BASE+'contact.html#form"><i>▣</i>사진 상담</a><a href="tel:055-256-7396"><i>☎</i>전화 상담</a><a href="https://m.place.naver.com/nailshop/36297931/home" target="_blank" rel="noopener"><i>⌖</i>오시는 길</a><button type="button" class="q-top"><i>↑</i>TOP</button></aside>');
    var bar=el('<nav class="af-bar" aria-label="빠른 상담"><a href="tel:055-256-7396">전화</a><a href="'+BASE+'foot-test/index.html">발 테스트</a><button type="button" class="b-lead">간편 상담 신청</button></nav>');
    document.body.appendChild(qm);document.body.appendChild(bar);
    qm.querySelector('.q-lead').onclick=function(){openLead()};bar.querySelector('.b-lead').onclick=function(){openLead()};
    qm.querySelector('.q-top').onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
    var on=false;window.addEventListener('scroll',function(){var v=window.scrollY>400;if(v!==on){on=v;qm.classList.toggle('on',v)}},{passive:true});
  }

  // 칼럼·안내 페이지: 테스트 권유 토스트 (세션 1회)
  function toast(){
    if(isHome||isTest||isContact||sessionStorage.getItem('af_toast'))return;
    var col=/\/column\//.test(P);
    var t=el('<div class="af-toast" role="status"><button type="button" class="af-x" aria-label="닫기">×</button><span class="eyebrow">1분 발 테스트</span><b>'+(col?'읽고 나니 내 발이 궁금해지셨나요?':'내 발, 몇 점일까요?')+'</b><p>'+(col?'발 상식 OX 퀴즈 5문제, 몇 개나 맞히실까요?':'5가지 질문으로 지금 내 발 상태를 점수로 보여드려요.')+'</p><a class="btn btn-gold" href="'+BASE+'foot-test/'+(col?'ox-quiz':'foot-score')+'.html">테스트 하러 가기</a></div>');
    var fired=false;function go(){if(fired||openModal)return;fired=true;sessionStorage.setItem('af_toast','1');document.body.appendChild(t);requestAnimationFrame(function(){t.classList.add('show')});}
    t.querySelector('.af-x').onclick=function(){t.classList.remove('show')};
    setTimeout(go,25000);
    window.addEventListener('scroll',function(){if(window.scrollY>(document.body.scrollHeight-window.innerHeight)*0.55)go();},{passive:true});
  }

  if(!isShop){quick();toast();exitPopup();}
  window.AFUI={openLead:openLead,close:closeAny};
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-open-lead]');if(!b)return;e.preventDefault();openLead({c:b.getAttribute('data-c')||''});});
  // 테스트 결과를 상담 폼에 자동으로 붙이기
  try{if(/from=quiz/.test(location.search)){var lq0=lastQuiz();if(lq0){document.querySelectorAll('form.lead-form:not(.af-lead-form) textarea[name=message]').forEach(function(ta){if(!ta.value)ta.value='[발 테스트] '+lq0.summary+'\n'})}}}catch(e){}
  // 모바일 메뉴
  var mb=document.querySelector('.menu-btn'), nav=document.querySelector('nav.gnb');
  if(mb&&nav){mb.addEventListener('click',function(){nav.classList.toggle('open')});}

  // 유입 경로 저장 (첫 방문 기준) - 어떤 채널(ChatGPT, 제미나이, 네이버 등)에서 문의가 오는지 DB에 함께 기록
  try{
    var qs=new URLSearchParams(location.search);
    if(!sessionStorage.getItem('af_src')){
      var ref=document.referrer||'';
      var src=qs.get('utm_source')||(/chatgpt|openai/.test(ref)?'chatgpt':/gemini|bard/.test(ref)?'gemini':/perplexity/.test(ref)?'perplexity':/naver/.test(ref)?'naver':/google/.test(ref)?'google':/instagram/.test(ref)?'instagram':/daum|kakao/.test(ref)?'daum/kakao':ref?'기타:'+ref.split('/')[2]:'직접방문');
      sessionStorage.setItem('af_src',src);
      sessionStorage.setItem('af_ref',ref);
      sessionStorage.setItem('af_land',location.pathname);
      sessionStorage.setItem('af_utm',['utm_source','utm_medium','utm_campaign'].map(function(k){return qs.get(k)||''}).join('|'));
    }
  }catch(e){}

  // 쿼리로 고민 미리 선택 (?c=내성발톱)
  var pre=new URLSearchParams(location.search).get('c');
  if(pre){document.querySelectorAll('input[name=concern]').forEach(function(i){if(i.value===pre)i.checked=true});}

  // 사진 리사이즈 → base64
  function resize(file){
    return new Promise(function(res){
      var r=new FileReader();
      r.onload=function(){
        var img=new Image();
        img.onload=function(){
          var max=1280,w=img.width,h=img.height,s=Math.min(1,max/Math.max(w,h));
          var c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);
          c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          res({name:file.name.replace(/\.[^.]+$/,'')+'.jpg',data:c.toDataURL('image/jpeg',0.82).split(',')[1]});
        };
        img.onerror=function(){res(null)};
        img.src=r.result;
      };
      r.readAsDataURL(file);
    });
  }

  // 상담 신청 쿠폰 (첫 관리 5,000원)
  function couponCard(code,name){var d=new Date(Date.now()+30*864e5);var until=d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate();
    return '<span class="af-cp"><span class="af-cp-l"><small>ABOUTFOOT COUPON</small><b>5,000<i>원</i></b><em>첫 관리 할인</em></span><span class="af-cp-r"><small>쿠폰 번호</small><strong>'+code+'</strong><span>'+until+'까지 · 1인 1회 · 다른 이벤트 할인과 중복 적용 불가</span><span>관리 받으실 때 쿠폰 번호나 성함을 말씀해 주세요. 이 화면을 캡처해 두시면 편해요.</span></span></span>';}
  document.querySelectorAll('form.lead-form').forEach(function(f){if(f.querySelector('.af-cp-badge'))return;var b=document.createElement('div');b.className='af-cp-badge';b.innerHTML='상담 신청하면 <b>첫 관리 5,000원 할인쿠폰</b>을 바로 드려요';f.insertBefore(b,f.firstChild);});

  // 상담 신청 폼
  document.querySelectorAll('form.lead-form').forEach(function(f){
    f.addEventListener('submit',async function(ev){
      ev.preventDefault();
      var msg=f.querySelector('.form-msg'), btn=f.querySelector('button[type=submit]');
      if(f.querySelector('.hp input').value){return;} // 스팸 방지
      var name=f.name_.value.trim(), phone=f.phone.value.replace(/[^0-9]/g,'');
      if(name.length<1){msg.textContent='성함을 적어주세요.';msg.style.color='#c0392b';return;}
      if(phone.length<9){msg.textContent='연락 받으실 번호를 정확히 적어주세요.';msg.style.color='#c0392b';return;}
      if(!f.agree.checked){msg.textContent='개인정보 수집·이용에 동의해 주셔야 상담이 가능합니다.';msg.style.color='#c0392b';return;}
      var bt0=btn.textContent;btn.disabled=true;btn.textContent='보내는 중...';
      var concerns=[].map.call(f.querySelectorAll('input[name=concern]:checked'),function(i){return i.value}).join(', ');
      var photos=[];
      var fi=f.querySelector('input[type=file]');
      if(fi&&fi.files.length){for(var k=0;k<Math.min(3,fi.files.length);k++){var p=await resize(fi.files[k]);if(p)photos.push(p);}}
      var cpCode='AF5000-'+Math.random().toString(36).slice(2,6).toUpperCase();
      var data={
        name:name, phone:f.phone.value.trim(), concern:concerns,
        type:(f.type_&&f.type_.value)||'방문 상담', time:(f.time&&f.time.value)||'', region:(f.region&&f.region.value)||'',
        message:(((f.message&&f.message.value)||'')+'\n[쿠폰] '+cpCode+' (첫 관리 5,000원 할인)').trim(), coupon:cpCode, page:location.pathname,
        source:sessionStorage.getItem('af_src')||'', referrer:sessionStorage.getItem('af_ref')||'',
        landing:sessionStorage.getItem('af_land')||'', utm:sessionStorage.getItem('af_utm')||'',
        ua:navigator.userAgent, photos:photos,
        eventOk:!!(f.eventOk&&f.eventOk.checked)
      };
      try{
        if(!window.AF_ENDPOINT){throw new Error('no endpoint');}
        await fetch(window.AF_ENDPOINT,{method:'POST',body:JSON.stringify(data)});
        f.reset();
        msg.style.color='var(--green)';
        msg.innerHTML='상담 신청이 접수되었습니다. 로라원장이 직접 확인하고 영업시간 안에 연락드릴게요.'+couponCard(cpCode,name);
        try{localStorage.setItem('af_coupon',JSON.stringify({code:cpCode,at:Date.now()}));}catch(_){}
        if(window.gtag){gtag('event','coupon_issued',{coupon:cpCode});}
        if(window.gtag){gtag('event','generate_lead',{concern:concerns});}
      }catch(e){
        msg.style.color='#c0392b';
        msg.innerHTML='전송이 원활하지 않습니다. 번거로우시겠지만 055-256-7396 으로 전화 주세요.';
      }
      btn.disabled=false;btn.textContent=bt0;
    });
  });

  // 발 상태 자가 체크
  var qz=document.querySelector('.quiz');
  if(qz){
    qz.querySelector('button').addEventListener('click',function(){
      var a=[].map.call(qz.querySelectorAll('input:checked'),function(i){return i.value});
      var out=qz.querySelector('.quiz-result');
      var red=a.indexOf('red')>-1, dm=a.indexOf('dm')>-1;
      var type=a.indexOf('nail')>-1?'내성발톱':a.indexOf('thick')>-1?'두꺼운 발톱':a.indexOf('corn')>-1?'티눈·굳은살':a.indexOf('heel')>-1?'뒤꿈치 각질':'';
      var h='';
      if(red){h+='<p><b>고름·심한 붓기·열감이 있다면 먼저 병원(피부과·정형외과) 진료를 받아주세요.</b> 염증이 가라앉은 뒤 관리를 시작하는 것이 안전합니다.</p>';}
      if(dm){h+='<p><b>당뇨가 있으시다면</b> 작은 상처도 조심해야 합니다. 주치의와 상의하신 뒤, 상담 때 꼭 미리 말씀해 주세요.</p>';}
      if(type){h+='<p>지금 가장 가까운 고민은 <b>'+type+'</b>으로 보입니다. 사진 한 장을 보내주시면 로라원장이 직접 보고 관리 방향을 말씀드릴게요.</p><a class="btn btn-green" href="'+(window.AF_BASE||'')+'contact.html?c='+encodeURIComponent(type)+'#form">사진으로 상담하기</a>';}
      else if(!red&&!dm){h+='<p>큰 문제는 없어 보여요. 하루 15초 보습 습관부터 시작해 보세요.</p><a class="btn btn-green" href="'+(window.AF_BASE||'')+'foot-cosmetics.html">발화장품 가이드 보기</a>';}
      out.innerHTML=h;out.style.display='block';
    });
  }

  /* ===== v3 인터랙션 (2026-12-26) ===== */
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 영업 상태 (한국 시간)
  function kst(){var p={};new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return {d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m:(+p.hour%24)*60+(+p.minute)};}
  var HRS={2:[600,1140],3:[600,1140],4:[600,1140],5:[600,1140],6:[540,900]}, DN=['일','월','화','수','목','금','토'];
  function hhmm(m){return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  function status(){var n=kst(),h=HRS[n.d];
    if(h&&n.m>=h[0]&&n.m<h[1])return {on:true,t:'지금 영업중',s:'오늘 '+hhmm(h[1])+'까지'};
    if(h&&n.m<h[0])return {on:false,t:'오늘 '+hhmm(h[0])+' 오픈',s:'상담 신청은 언제든 가능해요'};
    for(var i=1;i<=7;i++){var d=(n.d+i)%7;if(HRS[d])return {on:false,t:'영업 종료',s:'다음 영업 '+(i===1?'내일':DN[d]+'요일')+' '+hhmm(HRS[d][0])};}
  }
  try{var st=status(),today=kst().d;
    document.querySelectorAll('[data-open-status]').forEach(function(e){e.textContent=st.t;e.classList.toggle('on',st.on);});
    document.querySelectorAll('[data-open-sub]').forEach(function(e){e.textContent=st.s;});
    document.querySelectorAll('.topbar .tb-txt').forEach(function(e){e.textContent=st.s;});
    document.querySelectorAll('[data-hours] li').forEach(function(li){if(+li.getAttribute('data-d')===today)li.classList.add('today');});
  }catch(e){}
  // 헤더 그림자 + 읽기 진행 바
  var hd=document.querySelector('header.site'),pb=document.createElement('div');pb.className='af-progress';document.body.appendChild(pb);
  function onScroll(){var y=window.scrollY;if(hd)hd.classList.toggle('scrolled',y>10);var H=document.documentElement.scrollHeight-innerHeight;pb.style.width=(H>0?Math.min(100,y/H*100):0)+'%';}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  // 숫자 올라가기
  function countUp(e){var to=+e.getAttribute('data-count'),from=e.hasAttribute('data-plain')?to-12:0,t0=null,d=1400;if(RM){e.textContent=to;return;}
    function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/d),v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));e.textContent=v;if(k<1)requestAnimationFrame(f);}requestAnimationFrame(f);}
  // 칼럼 수 최신화
  var pc=document.querySelector('[data-posts]');
  if(pc){fetch(BASE+'posts.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(a){var n=a.filter(function(p){return /\/column\//.test(p.url)}).length;if(n)pc.setAttribute('data-count',n);if(pc.classList.contains('done'))pc.textContent=n;}).catch(function(){});}
  // 스크롤 등장
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;var t=en.target;t.classList.add('in');t.querySelectorAll('[data-count]').forEach(function(c){if(!c.classList.contains('done')){c.classList.add('done');countUp(c);}});io.unobserve(t);});},{threshold:.15,rootMargin:'0px 0px -40px 0px'}):null;
  document.querySelectorAll('.rv-up,[data-flow]').forEach(function(e,i){if(io)io.observe(e);else e.classList.add('in');});
  // 고민 찾기 탭
  var fd=document.querySelector('[data-finder]');
  if(fd&&window.AF_FINDER){var tabs=fd.querySelectorAll('.finder-tabs button'),panel=fd.querySelector('.finder-panel'),F=window.AF_FINDER,auto=null;
    function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
    function render(i){var x=F[i];tabs.forEach(function(b,j){b.classList.toggle('on',j===i);b.setAttribute('aria-selected',j===i)});
      var cta=x.k==='발화장품'?'<a class="btn btn-green" href="'+BASE+'foot-cosmetics.html">발화장품 가이드</a><a class="btn btn-soft" href="'+BASE+'shop/index.html">스토어 가기</a>':'<button type="button" class="btn btn-green" data-open-lead data-c="'+esc(x.k)+'">이 고민으로 상담 신청</button><a class="btn btn-soft" href="'+BASE+x.link+'">자세히 읽기</a>';
      panel.innerHTML='<div class="fp-img fp-anim"><img src="'+BASE+x.img+'" alt="'+esc(x.k)+' 관리 사진"></div><div class="fp-bd fp-anim"><h3>'+esc(x.k)+'</h3><p class="fp-who">'+esc(x.who)+'</p><dl><dt>관리 방법</dt><dd>'+esc(x.how)+'</dd><dt>기간</dt><dd>'+esc(x.time)+'</dd><dt>집에서는</dt><dd>'+esc(x.home)+'</dd></dl><p class="fp-warn">'+esc(x.warn)+'</p><div class="fp-cta">'+cta+'</div></div>';}
    tabs.forEach(function(b,i){b.addEventListener('click',function(){clearInterval(auto);auto=null;render(i);});});
  }

  // 내 이야기: 힘들었던 것 → 다시 하고 싶은 것 → 어바웃풋과 함께
  var sw=document.querySelector('[data-story]');
  if(sw&&window.AF_STORY){var S=window.AF_STORY,pi=-1,wi=-1,steps=sw.querySelectorAll('.st-steps li'),panes=sw.querySelectorAll('.st-pane');
    function e2(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
    function go(n){panes.forEach(function(p){p.classList.toggle('on',+p.getAttribute('data-pane')===n)});steps.forEach(function(s,i){s.classList.toggle('on',i<n);s.classList.toggle('cur',i===n-1)});
      var top=sw.getBoundingClientRect().top;if(top<70||top>innerHeight*.6)window.scrollTo({top:scrollY+top-90,behavior:RM?'auto':'smooth'});}
    function result(){var p=S.pains[pi],w=S.wishes[wi];
      var h='<div class="st-result"><div class="st-img"><img src="'+BASE+p.img+'" alt="'+e2(p.k)+' 관리 사례"><small>어바웃풋에서 직접 관리한 고객님의 발</small></div><div class="st-rb">'+
        '<span class="eyebrow">AboutFoot with you</span><h3>'+e2(p.from)+'에서<br><em>'+e2(w.to)+'</em>로</h3>'+
        '<p class="st-lead">'+e2(w.label)+'. 그 하루를 다시 그려 보셔도 괜찮습니다.<br>거기까지 가는 길, 어바웃풋이 함께 걷겠습니다.</p>'+
        '<ol class="st-how">'+p.how.map(function(x){return '<li>'+e2(x)+'</li>'}).join('')+'</ol>'+
        '<p class="st-time"><b>얼마나 걸릴까요?</b> '+e2(p.time)+'</p>'+
        (p.q?'<blockquote class="st-quote">'+e2(p.q.t)+'<cite>'+e2(p.q.src)+'</cite></blockquote>':'')+
        '<p class="fp-warn">'+e2(p.warn)+'</p>'+
        '<div class="st-cta"><button type="button" class="btn btn-red" data-story-lead>이 이야기로 상담 신청</button><a class="btn btn-soft" href="'+BASE+'contact.html?c='+encodeURIComponent(p.c)+'#form">사진으로 상담하기</a></div>'+
        '<p class="st-note">발 상태에 따라 과정과 기간은 다릅니다. 사진을 보내주시면 가능한 것과 어려운 것을 정직하게 말씀드립니다.</p>'+
        '<button type="button" class="st-back" data-back="1">← 처음부터 다시</button></div></div>';
      sw.querySelector('[data-pane="3"]').innerHTML=h;go(3);}
    sw.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!sw.contains(b))return;
      if(b.hasAttribute('data-p')){pi=+b.getAttribute('data-p');sw.querySelectorAll('[data-p]').forEach(function(x){x.classList.toggle('on',x===b)});sw.querySelector('[data-pain-name]').textContent=S.pains[pi].k;setTimeout(function(){go(2)},RM?0:220);}
      else if(b.hasAttribute('data-w')){wi=+b.getAttribute('data-w');sw.querySelectorAll('[data-w]').forEach(function(x){x.classList.toggle('on',x===b)});setTimeout(result,RM?0:220);}
      else if(b.hasAttribute('data-back')){go(+b.getAttribute('data-back'));}
      else if(b.hasAttribute('data-story-lead')){var p=S.pains[pi],w=S.wishes[wi];if(window.AFUI)AFUI.openLead({c:p.c,tag:'[내 이야기]',note:'힘들었던 점: '+p.k+' / 다시 하고 싶은 것: '+w.label});}
    });
  }
})();

/* FACEGYM 무드: 큰 후기 문장 순환 */
(function(){var q=document.querySelector('[data-fg-quote]');if(!q)return;var b=q.querySelectorAll('blockquote');if(b.length<2)return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;var i=0;
setInterval(function(){b[i].classList.remove('on');i=(i+1)%b.length;b[i].classList.add('on');},5500);})();

/* 상단 슬라이드 배너: 자동 넘김 + 클릭하면 상세 */
(function(){var hs=document.querySelector('.hs');if(!hs)return;
var tr=hs.querySelector('.hs-track'),ss=[].slice.call(hs.querySelectorAll('.hs-s')),ds=[].slice.call(hs.querySelectorAll('.hs-dots button')),i=0,tm=null,RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(n){i=(n+ss.length)%ss.length;tr.style.transform='translateX('+(-100*i)+'%)';ss.forEach(function(s,k){s.classList.toggle('on',k===i);s.setAttribute('aria-hidden',k===i?'false':'true');s.tabIndex=k===i?0:-1;});ds.forEach(function(d,k){d.classList.remove('on');if(k===i){void d.offsetWidth;d.classList.add('on');}});}
function play(){stop();if(!RM)tm=setInterval(function(){go(i+1)},5500);hs.classList.remove('paused');}
function stop(){if(tm)clearInterval(tm);tm=null;hs.classList.add('paused');}
hs.querySelector('.prev').onclick=function(e){e.stopPropagation();go(i-1);play();};
hs.querySelector('.next').onclick=function(e){e.stopPropagation();go(i+1);play();};
ds.forEach(function(d,k){d.onclick=function(e){e.stopPropagation();go(k);play();};});
hs.addEventListener('mouseenter',stop);hs.addEventListener('mouseleave',function(){if(md.hidden)play();});
var sx=null,sy=0,moved=false;hs.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;moved=false;stop();},{passive:true});
hs.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){moved=true;go(i+(dx<0?1:-1));}sx=null;play();},{passive:true});
var md=document.createElement('div');md.className='hs-modal';md.hidden=true;md.setAttribute('role','dialog');md.setAttribute('aria-modal','true');
md.innerHTML='<div class="hs-mdim" data-hs-x></div><div class="hs-mbox"><button type="button" class="hs-mx" data-hs-x aria-label="닫기">×</button><div class="hs-mbody"></div></div>';document.body.appendChild(md);
function openD(id){var src=document.getElementById(id);if(!src)return;md.querySelector('.hs-mbody').innerHTML=src.innerHTML;md.hidden=false;stop();document.documentElement.style.overflow='hidden';var b=md.querySelector('.hs-mx');b&&b.focus();if(window.gtag)gtag('event','banner_detail',{id:id});}
function closeD(){md.hidden=true;document.documentElement.style.overflow='';play();}
ss.forEach(function(s){s.addEventListener('click',function(){if(moved){moved=false;return;}openD(s.getAttribute('data-d'));});s.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openD(s.getAttribute('data-d'));}});});
md.addEventListener('click',function(e){if(e.target.hasAttribute('data-hs-x')){closeD();return;}var b=e.target.closest('[data-hs-lead]');if(!b)return;var w=b.getAttribute('data-hs-lead');closeD();if(window.AFUI)AFUI.openLead(w==='ticket'?{tag:'[마산야구장]',note:'[야구티켓] 관람 티켓 혜택(발화장품 미니 증정)으로 방문 희망'}:{tag:'[배너 쿠폰]'});});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!md.hidden)closeD();});
go(0);play();})();
