<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref(null)
let animationId = null
let particles = []

const config = {
  particleCount: 80,
  particleColor: 'rgba(252, 76, 2, 0.5)',
  lineColor: 'rgba(252, 76, 2, 0.15)',
  particleRadius: 2,
  lineDistance: 150,
  speed: 0.5
}

class Particle {
  constructor(canvas) {
    this.canvas = canvas
    this.x = Math.random() * canvas.width
    this.y = Math.random() * canvas.height
    this.vx = (Math.random() - 0.5) * config.speed
    this.vy = (Math.random() - 0.5) * config.speed
    this.radius = Math.random() * config.particleRadius + 1
  }
  update() {
    this.x += this.vx; this.y += this.vy
    if (this.x < 0 || this.x > this.canvas.width) this.vx *= -1
    if (this.y < 0 || this.y > this.canvas.height) this.vy *= -1
  }
  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = config.particleColor
    ctx.fill()
  }
}

function init(canvasEl) {
  const ctx = canvasEl.getContext('2d')
  canvasEl.width = window.innerWidth
  canvasEl.height = window.innerHeight
  particles = []
  for (let i = 0; i < config.particleCount; i++) {
    particles.push(new Particle(canvasEl))
  }
  function animate() {
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height)
    particles.forEach(p => { p.update(); p.draw(ctx) })
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x
        const dy = particles[i].y - particles[j].y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < config.lineDistance) {
          ctx.beginPath()
          ctx.moveTo(particles[i].x, particles[i].y)
          ctx.lineTo(particles[j].x, particles[j].y)
          ctx.strokeStyle = config.lineColor
          ctx.lineWidth = 1 - dist / config.lineDistance
          ctx.stroke()
        }
      }
    }
    animationId = requestAnimationFrame(animate)
  }
  animate()
}

function handleResize() {
  if (canvas.value) {
    canvas.value.width = window.innerWidth
    canvas.value.height = window.innerHeight
  }
}

onMounted(() => { if (canvas.value) { init(canvas.value); window.addEventListener('resize', handleResize) } })
onUnmounted(() => { if (animationId) cancelAnimationFrame(animationId); window.removeEventListener('resize', handleResize) })
</script>

<template><canvas ref="canvas" class="particle-canvas" /></template>

<style scoped>
.particle-canvas { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; }
</style>
