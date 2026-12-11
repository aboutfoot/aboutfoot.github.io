/* 어바웃풋 스토어 설정 */
window.AF_SHOP = {
  // 주문 서버 (Google Apps Script 웹 앱 주소)
  api: 'https://script.google.com/macros/s/AKfycbxLUtLat1JTylH289LEPIsUlWrNgr0R57jg4t5OwKvz4mv4o6rnJNvfSVIjemw_kVqpTA/exec',
  // 토스페이먼츠 결제위젯 클라이언트 키. 실결제 계약 후 live_gck_... 키를 넣으면 카드·간편결제가 열립니다.
  tossClientKey: '',
  // 테스트용 공개 키 (주소 끝에 ?paytest=1 을 붙였을 때만 사용, 실제 돈이 나가지 않음)
  tossTestClientKey: 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm',
  // 무통장 입금 계좌. 예: '농협 000-0000-0000-00 김민경(어바웃풋)'  (관리자 > 판매·설정의 입금 계좌도 같이 입력)
  bankInfo: '',
  // 공급·발송·CS 파트너
  partner: { name: '비트팩토리', phone: '' },
  // 사업자 정보 (통신판매업 신고 후 입력하면 하단에 표시)
  biz: { regNo: '', mailOrderNo: '', email: '' },
  ship: { base: 3000, freeOver: 50000, remote: 5000 }
};
