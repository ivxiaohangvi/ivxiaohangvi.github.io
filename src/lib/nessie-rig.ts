import * as THREE from 'three';

// 扫描底部 y < 0.03 的四簇落点，四脚等权，避免前脚采样更密导致轴心偏前。
const feet = [[0.235, -0.698], [-0.251, 0.94], [1.282, -0.295], [0.889, 1.182]];
export const footprint = feet.reduce((sum, [x, z]) => sum.add(new THREE.Vector3(x, 0, z)),
  new THREE.Vector3()).divideScalar(feet.length);
const soleRadius = feet.reduce((sum, [x, z]) => sum + Math.hypot(x - footprint.x, z - footprint.z), 0) / feet.length;
type Part = 'head' | 'neck' | 'body' | 'foot';

// infinity.glb 的四个纹理分片共用扫描坐标：Y 向上，鼻尖朝 -X，颈部略偏向 -Z。
// 在模型局部空间计算骨矩阵；实体和采样点共享同一套蒙皮，不为百万顶点另存权重。
export function createNessieRig() {
  const body = new THREE.Bone();
  const neck = new THREE.Bone();
  const head = new THREE.Bone();
  body.position.set(0.32, 0.18, 0.19);
  neck.position.set(-0.56, 0.51, -0.21);
  head.position.set(-0.41, 0.59, -0.07);
  body.add(neck);
  neck.add(head);
  body.updateMatrixWorld(true);
  const bones = [body, neck, head];
  const inverseBind = bones.map(bone => bone.matrixWorld.clone().invert());
  const palette = bones.map(() => new THREE.Matrix4());
  const previous = palette.map(matrix => matrix.clone());
  // 脚掌单独在扫描空间移动，不继承躯干的倾斜。换脚前先落回原位。
  const paw = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const landing = new THREE.Vector3();
  let activeFoot = -1;
  let nextFoot = -1;
  let transition = 0;

  let lookYaw = 0;
  let lookRoll = 0;
  let reaction: Part | null = null;
  let age = 0;
  // 用随骨骼移动的椭球判断最近的接触点，避免对百万个未变形顶点做拾取。
  const zones: [Part, number, number[], number[]][] = [
    ['head', 2, [-1.04, 1.57, -0.1], [0.51, 0.46, 0.36]],
    ['neck', 1, [-0.46, 1.01, -0.04], [0.32, 0.39, 0.27]],
    ['neck', 1, [-0.25, 0.72, 0.02], [0.32, 0.34, 0.31]],
    ['body', 0, [0.51, 0.47, 0.23], [0.91, 0.59, 0.69]],
  ];
  feet.forEach(([x, z], i) => zones.push(['foot', -1 - i, [x, 0.09, z], [0.24, 0.23, 0.27]]));
  function touch(ray: THREE.Ray) {
    const sphere = new THREE.Sphere(new THREE.Vector3(), 1);
    let distance = Infinity;
    let part: Part | null = null;
    let foot = -1;
    for (const [name, bone, center, radii] of zones) {
      const matrix = new THREE.Matrix4().makeScale(radii[0], radii[1], radii[2]);
      matrix.setPosition(center[0], center[1], center[2]);
      if (bone >= 0) matrix.premultiply(palette[bone]);
      else if (-1 - bone === activeFoot) matrix.setPosition(paw.clone().add(offset));
      const local = ray.clone().applyMatrix4(matrix.clone().invert());
      const hit = local.intersectSphere(sphere, new THREE.Vector3());
      if (!hit) continue;
      const depth = hit.applyMatrix4(matrix).distanceTo(ray.origin);
      if (depth < distance) { distance = depth; part = name; foot = -1 - bone; }
    }
    if (part) {
      palette.forEach((matrix, i) => previous[i].copy(matrix));
      landing.copy(offset);
      transition = reaction ? 0.24 : 0;
      nextFoot = foot;
      reaction = part;
      age = 0;
    }
    return part;
  }
  function pose(time: number, cameraLocal: THREE.Vector3, delta: number) {
    const sway = time * 1.75;
    const phase = time % 17;
    const { smoothstep, clamp, damp } = THREE.MathUtils;
    const beat = (start: number, end: number, ease: number) =>
      smoothstep(phase, start, start + ease) * (1 - smoothstep(phase, end - ease, end));
    const scan = beat(2, 4.4, 0.85) - beat(4, 6.1, 0.75);
    const lift = beat(4.8, 8.9, 1.15);
    const gaze = beat(5.9, 9.8, 1.1);
    const tilt = beat(10.8, 13.2, 0.9);
    const nod = Math.exp(-(((phase - 14) / 0.25) ** 2)) + 0.65 * Math.exp(-(((phase - 14.6) / 0.24) ** 2));

    // 视线沿左右 ±Z，不用鼻尖对准镜头。正前/正后换侧时把转角平滑收回。
    const x = cameraLocal.x + 1.07;
    const y = cameraLocal.y - 1.58;
    const z = cameraLocal.z + 0.1;
    const side = Math.tanh(z / 0.65);
    const yaw = Math.atan2(x, Math.abs(z));
    const elevation = Math.atan2(y, Math.hypot(x, z));
    // 自然张望和触摸回望共享连续视线。快速越过中线时也限制转速。
    const targetYaw = side * clamp(yaw, -0.48, 0.48);
    const step = damp(lookYaw, targetYaw, 4, delta) - lookYaw;
    lookYaw += clamp(step, -1.4 * delta, 1.4 * delta);
    lookRoll = damp(lookRoll, -side * clamp(elevation, -0.12, 0.36), 5, delta);
    const idle = 1 - 0.85 * gaze;
    body.position.y = 0.18;
    body.rotation.set(0.052 * Math.sin(sway) * idle, 0, 0);
    body.scale.y = 1 + 0.019 * Math.sin(time * 2.3);
    neck.rotation.x = 0.075 * Math.sin(sway - 0.47) * idle + lookRoll * gaze * 0.35;
    neck.rotation.y = 0.105 * Math.sin(time * 1.16) * idle + scan * 0.22 + lookYaw * gaze * 0.45;
    neck.rotation.z = 0.032 * Math.sin(sway - 0.6) + nod * 0.055 - lift * 0.09;
    head.rotation.x = 0.055 * Math.sin(sway - 0.95) * idle + tilt * 0.23 + lookRoll * gaze * 0.65;
    head.rotation.y = scan * 0.17 + lookYaw * gaze * 0.55;
    head.rotation.z = 0.03 * Math.sin(time * 2.3 - 0.8) + nod * 0.14 - tilt * 0.07 - lift * 0.17;
    neck.scale.y = 1;
    if (reaction) {
      age += delta;
      const duration = reaction === 'body' ? 3 : reaction === 'foot' ? 1.56 + transition : 1.85;
      if (age < transition) {
        offset.copy(landing).multiplyScalar(1 - smoothstep(age, 0, transition));
      } else {
        offset.set(0, 0, 0);
        activeFoot = nextFoot;
      }
      const mix = smoothstep(age, 0, reaction === 'body' ? 0.48 : 0.23) *
        (1 - smoothstep(age, duration * 0.63, duration));
      if (reaction === 'head') {
        // 向镜头倾身，轻轻蹭两下。
        const rub = Math.sin(age * 8);
        neck.rotation.x += side * 0.26 * mix;
        neck.rotation.z -= clamp(x / Math.hypot(x, z), -1, 1) * 0.17 * mix;
        head.rotation.x += (0.13 * rub + side * 0.12) * mix;
        head.rotation.z += 0.09 * rub * mix;
      } else if (reaction === 'body') {
        neck.rotation.y += (lookYaw * 0.4 - neck.rotation.y) * mix;
        head.rotation.y += (lookYaw * 0.6 - head.rotation.y) * mix;
        head.rotation.z += (-0.16 - head.rotation.z) * mix;
        head.rotation.x += (lookRoll - head.rotation.x) * mix;
      } else if (reaction === 'neck') {
        neck.scale.y -= mix * 0.15;
        head.rotation.x += 0.21 * Math.sin(age * 15) * mix;
        head.rotation.z += 0.16 * mix;
      } else if (age >= transition) {
        const [fx, fz] = feet[activeFoot];
        paw.set(fx, 0.09, fz);
        const dx = fx - footprint.x;
        const dz = fz - footprint.z;
        const t = age - transition;
        const lift = smoothstep(t, 0.04, 0.36) * (1 - smoothstep(t, 1.18, 1.56));
        const phase = clamp((t - 0.36) / 0.82, 0, 1);
        // 抬起后向下轻点两次，两个端点速度为零，脚底始终离地。
        const dip = Math.sin(phase * Math.PI * 2) ** 2;
        offset.set(0, (0.158 - 0.091 * dip) * lift, 0);
        body.position.y += 0.038 * lift;
        body.rotation.x = body.rotation.x * (1 - lift) - dz * 0.075 * lift;
        body.rotation.z = dx * 0.075 * lift;
      }
      if (age >= duration) reaction = null;
    }
    // 从扫描静止姿态柔和接入，避免显影完成的首帧直接跳到摇摆相位。
    const weight = smoothstep(time, 0, 0.75);
    if (weight < 1) {
      for (const bone of bones) {
        const { x, y, z } = bone.rotation;
        bone.rotation.set(x * weight, y * weight, z * weight);
      }
      body.scale.y = 1 + (body.scale.y - 1) * weight;
    }
    body.updateMatrixWorld(true);
    bones.forEach((bone, i) => {
      palette[i].multiplyMatrices(bone.matrixWorld, inverseBind[i]);
      if (age < transition) {
        const blend = smoothstep(age, 0, transition);
        const values = palette[i].elements;
        for (let j = 0; j < 16; j++) values[j] = THREE.MathUtils.lerp(previous[i].elements[j], values[j], blend);
      }
    });
  }

  function bind(material: THREE.MeshStandardMaterial | THREE.PointsMaterial) {
    const compile = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
      compile.call(material, shader, renderer);
      shader.uniforms.nessieBones = { value: palette };
      shader.uniforms.pawCenter = { value: paw };
      shader.uniforms.pawOffset = { value: offset };
      shader.vertexShader = shader.vertexShader.replace('#include <common>', `
        #include <common>
        uniform mat4 nessieBones[3];
        uniform vec3 pawCenter, pawOffset;
        mat4 plushSkin(vec3 p) {
          float headHeight = p.y - 0.32 * (p.x + 0.55);
          if (headHeight >= 1.45) return nessieBones[2];
          if (headHeight <= 1.07) {
            if (p.y <= 0.24 && pawOffset.y == 0.0) return mat4(1.0);
            if (p.x >= 0.16 && p.y >= 0.65) return nessieBones[0];
          }
          // 固定脚底；用前后位置区分同一高度的背部和脖子。
          float torso = smoothstep(0.24, 0.65, p.y);
          float neck = smoothstep(0.53, 1.12, p.y) * (1.0 - smoothstep(-0.39, 0.16, p.x));
          float head = smoothstep(1.07, 1.45, headHeight);
          mat4 skin = mat4(1.0) * (1.0 - torso) + nessieBones[0] * torso;
          // 椭球权重从脚掌连续衰减至腿根，与躯干分配同一份权重。
          if (pawOffset.y > 0.0 && p.y < 0.65) {
            vec3 q = vec3(p.x - pawCenter.x, max(p.y, 0.0), p.z - pawCenter.z);
            vec3 slope = q / vec3(0.36, 0.49, 0.36);
            float falloff = max(0.0, 1.0 - dot(q, slope));
            skin[3].xyz += pawOffset * (1.0 - torso) * falloff * falloff;
          }
          skin = skin * (1.0 - neck) + nessieBones[1] * neck;
          return skin * (1.0 - head) + nessieBones[2] * head;
        }
      `).replace('void main() {', 'void main() {\n mat4 skin = plushSkin(position);')
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          mat3 bend = mat3(skin);
          if (pawOffset.y > 0.0 && position.y < 0.65) {
            // 将位移的空间梯度计入法线，让高光随腿弯曲而非停在原地。
            vec3 q = vec3(position.x - pawCenter.x, max(position.y, 0.0), position.z - pawCenter.z);
            vec3 slope = q / vec3(0.36, 0.49, 0.36);
            float f = max(0.0, 1.0 - dot(q, slope));
            float t = clamp((position.y - 0.24) / 0.41, 0.0, 1.0);
            vec3 grad = -4.0 * f * slope * (1.0 - smoothstep(0.0, 1.0, t));
            grad.y -= f * f * 6.0 * t * (1.0 - t) / 0.41;
            bend += outerProduct(pawOffset, grad);
          }
          objectNormal = transpose(inverse(bend)) * objectNormal;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          transformed = (skin * vec4(position, 1.0)).xyz;`);
    };
  }
  function reset() {
    reaction = null;
    activeFoot = nextFoot = -1;
    transition = 0;
    offset.set(0, 0, 0);
    lookYaw = lookRoll = 0;
    palette.forEach(matrix => matrix.identity());
  }
  return { bind, pose, reset, touch };
}

// 星纹贴图与粒子发射器共用极坐标（贴图像素、弧度）。
export const ringStars = [[282, 0.6], [350, 3.6], [414, 2.2], [484, 5.7]] as const;
export const stageWidth = 2.94;
export const ringSpeed = 0.21;

// 水面与模型共用相机。中心是贴住脚底的不透明暗色托底，边缘的水纹逐渐淡出。
export function createWaterStage(floor: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(512, 512);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 510);
  shade.addColorStop(0, '#041416');
  shade.addColorStop(0.64, '#0b2429');
  shade.addColorStop(1, '#102e3400');
  ctx.fillStyle = shade;
  ctx.fillRect(-512, -512, 1024, 1024);
  ctx.lineWidth = 2;
  for (const radius of [soleRadius * scale * 1024 / stageWidth, 282, 350, 414, 484]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(156,207,201,${0.85 - radius / 760})`;
    ctx.stroke();
  }
  // 同心纹理整体转动，轨迹的尾部沿逆时针方向延伸。
  for (const [radius, angle] of ringStars) {
    ctx.save();
    ctx.rotate(angle);
    for (let i = 0; i < 48; i++) {
      ctx.strokeStyle = `rgba(255,218,150,${0.9 * (1 - i / 48)})`;
      ctx.lineWidth = 4 - i / 16;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -(i + 1) / 42, -i / 42);
      ctx.stroke();
    }
    ctx.translate(radius, 0);
    ctx.fillStyle = '#fff0c9';
    ctx.shadowColor = '#ffb456';
    ctx.shadowBlur = 14;
    ctx.fill(new Path2D('M0 -22 Q2 -2 11 0 Q2 2 0 22 Q-2 2 -11 0 Q-2 -2 0 -22'));
    ctx.restore();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.center.set(0.5, 0.5);
  map.colorSpace = THREE.SRGBColorSpace;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(stageWidth, stageWidth),
    new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = floor;
  water.renderOrder = -1;
  return water;
}
