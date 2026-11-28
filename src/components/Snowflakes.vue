<template>
  <canvas ref="canvas" class="fixed inset-0 z-10 pointer-events-none"></canvas>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";

const props = defineProps({
  flakesCount: { type: Number, default: 300 },
  minSize: { type: Number, default: 2 },
  maxSize: { type: Number, default: 5 },
  minSpeed: { type: Number, default: 2.0 },
  maxSpeed: { type: Number, default: 7.0 },
  blur: { type: Number, default: 0 }, // 0 = kein Blur
  maxMoundHeight: { type: Number, default: 60 }
});

const canvas = ref(null);
let ctx;
let flakes = [];
let animationId;

let width, height;

// Schneehaufen-Auflösung (mehr Punkte = glatter, aber teurer)
const moundResolution = 200;
let moundHeights = [];

class Snowflake {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * width;
    this.y = Math.random() * -height;
    this.radius =
      Math.random() * (props.maxSize - props.minSize) + props.minSize;
    this.speed =
      Math.random() * (props.maxSpeed - props.minSpeed) + props.minSpeed;
    this.wind = Math.random() * 0.5 - 0.25;
  }

  update() {
    this.y += this.speed;
    this.x += this.wind;

    // Boden-Kollision → Schneehaufen erhöhen
    if (this.y > height - 2) {
      const index = Math.floor((this.x / width) * moundResolution);
      if (index >= 0 && index < moundResolution) {
        if (moundHeights[index] < props.maxMoundHeight) {
          moundHeights[index] += this.radius * 0.5;
        }
      }
      this.reset();
      this.y = 0;
    }
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
  }
}

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.value.width = width;
  canvas.value.height = height;
  moundHeights = Array(moundResolution).fill(0);
}

function initFlakes() {
  flakes = Array.from({ length: props.flakesCount }, () => new Snowflake());
}

function drawMound() {
  // Abschmelzen, damit es nicht unendlich hoch wird
  const baseDecay = 0.002;
  const decayFactor = 0.0003;

  moundHeights = moundHeights.map(h => Math.max(0, h - (baseDecay + h * decayFactor)));

  ctx.beginPath();
  ctx.moveTo(0, height);

  for (let i = 0; i < moundResolution - 1; i++) {
    const x = (i / (moundResolution - 1)) * width;
    const y = height - moundHeights[i];

    const nextX = ((i + 1) / (moundResolution - 1)) * width;
    const nextY = height - moundHeights[i + 1];

    // QuadraticCurveTo für weichere Übergänge
    const cx = (x + nextX) / 2;
    const cy = (y + nextY) / 2;
    ctx.quadraticCurveTo(x, y, cx, cy);
  }

  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fillStyle = "white";
  ctx.fill();
}

function animate() {
  ctx.clearRect(0, 0, width, height);

  if (props.blur > 0) {
    ctx.filter = `blur(${props.blur}px)`;
  } else {
    ctx.filter = "none";
  }

  flakes.forEach(flake => {
    flake.update();
    flake.draw();
  });

  ctx.filter = "none"; // kein Blur für den Schneehaufen
  drawMound();

  animationId = requestAnimationFrame(animate);
}

onMounted(() => {
  ctx = canvas.value.getContext("2d");
  resizeCanvas();
  initFlakes();
  animate();

  window.addEventListener("resize", resizeCanvas);
});

onUnmounted(() => {
  cancelAnimationFrame(animationId);
  window.removeEventListener("resize", resizeCanvas);
});
</script>

<style scoped>
canvas {
  display: block;
}
</style>
