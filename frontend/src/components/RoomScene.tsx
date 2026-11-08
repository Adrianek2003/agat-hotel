import { useEffect, useRef } from "react";
import {
  ArcRotateCamera,
  Color3,
  Color4,
  DirectionalLight,
  DynamicTexture,
  Engine,
  GlowLayer,
  HemisphericLight,
  MeshBuilder,
  PointLight,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  Vector3,
} from "@babylonjs/core";
import type { Room, RoomCategory } from "../data/rooms";
import type { BookRoom } from "../types";
import "./RoomScene.css";

interface Props {
  room: Room;
  backLabel: string;
  onBack: () => void;
  onBook: BookRoom;
}

interface RoomStyle {
  width: number;
  depth: number;
  height: number;
  bedLength: number;
  bedWidth: number;
  windowWidth: number;
  windowHeight: number;
  wall: string;
  floor: string;
  wood: string;
  darkWood: string;
  accent: string;
  accentSoft: string;
  fabric: string;
  curtain: string;
  rug: string;
  metal: string;
  plant: string;
  pot: string;
  terrace: string;
}

const ROOM_STYLES: Record<RoomCategory, RoomStyle> = {
  Standard: {
    width: 4.4,
    depth: 5,
    height: 2.7,
    bedLength: 1.95,
    bedWidth: 1.55,
    windowWidth: 2,
    windowHeight: 1.45,
    wall: "#ded8cc",
    floor: "#7a553d",
    wood: "#6b4a33",
    darkWood: "#3b2b22",
    accent: "#4da3ff",
    accentSoft: "#b9d6f5",
    fabric: "#314b66",
    curtain: "#efe9dd",
    rug: "#2f4054",
    metal: "#aeb7c2",
    plant: "#3f6b4a",
    pot: "#7b4f3a",
    terrace: "#6f6a63",
  },
  Deluxe: {
    width: 5.2,
    depth: 5.6,
    height: 2.8,
    bedLength: 2.05,
    bedWidth: 1.75,
    windowWidth: 2.6,
    windowHeight: 1.65,
    wall: "#e3dccd",
    floor: "#6e4b34",
    wood: "#5c3d2b",
    darkWood: "#33251d",
    accent: "#ffc861",
    accentSoft: "#f3dfb5",
    fabric: "#6b4b2e",
    curtain: "#f2eadb",
    rug: "#4b3c2e",
    metal: "#c7b48a",
    plant: "#4c7a52",
    pot: "#6f4430",
    terrace: "#6a6258",
  },
  Apartament: {
    width: 6.2,
    depth: 6.4,
    height: 2.9,
    bedLength: 2.1,
    bedWidth: 1.85,
    windowWidth: 3.2,
    windowHeight: 1.9,
    wall: "#e7e1d6",
    floor: "#5f4936",
    wood: "#4f3828",
    darkWood: "#2c211a",
    accent: "#26e6a4",
    accentSoft: "#b7ead9",
    fabric: "#2f5d55",
    curtain: "#f1ece3",
    rug: "#2f4a44",
    metal: "#b8c7c2",
    plant: "#3e7355",
    pot: "#6d4b39",
    terrace: "#5f5c55",
  },
};

const BEDDING_COLORS = ["#3f6f9a", "#9a5a45", "#4f7d65", "#735a8f"];

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index++) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function createMaterial(
  scene: Scene,
  name: string,
  color: string,
  specular = 0.06,
): StandardMaterial {
  const material = new StandardMaterial(name, scene);
  material.diffuseColor = Color3.FromHexString(color);
  material.specularColor = new Color3(specular, specular, specular);
  return material;
}

function createLabelMaterial(scene: Scene, room: Room): StandardMaterial {
  const texture = new DynamicTexture(
    "roomLabelTexture",
    { width: 512, height: 256 },
    scene,
    true,
  );
  const context = texture.getContext();

  context.fillStyle = "#101826";
  context.fillRect(0, 0, 512, 256);
  context.strokeStyle = "#ffc861";
  context.lineWidth = 8;
  context.strokeRect(10, 10, 492, 236);
  context.fillStyle = "#ffffff";
  context.font = "700 108px Arial";
  context.fillText(
    room.number,
    256 - context.measureText(room.number).width / 2,
    142,
  );
  context.fillStyle = "#ffc861";
  context.font = "600 30px Arial";
  context.fillText(
    "AGAT HOTEL",
    256 - context.measureText("AGAT HOTEL").width / 2,
    206,
  );
  texture.update();

  const material = new StandardMaterial("roomLabelMaterial", scene);
  material.diffuseTexture = texture;
  material.emissiveColor = new Color3(0.22, 0.22, 0.22);
  material.specularColor = new Color3(0, 0, 0);
  material.backFaceCulling = false;
  return material;
}

