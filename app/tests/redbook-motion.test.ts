import { describe, it, expect } from 'vitest'
import { Object3D } from 'three'
import { moveTube } from '../src/redbook/scene/motion'
import { FrameBudget, HOLD_MS, RETURN_MS, ThrowClock, inputTime, approach } from '../src/redbook/scene/timing'
import { coinFlight } from '../src/redbook/scene/coinFlight'
import { CONTACT_MS, EXIT_MS, FLIGHT_MS } from '../src/redbook/scene/timing'
import { cues } from '../src/redbook/scene/sound'

describe('听爻 · 松手收势', () => {
  it('长按取原始触摸时长，即使按下事件延迟送达也能出爻', () => {
    const start = inputTime(225, 682)
    expect(inputTime(1020, 1037) - start).toBeGreaterThanOrEqual(HOLD_MS)
    expect(inputTime(410, 1050) - start).toBeLessThan(HOLD_MS)
    expect(inputTime(0, 370)).toBe(370)
    expect(inputTime(1.8e12, 370)).toBe(370)
    expect(approach(16 / 480)).toBeGreaterThan(.05)
    expect(approach(1)).toBe(1)
  })
  it('长卡后仍须经过退回、倾倒和三枚钱的飞行', () => {
    const clock = new ThrowClock(0)
    for (let i = 1; i <= 9; i++) clock.step(20 * i)
    expect(clock.step(1380)).toBe(true)
    expect(clock.elapsed).toBeLessThan(RETURN_MS)
    for (let round = 0; round < 6; round++) {
      const starts = [0, 1, 2].map((index) => {
        const path = coinFlight(round, index)
        expect(path(EXIT_MS[index] - 40, 2)).toBeNull()
        expect(path(EXIT_MS[index], 2)?.opacity).toBe(1)
        expect(path(CONTACT_MS[index], 2)?.lift).toBeCloseTo(0, 6)
        expect(path(CONTACT_MS[index] + 50, 2)?.lift).toBeGreaterThan(.18)
        expect(path(FLIGHT_MS, 2)?.front).toBe(true)
        expect(path(FLIGHT_MS, 3)?.front).toBe(false)
        expect(path(FLIGHT_MS, 2)?.depth).toBeGreaterThan(.05)
        for (let ms = EXIT_MS[index]; ms < FLIGHT_MS; ms += 16) {
          const p = path(ms, 2)!
          expect(Number.isFinite(p.spin + p.rotation + p.x + p.y)).toBe(true)
          expect(p.aspect + p.depth).toBeGreaterThan(.08)
        }
        return EXIT_MS[index] / FLIGHT_MS
      })
      expect(starts[1] - starts[0]).toBeGreaterThan(.07)
      expect(starts[2] - starts[1]).toBeGreaterThan(.07)
    }
  })
  it('三枚钱的出筒、碰盘声音按真实轨迹交错排列', () => {
    expect(cues.map(c => c.at)).toEqual([0, 420, 874, 1041, 1140, 1211, 1310, 1470, 1674])
  })
  it('松手时接住原姿态，倾倒之前摇幅已收住', () => {
    for (const held of [0.58, 0.713, 0.9, 2.14]) {
      const hand = new Object3D()
      const tube = new Object3D()
      moveTube(hand, held, 0)
      moveTube(tube, held, 0, 0)
      expect(tube.position.distanceTo(hand.position)).toBeLessThan(1e-6)
      expect(tube.quaternion.angleTo(hand.quaternion)).toBeLessThan(1e-6)
      const half = RETURN_MS / 2000
      moveTube(tube, held + half, 0, half)
      expect(tube.position.x).toBeCloseTo(0, 5)
      expect(tube.quaternion.x).toBeCloseTo(0, 5)
      expect(tube.quaternion.y).toBeCloseTo(0, 5)
    }
  })
  it('连续掉帧才降档，压力持续时启用轻量动画', () => {
    const b = new FrameBudget()
    for (const ms of [17, 17, 125, 16, 17, 16, 17, 16]) expect(b.sample(ms, false)).toBe('keep')
    expect([32, 33, 34].map(ms => b.sample(ms, false))).toEqual(['keep', 'keep', 'lower'])
    expect([44, 46, 46, 45].map(ms => b.sample(ms, true)).pop()).toBe('simple')
    expect([130, 17, 117].map(ms => b.sample(ms, false)).pop()).toBe('simple')
    b.sample(140, true)
    b.reset()
    expect(b.sample(140, true)).toBe('keep')
  })
})
