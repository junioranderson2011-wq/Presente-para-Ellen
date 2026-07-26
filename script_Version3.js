/* script.js
   Controle das animações, contador, galeria, e easter-egg.
   Versão sem áudio — fácil de reativar adicionando o <audio> e algumas linhas.
   Comentários em português para facilitar edição.
*/

/* ------------------ Configurações editáveis ------------------ */
// Data de início (ano, mêsIndex (0-11), dia, hora, minuto, segundo)
const START_DATE = new Date(2018, 7, 4, 0, 0, 0); // 04/08/2018 (mês 7 = agosto)
/* Quantas vezes clicar no coração final para revelar o easter-egg */
const EASTER_CLICKS = 5;

/* ------------------ Refs DOM ------------------ */
const openButton = document.getElementById('open-button');
const intro = document.getElementById('intro');
const content = document.getElementById('content');

const photoEls = document.querySelectorAll('.photo');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');

const secretLetter = document.getElementById('secret-letter');
const secretClose = document.getElementById('secret-close');
const finalHeart = document.getElementById('final-heart');

/* Contador refs */
const yEl = document.getElementById('years');
const moEl = document.getElementById('months');
const dEl = document.getElementById('days');
const hEl = document.getElementById('hours');
const miEl = document.getElementById('minutes');
const sEl = document.getElementById('seconds');

/* ------------------ Ao clicar em abrir ("Abrir nossa história") ------------------ */
openButton.addEventListener('click', () => {
  // animação de fade suave
  intro.style.transition = 'opacity 800ms ease, transform 800ms ease';
  intro.style.opacity = '0';
  intro.style.transform = 'translateY(-10px)';
  setTimeout(() => {
    intro.classList.add('hidden');
    content.classList.remove('hidden');
    content.style.opacity = '0';
    content.style.transition = 'opacity 900ms ease';
    requestAnimationFrame(()=> content.style.opacity = '1');
  }, 700);
});

/* ------------------ Contador detalhado (anos, meses, dias, h, m, s) ------------------ */
/* Função que calcula a diferença entre start e now em anos/meses/dias/horas/minutos/segundos */
function calculateYMDHMS(start, end = new Date()){
  // copiando datas
  let s = new Date(start.getTime());
  let e = new Date(end.getTime());

  let years = e.getFullYear() - s.getFullYear();
  // ajustar anos se necessário
  const tmpY = new Date(s.getFullYear() + years, s.getMonth(), s.getDate(), s.getHours(), s.getMinutes(), s.getSeconds());
  if (tmpY > e) {
    years--;
  }

  // meses
  let months = e.getMonth() - s.getMonth();
  if (e.getDate() < s.getDate()) months--;
  if (months < 0) months += 12;

  // calcular data após subtrair anos e meses
  let anchor = new Date(s.getFullYear() + years, s.getMonth() + months, s.getDate(), s.getHours(), s.getMinutes(), s.getSeconds());
  if (anchor > e) {
    // ajustar se passou
    months = Math.max(0, months-1);
    anchor = new Date(s.getFullYear() + years, s.getMonth() + months, s.getDate(), s.getHours(), s.getMinutes(), s.getSeconds());
  }

  // restante em ms
  let diffMs = e - anchor;
  if (diffMs < 0) diffMs = 0;
  const days = Math.floor(diffMs / (24*60*60*1000));
  diffMs -= days * 24*60*60*1000;
  const hours = Math.floor(diffMs / (60*60*1000));
  diffMs -= hours * 60*60*1000;
  const minutes = Math.floor(diffMs / (60*1000));
  diffMs -= minutes * 60*1000;
  const seconds = Math.floor(diffMs / 1000);

  return { years, months, days, hours, minutes, seconds };
}

function updateCounter(){
  const now = new Date();
  const diff = calculateYMDHMS(START_DATE, now);
  yEl.textContent = diff.years;
  moEl.textContent = diff.months;
  dEl.textContent = diff.days;
  hEl.textContent = diff.hours;
  miEl.textContent = diff.minutes;
  sEl.textContent = diff.seconds;
}
updateCounter();
setInterval(updateCounter, 1000);

/* ------------------ Galeria: carregar imagens e animação ao rolar ------------------ */
/* Se faltar imagens, o script aplica um placeholder suave (gradiente). */
photoEls.forEach((el) => {
  const src = el.dataset.src;
  const alt = el.dataset.alt || '';
  el.style.backgroundImage = `url('${src}')`;
  // ao clicar, abre lightbox e atualiza alt para acessibilidade
  el.addEventListener('click', () => {
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightbox.classList.remove('hidden');
  });
});

/* Lightbox fechar */
lightboxClose.addEventListener('click', ()=> {
  lightbox.classList.add('hidden');
  lightboxImg.src = '';
  lightboxImg.alt = '';
});
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) {
    lightbox.classList.add('hidden');
    lightboxImg.src = '';
    lightboxImg.alt = '';
  }
});

/* IntersectionObserver para animação ao rolar */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(ent => {
    if (ent.isIntersecting) {
      ent.target.classList.add('visible');
      // se quiser que a animação ocorra apenas uma vez:
      observer.unobserve(ent.target);
    }
  });
},{threshold:0.18});
photoEls.forEach(p => observer.observe(p));