function createArtMaterial(
  scene: Scene,
  seed: number,
  accent: string,
): StandardMaterial {
  const texture = new DynamicTexture(
    "wallArtTexture",
    { width: 512, height: 640 },
    scene,
    true,
  );
  const context = texture.getContext();
  const colors = [accent, "#e8e1d3", "#ffc861", "#4da3ff"];

  context.fillStyle = "#141c2b";
  context.fillRect(0, 0, 512, 640);

  for (let index = 0; index < 5; index++) {
    const color = colors[(seed + index) % colors.length];
    context.fillStyle = color;
    context.globalAlpha = 0.72;
    if (index % 2 === 0) {
      const size = 120 + ((seed >> index) % 180);
      context.beginPath();
      context.arc(
        100 + ((seed * (index + 3)) % 310),
        90 + ((seed * (index + 5)) % 460),
        size / 2,
        0,
        Math.PI * 2,
      );
      context.fill();
    } else {
      context.fillRect(
        50 + ((seed * (index + 2)) % 220),
        70 + ((seed * (index + 4)) % 380),
        110 + (seed % 130),
        36 + ((seed >> 2) % 90),
      );
    }
  }

  context.globalAlpha = 1;
  context.strokeStyle = "rgba(255,255,255,0.16)";
  context.lineWidth = 10;
  context.strokeRect(22, 22, 468, 596);
  texture.update();

  const material = new StandardMaterial("wallArtMaterial", scene);
  material.diffuseTexture = texture;
  material.emissiveColor = new Color3(0.08, 0.08, 0.08);
  material.specularColor = new Color3(0, 0, 0);
  material.backFaceCulling = false;
  return material;
}

