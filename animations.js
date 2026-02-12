const qs = (s) => document.querySelector(s);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

window.addEventListener("load", () => {
  setTimeout(() => {
    const intro = qs("#intro");
    intro.classList.add("hidden");
    setTimeout(() => intro.remove(), 900);
  }, 1700);
});

function forcePlayMusic(){
  const bgm = qs("#bgm");
  if(!bgm) return;

  bgm.volume = 0.8;
  bgm.play().catch(()=>{});
}
document.addEventListener("click", forcePlayMusic, { once: true });
document.addEventListener("touchstart", forcePlayMusic, { once: true });
const p1 = () => qs("#p1");
const p2 = () => qs("#p2");
const p3 = () => qs("#p3");
const p4 = () => qs("#p4");

let gameRunning = false;
let score = 0;
let streak = 0;
let timeLeft = 18;
let gameTimer = null;
let spawner = null;

function flipToGame(){
  if(gameRunning) return;
  // flip cover
  p1().classList.add("flipped");
  setTimeout(() => {
    startGame();
  }, 700);
}

window.addEventListener("DOMContentLoaded", () => {
  const openHeart = qs("#openHeart");
  if(openHeart) openHeart.addEventListener("click", flipToGame);

  const yesBtn = qs("#yesBtn");
  if(yesBtn) yesBtn.addEventListener("click", winWorld);

  setupNoButton();
});



function startGame(){
    const retry = qs("#retryBtn");
    if (retry) retry.style.display = "none";

  if(gameRunning) return;
  gameRunning = true;

  score = 0; streak = 0; timeLeft = 18;
  setText("#score", score);
  setText("#streak", streak);
  setText("#time", timeLeft);
  setText("#gameStatus", "Go… catch them 😈");

  const area = qs("#gameArea");
  area.innerHTML = "";
  spawner = setInterval(() => spawnHeart(area), 520);

gameTimer = setInterval(() => {

  if (!gameRunning) return;

  timeLeft -= 1;
  setText("#time", timeLeft);

  if (timeLeft <= 0) {
    clearInterval(gameTimer);
    clearInterval(spawner);

    if (score < 12) {
      endGame(false);
    }
  }

}, 1000);

}

function endGame(won){

  if (!gameRunning && !won) return;

  clearInterval(spawner);
  clearInterval(gameTimer);
  gameRunning = false;

  const status = qs("#gameStatus");
  const retry = qs("#retryBtn");

  if(won){
    status.textContent = "Mmm… impressive 😌 Unlocking…";
    if (retry) retry.style.display = "none";

    setTimeout(() => {
      p2().classList.add("flipped");
    }, 800);

  } else {
    status.textContent = "Time's up babe 😈 Try again!";

    if (retry){
      retry.style.display = "inline-block";
      retry.style.visibility = "visible";
      retry.style.opacity = "1";
    }
  }
}


function spawnHeart(area){
  if(score >= 12) return;

  const h = document.createElement("div");
  h.className = "floating-heart";
  h.textContent = Math.random() < 0.12 ? "💘" : "💖";

  const rect = area.getBoundingClientRect();
  const size = clamp(22 + Math.random()*22, 22, 44);
  const startX = Math.random() * (rect.width - 40);
  const startY = rect.height + 30;

  // drift 
  const driftX = (Math.random() - 0.5) * 140;
  const rise = rect.height + 120;
  const dur = clamp(3800 + Math.random()*1800, 3800, 5600);
  const wobble = clamp(6 + Math.random()*10, 6, 16);

  h.style.left = `${startX}px`;
  h.style.top = `${startY}px`;
  h.style.fontSize = `${size}px`;
  h.style.setProperty("--dx", `${driftX}px`);
  h.style.setProperty("--rise", `${rise}px`);
  h.style.setProperty("--dur", `${dur}ms`);
  h.style.setProperty("--wobble", `${wobble}px`);

  h.addEventListener("click", () => {
    score += 1;
    streak += 1;
    setText("#score", score);
    setText("#streak", streak);

    // tiny pop feedback
    h.classList.add("popped");
    setTimeout(() => h.remove(), 120);

    if(score >= 12){
      endGame(true);
    }
  });

  // if missed, streak resets
  h.addEventListener("animationend", () => {
    if(document.body.contains(h)){
      streak = 0;
      setText("#streak", streak);
      h.remove();
    }
  });

  area.appendChild(h);
}
(function injectGameCSS(){
  const style = document.createElement("style");
  style.textContent = `
    .floating-heart{
      position:absolute;
      cursor:pointer;
      user-select:none;
      filter: drop-shadow(0 12px 18px rgba(0,0,0,.28));
      animation: floaty var(--dur) linear forwards;
      will-change: transform, opacity;
    }
    .floating-heart.popped{
      transform: scale(1.6);
      opacity: 0;
    }
    @keyframes floaty{
    0%   { transform: translate(0,0) scale(0.8); opacity: 0; }
    10%  { opacity: 1; }
    50%  { transform: translate(calc(var(--dx) * .5), calc(var(--rise) * -0.5)) rotate(8deg); }
    100% { transform: translate(var(--dx), calc(var(--rise) * -1)) rotate(-12deg); opacity: 0; }
    }

  `;
  document.head.appendChild(style);
})();

