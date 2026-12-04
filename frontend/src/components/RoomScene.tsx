import { useEffect, useRef } from "react";
import {
  Color3,
  Color4,
  DirectionalLight,
  DynamicTexture,
  Engine,
  FreeCamera,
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
    wall: "#e6dfd2",
    floor: "#8a6247",
    wood: "#6b4a33",
    darkWood: "#3b2b22",
    accent: "#c9a646",
    accentSoft: "#ecd9a6",
    fabric: "#7d6444",
    curtain: "#f2ece0",
    rug: "#b8a684",
    metal: "#b3aa98",
    plant: "#5d8a63",
    pot: "#8a5a3f",
  },
  Deluxe: {
    width: 5.2,
    depth: 5.6,
    height: 2.8,
    bedLength: 2.05,
    bedWidth: 1.75,
    windowWidth: 2.6,
    windowHeight: 1.65,
    wall: "#e9e2d4",
    floor: "#7c5940",
    wood: "#5c3d2b",
    darkWood: "#33251d",
    accent: "#c99a34",
    accentSoft: "#f0dca8",
    fabric: "#846039",
    curtain: "#f4eee1",
    rug: "#b39a72",
    metal: "#c7b48a",
    plant: "#548b5c",
    pot: "#7a4b32",
  },
  Apartament: {
    width: 6.2,
    depth: 6.4,
    height: 2.9,
    bedLength: 2.1,
    bedWidth: 1.85,
    windowWidth: 3.2,
    windowHeight: 1.9,
    wall: "#ece6da",
    floor: "#6b5240",
    wood: "#503929",
    darkWood: "#2c211a",
    accent: "#c08a2e",
    accentSoft: "#eddcb2",
    fabric: "#7a5a34",
    curtain: "#f3eee5",
    rug: "#a68d63",
    metal: "#c2b291",
    plant: "#5a8a62",
    pot: "#75503c",
  },
};

const BEDDING_COLORS = ["#cbb995", "#d8c7a4", "#bea878", "#e0d2b0"];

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

