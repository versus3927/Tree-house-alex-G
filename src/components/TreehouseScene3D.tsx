import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import * as THREE from "three";
import { LADDER_NOTES } from "../theme";
import TreehouseScene from "./TreehouseScene";

interface Props {
  lamp: boolean;
  onLamp: () => void;
  onBell: () => void;
  onRung: (midi: number) => void;
}

type ClickTarget = THREE.Object3D & { userData: { action?: string; rung?: number } };

function randomSource(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function makeBarkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#38291f";
  ctx.fillRect(0, 0, 512, 512);
  const random = randomSource(91);
  for (let i = 0; i < 320; i++) {
    const x = random() * 512;
    const y = random() * 512;
    ctx.strokeStyle = random() > 0.52 ? "rgba(148,112,74,.26)" : "rgba(13,19,12,.3)";
    ctx.lineWidth = 1 + random() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + (random() - .5) * 28, y + 34, x + (random() - .5) * 22, y + 90, x + (random() - .5) * 20, y + 150);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeWoodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#755237";
  ctx.fillRect(0, 0, 512, 256);
  const random = randomSource(31);
  for (let i = 0; i < 170; i++) {
    const y = random() * 256;
    ctx.strokeStyle = random() > .5 ? "rgba(232,190,126,.19)" : "rgba(33,24,17,.24)";
    ctx.lineWidth = 1 + random() * 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(150, y + (random() - .5) * 13, 340, y + (random() - .5) * 16, 512, y + (random() - .5) * 9);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function makeSignTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#4d3726";
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = "#b28a5a";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 136);
  ctx.fillStyle = "#e9d4ad";
  ctx.font = "bold 48px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TREEHOUSE", 256, 83);
  return new THREE.CanvasTexture(canvas);
}

