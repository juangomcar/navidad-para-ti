
const NOMBRE = "mi amor"; 
const RECUERDOS = [
  "Amar no es mirarse el uno al otro, es mirar juntos en la misma dirección",
  "El amor es una palabra, hasta que alguien llega a darle sentido",
  "Mi felicidad eres tú",
  "Quiero hacer contigo lo que la primavera hace con los cerezos",
  "Si te quiero es porque sos mi amor, mi cómplice y todo",
  "Amarte es un modo de nombrar la vida",
  "Tú eres el instante que no quiero que termine",
  "El amor no necesita ser entendido, solo vivido",
  "Te falta una marmotaaa",
  "Feliz Navidad, te amo."
];

// Config del juego
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const toast = document.getElementById("toast");

const W = canvas.width;
const H = canvas.height;

const GAME_SECONDS = 60;
const TARGET = 10;

let running = false;
let score = 0;
let timeLeft = GAME_SECONDS;
let lastTs = 0;

// Jugador (corazón)
const player = {
  x: W * 0.2,
  y: H * 0.5,
  r: 18,
  vx: 0,
  vy: 0,
  speed: 280 // px/s
};

// “Recuerdo” (coleccionable)
let pickup = spawnPickup();

// Input
const keys = new Set();
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(k)) {
    keys.add(k);
    e.preventDefault();
  }
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

startBtn.addEventListener("click", startGame);

function startGame() {
  running = true;
  score = 0;
  timeLeft = GAME_SECONDS;
  lastTs = performance.now();
  overlay.style.display = "none";
  player.x = W * 0.2;
  player.y = H * 0.5;
  pickup = spawnPickup();
  updateUI();
  showToast(`Vamos ${NOMBRE} 💗 Recoge ${TARGET} las estrellitas`);
  requestAnimationFrame(loop);
}

function endGame(win) {
  running = false;
  overlay.style.display = "grid";

  
  if (win) {
    overlay.innerHTML = `
      <div class="card">  
        <h1>Ganaste</h1>
        <p style="color:#cbd5e1;line-height:1.6;">
          Recogiste <b>${TARGET}</b> estrellas<br/>
          ${NOMBRE}, esto es para ti:
        </p>
        <p style="
          background:#0b1220aa;
          border:1px dashed #ffffff33;
          border-radius:16px;
          padding:12px;
          line-height:1.7;
        ">
          <b>Feliz Navidad, ${NOMBRE}.</b><br/>

          Si llegaste hasta aquí no fue solo por un juego,
          fue porque has apreciado y atesorado cada bello 
          momento que hemos vivido juntos.

          Gracias por ser calma cuando todo pesa,
          por ser risa cuando el mundo se pone serio,
          y por ser hogar incluso en los días lejanos.

          Amarte ha sido aprender que lo simple puede ser eterno,
          que el tiempo se detiene en un abrazo,
          y que la vida es más bonita cuando camina a tu lado.

          Gracias por existir en mi vida.
          Gracias por elegirme.
          Gracias por seguir.
          Te amo, hoy y siempre.

        </p>
        <button id="again">Jugar otra vez</button>
      </div>
    `;
  } 
  
  else {
    overlay.innerHTML = `
      <div class="card">
        <h1>Se acabó el tiempo</h1>
        <p style="color:#cbd5e1;line-height:1.6;">
          Estuviste cerca amor 💗<br/>
          Inténtalo de nuevo para desbloquear la sorpresa
        </p>
        <button id="again">Volver a intentar</button>
      </div>
    `;
  }

  document.getElementById("again").addEventListener("click", () => {
    location.reload();
  });
}


function loop(ts) {
  if (!running) return;
  const dt = Math.min(0.033, (ts - lastTs) / 1000);
  lastTs = ts;

   timeLeft -= dt;
  updateUI();

  if (timeLeft <= 0) {
    timeLeft = 0;
    updateUI();
    endGame(score >= TARGET);
    return;
  }

  // movimiento
  const dir = getInputDir();
  player.vx = dir.x * player.speed;
  player.vy = dir.y * player.speed;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // bounds
  player.x = clamp(player.x, player.r, W - player.r);
  player.y = clamp(player.y, player.r, H - player.r);

  // colisión pickup
  if (dist(player.x, player.y, pickup.x, pickup.y) <= player.r + pickup.r) {
    score++;
    updateUI();
    const msg = RECUERDOS[(score - 1) % RECUERDOS.length];
    showToast(`⭐ ${msg}`);
    pickup = spawnPickup();

    if (score >= TARGET) {
      endGame(true);
      return;
    }
  }

  draw();
  requestAnimationFrame(loop);
}

function draw() {
  // fondo
  ctx.clearRect(0, 0, W, H);
  drawGlowBackground();

  // pickup
  drawPickup(pickup.x, pickup.y, pickup.r);

  // jugador corazón
  drawHeart(player.x, player.y, player.r);

  // texto suave
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "14px system-ui";
  ctx.globalAlpha = 1;
}

function drawGlowBackground() {
  // “lucecitas” random fijas
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 60; i++) {
    const x = (i * 97) % W;
    const y = (i * 53) % H;
    const r = (i % 3) + 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }
  ctx.restore();
}

function drawPickup(x, y, r) {
  // estrella simple
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#fbbf24";
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;

  ctx.beginPath();
  const spikes = 5;
  const outer = r;
  const inner = r * 0.45;
  let rot = Math.PI / 2 * 3;
  let step = Math.PI / spikes;

  ctx.moveTo(0, -outer);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(Math.cos(rot) * outer, Math.sin(rot) * outer);
    rot += step;
    ctx.lineTo(Math.cos(rot) * inner, Math.sin(rot) * inner);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawHeart(x, y, r) {
  // corazón estilizado
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#fb7185";
  ctx.strokeStyle = "#fecdd3";
  ctx.lineWidth = 2;

  const s = r / 18;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(0, -6, -18, -6, -18, 6);
  ctx.bezierCurveTo(-18, 18, 0, 24, 0, 34);
  ctx.bezierCurveTo(0, 24, 18, 18, 18, 6);
  ctx.bezierCurveTo(18, -6, 0, -6, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function spawnPickup() {
  return {
    x: rand(60, W - 60),
    y: rand(60, H - 60),
    r: 14
  };
}

function getInputDir() {
  let x = 0, y = 0;
  const up = keys.has("arrowup") || keys.has("w");
  const down = keys.has("arrowdown") || keys.has("s");
  const left = keys.has("arrowleft") || keys.has("a");
  const right = keys.has("arrowright") || keys.has("d");

  if (up) y -= 1;
  if (down) y += 1;
  if (left) x -= 1;
  if (right) x += 1;

  // normaliza diagonal
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

function updateUI() {
  scoreEl.textContent = `Estrellas: ${score}/${TARGET}`;
  timeEl.textContent = `Tiempo: ${Math.ceil(timeLeft)}`;
}

let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// utils
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function rand(a, b) { return Math.random() * (b - a) + a; }
function dist(x1,y1,x2,y2){ return Math.hypot(x1-x2, y1-y2); }