function setText(sel, val){
  const el = qs(sel);
  if(el) el.textContent = val;
}
function setupNoButton(){
  const noBtn = qs("#noBtn");
  const tease = qs("#tease");
  if(!noBtn) return;

  repositionNo(noBtn);

  noBtn.addEventListener("mouseenter", () => {
    repositionNo(noBtn);
    if(tease) tease.textContent = pickTease();
  });

  document.addEventListener("mousemove", (e) => {
    if(!document.body.contains(noBtn)) return;

    const r = noBtn.getBoundingClientRect();
    const cx = r.left + r.width/2;
    const cy = r.top + r.height/2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);

    const danger = 120;
    if(dist < danger){
      repositionNo(noBtn);
      if(tease) tease.textContent = pickTease();
    }
  }, {passive:true});
}
document.addEventListener("mousemove", (e)=>{
  const yesBtn = qs("#yesBtn");
  if(!yesBtn) return;

  const r = yesBtn.getBoundingClientRect();
  const cx = r.left + r.width/2;
  const cy = r.top + r.height/2;
  const dist = Math.hypot(e.clientX-cx, e.clientY-cy);

  if(dist < 140){
    yesBtn.style.transform = "scale(1.15)";
    yesBtn.style.boxShadow = "0 0 40px rgba(255,255,255,.6)";
  } else {
    yesBtn.style.transform = "";
    yesBtn.style.boxShadow = "";
  }
});

function repositionNo(btn){
  const container = btn.parentElement; // .btn-row
  const rect = container.getBoundingClientRect();

  const btnWidth = btn.offsetWidth;
  const btnHeight = btn.offsetHeight;

  const padding = 10;

  const maxX = rect.width - btnWidth - padding;
  const maxY = rect.height - btnHeight - padding;

  const x = Math.random() * maxX;
  const y = Math.random() * maxY;

  btn.style.left = x + "px";
  btn.style.top = y + "px";

  btn.animate([
    { transform: "translateY(0px) scale(1)" },
    { transform: "translateY(-6px) scale(1.05)" },
    { transform: "translateY(0px) scale(1)" },
  ], { duration: 300, easing: "ease-out" });
}


function pickTease(){
  const arr = [
    "Nope 😌 try again.",
    "You can’t catch me 😈",
    "Wrong choice anyway 💅",
    "The universe said YES 💖",
    "Skill issue 😂",
    "I’m allergic to NO 😭"
  ];
  return arr[Math.floor(Math.random()*arr.length)];
}

function winWorld(){
  p3().classList.add("flipped");

  setTimeout(() => {
    p4().style.zIndex = 10;
    startFireworks();
    burstHearts(26);
  }, 550);
}

const starsCanvas = qs("#stars");
const sctx = starsCanvas ? starsCanvas.getContext("2d") : null;
let stars = [];

function resizeCanvases(){
  if(starsCanvas){
    starsCanvas.width = window.innerWidth * devicePixelRatio;
    starsCanvas.height = window.innerHeight * devicePixelRatio;
  }
  const fw = qs("#fireworks");
  if(fw){
    fw.width = window.innerWidth * devicePixelRatio;
    fw.height = window.innerHeight * devicePixelRatio;
  }
}
window.addEventListener("resize", resizeCanvases);



function initStars(){
  if(!sctx) return;
  stars = [];
  const count = Math.floor((window.innerWidth * window.innerHeight) / 12000);
  for(let i=0;i<count;i++){
    stars.push({
      x: Math.random(),
      y: Math.random(),
      r: Math.random()*1.4 + 0.3,
      tw: Math.random()*0.8 + 0.2,
      sp: Math.random()*0.6 + 0.2
    });
  }
}

function drawStars(){
  if(!sctx){ requestAnimationFrame(drawStars); return; }

  const w = starsCanvas.width;
  const h = starsCanvas.height;

  sctx.clearRect(0,0,w,h);

  if(document.body.classList.contains("night")){
    sctx.save();
    sctx.scale(devicePixelRatio, devicePixelRatio);

    for(const st of stars){
      st.tw += (Math.random()-0.5)*0.06;
      st.tw = clamp(st.tw, 0.15, 1.0);

      const x = st.x * window.innerWidth;
      const y = st.y * window.innerHeight;

      sctx.globalAlpha = st.tw * (0.6 + st.r);

      sctx.beginPath();
      sctx.arc(x, y, st.r, 0, Math.PI*2);
      sctx.fillStyle = "#ffffff";
      sctx.fill();

      st.x += (Math.random()-0.5) * 0.00015 * st.sp;
      st.y += (Math.random()-0.5) * 0.00015 * st.sp;
      st.x = (st.x + 1) % 1;
      st.y = (st.y + 1) % 1;
    }

    sctx.restore();
  }

  requestAnimationFrame(drawStars);
}

const fwCanvas = qs("#fireworks");
const fctx = fwCanvas ? fwCanvas.getContext("2d") : null;
let particles = [];
let fwRunning = false;

