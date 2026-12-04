import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PitchEngine } from './pitchEngine'

let contexts: FakeAudioContext[]
let frames: (() => void)[]

class FakeAudioContext {
  sampleRate = 44100
  closed = false
  constructor() {
    contexts.push(this)
  }
  createAnalyser() {
    return { fftSize: 0, getFloatTimeDomainData: () => undefined }
  }
  createMediaStreamSource() {
    return { connect: () => undefined }
  }
  async close() {
    this.closed = true
  }
}

function pendingStream() {
  const track = { stop: vi.fn() }
  const stream = { getTracks: () => [track] }
  let resolve: () => void = () => undefined
  const promise = new Promise<unknown>((done) => {
    resolve = () => done(stream)
  })
  return { track, promise, resolve }
}

beforeEach(() => {
  contexts = []
  frames = []
  vi.stubGlobal('AudioContext', FakeAudioContext)
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => frames.push(callback))
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = []
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('PitchEngine lifecycle', () => {
  it('releases the mic when stopped while the permission prompt is open', async () => {
    const pending = pendingStream()
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: () => pending.promise } })
    const engine = new PitchEngine()

    const started = engine.start()
    engine.stop()
    pending.resolve()
    await started

    expect(pending.track.stop).toHaveBeenCalled()
    expect(contexts).toHaveLength(0)
    expect(frames).toHaveLength(0)
  })

  it('keeps only the latest stream when start is called twice', async () => {
    const first = pendingStream()
    const second = pendingStream()
    const queue = [first.promise, second.promise]
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: () => queue.shift() } })
    const engine = new PitchEngine()

    const firstStart = engine.start()
    const secondStart = engine.start()
    second.resolve()
    await secondStart
    first.resolve()
    await firstStart

    expect(first.track.stop).toHaveBeenCalled()
    expect(second.track.stop).not.toHaveBeenCalled()
    expect(contexts).toHaveLength(1)

    engine.stop()
    expect(second.track.stop).toHaveBeenCalled()
    expect(contexts[0].closed).toBe(true)
  })
})
