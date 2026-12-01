/* 어바웃풋 AboutFoot - 공통 스크립트 */
(function(){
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
      btn.disabled=true;btn.textContent='보내는 중...';
      var concerns=[].map.call(f.querySelectorAll('input[name=concern]:checked'),function(i){return i.value}).join(', ');
      var photos=[];
      var fi=f.querySelector('input[type=file]');
      if(fi&&fi.files.length){for(var k=0;k<Math.min(3,fi.files.length);k++){var p=await resize(fi.files[k]);if(p)photos.push(p);}}
      var data={
        name:name, phone:f.phone.value.trim(), concern:concerns,
        type:(f.type_&&f.type_.value)||'방문 상담', time:(f.time&&f.time.value)||'', region:(f.region&&f.region.value)||'',
        message:(f.message&&f.message.value)||'', page:location.pathname,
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
        msg.innerHTML='상담 신청이 접수되었습니다. 접수 안내 문자를 보내드렸어요.<br>로라원장이 직접 확인하고 영업시간 안에 연락드릴게요. 급하시면 055-256-7396 으로 전화 주세요.';
        if(window.gtag){gtag('event','generate_lead',{concern:concerns});}
      }catch(e){
        msg.style.color='#c0392b';
        msg.innerHTML='전송이 원활하지 않습니다. 번거로우시겠지만 055-256-7396 으로 전화 주세요.';
      }
      btn.disabled=false;btn.textContent='상담 신청하기';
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
})();