function addTube(scene: THREE.Group, points: THREE.Vector3[], radius: number, material: THREE.Material) {
  const curve = new THREE.CatmullRomCurve3(points);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, radius, 8, false), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function addBox(parent: THREE.Object3D, size: [number, number, number], position: [number, number, number], material: THREE.Material, rotationZ = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.rotation.z = rotationZ;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export default function TreehouseScene3D({ lamp, onLamp, onBell, onRung }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const lampRef = useRef(lamp);
  const callbacksRef = useRef({ onLamp, onBell, onRung });
  const ringBellRef = useRef<() => void>(() => callbacksRef.current.onBell());
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  lampRef.current = lamp;
  callbacksRef.current = { onLamp, onBell, onRung };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      setFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#08170f");
    scene.fog = new THREE.FogExp2("#0a1a11", 0.028);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(9.3, 7.4, 13.8);
    camera.lookAt(0, 4.1, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.13;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "treehouse-webgl";
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", "Interactive 3D treehouse at night. Drag to look around; click the window, bell or ladder.");
    host.appendChild(renderer.domElement);

    const world = new THREE.Group();
    scene.add(world);

    const hemisphere = new THREE.HemisphereLight("#d9f0d7", "#101b12", 1.5);
    scene.add(hemisphere);
    const moonLight = new THREE.DirectionalLight("#c9e6d3", 2.3);
    moonLight.position.set(-7, 12, -5);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.left = -12;
    moonLight.shadow.camera.right = 12;
    moonLight.shadow.camera.top = 15;
    moonLight.shadow.camera.bottom = -8;
    moonLight.shadow.bias = -0.0003;
    scene.add(moonLight);
    const fillLight = new THREE.DirectionalLight("#5d9b70", 0.8);
    fillLight.position.set(6, 6, 8);
    scene.add(fillLight);

    const groundMaterial = new THREE.MeshStandardMaterial({ color: "#12261a", roughness: 1 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(24, 80), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    scene.add(ground);

    const random = randomSource(17);
    const forest = new THREE.Group();
    scene.add(forest);
    const farTreeMat = new THREE.MeshStandardMaterial({ color: "#12251a", roughness: 1, flatShading: true });
    for (let i = 0; i < 24; i++) {
      const angle = random() * Math.PI * 2;
      const distance = 10 + random() * 13;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance - 2;
      const h = 5 + random() * 7;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.12, .26, h * .55, 6), new THREE.MeshStandardMaterial({ color: "#293326", roughness: 1 }));
      trunk.position.set(x, h * .28, z);
      forest.add(trunk);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.2 + random() * .8, h * .72, 7, 2), farTreeMat);
      crown.position.set(x, h * .72, z);
      crown.rotation.y = random() * Math.PI;
      forest.add(crown);
    }

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(.48, 32, 24),
      new THREE.MeshBasicMaterial({ color: "#e0f0d5" }),
    );
    moon.position.set(-7.2, 10.1, -8);
    scene.add(moon);
    const moonHalo = new THREE.Mesh(
      new THREE.SphereGeometry(.9, 24, 16),
      new THREE.MeshBasicMaterial({ color: "#b6d6ad", transparent: true, opacity: .09, side: THREE.BackSide, depthWrite: false }),
    );
    moonHalo.position.copy(moon.position);
    scene.add(moonHalo);

    const bark = new THREE.MeshStandardMaterial({ color: "#8e7150", map: makeBarkTexture(), roughness: .92, bumpScale: .08 });
    const barkDark = new THREE.MeshStandardMaterial({ color: "#594532", roughness: .95 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.43, .82, 8.3, 18, 8), bark);
    trunk.position.set(0, 4.05, -.1);
    trunk.rotation.z = -.035;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    world.add(trunk);

    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3 + .2;
      const endX = Math.cos(angle) * (1.25 + (i % 2) * .3);
      const endZ = Math.sin(angle) * (1.15 + (i % 3) * .2);
      addTube(world, [
        new THREE.Vector3(0, .35, 0),
        new THREE.Vector3(endX * .35, .18, endZ * .35),
        new THREE.Vector3(endX, .04, endZ),
      ], .19, barkDark);
    }

    const canopy = new THREE.Group();
    world.add(canopy);
    const crownCenters = [
      [-3.6, 7.3, -.4], [-2.4, 8.2, -.8], [-.8, 8.8, -.3], [1.1, 8.6, -.5], [2.8, 8, -.2], [4, 7.15, -.5],
      [-4.3, 6.1, -.2], [-3.1, 6.55, .4], [3.1, 6.5, .15], [4.1, 6.1, -.1], [0, 9.2, -.9],
    ];
    const leafGeometry = new THREE.IcosahedronGeometry(.56, 1);
    const leafMaterial = new THREE.MeshStandardMaterial({ color: "#32613b", roughness: .95, flatShading: true, vertexColors: true });
    const leaves = new THREE.InstancedMesh(leafGeometry, leafMaterial, 176);
    leaves.castShadow = true;
    leaves.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const palette = ["#173b24", "#24512e", "#32653a", "#3b7040", "#294f31", "#456d3e"];
    for (let i = 0; i < leaves.count; i++) {
      const center = crownCenters[i % crownCenters.length];
      const angle = random() * Math.PI * 2;
      const radius = random() * (i % 5 === 0 ? 1.7 : 1.12);
      dummy.position.set(center[0] + Math.cos(angle) * radius, center[1] + (random() - .5) * 1.15, center[2] + Math.sin(angle) * radius * .72);
      const scale = .68 + random() * .72;
      dummy.scale.set(scale * (1.05 + random() * .45), scale, scale * (1.05 + random() * .35));
      dummy.rotation.set(random() * .7, random() * Math.PI, random() * .5);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
      leaves.setColorAt(i, new THREE.Color(palette[Math.floor(random() * palette.length)]));
    }
    canopy.add(leaves);
    for (const [x, y, z] of crownCenters) {
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.48, 1), new THREE.MeshStandardMaterial({ color: "#1c4228", roughness: 1, flatShading: true }));
      core.position.set(x, y, z - .25);
      core.scale.set(1.25, .92, .95);
      core.castShadow = true;
      canopy.add(core);
    }

    const branchMaterial = new THREE.MeshStandardMaterial({ color: "#66503a", map: bark.map, roughness: .95 });
    addTube(world, [new THREE.Vector3(-.2, 5.5, -.1), new THREE.Vector3(-1.5, 6, .05), new THREE.Vector3(-3.7, 5.7, .45)], .23, branchMaterial);
    addTube(world, [new THREE.Vector3(.2, 5.6, -.2), new THREE.Vector3(1.45, 6.1, 0), new THREE.Vector3(4.5, 4.8, .35)], .25, branchMaterial);
    addTube(world, [new THREE.Vector3(0, 6, -.3), new THREE.Vector3(.25, 7.1, -.2), new THREE.Vector3(1.45, 8, -.2)], .16, branchMaterial);

    const woodMap = makeWoodTexture();
    if (woodMap) woodMap.needsUpdate = true;
    const cabinWood = new THREE.MeshStandardMaterial({ color: "#9c7048", map: woodMap, roughness: .83 });
    const cabinShadow = new THREE.MeshStandardMaterial({ color: "#342a1d", roughness: .98 });
    const roofMaterial = new THREE.MeshStandardMaterial({ color: "#3d3c2d", roughness: .9, flatShading: true });
    const roofAccent = new THREE.MeshStandardMaterial({ color: "#53513a", roughness: .88, flatShading: true });

    const platform = new THREE.Group();
    world.add(platform);
    const deckCenterZ = .58;
    addBox(platform, [5.15, .26, 3.45], [0, 3.48, deckCenterZ], cabinShadow);
    for (let i = 0; i < 19; i++) {
      const z = -1.05 + i * .18;
      const plank = addBox(platform, [5.08, .11, .16], [0, 3.63, z + .58], cabinWood);
      plank.receiveShadow = true;
    }
    for (const x of [-2.08, 2.08]) {
      for (const z of [-.9, .8, 2.05]) {
        addBox(platform, [.13, 1.05, .13], [x, 4.05, z], cabinWood);
      }
      addBox(platform, [.13, .12, 3.15], [x, 4.56, .58], cabinWood);
      addBox(platform, [.1, .1, 3.05], [x, 4.15, .58], cabinWood);
    }
    for (let i = 0; i < 10; i++) {
      addBox(platform, [.1, .12, .4], [-2.08, 4.34, -.82 + i * .31], cabinWood);
      addBox(platform, [.1, .12, .4], [2.08, 4.34, -.82 + i * .31], cabinWood);
    }

    // Cabin wall core and individually cut, irregular boards.
    addBox(world, [3.55, 2.18, 2.55], [0, 4.83, -.12], cabinShadow);
    for (let i = 0; i < 17; i++) {
      const x = -1.61 + i * .202;
      const boardColor = i % 4 === 0 ? "#835c3b" : i % 3 === 0 ? "#9a7249" : "#8a6542";
      const boardMat = new THREE.MeshStandardMaterial({ color: boardColor, map: woodMap, roughness: .86 });
      addBox(world, [.19, 2.08, .09], [x, 4.83, 1.19], boardMat);
      addBox(world, [.09, 2.08, .19], [1.77, 4.83, -.12 + i * .145], boardMat);
      addBox(world, [.09, 2.08, .19], [-1.77, 4.83, -.12 + i * .145], boardMat);
    }
    addBox(world, [3.76, .15, 2.78], [0, 3.75, -.12], cabinWood);

    // Carved gable ends and two sloped roof planes.
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-1.8, 0);
    gableShape.lineTo(1.8, 0);
    gableShape.lineTo(0, 1.28);
    gableShape.closePath();
    const gableGeometry = new THREE.ShapeGeometry(gableShape);
    const gableMaterial = new THREE.MeshStandardMaterial({ color: "#78583d", map: woodMap, roughness: .86, side: THREE.DoubleSide });
    const frontGable = new THREE.Mesh(gableGeometry, gableMaterial);
    frontGable.position.set(0, 5.92, 1.34);
    frontGable.castShadow = true;
    world.add(frontGable);
    const rearGable = new THREE.Mesh(gableGeometry, gableMaterial);
    rearGable.position.set(0, 5.92, -1.4);
    rearGable.rotation.y = Math.PI;
    world.add(rearGable);
    const roofAngle = Math.atan2(1.34, 1.94);
    const roofWidth = 2.42;
    for (const side of [-1, 1]) {
      const roof = addBox(world, [roofWidth, .2, 3.35], [side * .99, 6.62, -.08], roofMaterial, side * -roofAngle);
      roof.castShadow = true;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          const along = .42 + row * .45;
          const x = side * (1.88 - along * Math.cos(roofAngle));
          const y = 6.02 + along * Math.sin(roofAngle);
          const shingle = addBox(world, [.62, .07, .64], [x, y + .11, -1.18 + col * .62 + (row % 2) * .18], col % 2 ? roofAccent : roofMaterial, side * -roofAngle);
          shingle.castShadow = true;
        }
      }
    }
    addBox(world, [.18, .2, 3.55], [0, 7.27, -.08], roofAccent);
    const flag = new THREE.Mesh(new THREE.ConeGeometry(.38, .52, 3), new THREE.MeshStandardMaterial({ color: "#84c994", roughness: .8, flatShading: true }));
    flag.position.set(.35, 7.55, -.08);
    flag.rotation.z = -Math.PI / 2.7;
    world.add(flag);

    const interactives: ClickTarget[] = [];
    const lampMaterial = new THREE.MeshStandardMaterial({ color: "#fff0bd", emissive: "#ffbd50", emissiveIntensity: lampRef.current ? 2.7 : .03, roughness: .32 });
    const lampWindow = addBox(world, [1.04, .84, .075], [-.86, 4.84, 1.38], lampMaterial) as ClickTarget;
    lampWindow.userData.action = "lamp";
    interactives.push(lampWindow);
    const frameMat = new THREE.MeshStandardMaterial({ color: "#533a27", roughness: .8 });
    addBox(world, [.12, 1.04, .16], [-1.43, 4.84, 1.43], frameMat);
    addBox(world, [.12, 1.04, .16], [-.29, 4.84, 1.43], frameMat);
    addBox(world, [1.25, .12, .16], [-.86, 5.32, 1.43], frameMat);
    addBox(world, [1.25, .12, .16], [-.86, 4.36, 1.43], frameMat);
    addBox(world, [.075, .84, .18], [-.86, 4.84, 1.48], frameMat);
    addBox(world, [1.04, .075, .18], [-.86, 4.84, 1.48], frameMat);
    const lampLight = new THREE.PointLight("#ffd47d", lampRef.current ? 7 : 0, 5.5, 2);
    lampLight.position.set(-.86, 4.84, 1.55);
    world.add(lampLight);

    const doorMat = new THREE.MeshStandardMaterial({ color: "#463424", roughness: .92, map: woodMap });
    addBox(world, [.66, 1.57, .1], [.97, 4.49, 1.39], doorMat);
    addBox(world, [.78, .12, .12], [.97, 5.31, 1.43], cabinWood);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), new THREE.MeshStandardMaterial({ color: "#d8bd77", metalness: .58, roughness: .28 }));
    knob.position.set(1.19, 4.35, 1.48);
    world.add(knob);

    const signMap = makeSignTexture();
    if (signMap) {
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.65, .56, .12), new THREE.MeshStandardMaterial({ color: "#a4865b", map: signMap, roughness: .9 }));
      sign.position.set(2.56, 4.93, 2.23);
      sign.rotation.y = -.12;
      sign.castShadow = true;
      world.add(sign);
    }

    // Hand-built ladder: rope rails, round worn rungs, and distinct playable hit targets.
    const ropeMat = new THREE.MeshStandardMaterial({ color: "#b7a482", roughness: 1 });
    for (const x of [-1.78, -1.06]) {
      addTube(world, [new THREE.Vector3(x, 3.55, 2.34), new THREE.Vector3(x, 2.1, 2.36), new THREE.Vector3(x + .06, .12, 2.45)], .035, ropeMat);
    }
    const rungMat = new THREE.MeshStandardMaterial({ color: "#8a6846", roughness: .9 });
    for (let i = 0; i < 8; i++) {
      const y = 3.2 - i * .4;
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(.075, .09, .78, 10), rungMat) as ClickTarget;
      rung.rotation.z = Math.PI / 2;
      rung.position.set(-1.42, y, 2.38 + i * .014);
      rung.castShadow = true;
      rung.userData.action = "rung";
      rung.userData.rung = i;
      interactives.push(rung);
      world.add(rung);
      const rungEnd = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshStandardMaterial({ color: "#bf9a69", roughness: .8 }));
      rungEnd.position.set(-1.81, y, 2.38 + i * .014);
      world.add(rungEnd);
      const otherEnd = rungEnd.clone();
      otherEnd.position.x = -1.03;
      world.add(otherEnd);
    }

    const bellGroup = new THREE.Group();
    bellGroup.position.set(-1.67, 5.5, 1.48);
    world.add(bellGroup);
    const bellCord = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .24, 8), ropeMat);
    bellCord.position.y = .14;
    bellGroup.add(bellCord);
    const bellBody = new THREE.Mesh(new THREE.SphereGeometry(.18, 20, 14), new THREE.MeshStandardMaterial({ color: "#c49949", metalness: .64, roughness: .33, emissive: "#754918", emissiveIntensity: .24 })) as ClickTarget;
    bellBody.scale.set(1, .82, 1);
    bellBody.position.y = -.03;
    bellBody.userData.action = "bell";
    interactives.push(bellBody);
    bellGroup.add(bellBody);
    const bellClapper = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), frameMat);
    bellClapper.position.y = -.21;
    bellGroup.add(bellClapper);

    // A looping string of little glass bulbs.
    const wirePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      wirePoints.push(new THREE.Vector3(-2.2 + t * 4.4, 5.63 - Math.sin(t * Math.PI) * .8, 1.68 + Math.sin(t * Math.PI) * .04));
    }
    const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePoints), 42, .015, 6, false), new THREE.MeshStandardMaterial({ color: "#1d2c20", roughness: .8 }));
    world.add(wire);
    const bulbMat = new THREE.MeshStandardMaterial({ color: "#dff0bd", emissive: "#b7ec9d", emissiveIntensity: 1.6, roughness: .2 });
    const stringLights: THREE.Mesh[] = [];
    const bulbGlow = new THREE.Group();
    world.add(bulbGlow);
    for (let i = 0; i < 13; i++) {
      const t = (i + .5) / 13;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.067, 14, 10), bulbMat);
      bulb.position.set(-2.2 + t * 4.4, 5.63 - Math.sin(t * Math.PI) * .8 - .035, 1.7 + Math.sin(t * Math.PI) * .04);
      bulb.userData.phase = i * .63;
      bulbGlow.add(bulb);
      stringLights.push(bulb);
    }

    // Tire swing on the long branch, gently moving under its own weight.
    const tireGroup = new THREE.Group();
    tireGroup.position.set(4.35, 4.75, .35);
    world.add(tireGroup);
    addTube(tireGroup, [new THREE.Vector3(0, .15, 0), new THREE.Vector3(0, -1.1, 0)], .025, ropeMat);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(.35, .105, 12, 28), new THREE.MeshStandardMaterial({ color: "#202620", roughness: .9 }));
    tire.position.y = -1.35;
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    tireGroup.add(tire);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .06, 24), barkDark);
    seat.position.set(0, -1.4, 0);
    tireGroup.add(seat);

    // Fine grass and a quiet ring of tiny night lights in the foreground.
    const grassGeometry = new THREE.ConeGeometry(.055, .38, 4, 1);
    const grassMaterial = new THREE.MeshStandardMaterial({ color: "#315c35", roughness: 1, flatShading: true });
    const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, 420);
    for (let i = 0; i < grass.count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = 3.2 + random() * 8.5;
      dummy.position.set(Math.cos(angle) * radius, .12, Math.sin(angle) * radius + 1.5);
      dummy.scale.set(.55 + random() * .8, .4 + random() * 1.5, .55 + random() * .8);
      dummy.rotation.set(0, random() * Math.PI, (random() - .5) * .25);
      dummy.updateMatrix();
      grass.setMatrixAt(i, dummy.matrix);
      grass.setColorAt(i, new THREE.Color(random() > .5 ? "#294b2e" : "#3a6437"));
    }
    grass.position.y = .04;
    world.add(grass);

    const fireflyPositions = new Float32Array(84 * 3);
    const fireflyBase: Array<[number, number, number]> = [];
    for (let i = 0; i < 84; i++) {
      const position: [number, number, number] = [
        (random() - .5) * 15,
        1.1 + random() * 6.6,
        (random() - .5) * 10 + 1,
      ];
      fireflyBase.push(position);
      fireflyPositions.set(position, i * 3);
    }
    const fireflyGeometry = new THREE.BufferGeometry();
    fireflyGeometry.setAttribute("position", new THREE.BufferAttribute(fireflyPositions, 3));
    const fireflyMaterial = new THREE.PointsMaterial({ color: "#c9f49c", size: .075, transparent: true, opacity: .85, sizeAttenuation: true, depthWrite: false });
    const fireflies = new THREE.Points(fireflyGeometry, fireflyMaterial);
    scene.add(fireflies);

    const starPositions = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      starPositions[i * 3] = (random() - .5) * 45;
      starPositions[i * 3 + 1] = 8 + random() * 18;
      starPositions[i * 3 + 2] = -12 - random() * 18;
    }
    const starsGeometry = new THREE.BufferGeometry();
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: "#e0f3d9", size: .045, transparent: true, opacity: .68, sizeAttenuation: true })));

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const pointer = { x: 0, y: 0, down: false, moved: false, startX: 0, startY: 0, lastX: 0, lastY: 0 };
    let aimX = 0;
    let aimY = 0;
    let dragY = 0;
    let dragX = 0;
    let bellAt = -10;
    let frame = 0;
    let disposed = false;
    let firstFrame = true;
    const clock = new THREE.Clock();
    ringBellRef.current = () => {
      bellAt = clock.elapsedTime;
      callbacksRef.current.onBell();
    };
    const resize = () => {
      if (!host.clientWidth || !host.clientHeight) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const onDown = (event: globalThis.PointerEvent) => {
      pointer.down = true;
      pointer.moved = false;
      pointer.startX = pointer.lastX = event.clientX;
      pointer.startY = pointer.lastY = event.clientY;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };
    const onMove = (event: globalThis.PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      if (pointer.down) {
        const dx = event.clientX - pointer.lastX;
        const dy = event.clientY - pointer.lastY;
        if (Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) > 5) pointer.moved = true;
        dragY = THREE.MathUtils.clamp(dragY + dx * .0032, -.58, .58);
        dragX = THREE.MathUtils.clamp(dragX + dy * .0018, -.16, .2);
        pointer.lastX = event.clientX;
        pointer.lastY = event.clientY;
      } else {
        aimX = x;
        aimY = y;
      }
    };
    const onUp = (event: globalThis.PointerEvent) => {
      pointer.down = false;
      if (pointer.moved) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.intersectObjects(interactives, false)[0]?.object as ClickTarget | undefined;
      if (!hit) return;
      if (hit.userData.action === "lamp") callbacksRef.current.onLamp();
      if (hit.userData.action === "bell") ringBellRef.current();
      if (hit.userData.action === "rung" && typeof hit.userData.rung === "number") {
        callbacksRef.current.onRung(LADDER_NOTES[LADDER_NOTES.length - 1 - hit.userData.rung]);
      }
    };
    const onLeave = () => {
      if (!pointer.down) {
        aimX = 0;
        aimY = 0;
      }
    };
    const canvas = renderer.domElement;
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    const animate = () => {
      if (disposed) return;
      frame = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      canopy.rotation.z = Math.sin(time * .35) * .012;
      canopy.rotation.x = Math.sin(time * .27) * .009;
      tireGroup.rotation.z = Math.sin(time * .75) * .055;
      bellGroup.rotation.z = time - bellAt < 1.2 ? Math.sin((time - bellAt) * 22) * .18 * Math.max(0, 1 - (time - bellAt) / 1.2) : Math.sin(time * 1.2) * .012;
      for (const bulb of stringLights) {
        const phase = bulb.userData.phase as number;
        const pulse = .9 + Math.sin(time * 1.35 + phase) * .12;
        (bulb.material as THREE.MeshStandardMaterial).emissiveIntensity = lampRef.current ? 1.3 * pulse : .04;
      }
      lampLight.intensity = THREE.MathUtils.damp(lampLight.intensity, lampRef.current ? 7 : 0, 3.4, .016);
      lampMaterial.emissiveIntensity = THREE.MathUtils.damp(lampMaterial.emissiveIntensity, lampRef.current ? 2.7 : .03, 3.4, .016);
      const positions = fireflyGeometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < fireflyBase.length; i++) {
        const [x, y, z] = fireflyBase[i];
        positions.setXYZ(i, x + Math.sin(time * .42 + i) * .16, y + Math.sin(time * .68 + i * .9) * .22, z + Math.cos(time * .32 + i) * .12);
      }
      positions.needsUpdate = true;
      world.rotation.y = THREE.MathUtils.damp(world.rotation.y, dragY + aimX * .045, 3, .016);
      world.rotation.x = THREE.MathUtils.damp(world.rotation.x, dragX - aimY * .018, 3, .016);
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        setReady(true);
      }
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) {
            const map = (material as THREE.MeshStandardMaterial).map;
            map?.dispose();
            material.dispose();
          }
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Scene construction is intentionally one-time; refs carry live interaction state.
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLButtonElement) return;
    if (event.key === " ") {
      event.preventDefault();
      onLamp();
    } else if (event.key.toLowerCase() === "b") {
      ringBellRef.current();
    } else if (/^[1-8]$/.test(event.key)) {
      const index = Number(event.key) - 1;
      onRung(LADDER_NOTES[LADDER_NOTES.length - 1 - index]);
    }
  };

  if (fallback) return <TreehouseScene lamp={lamp} onLamp={onLamp} onBell={onBell} onRung={onRung} />;

  return (
    <div
      ref={hostRef}
      className={`treehouse-3d-stage${ready ? " is-ready" : ""}`}
      tabIndex={0}
      role="application"
      aria-label="Interactive 3D treehouse"
      aria-describedby="treehouse-3d-instructions"
      onKeyDown={handleKeyDown}
    >
      <div className="scene-loading" aria-hidden="true"><span /><span /><span /></div>
      <div className="scene-hud" aria-hidden="true">
        <span className="scene-live-dot" />
        <span>LOOK AROUND</span>
      </div>
      <div id="treehouse-3d-instructions" className="scene-sr-only">
        Drag to look around. Click the lit window to toggle the lamp, the bell to ring it, or ladder rungs to play notes. Keyboard: Space toggles the lamp, B rings the bell, and keys 1 through 8 play notes.
      </div>
      <div className="scene-actions">
        <button type="button" className={`scene-action${lamp ? " active" : ""}`} onClick={onLamp} aria-label={lamp ? "Turn cabin lamp off" : "Turn cabin lamp on"} title={lamp ? "Turn lamp off" : "Turn lamp on"}>
          <span className="scene-action-icon" aria-hidden="true">◉</span><span>{lamp ? "Lamp on" : "Lamp off"}</span>
        </button>
        <button type="button" className="scene-action" onClick={() => ringBellRef.current()} aria-label="Ring the treehouse bell" title="Ring the bell">
          <span className="scene-action-icon" aria-hidden="true">⌁</span><span>Ring bell</span>
        </button>
      </div>
      <div className="scene-loading-label" aria-live="polite">building a little world</div>
    </div>
  );
}
