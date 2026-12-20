import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ringStars, stageWidth } from './nessie-rig';

// 每次入场复用同一批扫描点。position 为展台局部坐标，flight 存星环半径、
// 初始方位、出发时间和一枚散射种子；运动期间只上传时间，不逐帧搬运顶点。
function sampleScan(model: THREE.Group, floor: number) {
  model.updateWorldMatrix(true, true);
  const inverse = model.parent!.matrixWorld.clone().invert();
  const positions: number[] = [];
  const flights: number[] = [];
  const v = new THREE.Vector3();
  let index = 0;
  model.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const points = mesh.geometry.getAttribute('position');
    // 以三角形索引采样，避免合并共享顶点后显影点云变稀。
    const indices = mesh.geometry.index;
    const count = indices?.count ?? points.count;
    for (let j = 0; j < count; j += indices ? 16 : 4) {
      const i = indices ? indices.getX(j) : j;
      v.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse);
      const [radius, angle] = ringStars[index++ % ringStars.length];
      const height = THREE.MathUtils.clamp((v.y - floor) / 1.1, 0, 1);
      const delay = height * 0.51 + Math.random() * 0.72;
      positions.push(v.x, v.y, v.z);
      flights.push(radius * stageWidth / 1024, angle, delay, Math.random());
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('flight', new THREE.Float32BufferAttribute(flights, 4));
  return geometry;
}

export function createEntrance(stage: THREE.Group, model: THREE.Group, camera: THREE.PerspectiveCamera,
  controls: OrbitControls, floor: number, dissolve: { value: number }) {
  const end = new THREE.Spherical().setFromVector3(camera.position);
  const startPhi = Math.max(controls.minPolarAngle + 0.05, end.phi - 0.22);
  const uniforms = {
    seconds: { value: 0 }, stageY: { value: floor },
    fade: { value: 1 }, pixelSize: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: `
      attribute vec4 flight;
      uniform float seconds, stageY, pixelSize;
      varying vec4 light;
      void main() {
        float age = seconds - flight.z;
        if (age < 0.) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 1.; return; }
        // 发射点和目标点都随同一座展台旋转。
        float a = flight.y;
        vec2 radial = vec2(cos(a), sin(a));
        vec3 source = vec3(radial.x * flight.x, stageY + .006, radial.y * flight.x);
        float t = clamp(age / (.62 + .15 * flight.w), 0., 1.);
        float arc = 4. * t * (1. - t);
        vec3 p = mix(source, position, smoothstep(0., 1., t));
        p.xz += vec2(-radial.y, radial.x) * arc * (.19 + .24 * flight.w);
        p.y += arc * (.16 + .16 * flight.w);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        float spark = step(.965, flight.w);
        gl_PointSize = max(1., pixelSize * (1. + .38 * arc + spark * 1.2));
        light.rgb = mix(vec3(1.,.64,.24), vec3(.46,.89,1.), smoothstep(.2,.98,t));
        light.a = smoothstep(0.,.055,age) * (.12 + .62 * smoothstep(.72,1.,t) + .2 * spark);
      }`,
    fragmentShader: `
      varying vec4 light;
      uniform float fade;
      void main() {
        float r = length(gl_PointCoord - .5);
        gl_FragColor = vec4(light.rgb, light.a * fade * (1. - smoothstep(.09,.5,r)));
        #include <colorspace_fragment>
      }`,
  });
  const cloud = new THREE.Points(sampleScan(model, floor), material);
  cloud.frustumCulled = false;
  cloud.onBeforeRender = (renderer) => {
    const { width, height } = renderer.domElement;
    uniforms.pixelSize.value = THREE.MathUtils.clamp(Math.min(width, height) / 275, 1.5, 5);
  };
  stage.add(cloud);

  const release = 1.85;
  const reveal = release + 2 + 0.28;
  const finish = reveal + 1.08;
  let time = finish;
  function advance(delta: number) {
    if (time >= finish) return;
    time = Math.min(finish, time + delta);
    const t = THREE.MathUtils.clamp((time - 0.15) / 1.7, 0, 1);
    const remaining = t < 0.5 ? 1 - 4 * t ** 3 : 4 * (1 - t) ** 3;
    camera.position.setFromSphericalCoords(end.radius * (1 + 0.75 * remaining),
      end.phi + (startPhi - end.phi) * remaining, end.theta + 1.15 * remaining);
    camera.lookAt(controls.target);
    uniforms.seconds.value = time - release;
    cloud.visible = time >= release && time < finish;
    model.visible = time >= reveal;
    dissolve.value = 1 - THREE.MathUtils.smoothstep(time, reveal, finish);
    uniforms.fade.value = 1 - THREE.MathUtils.smoothstep(time, reveal + 0.1, finish);
    if (time === finish) controls.enabled = true;
  }
  function play() {
    controls.enabled = false;
    controls.autoRotate = false;
    time = 0;
    advance(0);
  }
  function dispose() {
    stage.remove(cloud);
    cloud.geometry.dispose();
    material.dispose();
  }
  // 复用入场扫描点，按当前展台及相机矩阵投影，不必再遍历模型。
  function projectScan(rect: DOMRect) {
    const points = cloud.geometry.getAttribute('position');
    const v = new THREE.Vector3();
    const result = [];
    for (let i = 0; i < points.count; i += Math.ceil(points.count / 320)) {
      v.fromBufferAttribute(points, i).applyMatrix4(stage.matrixWorld).project(camera);
      if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || Math.abs(v.z) > 1) continue;
      result.push({ x: rect.left + (1 + v.x) * rect.width / 2, y: rect.top + (1 - v.y) * rect.height / 2 });
    }
    return result;
  }
  return { play, advance, dispose, projectScan };
}
