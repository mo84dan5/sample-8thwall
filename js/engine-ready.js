// XR8 / XRExtras のロード完了を待ち合わせるヘルパー。
// windowLike を注入する構造にして node:test で検証できるようにしている。

export const whenGlobalReady = (windowLike, {globalName, event}) =>
  new Promise((resolve) => {
    if (windowLike[globalName]) {
      resolve(windowLike[globalName])
      return
    }
    windowLike.addEventListener(event, () => resolve(windowLike[globalName]), {once: true})
  })

// 8th Wall Engine 本体と XRExtras(フルスクリーンキャンバス等)の両方が使える状態になったら解決する
export const whenEnginesReady = async (windowLike) => {
  const [XR8, XRExtras] = await Promise.all([
    whenGlobalReady(windowLike, {globalName: 'XR8', event: 'xrloaded'}),
    whenGlobalReady(windowLike, {globalName: 'XRExtras', event: 'xrextrasloaded'}),
  ])
  return {XR8, XRExtras}
}
