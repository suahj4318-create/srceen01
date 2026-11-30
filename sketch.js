const firebaseConfig = {
  apiKey: "AIzaSyDvbZWQeFylpJ-XuMaKWOiFklBlXtz1kww",
  authDomain: "ohmycat01.firebaseapp.com",
  databaseURL: "https://ohmycat01-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ohmycat01",
  storageBucket: "ohmycat01.firebasestorage.app",
  messagingSenderId: "747910348051",
  appId: "1:747910348051:web:92d14cc8239f62d3ef2ee6"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let stage = 0, startF = 0, K = 1;

const SIT   = {bw:110, bh:90,  by:-45, hx:0,   hy:-110, eyes:'open',   tail:14, tu:90};
const JUMP  = {bw:90,  bh:115, by:-58, hx:0,   hy:-135, eyes:'open',   tail:30, tu:110};
const LIE   = {bw:170, bh:56,  by:-28, hx:-72, hy:-42,  eyes:'closed', tail:6,  tu:30};
const SQUAT = {bw:130, bh:66,  by:-33, hx:0,   hy:-85,  eyes:'strain', tail:4,  tu:60};

function setup(){
  K = min(windowWidth, windowHeight, 640) / 600;
  createCanvas(600*K, 600*K);
  textAlign(CENTER, CENTER);
  textFont('sans-serif');
}
function windowResized(){
  K = min(windowWidth, windowHeight, 640) / 600;
  resizeCanvas(600*K, 600*K);
}
function grow(){
  stage = (stage + 1) % 6;   // 0~5단계, 5 다음엔 처음으로
  startF = frameCount;       // 단계가 바뀔 때 애니메이션 시간 초기화
}

function mousePressed(){
  grow();   // 마우스 테스트용 (연동만 쓸 거면 이 함수는 지워도 돼)
  return false;
}

function draw(){
  scale(K);
  background('#fdf6e3');
  const t = frameCount - startF;
  const gy = 470;

  stroke(40); strokeWeight(4);
  line(60, gy+10, 540, gy+10);

  noStroke(); fill(40); textSize(18); textAlign(LEFT, TOP);
  text('STEP ' + stage + ' / 5', 24, 20);
  textAlign(CENTER, CENTER);

  if (stage === 0){
    fill(40); noStroke(); textSize(28);
    text('클릭해서 시작', 300, 290);
  }

  // 1단계: 고양이 등장
  if (stage === 1){
    const p = constrain(t/35, 0, 1);
    const s = easeOutBack(p);
    shadow(300, gy+10, 130*s, 1);
    cat(300, gy, s, SIT);
    if (p < 1){
      stroke(255, 170, 60, 255*(1-p)); strokeWeight(5);
      for (let i=0;i<8;i++){
        const a = i*TWO_PI/8, r1 = 90+p*70, r2 = r1+18;
        line(300+cos(a)*r1, gy-80+sin(a)*r1, 300+cos(a)*r2, gy-80+sin(a)*r2);
      }
    }
  }

  // 2단계: 점프
  if (stage === 2){
    const ph = (t % 60) / 60;
    const h = sin(ph*PI) * 170;
    const land = h < 8;
    shadow(300, gy+10, 130 - h*0.3, 1 - h/300);
    cat(300, gy - h, 1, land ? SIT : JUMP, land ? 1.08 : 1, land ? 0.9 : 1);
  }

  // 3단계: 눕기
  if (stage === 3){
    const breath = 1 + sin(t*0.08)*0.04;
    shadow(300, gy+10, 190, 1);
    cat(300, gy, 1, Object.assign({}, LIE, {bh: LIE.bh*breath}));
    noStroke(); fill(40);
    for (let i=0;i<3;i++){
      const k = ((t*0.6 + i*25) % 75);
      textSize(18 + i*6);
      drawingContext.globalAlpha = 1 - k/75;
      text('z', 340 + i*28 + k*0.3, 400 - k*1.1 - i*10);
      drawingContext.globalAlpha = 1;
    }
  }

  // 4단계: 똥
  if (stage === 4){
    const shake = t < 40 ? sin(t*1.4)*2.5 : 0;
    shadow(300, gy+10, 150, 1);
    cat(300 + shake, gy, 1, SQUAT);
    const p = constrain((t-40)/25, 0, 1);
    if (p > 0){
      poop(420, gy+8, easeOutBack(p));
      stroke(90, 140, 60); noFill(); strokeWeight(4);
      if (p >= 1){
        for (let i=0;i<3;i++){
          const x = 395 + i*25, w = sin(t*0.1 + i)*5;
          bezier(x, 400, x+w, 385, x-w, 370, x, 355);
        }
      }
    } else {
      noStroke(); fill(40); textSize(24);
      text('끙...', 300, 330);
    }
  }

  // 5단계: 사라짐 (똥은 남음)
  if (stage === 5){
    const p = constrain(t/45, 0, 1);
    poop(420, gy+8, 1);
    if (p < 1){
      drawingContext.globalAlpha = 1 - p;
      cat(300, gy - p*40, 1 - p*0.5, SQUAT, 1, 1);
      drawingContext.globalAlpha = 1;
      noFill(); stroke(120, 120, 120, 200*(1-p)); strokeWeight(4);
      for (let i=0;i<6;i++){
        const a = i*TWO_PI/6, r = 30 + p*90;
        circle(300 + cos(a)*r, gy-60 + sin(a)*r*0.8, 30*(1-p) + 8);
      }
    } else {
      noStroke(); fill(40); textSize(22);
      text('클릭하면 처음으로', 300, 250);
    }
  }
}

function easeOutBack(p){
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3*pow(p-1, 3) + c1*pow(p-1, 2);
}

function shadow(x, y, w, a){
  noStroke(); fill(0, 0, 0, 40*max(a,0));
  ellipse(x, y, max(w,0), 16);
}

function poop(x, y, s){
  push(); translate(x, y); scale(s);
  stroke(40); strokeWeight(4); fill('#8b5a2b');
  ellipse(0, -12, 60, 26);
  ellipse(0, -32, 44, 24);
  ellipse(0, -50, 26, 20);
  fill(40); noStroke();
  circle(-6, -34, 4); circle(6, -34, 4);
  pop();
}

function cat(x, y, s, P, sx = 1, sy = 1){
  push();
  translate(x, y);
  scale(s*sx, s*sy);
  strokeJoin(ROUND);

  // 꼬리
  const wag = sin(frameCount*0.15) * P.tail;
  const tx = P.bw/2 - 10;
  stroke(40); strokeWeight(9); noFill();
  bezier(tx, P.by, tx+60, P.by-10, tx+60+wag, P.by-P.tu*0.8, tx+30+wag, P.by-P.tu);

  // 몸
  stroke(40); strokeWeight(5); fill('#f4a259');
  ellipse(0, P.by, P.bw, P.bh);

  // 귀 + 머리
  const hx = P.hx, hy = P.hy;
  triangle(hx-38, hy-18, hx-30, hy-62, hx-6, hy-34);
  triangle(hx+38, hy-18, hx+30, hy-62, hx+6,  hy-34);
  ellipse(hx, hy, 96, 82);

  // 눈
  if (P.eyes === 'open'){
    noStroke(); fill(40);
    circle(hx-20, hy-4, 10); circle(hx+20, hy-4, 10);
  } else if (P.eyes === 'closed'){
    noFill(); stroke(40); strokeWeight(4);
    arc(hx-20, hy-6, 18, 12, 0, PI);
    arc(hx+20, hy-6, 18, 12, 0, PI);
  } else {
    stroke(40); strokeWeight(4);
    line(hx-28, hy-12, hx-14, hy-5); line(hx-28, hy+2, hx-14, hy-5);
    line(hx+28, hy-12, hx+14, hy-5); line(hx+28, hy+2, hx+14, hy-5);
  }

  // 코, 입, 수염
  noStroke(); fill('#ff8fa3');
  triangle(hx-5, hy+6, hx+5, hy+6, hx, hy+12);
  stroke(40); strokeWeight(3); noFill();
  line(hx, hy+12, hx, hy+17);
  arc(hx-6, hy+17, 12, 10, 0, PI);
  arc(hx+6, hy+17, 12, 10, 0, PI);
  line(hx-30, hy+10, hx-58, hy+4);  line(hx-30, hy+16, hx-58, hy+18);
  line(hx+30, hy+10, hx+58, hy+4);  line(hx+30, hy+16, hx+58, hy+18);

  pop();
}

// ===== 컨트롤러와 연동 (Firebase 값이 바뀌면 실행) =====

// 버튼: flower/clicks 숫자가 늘어날 때마다 다음 단계로
let lastClicks = null;
db.ref("flower/clicks").on("value", (snap) => {
  const clicks = snap.val() || 0;
  if (lastClicks !== null && clicks > lastClicks) {
    grow();
  }
  lastClicks = clicks;
});

// 슬라이더: flower/slider 값(0~100)을 단계(0~5)로 바꿔서 바로 이동
let sliderReady = false;
db.ref("flower/slider").on("value", (snap) => {
  const v = snap.val();
  if (sliderReady && v !== null) {
    const next = Math.max(0, Math.min(5, Math.floor(v / 20)));
    if (next !== stage) {
      stage = next;
      startF = frameCount;
    }
  }
  sliderReady = true;
});