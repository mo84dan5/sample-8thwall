// キューブ配置のドメインロジック。three.js / XR8 に依存しない純粋関数のみを置く。

export const CUBE_PALETTE = [
  '#e63946', // 赤
  '#f4a261', // 橙
  '#e9c46a', // 黄
  '#2a9d8f', // 緑
  '#457b9d', // 青
  '#9d4edd', // 紫
]

const DEFAULTS = {
  count: 6,
  radius: 2,
  minHeight: 0.3,
  maxHeight: 1.5,
  size: 0.4,
}

// 原点(起動時の足元)を囲む円周上に、高さを波状に変えながらキューブを等間隔配置する。
// 決定的(乱数なし)なので、同じ引数は常に同じ配置を返す。
export const generateCubes = (options = {}) => {
  const {count, radius, minHeight, maxHeight, size} = {...DEFAULTS, ...options}
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError(`count は1以上の整数で指定してください: ${count}`)
  }

  return Array.from({length: count}, (_, i) => {
    const angle = (2 * Math.PI * i) / count
    const heightWave = (Math.sin(angle * 2) + 1) / 2 // 0..1
    return {
      id: `cube-${i}`,
      position: {
        x: radius * Math.cos(angle),
        y: minHeight + (maxHeight - minHeight) * heightWave,
        z: radius * Math.sin(angle),
      },
      size,
      color: CUBE_PALETTE[i % CUBE_PALETTE.length],
      spinSpeed: 0.2 + 0.1 * (i % 3), // rad/sec。隣同士で速度を変えて動きに変化を付ける
    }
  })
}