/* ------------------ Easter-egg: 5 cliques no coração final ------------------ */
let clickCount = 0;
finalHeart.addEventListener('click', () => {
  clickCount++;
  if (clickCount >= EASTER_CLICKS) {
    secretLetter.classList.remove('hidden');
    secretLetter.style.opacity = '0';
    secretLetter.style.transition = 'opacity 400ms ease, transform 400ms ease';
    requestAnimationFrame(()=> {
      secretLetter.style.opacity = '1';
      secretLetter.style.transform = 'translateY(0)';
    });
    clickCount = 0;
  }
});
secretClose.addEventListener('click', ()=> secretLetter.classList.add('hidden'));

/* ------------------ Canvas: partículas, pétalas e corações discretos ------------------ */
const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');
let w = canvas.width = window.innerWidth;
let h = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
});

/* Partículas brilhantes (background) */
const particles = [];
for (let i=0;i<60;i++){
  particles.push({
    x: Math.random()*w,
    y: Math.random()*h,
    r: 0.6 + Math.random()*1.8,
    alpha: 0.2 + Math.random()*0.6,
    speed: 0.1 + Math.random()*0.4,
    twinkle: Math.random()*200
  });
}

/* Pétalas (formas simples) */
const petals = [];
function spawnPetal() {
  petals.push({
    x: Math.random()*w,
    y: -20,
    vx: -0.6 + Math.random()*1.2,
    vy: 0.6 + Math.random()*1.2,
    rot: Math.random()*Math.PI*2,
    r: 6 + Math.random()*10,
    life: 0,
    sway: Math.random()*1.6
  });
}
// spawn inicial
for (let i=0;i<5;i++) spawnPetal();

/* Pequenos corações surgindo discretamente */
const hearts = [];
function spawnHeart() {
  hearts.push({
    x: Math.random()*(w*0.9)+w*0.05,
    y: Math.random()*(h*0.8)+h*0.05,
    alpha: 0.06 + Math.random()*0.12,
    size: 6 + Math.random()*18,
    life: 0,
    maxLife: 200 + Math.random()*400
  });
}

/* loop de animação */
function draw(){
  ctx.clearRect(0,0,w,h);

  // partículas (brilho suave)
  particles.forEach(p => {
    p.y -= p.speed*0.1;
    if (p.y < -10) p.y = h + 10;
    p.twinkle += p.speed;
    const a = p.alpha + Math.sin(p.twinkle*0.02)*0.4;
    ctx.beginPath();
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, Math.min(1,a))})`;
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fill();
  });

  // pétalas
  if (Math.random() < 0.02) spawnPetal();
  for (let i=petals.length-1;i>=0;i--){
    const P = petals[i];
    P.x += P.vx + Math.sin(P.life*0.02)*P.sway;
    P.y += P.vy + Math.cos(P.life*0.02)*0.4;
    P.rot += 0.02;
    P.life++;
    // desenhar pétala simples usando arco - tom rosa
    ctx.save();
    ctx.translate(P.x,P.y);
    ctx.rotate(P.rot);
    ctx.fillStyle = `rgba(247, 192, 200, 0.95)`;
    ctx.beginPath();
    ctx.ellipse(0,0,P.r,P.r*1.6,0,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
    if (P.y > h + 40) petals.splice(i,1);
  }

  // corações
  if (Math.random() < 0.01) spawnHeart();
  for (let i=hearts.length-1;i>=0;i--){
    const H = hearts[i];
    H.life++;
    H.alpha *= 1.001;
    const a = Math.max(0, Math.min(0.5, H.alpha * (1 - H.life / H.maxLife)));
    // desenhar pequeno coração através de path
    const s = H.size;
    ctx.save();
    ctx.translate(H.x, H.y);
    ctx.scale(s/20, s/20);
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.bezierCurveTo(0,-3, -6,-10, -12,-6);
    ctx.bezierCurveTo(-18,-2,-18,6,-12,10);
    ctx.bezierCurveTo(-6,14,0,18,0,22);
    ctx.bezierCurveTo(0,18,6,14,12,10);
    ctx.bezierCurveTo(18,6,18,-2,12,-6);
    ctx.bezierCurveTo(6,-10,0,-3,0,0);
    ctx.fillStyle = `rgba(212,120,140,${a})`;
    ctx.fill();
    ctx.restore();
    if (H.life > H.maxLife) hearts.splice(i,1);
  }

  requestAnimationFrame(draw);
}
draw();

/* ------------------ Suavidade de scroll e parallax simples ------------------ */
let lastScroll = window.scrollY || window.pageYOffset;
window.addEventListener('scroll', () => {
  const sc = window.scrollY || window.pageYOffset;
  // efeito parallax sutil: desloca algumas camadas (intro-card) baseado no scroll
  const cards = document.querySelectorAll('.panel, .intro-card');
  cards.forEach((c, idx) => {
    const depth = (idx%6)*2 + 1;
    c.style.transform = `translateY(${sc/depth * 0.02}px)`;
  });
  lastScroll = sc;
},{passive:true});

/* ------------------ Pequenas proteções de usabilidade ------------------ */
/* Sem áudio nesta versão — não há necessidade de lidar com autoplay/pausa */