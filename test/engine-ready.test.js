import {test} from 'node:test'
import assert from 'node:assert/strict'

import {whenGlobalReady, whenEnginesReady} from '../js/engine-ready.js'

// window の代役。グローバル変数の出現とイベント発火を模倣する
const createFakeWindow = () => {
  const listeners = new Map()
  return {
    addEventListener(event, handler) {
      listeners.set(event, handler)
    },
    fire(event) {
      listeners.get(event)?.()
    },
    hasListener(event) {
      return listeners.has(event)
    },
  }
}

test('グローバルが既に存在すればイベントを待たずに解決する', async () => {
  const fakeWindow = createFakeWindow()
  fakeWindow.XR8 = {version: 'test'}

  const result = await whenGlobalReady(fakeWindow, {globalName: 'XR8', event: 'xrloaded'})

  assert.equal(result, fakeWindow.XR8)
  assert.equal(fakeWindow.hasListener('xrloaded'), false)
})

test('グローバルが未定義ならイベント発火後に解決する', async () => {
  const fakeWindow = createFakeWindow()

  const promise = whenGlobalReady(fakeWindow, {globalName: 'XR8', event: 'xrloaded'})
  fakeWindow.XR8 = {version: 'loaded-later'}
  fakeWindow.fire('xrloaded')

  assert.equal(await promise, fakeWindow.XR8)
})

test('whenEnginesReady は XR8 と XRExtras の両方が揃ってから解決する', async () => {
  const fakeWindow = createFakeWindow()
  fakeWindow.XR8 = {name: 'xr8'}

  let resolved = false
  const promise = whenEnginesReady(fakeWindow).then((engines) => {
    resolved = true
    return engines
  })

  // XRExtras がまだなので未解決のはず
  await new Promise((r) => setImmediate(r))
  assert.equal(resolved, false)

  fakeWindow.XRExtras = {name: 'xrextras'}
  fakeWindow.fire('xrextrasloaded')

  const {XR8, XRExtras} = await promise
  assert.equal(XR8, fakeWindow.XR8)
  assert.equal(XRExtras, fakeWindow.XRExtras)
})