function startFireworks(){
  document.body.classList.add("fireworks");
  if(!fctx) return;
  if(fwRunning) return;
  fwRunning = true;

  const spawn = () => {
    if(!fwRunning) return;
    const x = Math.random() * window.innerWidth;
    const y = (Math.random() * 0.35 + 0.1) * window.innerHeight;
    fireworkBurst(x, y);
    setTimeout(spawn, 520 + Math.random()*520);
  };
  spawn();
  requestAnimationFrame(drawFireworks);
}

function fireworkBurst(x,y){
  const colors = ["#ffffff","#ffd1dc","#ff6a88","#ff2e7a","#f6d365","#a18cd1","#fbc2eb"];
  const n = 70;
  for(let i=0;i<n;i++){
    const a = (Math.PI*2) * (i/n) + (Math.random()-0.5)*0.2;
    const sp = 2.2 + Math.random()*4.2;
    particles.push({
      x, y,
      vx: Math.cos(a)*sp,
      vy: Math.sin(a)*sp,
      life: 90 + Math.random()*40,
      c: colors[Math.floor(Math.random()*colors.length)],
      s: 1.2 + Math.random()*1.8
    });
  }
}

function drawFireworks(){
  if(!fctx){ requestAnimationFrame(drawFireworks); return; }

  const w = fwCanvas.width;
  const h = fwCanvas.height;

  // fade trail
  fctx.fillStyle = "rgba(0,0,0,0.12)";
  fctx.fillRect(0,0,w,h);

  fctx.save();
  fctx.scale(devicePixelRatio, devicePixelRatio);

  particles = particles.filter(p => p.life > 0);
  for(const p of particles){
    p.life -= 1;
    p.vy += 0.03; // gravity
    p.vx *= 0.992;
    p.vy *= 0.992;
    p.x += p.vx;
    p.y += p.vy;

    const alpha = clamp(p.life/120, 0, 1);
    fctx.globalAlpha = alpha;
    fctx.beginPath();
    fctx.arc(p.x, p.y, p.s, 0, Math.PI*2);
    fctx.fillStyle = p.c;
    fctx.fill();
  }

  fctx.restore();

  if(fwRunning){
    requestAnimationFrame(drawFireworks);
  }
}

function burstHearts(count){
  for(let i=0;i<count;i++){
    const el = document.createElement("div");
    el.textContent = Math.random() < 0.25 ? "💘" : "💖";
    el.style.position = "fixed";
    el.style.left = (window.innerWidth*0.5 + (Math.random()-0.5)*60) + "px";
    el.style.top = (window.innerHeight*0.62 + (Math.random()-0.5)*60) + "px";
    el.style.fontSize = (18 + Math.random()*28) + "px";
    el.style.pointerEvents = "none";
    el.style.zIndex = 50;
    el.style.filter = "drop-shadow(0 10px 18px rgba(0,0,0,.28))";
    document.body.appendChild(el);

    const dx = (Math.random()-0.5)*420;
    const dy = -(240 + Math.random()*360);
    const dur = 900 + Math.random()*700;

    el.animate([
      { transform:`translate(0,0) scale(1)`, opacity:1 },
      { transform:`translate(${dx}px, ${dy}px) scale(1.3)`, opacity:0 }
    ], { duration: dur, easing:"cubic-bezier(.2,.9,.2,1)" });

    setTimeout(() => el.remove(), dur+60);
  }
}
function floatingPetals(){
  for(let i=0;i<20;i++){
    const el = document.createElement("div");
    el.textContent = "🌸";
    el.style.position = "fixed";
    el.style.left = Math.random()*window.innerWidth + "px";
    el.style.top = "-40px";
    el.style.fontSize = (16 + Math.random()*20) + "px";
    el.style.opacity = "0.7";
    el.style.pointerEvents = "none";
    el.style.zIndex = "1";
    document.body.appendChild(el);

    const drift = (Math.random()-0.5)*200;
    const dur = 6000 + Math.random()*4000;

    el.animate([
      { transform: `translate(0,0) rotate(0deg)` },
      { transform: `translate(${drift}px, ${window.innerHeight+100}px) rotate(360deg)` }
    ], { duration: dur, easing: "linear" });

    setTimeout(()=>el.remove(), dur);
  }
}

setInterval(floatingPetals, 4000);
window.addEventListener("load", function () {

  // Pills
  document.body.classList.add("night");

  // Open heart
  const openHeart = qs("#openHeart");
  if(openHeart) openHeart.addEventListener("click", flipToGame);

  // Yes button
  const yesBtn = qs("#yesBtn");
  if(yesBtn) yesBtn.addEventListener("click", winWorld);

  // Retry button
  const retryBtn = qs("#retryBtn");
  if (retryBtn) {
    retryBtn.style.display = "none";
    retryBtn.addEventListener("click", () => {
      retryBtn.style.display = "none";
      score = 0;
      streak = 0;
      timeLeft = 18;
      startGame();
    });
  }

  setupNoButton();

  resizeCanvases();
  initStars();
  requestAnimationFrame(drawStars);

});