function createWindowMaterial(scene: Scene): StandardMaterial {
  const texture = new DynamicTexture(
    "windowViewTexture",
    { width: 512, height: 512 },
    scene,
    true,
  );
  const context = texture.getContext();
  const sky = context.createLinearGradient(0, 0, 0, 512);

  sky.addColorStop(0, "#f3ece0");
  sky.addColorStop(0.55, "#f6e7cd");
  sky.addColorStop(1, "#f7dfb8");
  context.fillStyle = sky;
  context.fillRect(0, 0, 512, 512);

  context.fillStyle = "#f0c96a";
  context.beginPath();
  context.arc(368, 118, 46, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#b7c9a6";
  context.beginPath();
  context.moveTo(0, 380);
  context.quadraticCurveTo(120, 300, 260, 362);
  context.quadraticCurveTo(390, 420, 512, 330);
  context.lineTo(512, 512);
  context.lineTo(0, 512);
  context.closePath();
  context.fill();

  context.fillStyle = "#9dbb8c";
  context.beginPath();
  context.moveTo(0, 450);
  context.quadraticCurveTo(180, 390, 330, 445);
  context.quadraticCurveTo(430, 475, 512, 425);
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
    scene.clearColor = new Color4(0.96, 0.93, 0.86, 1);

    const style = ROOM_STYLES[room.category];
    const variant = hashString(room.id);
    const width = style.width;
    const depth = style.depth;
    const height = style.height;
    const wallThickness = 0.14;
    const leftX = -width / 2;
    const rightX = width / 2;
    const backInnerZ = -depth / 2;
    const backWallZ = backInnerZ - wallThickness / 2;
    const frontZ = depth / 2;

    // Kamera pierwszoosobowa osadzona w geometrycznym środku pokoju.
    const camera = new FreeCamera(
      "roomCamera",
      new Vector3(0, 1.5, 0),
      scene,
    );
    camera.setTarget(new Vector3(-width * 0.18, 1.25, -depth * 0.45));
    camera.attachControl(canvasRef.current, true);
    camera.inputs.removeByType("FreeCameraKeyboardMoveInput");
    camera.speed = 0;
    camera.inertia = 0.7;
    camera.fov = 1.05;
    camera.minZ = 0.05;
    camera.maxZ = 100;

    const ambientLight = new HemisphericLight(
      "ambientLight",
      new Vector3(0, 1, 0),
      scene,
    );
    ambientLight.intensity = 0.82;
    ambientLight.diffuse = new Color3(1, 0.97, 0.9);
    ambientLight.groundColor = new Color3(0.5, 0.45, 0.37);

    const sunLight = new DirectionalLight(
      "sunLight",
      new Vector3(0.18, -1, 0.6),
      scene,
    );
    sunLight.position = new Vector3(2, 6, 8);
    sunLight.intensity = 0.8;

    const shadows = new ShadowGenerator(1024, sunLight);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 24;
    shadows.darkness = 0.35;

    const glowLayer = new GlowLayer("roomGlow", scene);
    glowLayer.intensity = 0.3;

    const fillLight = new PointLight(
      "fillLight",
      new Vector3(0, height - 0.6, 0),
      scene,
    );
    fillLight.diffuse = new Color3(1, 0.88, 0.7);
    fillLight.intensity = 0.45;
    fillLight.range = Math.max(width, depth) * 1.8;

    const wallMaterial = createMaterial(scene, "wallMaterial", style.wall, 0.02);
    const ceilingMaterial = createMaterial(
      scene,
      "ceilingMaterial",
      "#f0e9dd",
      0.01,
    );
    ceilingMaterial.emissiveColor = new Color3(0.42, 0.38, 0.32);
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
    const pillowMaterial = createMaterial(
      scene,
      "pillowMaterial",
      "#f4f0e6",
      0.02,
    );
    const screenMaterial = createMaterial(
      scene,
      "screenMaterial",
      "#1c2027",
      0.2,
    );
    screenMaterial.emissiveColor = new Color3(0.05, 0.06, 0.08);

    const glassMaterial = new StandardMaterial("glassMaterial", scene);
    glassMaterial.diffuseColor = new Color3(0.75, 0.82, 0.8);
    glassMaterial.specularColor = new Color3(0.7, 0.7, 0.7);
    glassMaterial.alpha = 0.1;
    glassMaterial.backFaceCulling = false;

    const lampMaterial = new StandardMaterial("lampMaterial", scene);
    lampMaterial.diffuseColor = new Color3(0.95, 0.78, 0.5);
    lampMaterial.emissiveColor = new Color3(1, 0.78, 0.45);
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
        { height: cylinderHeight, diameter, tessellation: 20 },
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
        { diameter, segments: 12 },
        scene,
      );
      mesh.position.set(x, y, z);
      mesh.material = material;
      mesh.receiveShadows = true;
      if (castShadow) shadows.addShadowCaster(mesh);
      return mesh;
    };

    // Podłoga i sufit.
    addBox("floor", width, 0.12, depth, 0, -0.06, 0, floorMaterial, false, true);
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

    // Ściana tylna z otworem okiennym.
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

    // Prosta zabudowa wnęki okiennej (parapet + nadproże).
    addBox(
      "windowSill",
      windowWidth + 0.24,
      0.06,
      0.24,
      windowCenterX,
      windowSillY - 0.03,
      backInnerZ + 0.12,
      darkWoodMaterial,
      false,
      true,
    );

    // Zasłony.
    const curtainHeight = Math.min(windowHeight + 0.5, height - 0.12);
    const curtainCenterY = Math.min(
      windowSillY + windowHeight / 2,
      height - curtainHeight / 2 - 0.06,
    );
    addBox(
      "curtainLeft",
      0.24,
      curtainHeight,
      0.08,
      windowCenterX - windowWidth / 2 - 0.18,
      curtainCenterY,
      backInnerZ + 0.14,
      curtainMaterial,
      true,
      true,
    );
    addBox(
      "curtainRight",
      0.24,
      curtainHeight,
      0.08,
      windowCenterX + windowWidth / 2 + 0.18,
      curtainCenterY,
      backInnerZ + 0.14,
      curtainMaterial,
      true,
      true,
    );

    // Łóżko przy lewej ścianie.
    const bedX = leftX + 0.18 + style.bedLength / 2;
    const bedZ = backInnerZ + 1 + style.bedWidth / 2;
    const bedLeft = leftX + 0.18;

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
      addCylinder("lampBase", 0.05, 0.16, x, 0.47, z, metalMaterial);
      addCylinder("lampStem", 0.26, 0.035, x, 0.61, z, metalMaterial);

      const shade = MeshBuilder.CreateCylinder(
        "lampShade",
        {
          height: 0.22,
          diameterTop: 0.18,
          diameterBottom: 0.3,
          tessellation: 20,
        },
        scene,
      );
      shade.position.set(x, 0.8, z);
      shade.material = lampMaterial;
      glowLayer.addIncludedOnlyMesh(shade);
    };

    for (const z of [
      bedZ + style.bedWidth / 2 + 0.3,
      bedZ - style.bedWidth / 2 - 0.3,
    ]) {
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

    // Biurko przy prawej ścianie.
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

    // Krzesło.
    addBox(
      "chairSeat",
      0.5,
      0.08,
      0.5,
      deskX - 0.72,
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
      deskX - 0.94,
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
          deskX - 0.72 + offsetX,
          0.21,
          deskZ + offsetZ,
          metalMaterial,
        );
      }
    }

    // Telewizor na prawej ścianie.
    const tvWidth = room.features.some((feature) => feature.includes("65"))
      ? 1.3
      : room.features.some((feature) => feature.includes("55"))
        ? 1.15
        : 1;

    addBox(
      "tvFrame",
      0.08,
      0.78,
      tvWidth + 0.08,
      rightX - 0.05,
      1.75,
      deskZ,
      darkWoodMaterial,
      false,
      true,
    );
    const tvScreen = addBox(
      "tvScreen",
      0.03,
      0.68,
      tvWidth,
      rightX - 0.1,
      1.75,
      deskZ,
      screenMaterial,
      false,
      false,
    );
    glowLayer.addIncludedOnlyMesh(tvScreen);

    // Szafa przy przedniej ścianie.
    const wardrobeZ = frontZ - 0.85;
    const wardrobeDepthX = 0.58;
    const wardrobeWidthZ = room.category === "Apartament" ? 1.6 : 1.25;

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
    }

    // Rośliny.
    const addPlant = (x: number, z: number, scale = 1, baseY = 0) => {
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
        x,
        baseY + 0.5 * scale,
        z,
        plantMaterial,
      );
      addSphere(
        "plantLeafB",
        0.4 * scale,
        x + 0.06 * scale,
        baseY + 0.72 * scale,
        z - 0.04 * scale,
        plantMaterial,
      );
    };

    addPlant(deskX + 0.02, deskZ + deskWidthZ / 2 + 0.35, 0.6);
    addPlant(rightX - 0.55, frontZ - 1.4, 0.85);

    // Umiarkowane ograniczenie patrzenia w górę i w dół.
    engine.runRenderLoop(() => {
      camera.rotation.x = Math.min(1.15, Math.max(-1.15, camera.rotation.x));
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
        Przeciągnij, aby się rozejrzeć
        <span>Kamera w centrum pokoju · Wizualizacja poglądowa</span>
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

