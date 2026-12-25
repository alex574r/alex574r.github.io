import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, cardPose, createRope, dragCard, grabCard, releaseCard } from '../src/home/ropePhysics.js'

const make = (angle = 0) => createRope({ x: 500, segments: 8, segLength: 30, cardLength: 240, angle })
const run = (rope, seconds, hz = 60) => {
  for (let i = 0; i < Math.round(seconds * hz); i++) advance(rope, 1 / hz)
  return rope
}

test('soltada desde un lado, la credencial se inclina y se balancea', () => {
  const { roll } = cardPose(run(make(0.7), 0.3))
  assert.ok(Math.abs(roll) > 5, `inclinación ${roll}`)
})

test('la inclinación sigue hacia donde cuelga la parte de abajo', () => {
  const rope = make()
  rope.tail.x += 100
  assert.ok(cardPose(rope).roll < 0, 'abajo a la derecha es un giro antihorario en CSS')
})

test('en reposo cuelga recta, de frente y sin estirarse', () => {
  const rope = run(make(0.7), 15)
  const pose = cardPose(rope)
  assert.ok(Math.abs(pose.x - 500) < 2, `x ${pose.x}`)
  assert.ok(Math.abs(pose.roll) < 1, `roll ${pose.roll}`)
  assert.ok(Math.abs(pose.yaw) < 1, `yaw ${pose.yaw}`)
  const length = pose.y
  assert.ok(Math.abs(length - 240) < 240 * 0.03, `la cuerda mide ${length}`)
})

test('un latigazo hace girar la credencial y vuelve de frente', () => {
  const rope = run(make(), 3)
  const { x, y } = cardPose(rope)
  grabCard(rope, x, y + 100)
  for (let i = 1; i <= 8; i++) {
    dragCard(rope, x + i * 40, y + 100)
    advance(rope, 1 / 60)
  }
  releaseCard(rope)
  let widest = 0
  for (let i = 0; i < 60; i++) {
    advance(rope, 1 / 60)
    widest = Math.max(widest, Math.abs(cardPose(rope).yaw))
  }
  assert.ok(widest > 60, `solo giró ${widest}°`)
  run(rope, 15)
  const rest = cardPose(rope).yaw % 360
  assert.ok(Math.min(Math.abs(rest), 360 - Math.abs(rest)) < 1, `quedó a ${rest}°`)
})

test('mientras se arrastra, la credencial sigue al puntero', () => {
  const rope = make()
  grabCard(rope, 500, 300)
  dragCard(rope, 700, 260)
  run(rope, 0.5)
  const pose = cardPose(rope)
  assert.ok(Math.abs(pose.x - 700) < 1 && Math.abs(pose.y - 200) < 1, `${pose.x}, ${pose.y}`)
})

test('se mueve igual a 60 Hz que a 144 Hz', () => {
  const a = cardPose(run(make(0.7), 2, 60))
  const b = cardPose(run(make(0.7), 2, 144))
  assert.ok(Math.abs(a.x - b.x) < 1 && Math.abs(a.roll - b.roll) < 1, `${a.x} vs ${b.x}`)
})
