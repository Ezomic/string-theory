import { describe, expect, it, vi } from 'vitest'
import { runLoad } from './load'

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined
  let reject: (error: unknown) => void = () => undefined
  const promise = new Promise<T>((done, fail) => {
    resolve = done
    reject = fail
  })
  return { promise, resolve, reject }
}

const settle = () => new Promise((done) => setTimeout(done, 0))

describe('runLoad', () => {
  it('applies the loaded value', async () => {
    const apply = vi.fn()
    runLoad(() => Promise.resolve(3), apply, vi.fn())
    await settle()
    expect(apply).toHaveBeenCalledWith(3)
  })

  it('drops a result that arrives after the cleanup ran', async () => {
    const first = deferred<string>()
    const second = deferred<string>()
    const apply = vi.fn()

    const cancelFirst = runLoad(() => first.promise, apply, vi.fn())
    cancelFirst()
    runLoad(() => second.promise, apply, vi.fn())
    second.resolve('second')
    await settle()
    first.resolve('first')
    await settle()

    expect(apply).toHaveBeenCalledTimes(1)
    expect(apply).toHaveBeenCalledWith('second')
  })

  it('reports a rejected load', async () => {
    const fail = vi.fn()
    const error = new Error('IndexedDB unavailable')
    runLoad(() => Promise.reject(error), vi.fn(), fail)
    await settle()
    expect(fail).toHaveBeenCalledWith(error)
  })

  it('reports a load that throws before returning a promise', async () => {
    const fail = vi.fn()
    const error = new Error('open failed')
    runLoad(
      () => {
        throw error
      },
      vi.fn(),
      fail,
    )
    await settle()
    expect(fail).toHaveBeenCalledWith(error)
  })

  it('ignores a failure that arrives after the cleanup ran', async () => {
    const pending = deferred<string>()
    const fail = vi.fn()
    const cancel = runLoad(() => pending.promise, vi.fn(), fail)
    cancel()
    pending.reject(new Error('late'))
    await settle()
    expect(fail).not.toHaveBeenCalled()
  })
})