function createWindowMaterial(scene: Scene): StandardMaterial {
  const texture = new DynamicTexture(
    "windowViewTexture",
    { width: 512, height: 512 },
    scene,
    true,
  );
  const context = texture.getContext();
  const sky = context.createLinearGradient(0, 0, 0, 512);

  sky.addColorStop(0, "#08142b");
  sky.addColorStop(0.55, "#1a4a67");
  sky.addColorStop(1, "#d7a56d");
  context.fillStyle = sky;
  context.fillRect(0, 0, 512, 512);

  context.fillStyle = "#ffd27a";
  context.beginPath();
  context.arc(368, 122, 46, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#163b3a";
  context.beginPath();
  context.moveTo(0, 390);
  context.quadraticCurveTo(120, 310, 260, 372);
  context.quadraticCurveTo(390, 430, 512, 340);
  context.lineTo(512, 512);
  context.lineTo(0, 512);
  context.closePath();
  context.fill();

  context.fillStyle = "#0d292b";
  context.beginPath();
  context.moveTo(0, 455);
  context.quadraticCurveTo(180, 395, 330, 450);
  context.quadraticCurveTo(430, 480, 512, 430);
  context.lineTo(512, 512);
  context.lineTo(0, 512);
  context.closePath();
  context.fill();

  texture.update();

  const material = new StandardMaterial("windowViewMaterial", scene);
  material.diffuseTexture = texture;
  material.emissiveTexture = texture;
  material.disableLighting = true;
  material.specularColor = new Color3(0, 0, 0);
  material.backFaceCulling = false;
  return material;
}

function RoomScene({ room, backLabel, onBack, onBook }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new Engine(canvasRef.current, true);
    const scene = new Scene(engine);
    scene.clearColor = new Color4(0.03, 0.04, 0.07, 1);

    const style = ROOM_STYLES[room.category];
    const variant = hashString(room.id);
    const width = style.width + ((variant % 3) - 1) * 0.1;
    const depth = style.depth + (variant % 2) * 0.12;
    const height = style.height;
    const wallThickness = 0.14;
    const leftX = -width / 2;
    const rightX = width / 2;
    const backInnerZ = -depth / 2;
    const backWallZ = backInnerZ - wallThickness / 2;
    const frontZ = depth / 2;

    const aspect =
      engine.getRenderWidth() / Math.max(1, engine.getRenderHeight());
    const narrowView = aspect < 0.8;
    const cameraRadius = narrowView
      ? Math.max(8, depth * 1.55)
      : Math.max(4.8, depth * 0.95);
    const camera = new ArcRotateCamera(
      "roomCamera",
      Math.PI / 2,
      narrowView ? 1.42 : 1.4,
      cameraRadius,
      new Vector3(
        -width * (narrowView ? 0.2 : 0.13),
        narrowView ? 0.55 : 1.25,
        -0.15,
      ),
      scene,
    );
    camera.attachControl(canvasRef.current, true);
    camera.fov = narrowView ? 1.1 : 0.9;
    camera.lowerBetaLimit = 0.95;
    camera.upperBetaLimit = Math.PI / 2 - 0.03;
    camera.lowerRadiusLimit = 2.6;
    camera.upperRadiusLimit = Math.max(10, depth * 1.8);
    camera.lowerAlphaLimit = Math.PI / 2 - 0.55;
    camera.upperAlphaLimit = Math.PI / 2 + 0.55;
    camera.wheelPrecision = 30;
    camera.panningSensibility = 0;
    camera.inertia = 0.72;

    const ambientLight = new HemisphericLight(
      "ambientLight",
      new Vector3(0, 1, 0),
      scene,
    );
    ambientLight.intensity = 0.72;
    ambientLight.diffuse = new Color3(1, 0.95, 0.86);
    ambientLight.groundColor = new Color3(0.12, 0.1, 0.08);

    const sunLight = new DirectionalLight(
      "sunLight",
      new Vector3(0.18, -1, 1),
      scene,
    );
    sunLight.position = new Vector3(2, 6, -8);
    sunLight.intensity = 0.95;
    sunLight.shadowMinZ = 1;
    sunLight.shadowMaxZ = 40;

    const shadows = new ShadowGenerator(1024, sunLight);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 24;
    shadows.darkness = 0.35;

    const glowLayer = new GlowLayer("roomGlow", scene);
    glowLayer.intensity = 0.35;

    const wallMaterial = createMaterial(scene, "wallMaterial", style.wall, 0.02);
    const ceilingMaterial = createMaterial(
      scene,
      "ceilingMaterial",
      "#ece5d9",
      0.01,
    );
    ceilingMaterial.emissiveColor = new Color3(0.46, 0.42, 0.36);
    const floorMaterial = createMaterial(
      scene,
      "floorMaterial",
      style.floor,
      0.03,
    );
    const woodMaterial = createMaterial(scene, "woodMaterial", style.wood, 0.08);
    const darkWoodMaterial = createMaterial(
      scene,
      "darkWoodMaterial",
      style.darkWood,
      0.08,
    );
    const accentMaterial = createMaterial(
      scene,
      "accentMaterial",
      style.accent,
      0.1,
    );
    const accentSoftMaterial = createMaterial(
      scene,
      "accentSoftMaterial",
      style.accentSoft,
      0.03,
    );
    const fabricMaterial = createMaterial(
      scene,
      "fabricMaterial",
      style.fabric,
      0.04,
    );
    const beddingMaterial = createMaterial(
      scene,
      "beddingMaterial",
      BEDDING_COLORS[variant % BEDDING_COLORS.length],
      0.08,
    );
    const curtainMaterial = createMaterial(
      scene,
      "curtainMaterial",
      style.curtain,
      0.02,
    );
    const rugMaterial = createMaterial(scene, "rugMaterial", style.rug, 0.01);
    const metalMaterial = createMaterial(
      scene,
      "metalMaterial",
      style.metal,
      0.35,
    );
    const plantMaterial = createMaterial(
      scene,
      "plantMaterial",
      style.plant,
      0.04,
    );
    const potMaterial = createMaterial(scene, "potMaterial", style.pot, 0.04);
    const terraceMaterial = createMaterial(
      scene,
      "terraceMaterial",
      style.terrace,
      0.02,
    );
    const pillowMaterial = createMaterial(
      scene,
      "pillowMaterial",
      "#f2eee4",
      0.02,
    );
    const screenMaterial = createMaterial(
      scene,
      "screenMaterial",
      "#05070c",
      0.2,
    );
    screenMaterial.emissiveColor = new Color3(0.025, 0.065, 0.12);

    const glassMaterial = new StandardMaterial("glassMaterial", scene);
    glassMaterial.diffuseColor = new Color3(0.25, 0.5, 0.7);
    glassMaterial.emissiveColor = new Color3(0.03, 0.08, 0.12);
    glassMaterial.specularColor = new Color3(0.7, 0.7, 0.7);
    glassMaterial.alpha = 0.12;
    glassMaterial.backFaceCulling = false;

    const lampMaterial = new StandardMaterial("lampMaterial", scene);
    lampMaterial.diffuseColor = new Color3(0.9, 0.7, 0.4);
    lampMaterial.emissiveColor = new Color3(1, 0.72, 0.35);
    lampMaterial.specularColor = new Color3(0, 0, 0);

    const addBox = (
      name: string,
      boxWidth: number,
      boxHeight: number,
      boxDepth: number,
      x: number,
      y: number,
      z: number,
      material: StandardMaterial,
      castShadow = true,
      receiveShadow = true,
    ) => {
      const mesh = MeshBuilder.CreateBox(
        name,
        { width: boxWidth, height: boxHeight, depth: boxDepth },
        scene,
      );
      mesh.position.set(x, y, z);
      mesh.material = material;
      mesh.receiveShadows = receiveShadow;
      if (castShadow) shadows.addShadowCaster(mesh);
      return mesh;
    };

    const addPlane = (
      name: string,
      planeWidth: number,
      planeHeight: number,
      x: number,
      y: number,
      z: number,
      material: StandardMaterial,
      rotationY = 0,
    ) => {
      const mesh = MeshBuilder.CreatePlane(
        name,
        { width: planeWidth, height: planeHeight },
        scene,
      );
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotationY;
      mesh.material = material;
      return mesh;
    };

    const addCylinder = (
      name: string,
      cylinderHeight: number,
      diameter: number,
      x: number,
      y: number,
      z: number,
      material: StandardMaterial,
      castShadow = true,
    ) => {
      const mesh = MeshBuilder.CreateCylinder(
        name,
        { height: cylinderHeight, diameter, tessellation: 24 },
        scene,
      );
      mesh.position.set(x, y, z);
      mesh.material = material;
      mesh.receiveShadows = true;
      if (castShadow) shadows.addShadowCaster(mesh);
      return mesh;
    };

    const addSphere = (
      name: string,
      diameter: number,
      x: number,
      y: number,
      z: number,
      material: StandardMaterial,
      castShadow = true,
    ) => {
      const mesh = MeshBuilder.CreateSphere(
        name,
        { diameter, segments: 16 },
        scene,
      );
      mesh.position.set(x, y, z);
      mesh.material = material;
      mesh.receiveShadows = true;
      if (castShadow) shadows.addShadowCaster(mesh);
      return mesh;
    };

    addBox(
      "floor",
      width,
      0.12,
      depth,
      0,
      -0.06,
      0,
      floorMaterial,
      false,
      true,
    );
    addBox(
      "ceiling",
      width + wallThickness * 2,
      0.12,
      depth + wallThickness * 2,
      0,
      height + 0.06,
      0,
      ceilingMaterial,
      false,
      true,
    );
    const canopyMaterial = createMaterial(
      scene,
      "canopyMaterial",
      "#cfc7ba",
      0.01,
    );
    canopyMaterial.emissiveColor = new Color3(0.22, 0.2, 0.17);
    addBox(
      "ceilingCanopy",
      width + 4,
      0.08,
      depth + 14,
      0,
      height + 0.16,
      depth * 0.8,
      canopyMaterial,
      false,
      true,
    );

    const windowWidth = Math.min(style.windowWidth, width - 1.5);
    const windowHeight = style.windowHeight;
    const windowCenterX = width * 0.2;
    const windowSillY = 0.95;
    const windowTopY = windowSillY + windowHeight;
    const leftSegmentWidth = windowCenterX - windowWidth / 2 - leftX;
    const rightSegmentWidth = rightX - (windowCenterX + windowWidth / 2);

    addBox(
      "backWallLeft",
      leftSegmentWidth,
      height,
      wallThickness,
      leftX + leftSegmentWidth / 2,
      height / 2,
      backWallZ,
      wallMaterial,
      false,
      true,
    );
    addBox(
      "backWallRight",
      rightSegmentWidth,
      height,
      wallThickness,
      rightX - rightSegmentWidth / 2,
      height / 2,
      backWallZ,
      wallMaterial,
      false,
      true,
    );
    addBox(
      "backWallBottom",
      windowWidth,
      windowSillY,
      wallThickness,
      windowCenterX,
      windowSillY / 2,
      backWallZ,
      wallMaterial,
      false,
      true,
    );
    addBox(
      "backWallTop",
      windowWidth,
      height - windowTopY,
      wallThickness,
      windowCenterX,
      (windowTopY + height) / 2,
      backWallZ,
      wallMaterial,
      false,
      true,
    );
    addBox(
      "wallLeft",
      wallThickness,
      height,
      depth + wallThickness * 2,
      leftX - wallThickness / 2,
      height / 2,
      0,
      wallMaterial,
      false,
      true,
    );
    addBox(
      "wallRight",
      wallThickness,
      height,
      depth + wallThickness * 2,
      rightX + wallThickness / 2,
      height / 2,
      0,
      wallMaterial,
      false,
      true,
    );

    addBox(
      "backBaseboard",
      width,
      0.12,
      0.06,
      0,
      0.06,
      backInnerZ + 0.03,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "leftBaseboard",
      0.06,
      0.12,
      depth,
      leftX + 0.03,
      0.06,
      0,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "rightBaseboard",
      0.06,
      0.12,
      depth,
      rightX - 0.03,
      0.06,
      0,
      darkWoodMaterial,
      false,
      true,
    );

    addPlane(
      "windowView",
      windowWidth + 0.4,
      windowHeight + 0.4,
      windowCenterX,
      windowSillY + windowHeight / 2,
      backWallZ - 0.22,
      createWindowMaterial(scene),
      Math.PI,
    );
    addPlane(
      "windowGlass",
      windowWidth,
      windowHeight,
      windowCenterX,
      windowSillY + windowHeight / 2,
      backInnerZ + 0.02,
      glassMaterial,
    );

    const frameThickness = 0.08;
    addBox(
      "windowFrameTop",
      windowWidth + 0.24,
      frameThickness,
      0.12,
      windowCenterX,
      windowTopY + 0.04,
      backInnerZ + 0.04,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "windowFrameBottom",
      windowWidth + 0.24,
      frameThickness,
      0.18,
      windowCenterX,
      windowSillY - 0.04,
      backInnerZ + 0.06,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "windowFrameLeft",
      frameThickness,
      windowHeight + 0.16,
      0.12,
      windowCenterX - windowWidth / 2 - 0.04,
      windowSillY + windowHeight / 2,
      backInnerZ + 0.04,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "windowFrameRight",
      frameThickness,
      windowHeight + 0.16,
      0.12,
      windowCenterX + windowWidth / 2 + 0.04,
      windowSillY + windowHeight / 2,
      backInnerZ + 0.04,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "windowMullionVertical",
      0.045,
      windowHeight,
      0.08,
      windowCenterX,
      windowSillY + windowHeight / 2,
      backInnerZ + 0.05,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "windowMullionHorizontal",
      windowWidth,
      0.045,
      0.08,
      windowCenterX,
      windowSillY + windowHeight / 2,
      backInnerZ + 0.05,
      darkWoodMaterial,
      false,
      true,
    );

    const curtainHeight = Math.min(windowHeight + 0.5, height - 0.12);
    const curtainCenterY = Math.min(
      windowSillY + windowHeight / 2,
      height - curtainHeight / 2 - 0.06,
    );
    const valanceY = Math.min(height - 0.12, windowTopY + 0.32);

    addBox(
      "curtainLeft",
      0.22,
      curtainHeight,
      0.08,
      windowCenterX - windowWidth / 2 - 0.17,
      curtainCenterY,
      backInnerZ + 0.14,
      curtainMaterial,
      true,
      true,
    );
    addBox(
      "curtainRight",
      0.22,
      curtainHeight,
      0.08,
      windowCenterX + windowWidth / 2 + 0.17,
      curtainCenterY,
      backInnerZ + 0.14,
      curtainMaterial,
      true,
      true,
    );
    addBox(
      "curtainValance",
      windowWidth + 0.72,
      0.12,
      0.12,
      windowCenterX,
      valanceY,
      backInnerZ + 0.14,
      curtainMaterial,
      true,
      true,
    );

    const hasTerrace = room.features.includes("Taras");
    const hasBalcony = hasTerrace || room.features.includes("Balkon");
    if (hasBalcony) {
      const terraceDepth = hasTerrace ? 1.9 : 1.2;
      const terraceZ = backWallZ - terraceDepth / 2 - 0.05;
      const terraceWidth = windowWidth + 0.9;
      const railZ = backWallZ - terraceDepth - 0.05;

      addBox(
        "terraceFloor",
        terraceWidth,
        0.12,
        terraceDepth,
        windowCenterX,
        0.02,
        terraceZ,
        terraceMaterial,
        false,
        true,
      );
      addBox(
        "terraceRailTop",
        terraceWidth,
        0.06,
        0.06,
        windowCenterX,
        1.05,
        railZ,
        metalMaterial,
        false,
        false,
      );

      const posts = hasTerrace ? 7 : 5;
      for (let index = 0; index <= posts; index++) {
        addBox(
          `terraceRailPost_${index}`,
          0.04,
          1,
          0.04,
          windowCenterX - terraceWidth / 2 + (index * terraceWidth) / posts,
          0.55,
          railZ,
          metalMaterial,
          false,
          false,
        );
      }
    }

    const doorZ = frontZ - 0.9;
    const doorWidth = 0.9;
    const doorHeight = 2.05;
    addBox(
      "doorFrameTop",
      0.08,
      0.08,
      doorWidth + 0.16,
      leftX + 0.03,
      doorHeight + 0.04,
      doorZ,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "doorFrameFront",
      0.08,
      doorHeight + 0.12,
      0.08,
      leftX + 0.03,
      (doorHeight + 0.12) / 2,
      doorZ + doorWidth / 2 + 0.04,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "doorFrameBack",
      0.08,
      doorHeight + 0.12,
      0.08,
      leftX + 0.03,
      (doorHeight + 0.12) / 2,
      doorZ - doorWidth / 2 - 0.04,
      darkWoodMaterial,
      false,
      true,
    );
    addBox(
      "door",
      0.06,
      doorHeight,
      doorWidth,
      leftX + 0.06,
      doorHeight / 2,
      doorZ,
      woodMaterial,
      true,
      true,
    );
    addSphere(
      "doorHandle",
      0.1,
      leftX + 0.12,
      1,
      doorZ + 0.32,
      metalMaterial,
    );

    const bedX = leftX + 0.18 + style.bedLength / 2;
    const bedZ = backInnerZ + 1 + style.bedWidth / 2;
    const bedLeft = leftX + 0.18;

    addBox(
      "bedWallPanel",
      0.04,
      1.75,
      style.bedWidth + 0.5,
      leftX + 0.03,
      1.35,
      bedZ,
      accentSoftMaterial,
      false,
      true,
    );
    addBox(
      "bedBase",
      style.bedLength,
      0.35,
      style.bedWidth,
      bedX,
      0.175,
      bedZ,
      darkWoodMaterial,
      true,
      true,
    );
    addBox(
      "bedHeadboard",
      0.12,
      1.05,
      style.bedWidth + 0.16,
      leftX + 0.06,
      0.55,
      bedZ,
      woodMaterial,
      true,
      true,
    );
    addBox(
      "mattress",
      style.bedLength - 0.1,
      0.22,
      style.bedWidth - 0.08,
      bedX,
      0.46,
      bedZ,
      pillowMaterial,
      true,
      true,
    );
    addBox(
      "blanket",
      style.bedLength * 0.62,
      0.08,
      style.bedWidth - 0.06,
      bedLeft + style.bedLength - (style.bedLength * 0.62) / 2 - 0.05,
      0.56,
      bedZ,
      beddingMaterial,
      true,
      true,
    );
    addBox(
      "bedThrow",
      0.35,
      0.06,
      style.bedWidth - 0.02,
      bedLeft + style.bedLength - 0.2,
      0.61,
      bedZ,
      accentMaterial,
      true,
      true,
    );

    for (const offset of [-1, 1]) {
      addBox(
        `pillow_${offset}`,
        0.42,
        0.13,
        style.bedWidth * 0.36,
        bedLeft + 0.32,
        0.62,
        bedZ + offset * style.bedWidth * 0.22,
        pillowMaterial,
        true,
        true,
      );
    }

    const addLamp = (x: number, z: number) => {
      addCylinder("lampBase", 0.06, 0.18, x, 0.47, z, metalMaterial);
      addCylinder("lampStem", 0.28, 0.04, x, 0.62, z, metalMaterial);

      const shade = MeshBuilder.CreateCylinder(
        "lampShade",
        {
          height: 0.24,
          diameterTop: 0.2,
          diameterBottom: 0.32,
          tessellation: 24,
        },
        scene,
      );
      shade.position.set(x, 0.82, z);
      shade.material = lampMaterial;
      glowLayer.addIncludedOnlyMesh(shade);
    };

    const nightstandZs = [
      bedZ + style.bedWidth / 2 + 0.3,
      bedZ - style.bedWidth / 2 - 0.3,
    ];
    for (const z of nightstandZs) {
      addBox(
        "nightstand",
        0.45,
        0.45,
        0.4,
        leftX + 0.4,
        0.225,
        z,
        woodMaterial,
        true,
        true,
      );
      addLamp(leftX + 0.4, z);
    }

    const rug = addBox(
      "rug",
      style.bedLength + 0.9,
      0.02,
      style.bedWidth + 0.8,
      bedX + 0.2,
      0.012,
      bedZ,
      rugMaterial,
      false,
      true,
    );
    rug.isPickable = false;

    const deskZ = -0.1;
    const deskX = rightX - 0.38;
    const deskWidthZ = 1.5;
    const deskDepthX = 0.62;

    addBox(
      "deskTop",
      deskDepthX,
      0.07,
      deskWidthZ,
      deskX,
      0.76,
      deskZ,
      woodMaterial,
      true,
      true,
    );
    for (const offsetX of [-0.22, 0.22]) {
      for (const offsetZ of [-0.6, 0.6]) {
        addCylinder(
          "deskLeg",
          0.72,
          0.06,
          deskX + offsetX,
          0.36,
          deskZ + offsetZ,
          darkWoodMaterial,
        );
      }
    }

    addBox(
      "chairSeat",
      0.5,
      0.08,
      0.5,
      deskX - 0.75,
      0.45,
      deskZ,
      fabricMaterial,
      true,
      true,
    );
    addBox(
      "chairBack",
      0.08,
      0.55,
      0.5,
      deskX - 0.98,
      0.72,
      deskZ,
      fabricMaterial,
      true,
      true,
    );
    for (const offsetX of [-0.18, 0.18]) {
      for (const offsetZ of [-0.18, 0.18]) {
        addCylinder(
          "chairLeg",
          0.42,
          0.045,
          deskX - 0.75 + offsetX,
          0.21,
          deskZ + offsetZ,
          metalMaterial,
        );
      }
    }

    const tvDepth = room.features.some((feature) => feature.includes("65"))
      ? 1.3
      : room.features.some((feature) => feature.includes("55"))
        ? 1.15
        : 1;

    addBox(
      "tvFrame",
      0.08,
      0.78,
      tvDepth + 0.08,
      rightX - 0.05,
      1.72,
      deskZ,
      darkWoodMaterial,
      false,
      true,
    );
    const tvScreen = addBox(
      "tvScreen",
      0.03,
      0.68,
      tvDepth,
      rightX - 0.1,
      1.72,
      deskZ,
      screenMaterial,
      false,
      false,
    );
    glowLayer.addIncludedOnlyMesh(tvScreen);

    const wardrobeZ = frontZ - 0.85;
    const wardrobeDepthX = 0.58;
    const wardrobeWidthZ =
      room.category === "Apartament" ? 1.6 : 1.25;

    addBox(
      "wardrobe",
      wardrobeDepthX,
      2.15,
      wardrobeWidthZ,
      rightX - wardrobeDepthX / 2,
      1.075,
      wardrobeZ,
      woodMaterial,
      true,
      true,
    );
    for (const offset of [-1, 1]) {
      addBox(
        `wardrobeDoor_${offset}`,
        0.03,
        1.9,
        wardrobeWidthZ / 2 - 0.04,
        rightX - wardrobeDepthX - 0.01,
        1.05,
        wardrobeZ + (offset * wardrobeWidthZ) / 4,
        darkWoodMaterial,
        false,
        true,
      );
      addSphere(
        `wardrobeHandle_${offset}`,
        0.07,
        rightX - wardrobeDepthX - 0.04,
        1.05,
        wardrobeZ + (offset * wardrobeWidthZ) / 4,
        metalMaterial,
        false,
      );
    }

    const addPlant = (
      x: number,
      z: number,
      scale = 1,
      baseY = 0,
    ) => {
      addCylinder(
        "plantPot",
        0.35 * scale,
        0.35 * scale,
        x,
        baseY + (0.35 * scale) / 2,
        z,
        potMaterial,
      );
      addSphere(
        "plantLeafA",
        0.5 * scale,
        x - 0.08 * scale,
        baseY + 0.48 * scale,
        z,
        plantMaterial,
      );
      addSphere(
        "plantLeafB",
        0.42 * scale,
        x + 0.1 * scale,
        baseY + 0.6 * scale,
        z + 0.06 * scale,
        plantMaterial,
      );
      addSphere(
        "plantLeafC",
        0.36 * scale,
        x,
        baseY + 0.72 * scale,
        z - 0.05 * scale,
        plantMaterial,
      );
    };

    addPlant(deskX + 0.02, deskZ - 0.48, 0.45, 0.76);

    if (room.features.includes("Salon")) {
      const sofaX = -0.2;
      const sofaZ = frontZ - 2.2;

      addBox(
        "livingRug",
        2.6,
        0.02,
        1.8,
        sofaX,
        0.014,
        sofaZ - 0.45,
        rugMaterial,
        false,
        true,
      );
      addBox(
        "sofaBase",
        2,
        0.35,
        0.85,
        sofaX,
        0.18,
        sofaZ,
        fabricMaterial,
        true,
        true,
      );
      addBox(
        "sofaBack",
        2,
        0.75,
        0.18,
        sofaX,
        0.55,
        sofaZ - 0.34,
        fabricMaterial,
        true,
        true,
      );
      for (const offset of [-1, 1]) {
        addBox(
          `sofaArm_${offset}`,
          0.18,
          0.55,
          0.85,
          sofaX + (offset * 2) / 2 - offset * 0.09,
          0.45,
          sofaZ,
          fabricMaterial,
          true,
          true,
        );
      }
      addBox(
        "coffeeTableTop",
        1.1,
        0.08,
        0.6,
        sofaX,
        0.42,
        sofaZ - 1.15,
        woodMaterial,
        true,
        true,
      );
      for (const offsetX of [-0.42, 0.42]) {
        for (const offsetZ of [-0.2, 0.2]) {
          addCylinder(
            "coffeeTableLeg",
            0.4,
            0.05,
            sofaX + offsetX,
            0.2,
            sofaZ - 1.15 + offsetZ,
            darkWoodMaterial,
          );
        }
      }
      addPlant(rightX - 0.55, frontZ - 2.15, 0.9);
    } else if (room.features.includes("Balkon")) {
      const loungeX = rightX - 1.25;
      const loungeZ = frontZ - 2.05;

      addBox(
        "loungeSeat",
        0.7,
        0.18,
        0.7,
        loungeX,
        0.36,
        loungeZ,
        fabricMaterial,
        true,
        true,
      );
      addBox(
        "loungeBack",
        0.7,
        0.58,
        0.16,
        loungeX,
        0.67,
        loungeZ - 0.3,
        fabricMaterial,
        true,
        true,
      );

      for (const offset of [-1, 1]) {
        addBox(
          `loungeArm_${offset}`,
          0.12,
          0.26,
          0.7,
          loungeX + offset * 0.41,
          0.49,
          loungeZ,
          fabricMaterial,
          true,
          true,
        );

        for (const zOffset of [-0.24, 0.24]) {
          addCylinder(
            "loungeLeg",
            0.27,
            0.045,
            loungeX + offset * 0.28,
            0.135,
            loungeZ + zOffset,
            darkWoodMaterial,
          );
        }
      }
    }

    const labelMaterial = createLabelMaterial(scene, room);
    const plaqueWidth = Math.min(0.9, Math.max(0.55, leftSegmentWidth - 0.2));
    addPlane(
      "roomPlaque",
      plaqueWidth,
      plaqueWidth * 0.5,
      leftX + leftSegmentWidth / 2,
      2.32,
      backInnerZ + 0.02,
      labelMaterial,
      Math.PI,
    );

    const artMaterial = createArtMaterial(scene, variant, style.accent);
    addBox(
      "artFrame",
      0.04,
      1.08,
      0.88,
      leftX + 0.02,
      2.12,
      bedZ,
      darkWoodMaterial,
      false,
      true,
    );
    addPlane(
      "wallArt",
      0.8,
      1,
      leftX + 0.045,
      2.12,
      bedZ,
      artMaterial,
      -Math.PI / 2,
    );

    addCylinder(
      "ceilingRose",
      0.06,
      0.3,
      0,
      height - 0.03,
      0,
      metalMaterial,
      false,
    );
    addCylinder(
      "ceilingCord",
      0.46,
      0.025,
      0,
      height - 0.28,
      0,
      darkWoodMaterial,
      false,
    );
    const ceilingShade = MeshBuilder.CreateCylinder(
      "ceilingShade",
      {
        height: 0.22,
        diameterTop: 0.16,
        diameterBottom: 0.44,
        tessellation: 32,
      },
      scene,
    );
    ceilingShade.position.set(0, height - 0.62, 0);
    ceilingShade.material = lampMaterial;
    glowLayer.addIncludedOnlyMesh(ceilingShade);

    const ceilingBulb = addSphere(
      "ceilingBulb",
      0.14,
      0,
      height - 0.71,
      0,
      lampMaterial,
      false,
    );
    glowLayer.addIncludedOnlyMesh(ceilingBulb);

    const ceilingLight = new PointLight(
      "ceilingLight",
      new Vector3(0, height - 0.78, 0),
      scene,
    );
    ceilingLight.diffuse = new Color3(1, 0.83, 0.62);
    ceilingLight.intensity = 0.55;
    ceilingLight.range = Math.max(width, depth) * 1.8;

    engine.runRenderLoop(() => {
      scene.render();
    });

    const handleResize = () => {
      engine.resize();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      glowLayer.dispose();
      shadows.dispose();
      scene.dispose();
      engine.dispose();
    };
  }, [room]);

  return (
    <div className="room-view">
      <button type="button" className="room-back" onClick={onBack}>
        ← {backLabel}
      </button>

      <p className="room-hint">
        Przeciągnij, aby obejrzeć wnętrze
        <span>Scroll, aby przybliżyć · Wizualizacja poglądowa</span>
      </p>

      <canvas ref={canvasRef} className="room-canvas" />

      <aside
        className="room-panel"
        aria-label={`Wizualizacja pokoju ${room.name}`}
      >
        <div className="room-panel__header">
          <div>
            <p className="eyebrow">{room.category}</p>
            <h1 className="room-panel__title">{room.name}</h1>
          </div>
          <span
            className={`badge ${room.available ? "badge--available" : "badge--unavailable"}`}
          >
            {room.available ? "Dostępny" : "Zajęty"}
          </span>
        </div>

        <p className="room-panel__description">{room.description}</p>

        <dl className="room-panel__meta">
          <div>
            <dt>Cena</dt>
            <dd>{room.price} zł / noc</dd>
          </div>
          <div>
            <dt>Pojemność</dt>
            <dd>{room.capacity} os.</dd>
          </div>
          <div>
            <dt>Powierzchnia</dt>
            <dd>{room.size} m²</dd>
          </div>
        </dl>

        <ul className="room-panel__features">
          {room.features.slice(0, 5).map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>

        <button
          type="button"
          className="btn btn--primary room-panel__book"
          disabled={!room.available}
          onClick={() => onBook(room.id)}
        >
          {room.available ? "Zarezerwuj ten pokój" : "Pokój niedostępny"}
        </button>

        <p className="room-panel__note">
          Wizualizacja poglądowa. Układ i wyposażenie mogą się różnić.
        </p>
      </aside>
    </div>
  );
}

export default RoomScene;
