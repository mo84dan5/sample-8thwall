// 8th Wall Engine Binary / three.js と接続するアダプタ層。
// ドメインロジック(キューブ配置)は js/cubes.js に分離している。
import {generateCubes} from './cubes.js'
import {whenEnginesReady} from './engine-ready.js'

const createCubeMesh = ({position, size, color}) => {
  const mesh = new window.THREE.Mesh(
    new window.THREE.BoxGeometry(size, size, size),
    new window.THREE.MeshStandardMaterial({color}),
  )
  mesh.position.set(position.x, position.y, position.z)
  return mesh
}

const addLights = (scene) => {
  scene.add(new window.THREE.AmbientLight(0xffffff, 0.7))
  const sun = new window.THREE.DirectionalLight(0xffffff, 1.2)
  sun.position.set(2, 4, 1)
  scene.add(sun)
}

const showOverlay = (id) => {
  for (const el of document.querySelectorAll('.overlay')) {
    el.classList.toggle('hidden', el.id !== id)
  }
}

// XR8のカメラパイプラインに組み込むシーンモジュール。
// onStart で起動時のカメラ位置を原点として6DOFトラッキングが始まる。
const cubeScenePipelineModule = () => {
  const specs = generateCubes()
  const meshes = new Map()
  let lastTime = null

  return {
    name: 'cube-scene',
    onStart: () => {
      const {scene, camera} = window.XR8.Threejs.xrScene()
      addLights(scene)
      for (const spec of specs) {
        const mesh = createCubeMesh(spec)
        meshes.set(spec.id, mesh)
        scene.add(mesh)
      }
      // 起動時のカメラ姿勢をトラッキングの基準にする
      camera.position.set(0, 1.5, 0)
      window.XR8.XrController.updateCameraProjectionMatrix({
        origin: camera.position,
        facing: camera.quaternion,
      })
      showOverlay('hint')
    },
    onUpdate: ({processCpuResult}) => {
      const now = performance.now()
      const dt = lastTime === null ? 0 : (now - lastTime) / 1000
      lastTime = now
      for (const spec of specs) {
        meshes.get(spec.id).rotation.y += spec.spinSpeed * dt
      }
      const trackingStatus = processCpuResult.reality?.trackingStatus
      if (trackingStatus === 'LIMITED') {
        showOverlay('tracking-limited')
      }
      if (trackingStatus === 'NORMAL' && !document.getElementById('tracking-limited').classList.contains('hidden')) {
        showOverlay('hint')
      }
    },
    onCameraStatusChange: ({status}) => {
      if (status === 'failed') {
        showOverlay('camera-error')
      }
    },
  }
}

const startXr = ({XR8, XRExtras}) => {
  const canvas = document.getElementById('camerafeed')
  XR8.XrController.configure({disableWorldTracking: false})
  XR8.addCameraPipelineModules([
    XR8.GlTextureRenderer.pipelineModule(),          // カメラ映像の描画
    XR8.Threejs.pipelineModule(),                    // three.jsシーンの合成
    XR8.XrController.pipelineModule(),               // SLAMによる6DOFトラッキング
    XRExtras.FullWindowCanvas.pipelineModule(),      // canvasを常にウィンドウ全体に追従(回転・リサイズ対応)
    cubeScenePipelineModule(),
  ])
  canvas.addEventListener('touchstart', () => XR8.XrController.recenter())
  XR8.run({canvas})
}

whenEnginesReady(window).then(startXr)
