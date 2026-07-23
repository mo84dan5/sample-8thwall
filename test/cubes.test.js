import {test} from 'node:test'
import assert from 'node:assert/strict'

import {CUBE_PALETTE, generateCubes} from '../js/cubes.js'

test('デフォルトでは6個のキューブ仕様を返す', () => {
  const cubes = generateCubes()

  assert.equal(cubes.length, 6)
})

test('count: 3 を指定すると3個のキューブ仕様を返す', () => {
  const cubes = generateCubes({count: 3})

  assert.equal(cubes.length, 3)
})

test('count が 1 未満のときはエラーを投げる', () => {
  assert.throws(() => generateCubes({count: 0}), /count/)
})

test('全キューブが原点から水平距離 radius の円周上に等間隔で並ぶ', () => {
  const radius = 2.5
  const cubes = generateCubes({count: 4, radius})

  for (const cube of cubes) {
    const horizontalDistance = Math.hypot(cube.position.x, cube.position.z)
    assert.ok(Math.abs(horizontalDistance - radius) < 1e-9,
      `水平距離 ${horizontalDistance} が radius ${radius} と一致しない`)
  }
})

test('4個のキューブは円周上で90度ずつ離れて配置される', () => {
  const cubes = generateCubes({count: 4, radius: 1})

  const angles = cubes.map(({position}) => Math.atan2(position.z, position.x))
  const step = (2 * Math.PI) / 4
  for (let i = 1; i < angles.length; i += 1) {
    const diff = (angles[i] - angles[i - 1] + 2 * Math.PI) % (2 * Math.PI)
    assert.ok(Math.abs(diff - step) < 1e-9, `隣接キューブの角度差 ${diff} が ${step} でない`)
  }
})

test('高さ(y)は minHeight 以上 maxHeight 以下に収まる', () => {
  const minHeight = 0.4
  const maxHeight = 1.6
  const cubes = generateCubes({count: 8, minHeight, maxHeight})

  for (const cube of cubes) {
    assert.ok(cube.position.y >= minHeight - 1e-9, `y=${cube.position.y} が下限未満`)
    assert.ok(cube.position.y <= maxHeight + 1e-9, `y=${cube.position.y} が上限超過`)
  }
})

test('色はパレットを順番に循環して割り当てる', () => {
  const cubes = generateCubes({count: CUBE_PALETTE.length + 2})

  cubes.forEach((cube, i) => {
    assert.equal(cube.color, CUBE_PALETTE[i % CUBE_PALETTE.length])
  })
})

test('同じ引数なら同じ結果を返す(決定的である)', () => {
  assert.deepEqual(generateCubes({count: 5}), generateCubes({count: 5}))
})

test('各キューブは正のサイズと回転速度を持つ', () => {
  for (const cube of generateCubes()) {
    assert.ok(cube.size > 0)
    assert.ok(cube.spinSpeed > 0)
  }
})
