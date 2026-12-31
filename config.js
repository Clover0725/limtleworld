// 투표 설정. closes를 바꾸면 firestore.rules의 마감 시각도 같이 바꾼다.
export const config={
  // Firebase 콘솔의 firebaseConfig 값. 비밀 값이 아니라 공개되어도 되는 식별자다.
  firebase:{
    apiKey:'AIzaSyDPi0nXJhMAyBntRGTBrZ4ODMTEMwUKs2k',
    authDomain:'limtleworld.firebaseapp.com',
    projectId:'limtleworld',
    storageBucket:'limtleworld.firebasestorage.app',
    messagingSenderId:'356338167887',
    appId:'1:356338167887:web:061c28e9d75a7c3ddc3a3a'
  },
  round:'t0-1',
  closes:'2027-01-08T00:00:00+09:00',
  cut:60, // 강등 비율이 이 값(%) 이상이면 1티어로
  min:50 // 그 인격이 받은 표(유지+강등)가 이보다 적으면 강등을 보류
};
// 순서가 곧 표의 자리 번호다. 투표를 연 뒤에는 순서를 바꾸지 않는다.
export const items=[
  {"s": "파우스트", "n": "흑수-묘 필두"},
  {"s": "뫼르소", "n": "동부 엄지 카포 IIII"},
  {"s": "이상", "n": "거미집 검지 아비"},
  {"s": "홍루", "n": "거미집 약지 아비"},
  {"s": "료슈", "n": "거미집의 검"},
  {"s": "오티스", "n": "거미집 중지 아비"},
  {"s": "로쟈", "n": "거미집 엄지 아비"},
  {"s": "료슈", "n": "로보토미 E.G.O::적안·참회", "w": 1},
  {"s": "홍루", "n": "마침표 사무소 대표", "w": 1},
  {"s": "로쟈", "n": "로보토미 E.G.O::눈물로 벼려낸 검", "w": 1},
  {"s": "이스마엘", "n": "정사무소 대표", "w": 1},
  {"s": "료슈", "n": "로보토미 E.G.O::잔향·외로움", "w": 1},
  {"s": "그레고르", "n": "새벽 사무소", "w": 1},
  {"s": "파우스트", "n": "새벽 사무소", "w": 1}
];
