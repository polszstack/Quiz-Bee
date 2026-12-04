<template>
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-200"
    leave-to-class="opacity-0"
  >
    <div class="bee-loading-backdrop" role="status" aria-live="polite">
      <canvas ref="canvasRef" class="bee-loading-canvas" aria-hidden="true"></canvas>
      <div class="bee-loading-panel">
        <div class="bee-loading-icon">
          <img src="/icons/bee.png" alt="" />
        </div>
        <p class="bee-loading-title">{{ message }}</p>
        <p class="bee-loading-description">A fresh batch of questions is on its way.</p>
        <div class="bee-loading-track" aria-hidden="true"><span></span></div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

withDefaults(defineProps<{ message?: string }>(), {
  message: 'Getting your quiz ready',
})

interface Bee {
  x: number
  y: number
  scale: number
  speed: number
  phase: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let frameId = 0
let width = 0
let height = 0
let lastFrame = 0
let context: CanvasRenderingContext2D | null = null
let bees: Bee[] = []
let reducedMotion = false

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas || !context) return

  width = window.innerWidth
  height = window.innerHeight
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = width * pixelRatio
  canvas.height = height * pixelRatio
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
  bees = Array.from({ length: 10 }, (_, index) => ({
    x: (width * index) / 10 + Math.random() * 70,
    y: height * (0.12 + Math.random() * 0.76),
    scale: 0.48 + Math.random() * 0.33,
    speed: 115 + Math.random() * 95,
    phase: Math.random() * Math.PI * 2,
  }))
  if (reducedMotion) {
    context.clearRect(0, 0, width, height)
    bees.forEach(drawBee)
  }
}

function drawBee(bee: Bee) {
  if (!context) return
  const ctx = context
  const flap = Math.sin(bee.phase * 4) * 0.45

  ctx.save()
  ctx.translate(bee.x, bee.y + Math.sin(bee.phase) * 8)
  ctx.scale(bee.scale, bee.scale)

  ctx.strokeStyle = 'rgba(180, 125, 35, 0.24)'
  ctx.lineWidth = 2
  ctx.setLineDash([5, 6])
  ctx.beginPath()
  ctx.moveTo(-54, 7)
  ctx.quadraticCurveTo(-36, -4, -22, 6)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = 'rgba(239, 248, 255, 0.85)'
  ctx.strokeStyle = 'rgba(117, 151, 171, 0.65)'
  ctx.lineWidth = 1.5
  ctx.save()
  ctx.translate(-7, -16)
  ctx.rotate(-0.45 + flap)
  ctx.beginPath()
  ctx.ellipse(0, -9, 7, 14, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  ctx.strokeStyle = '#51351f'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  for (const legX of [-11, -1, 9]) {
    ctx.beginPath()
    ctx.moveTo(legX, 15)
    ctx.lineTo(legX - 4, 22)
    ctx.stroke()
  }

  ctx.fillStyle = '#f9c941'
  ctx.strokeStyle = '#51351f'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(-5, 3, 21, 15, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.save()
  ctx.beginPath()
  ctx.ellipse(-5, 3, 20, 14, 0, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = '#51351f'
  ctx.fillRect(-18, -13, 5, 32)
  ctx.fillRect(-4, -13, 5, 32)
  ctx.restore()

  ctx.fillStyle = '#ffd95b'
  ctx.strokeStyle = '#51351f'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(13, -2, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#51351f'
  ctx.beginPath()
  ctx.arc(16, -5, 1.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(22, -5, 1.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#51351f'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(19, -1, 3.5, 0.15 * Math.PI, 0.85 * Math.PI)
  ctx.stroke()

  ctx.restore()
}

function drawFrame(timestamp: number) {
  if (!context) return
  const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.05) : 0
  lastFrame = timestamp
  context.clearRect(0, 0, width, height)

  for (const bee of bees) {
    if (!reducedMotion) {
      bee.x += bee.speed * delta
      bee.phase += delta * 4
      if (bee.x > width + 70) bee.x = -70
    }
    drawBee(bee)
  }

  if (!reducedMotion) frameId = requestAnimationFrame(drawFrame)
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  context = canvas.getContext('2d')
  if (!context) return

  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
  if (!reducedMotion) frameId = requestAnimationFrame(drawFrame)
})

onUnmounted(() => {
  cancelAnimationFrame(frameId)
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<style scoped>
.bee-loading-backdrop {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: rgba(247, 244, 237, 0.88);
  backdrop-filter: blur(7px);
  -webkit-backdrop-filter: blur(7px);
}

.bee-loading-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.bee-loading-panel {
  position: relative;
  z-index: 1;
  width: min(340px, calc(100vw - 40px));
  padding: 28px 30px 26px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 24px 70px rgba(51, 65, 85, 0.14);
  text-align: center;
}

.bee-loading-icon {
  display: grid;
  width: 60px;
  height: 60px;
  margin: 0 auto 14px;
  place-items: center;
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: 20px;
  background: linear-gradient(145deg, #fff9df, #ffe49a);
}

.bee-loading-icon img {
  width: 42px;
  height: 42px;
  animation: bee-hover 1s ease-in-out infinite;
}

.bee-loading-title {
  color: #172033;
  font-size: 17px;
  font-weight: 800;
}

.bee-loading-description {
  margin-top: 5px;
  color: #64748b;
  font-size: 13px;
}

.bee-loading-track {
  height: 5px;
  margin-top: 20px;
  overflow: hidden;
  border-radius: 999px;
  background: #f1eee7;
}

.bee-loading-track span {
  display: block;
  width: 38%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #fbbf24, #d97706);
  animation: loading-sweep 1.25s ease-in-out infinite;
}

@keyframes bee-hover {
  50% { transform: translateY(-4px) rotate(5deg); }
}

@keyframes loading-sweep {
  from { transform: translateX(-110%); }
  to { transform: translateX(280%); }
}

@media (prefers-reduced-motion: reduce) {
  .bee-loading-icon img,
  .bee-loading-track span {
    animation: none;
  }

  .bee-loading-track span {
    width: 100%;
    opacity: 0.7;
  }
}
</style>
