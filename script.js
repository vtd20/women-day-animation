const WIDTH = 600;
const HEIGHT = 600;
const NUM_PARTICLES = 800;

// Tạo các điểm trên hình trái tim (parametric equation)
const targetPoints = [];
for (let i = 0; i < NUM_PARTICLES; i++) {
  const t = (Math.PI * 2 * i) / NUM_PARTICLES;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  targetPoints.push([x, y]);
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

class SwarmParticle {
  constructor(heartX, heartY) {
    this.x = rand(0, WIDTH);
    this.y = rand(0, HEIGHT);
    this.heartX = heartX;
    this.heartY = heartY;
    this.scatterX = this.x;
    this.scatterY = this.y;
    this.color = `rgb(${randInt(240, 255)}, ${randInt(60, 110)}, ${randInt(130, 180)})`;
    this.size = rand(1, 3);
    this.speed = rand(0.03, 0.08);
  }

  update(state, beatScale) {
    if (state === "CONVERGE" || state === "BEAT") {
      const tx = WIDTH / 2 + this.heartX * 11 * beatScale;
      const ty = HEIGHT / 2 - 30 - this.heartY * 11 * beatScale;
      this.x += (tx - this.x) * this.speed;
      this.y += (ty - this.y) * this.speed;
    } else if (state === "EXPLODE") {
      this.x += (this.scatterX - this.x) * this.speed;
      this.y += (this.scatterY - this.y) * this.speed;
    }
    this.x += rand(-0.5, 0.5);
    this.y += rand(-0.5, 0.5);
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(1, this.size), 0, Math.PI * 2);
    ctx.fill();
  }
}

class FallingDust {
  constructor() {
    this.x = rand(0, WIDTH);
    this.y = rand(-HEIGHT, HEIGHT);
    this.speedY = rand(1, 3);
    this.color = `rgb(${randInt(220, 255)}, ${randInt(150, 200)}, ${randInt(220, 255)})`;
  }

  updateAndDraw(ctx) {
    this.y += this.speedY;
    this.x += Math.sin(this.y / 50) * 0.5;
    if (this.y > HEIGHT) {
      this.y = rand(-50, 0);
      this.x = rand(0, WIDTH);
    }
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Khởi tạo
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = WIDTH;
canvas.height = HEIGHT;

const particles = targetPoints.map(([hx, hy]) => new SwarmParticle(hx, hy));
const rain = Array.from({ length: 60 }, () => new FallingDust());

let currentState = "CONVERGE";
let startTime = 0;

// Overlay + nhạc
const overlay = document.getElementById("start-overlay");
const music = document.getElementById("music");

overlay.addEventListener("click", () => {
  overlay.classList.add("hidden");
  music.volume = 0.5;
  music.play().catch(() => {});
  startTime = performance.now();
});

function loop(now) {
  if (!overlay.classList.contains("hidden")) {
    requestAnimationFrame(loop);
    return;
  }

  const timeNow = now - startTime;
  const cycle = timeNow % 8500;

  let newState;
  if (cycle < 3500) newState = "CONVERGE";
  else if (cycle < 5000) newState = "BEAT";
  else newState = "EXPLODE";

  if (newState === "EXPLODE" && currentState !== "EXPLODE") {
    particles.forEach((p) => {
      const angle = rand(0, Math.PI * 2);
      const distance = rand(300, 800);
      p.scatterX = WIDTH / 2 + Math.cos(angle) * distance;
      p.scatterY = HEIGHT / 2 + Math.sin(angle) * distance;
      p.speed = rand(0.05, 0.1);
    });
  }

  if (newState === "CONVERGE" && currentState !== "CONVERGE") {
    particles.forEach((p) => {
      p.speed = rand(0.02, 0.06);
    });
  }

  currentState = newState;

  // Fade layer (trail effect)
  ctx.fillStyle = "rgba(15, 5, 30, 0.14)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Rain
  rain.forEach((d) => d.updateAndDraw(ctx));

  // Beat scale
  const beat = currentState === "BEAT" ? Math.abs(Math.sin(timeNow / 300)) : 0;
  const beatScale = 1 + 0.1 * beat;

  // Particles
  particles.forEach((p) => {
    p.update(currentState, beatScale);
    p.draw(ctx);
  });

  // Text
  ctx.fillStyle = "rgb(255, 180, 220)";
  ctx.font = "bold 46px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Happy Women Day 8/3 2026", WIDTH / 2, HEIGHT - 70);

  ctx.fillStyle = "rgb(150, 150, 255)";
  ctx.font = "italic 20px Arial";
  ctx.fillText("vu thanh dat", WIDTH / 2, HEIGHT - 30);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
