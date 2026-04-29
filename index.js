/* ── NOISE CANVAS ── */
const canvas = document.getElementById('noiseCanvas');
const ctx = canvas.getContext('2d');
let noiseRunning = false;
let noiseIntensity = 0;

function resizeCanvas() {
  const s = document.getElementById('screen');
  canvas.width = s.offsetWidth;
  canvas.height = s.offsetHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function drawNoise() {
  if (!noiseRunning) return; 
  const w = canvas.width, h = canvas.height;
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() < noiseIntensity ? (Math.random() * 255) | 0 : 0;
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = v > 0 ? 180 : 0;
  }
  ctx.putImageData(img, 0, 0);

  /* jitter every ~6 frames */
  if (Math.random() < 0.16) {
    const jLine = document.getElementById('jitterLine');
    jLine.style.top = (Math.random() * 90 + 5) + '%';
    gsap.fromTo(jLine, { opacity: 0.6 }, { opacity: 0, duration: 0.08 });
  }

  requestAnimationFrame(drawNoise);
}

/* ── STATE ── */
let started = false;

/* ── ELEMENTS ── */
const screen = document.getElementById('screen');
const screenC = document.getElementById('screenContent');
const vcrBg = document.getElementById('vcrBg');
const vcrOsd = document.getElementById('vcrOsd');
const loadCenter = document.getElementById('loadingCenter');
const loginArea = document.getElementById('loginArea');
const loginBtn = document.getElementById('loginBtn');
const idVal = document.getElementById('idVal');
const pwVal = document.getElementById('pwVal');
const idCursor = document.getElementById('idCursor');
const pwCursor = document.getElementById('pwCursor');
const powerLed = document.getElementById('powerLed');
const powerFlash = document.getElementById('powerFlash');
const clickPrompt = document.getElementById('clickPrompt');
const hint = document.getElementById('hint');
const accessMsg = document.getElementById('accessMsg');
const noiseC = document.getElementById('noiseCanvas');

/* ── HELPERS ── */
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function typeText(container, cursor, text, speed = 90) {
  let typed = '';
  cursor.style.display = 'inline-block';
  for (const ch of text) {
    typed += ch;
    /* insert text before cursor */
    container.innerHTML = typed;
    container.appendChild(cursor);
    await sleep(speed + (Math.random() * 50 - 25));
  }
  cursor.style.display = 'none';
}

/* ── POWER ON SEQUENCE ── */
async function powerOn() {
  if (started) return;
  started = true;
  clickPrompt.style.display = 'none';
  hint.textContent = '';

  /* LED on */
  powerLed.classList.add('on');

  /* 1. POWER FLASH LINE */
  gsap.set(powerFlash, { opacity: 1, scaleY: 1, scaleX: 1 });
  gsap.to(powerFlash, {
    scaleY: 60,
    opacity: 0.9,
    duration: 0.08,
    ease: 'power2.in',
    onComplete: () => {
  gsap.to(powerFlash, { opacity: 0, scaleY: 1, duration: 0.12, ease: 'power2.out' });
    }
  });

  await sleep(220);

  /* 2. SCREEN CONTENT & NOISE ON */
  noiseRunning = true;
  noiseIntensity = 0.55;
  drawNoise();
  gsap.to(noiseC, { opacity: 1, duration: 0.1 });
  gsap.to(screenC, { opacity: 1, duration: 0.08 });
  gsap.to(vcrBg, { opacity: 1, duration: 0.06 });

  /* flicker burst */
  for (let i = 0; i < 5; i++) {
  gsap.to(screenC, { opacity: Math.random() * 0.4 + 0.5, duration: 0.04 });
  await sleep(55 + Math.random() * 40);
  }
  gsap.to(screenC, { opacity: 1, duration: 0.06 });

  /* 3. OSD + LOADING appear */
  await sleep(200);
  gsap.to(vcrOsd, { opacity: 1, duration: 0.15 });
  gsap.to(loadCenter, { opacity: 1, duration: 0.2 });

  /* heavy static during loading */
  noiseIntensity = 0.45;
  await sleep(400);

  /* simulate "seek" glitches */
  for (let g = 0; g < 3; g++) {
  noiseIntensity = 0.7;
  gsap.to(screenC, { y: Math.random() * 8 - 4, duration: 0.06, ease: 'none' });
  await sleep(90);
  gsap.to(screenC, { y: 0, duration: 0.06 });
  noiseIntensity = 0.45;
  await sleep(200 + Math.random() * 200);
  }

  /* OSD timecode ticks */
  const timecode = vcrOsd.querySelector('.osd-top .osd-col span:last-child');
  for (let t = 1; t <= 6; t++) {
  timecode.textContent = '00:00:0' + t;
  await sleep(120);
  }

  /* reduce noise as "stable" */
  await sleep(300);
  noiseIntensity = 0.25;
  gsap.to(vcrOsd, { opacity: 0, duration: 0.3 });
  gsap.to(loadCenter, { opacity: 0, duration: 0.3 });
  await sleep(350);

  /* 4. TRANSITION TO LOGIN */
  noiseIntensity = 0.18;
  gsap.to(loginArea, { opacity: 1, duration: 0.2 });

  /* slight screen wobble on login appear */
  gsap.fromTo(screenC, { x: -3 }, { x: 0, duration: 0.25, ease: 'elastic.out(1,0.3)' });
  await sleep(500);

  /* 5. AUTO-TYPE ID */
  idCursor.style.display = 'inline-block';
  await typeText(idVal, idCursor, 'GUEST_USER', 95);
  await sleep(380);

  /* 6. AUTO-TYPE PASSWORD */
  pwCursor.style.display = 'inline-block';
  await typeText(pwVal, pwCursor, '●●●●●●●●', 110);
  await sleep(320);

  /* 7. LOGIN BUTTON */
  noiseIntensity = 0.10;
  gsap.to(loginBtn, { opacity: 1, duration: 0.25 });
  loginBtn.classList.add('pulse');
  hint.textContent = '▸ CLICK LOGIN TO ENTER';
}

/* ── LOGIN CLICK ── */
function onLogin() {
  loginBtn.classList.remove('pulse');
  /* screen flash */
  gsap.to(screenC, { opacity: 0.3, duration: 0.06, yoyo: true, repeat: 3 });

  setTimeout(() => {
  gsap.to(loginArea, { opacity: 0, duration: 0.15 });
  gsap.to(accessMsg, { opacity: 1, duration: 0.2 });
  noiseIntensity = 0.05;
  hint.textContent = '▸ SESSION ACTIVE';

   /* fade noise out completely */
  setTimeout(() => {
  gsap.to(noiseC, { opacity: 0, duration: 1 });
  noiseIntensity = 0.01;
  }, 1200);
}, 350); /* setTimeout */
}

window.onLogin = onLogin;

/* ── SCREEN CLICK ── */
screen.addEventListener('click', () => {if (!started) powerOn();});
