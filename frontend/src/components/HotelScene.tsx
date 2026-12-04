import { useEffect, useRef, useState } from "react";
import {
  ArcRotateCamera,
  Color3,
  DirectionalLight,
  DynamicTexture,
  Engine,
  HemisphericLight,
  HighlightLayer,
  MeshBuilder,
  PointerEventTypes,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  TransformNode,
  Vector3,
} from "@babylonjs/core";
import type { Mesh } from "@babylonjs/core";
import { getRoomByWindowId } from "../data/rooms";
import type { Room } from "../data/rooms";
import type { BookRoom } from "../types";
import "./HotelScene.css";

interface Props {
  onBack: () => void;
  onBook: BookRoom;
  onViewRoom: (roomId: string) => void;
}

const HOVER_COLOR = new Color3(0.35, 0.72, 0.5);
const SELECTED_COLOR = new Color3(0.83, 0.69, 0.22);

function HotelScene({ onBack, onBook, onViewRoom }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clearSelectionRef = useRef<() => void>(() => {});
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new Engine(canvasRef.current, true);
    const scene = new Scene(engine);
    scene.clearColor = new Color3(0.96, 0.93, 0.86).toColor4();

    const camera = new ArcRotateCamera(
      "camera",
      Math.PI / 3.2,
      1.02,
      42,
      new Vector3(0, 3.4, 5),
      scene,
    );
    camera.attachControl(canvasRef.current, true);
    camera.upperBetaLimit = Math.PI / 2 - 0.05;
    camera.lowerBetaLimit = 0.3;
    camera.lowerRadiusLimit = 14;
    camera.upperRadiusLimit = 72;
    camera.wheelPrecision = 25;

    const ambientLight = new HemisphericLight(
      "ambientLight",
      new Vector3(0, 1, 0),
      scene,
    );
    ambientLight.intensity = 0.6;
    ambientLight.diffuse = new Color3(1, 0.97, 0.9);
    ambientLight.groundColor = new Color3(0.55, 0.5, 0.42);

    const sunLight = new DirectionalLight(
      "sunLight",
      new Vector3(-1, -2, -1),
      scene,
    );
    sunLight.intensity = 0.85;
    sunLight.diffuse = new Color3(1, 0.92, 0.75);
    sunLight.position = new Vector3(20, 30, -20);

    const shadows = new ShadowGenerator(1024, sunLight);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 32;
    shadows.darkness = 0.45;

    const groundMat = new StandardMaterial("groundMat", scene);
    groundMat.diffuseColor = new Color3(0.55, 0.62, 0.45);

    const wallMat = new StandardMaterial("wallMat", scene);
    wallMat.diffuseColor = new Color3(0.92, 0.89, 0.8);

    const glassMat = new StandardMaterial("glassMat", scene);
    glassMat.diffuseColor = new Color3(0.6, 0.75, 0.72);
    glassMat.emissiveColor = new Color3(0.25, 0.24, 0.2);

    const roofMat = new StandardMaterial("roofMat", scene);
    roofMat.diffuseColor = new Color3(0.45, 0.34, 0.25);

    const entranceMat = new StandardMaterial("entranceMat", scene);
    entranceMat.diffuseColor = new Color3(0.38, 0.32, 0.25);

    const pathMat = new StandardMaterial("pathMat", scene);
    pathMat.diffuseColor = new Color3(0.55, 0.5, 0.42);

    const treeMat = new StandardMaterial("treeMat", scene);
    treeMat.diffuseColor = new Color3(0.34, 0.55, 0.34);

    const trunkMat = new StandardMaterial("trunkMat", scene);
    trunkMat.diffuseColor = new Color3(0.4, 0.25, 0.15);

    const asphaltMat = new StandardMaterial("asphaltMat", scene);
    asphaltMat.diffuseColor = new Color3(0.24, 0.25, 0.27);
    asphaltMat.specularColor = new Color3(0.05, 0.05, 0.05);

    const drivewayMat = new StandardMaterial("drivewayMat", scene);
    drivewayMat.diffuseColor = new Color3(0.32, 0.32, 0.33);
    drivewayMat.specularColor = new Color3(0.05, 0.05, 0.05);

    const lineMat = new StandardMaterial("lineMat", scene);
    lineMat.diffuseColor = new Color3(0.93, 0.91, 0.84);
    lineMat.emissiveColor = new Color3(0.22, 0.21, 0.18);

    const sidewalkMat = new StandardMaterial("sidewalkMat", scene);
    sidewalkMat.diffuseColor = new Color3(0.8, 0.77, 0.7);

    const curbMat = new StandardMaterial("curbMat", scene);
    curbMat.diffuseColor = new Color3(0.68, 0.66, 0.6);

    const metalMat = new StandardMaterial("metalMat", scene);
    metalMat.diffuseColor = new Color3(0.29, 0.3, 0.32);
    metalMat.specularColor = new Color3(0.45, 0.45, 0.45);

    const lampGlowMat = new StandardMaterial("lampGlowMat", scene);
    lampGlowMat.diffuseColor = new Color3(0.4, 0.35, 0.25);
    lampGlowMat.emissiveColor = new Color3(1, 0.82, 0.5);

    const hedgeMat = new StandardMaterial("hedgeMat", scene);
    hedgeMat.diffuseColor = new Color3(0.24, 0.42, 0.25);

    const bedMat = new StandardMaterial("bedMat", scene);
    bedMat.diffuseColor = new Color3(0.55, 0.4, 0.26);

    const flowerRedMat = new StandardMaterial("flowerRedMat", scene);
    flowerRedMat.diffuseColor = new Color3(0.75, 0.26, 0.28);

    const flowerYellowMat = new StandardMaterial("flowerYellowMat", scene);
    flowerYellowMat.diffuseColor = new Color3(0.88, 0.74, 0.28);

    const carGlassMat = new StandardMaterial("carGlassMat", scene);
    carGlassMat.diffuseColor = new Color3(0.2, 0.26, 0.3);
    carGlassMat.specularColor = new Color3(0.6, 0.6, 0.6);

    const tireMat = new StandardMaterial("tireMat", scene);
    tireMat.diffuseColor = new Color3(0.08, 0.08, 0.09);

    const carColors = [
      new Color3(0.8, 0.24, 0.24),
      new Color3(0.28, 0.4, 0.68),
      new Color3(0.85, 0.85, 0.86),
      new Color3(0.3, 0.5, 0.4),
      new Color3(0.85, 0.72, 0.3),
      new Color3(0.35, 0.36, 0.4),
    ];

    const ground = MeshBuilder.CreateGround(
      "ground",
      { width: 90, height: 90, subdivisions: 2 },
      scene,
    );
    ground.material = groundMat;
    ground.receiveShadows = true;

    // Kondygnacje: parter (strefa wejściowa, bez okien pokoi) + piętra z pokojami.
    // Najtańsze pokoje (Standard) mają okna dopiero na wysokości pierwszego piętra.
    const rows = 3;
    const cols = 5;
    const groundFloorHeight = 3;
    const floorStep = 2;
    const firstRowY = groundFloorHeight + 1;
    const buildingHeight = firstRowY + (rows - 1) * floorStep + 1.3;

    const hotelMain = MeshBuilder.CreateBox(
      "hotelMain",
      { width: 12, height: buildingHeight, depth: 7 },
      scene,
    );
    hotelMain.position.y = buildingHeight / 2;
    hotelMain.material = wallMat;
    shadows.addShadowCaster(hotelMain);

    // Gzyms / parapet wieńczący elewację.
    const parapet = MeshBuilder.CreateBox(
      "parapet",
      { width: 12.5, height: 0.5, depth: 7.5 },
      scene,
    );
    parapet.position.y = buildingHeight - 0.15;
    parapet.material = sidewalkMat;
    shadows.addShadowCaster(parapet);

    const roof = MeshBuilder.CreateBox(
      "roof",
      { width: 12.4, height: 0.3, depth: 7.4 },
      scene,
    );
    roof.position.y = buildingHeight + 0.2;
    roof.material = roofMat;

    // Gzyms oddzielający parter od pierwszego piętra (tu zaczynają się okna pokoi).
    const floorBand = MeshBuilder.CreateBox(
      "floorBand",
      { width: 12.2, height: 0.18, depth: 7.2 },
      scene,
    );
    floorBand.position.y = groundFloorHeight;
    floorBand.material = sidewalkMat;
    shadows.addShadowCaster(floorBand);

    // Drzwi wejściowe: węższe, dwuskrzydłowe, przeszklone.
    const doorWidth = 2.2;
    const doorHeight = 2.05;
    const doorZ = 3.62;

    const doorFrameTop = MeshBuilder.CreateBox(
      "doorFrameTop",
      { width: doorWidth + 0.32, height: 0.16, depth: 0.18 },
      scene,
    );
    doorFrameTop.position.set(0, doorHeight + 0.08, doorZ);
    doorFrameTop.material = entranceMat;

    for (const side of [-1, 1]) {
      const jamb = MeshBuilder.CreateBox(
        `doorJamb_${side}`,
        { width: 0.16, height: doorHeight + 0.16, depth: 0.18 },
        scene,
      );
      jamb.position.set(
        side * (doorWidth / 2 + 0.08),
        (doorHeight + 0.16) / 2,
        doorZ,
      );
      jamb.material = entranceMat;

      const leafWidth = doorWidth / 2 - 0.04;
      const centerX = side * (doorWidth / 4);

      const leaf = MeshBuilder.CreateBox(
        `doorLeaf_${side}`,
        { width: leafWidth, height: doorHeight, depth: 0.08 },
        scene,
      );
      leaf.position.set(centerX, doorHeight / 2, doorZ);
      leaf.material = entranceMat;

      const leafGlass = MeshBuilder.CreateBox(
        `doorGlass_${side}`,
        { width: leafWidth - 0.22, height: doorHeight - 0.42, depth: 0.12 },
        scene,
      );
      leafGlass.position.set(centerX, doorHeight / 2 + 0.05, doorZ);
      leafGlass.material = glassMat;

      const handle = MeshBuilder.CreateCylinder(
        `doorHandle_${side}`,
        { height: 0.5, diameter: 0.05, tessellation: 12 },
        scene,
      );
      handle.position.set(side * 0.12, 1, doorZ + 0.12);
      handle.material = metalMat;
    }

    // Przeszklenia lobby na parterze (nieklikalne — to nie są okna pokoi).
    for (const side of [-1, 1]) {
      const lobbyGlass = MeshBuilder.CreateBox(
        `lobbyWindow_${side}`,
        { width: 2.4, height: 1.7, depth: 0.12 },
        scene,
      );
      lobbyGlass.position.set(side * 3.6, 1.5, 3.55);
      lobbyGlass.material = glassMat;

      const lobbyFrame = MeshBuilder.CreateBox(
        `lobbyFrame_${side}`,
        { width: 2.6, height: 1.9, depth: 0.06 },
        scene,
      );
      lobbyFrame.position.set(side * 3.6, 1.5, 3.5);
      lobbyFrame.material = entranceMat;
    }

    // Chodnik od drzwi do alejki.
    const walkway = MeshBuilder.CreateBox(
      "walkway",
      { width: 4.6, height: 0.06, depth: 7 },
      scene,
    );
    walkway.position.set(0, 0.08, 4.1);
    walkway.material = pathMat;

    // (Zadaszenie nad wejściem usunięte — zasłaniało okna przy klikaniu.)

    // Napis z nazwą hotelu nad wejściem.
    const signTexture = new DynamicTexture(
      "signTexture",
      { width: 512, height: 128 },
      scene,
      true,
    );
    const signContext = signTexture.getContext();
    signContext.fillStyle = "#2f2a22";
    signContext.fillRect(0, 0, 512, 128);
    signContext.strokeStyle = "#c9a646";
    signContext.lineWidth = 6;
    signContext.strokeRect(6, 6, 500, 116);
    signContext.fillStyle = "#ecd9a6";
    signContext.font = "700 60px Arial";
    const signLabel = "AGAT HOTEL";
    signContext.fillText(
      signLabel,
      256 - signContext.measureText(signLabel).width / 2,
      82,
    );
    signTexture.update();
    // Ściana +Z sześcianu ma odwrócone obie osie UV — obracamy tekst o 180°.
    signTexture.uScale = -1;
    signTexture.uOffset = 1;
    signTexture.vScale = -1;
    signTexture.vOffset = 1;

    const signMat = new StandardMaterial("signMat", scene);
    signMat.diffuseTexture = signTexture;
    signMat.emissiveTexture = signTexture;
    signMat.specularColor = new Color3(0, 0, 0);

    const sign = MeshBuilder.CreateBox(
      "sign",
      { width: 3.2, height: 0.8, depth: 0.12 },
      scene,
    );
    sign.position.set(0, 2.5, 3.56);
    sign.material = signMat;

    const windowMeshes = new Map<string, Mesh>();

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r === 0 && c === 2) continue;

        const xPos = -4.4 + c * 2.2;
        const yPos = firstRowY + r * floorStep;

        const windowMesh = MeshBuilder.CreateBox(
          `window_${r}_${c}`,
          { width: 1.1, height: 1.25, depth: 0.12 },
          scene,
        );
        windowMesh.position.set(xPos, yPos, 3.55);
        windowMesh.material = glassMat;
        windowMeshes.set(windowMesh.name, windowMesh);

        // Rama i parapet okna.
        const frame = MeshBuilder.CreateBox(
          `windowFrame_${r}_${c}`,
          { width: 1.3, height: 1.44, depth: 0.06 },
          scene,
        );
        frame.position.set(xPos, yPos, 3.5);
        frame.material = sidewalkMat;

        const sill = MeshBuilder.CreateBox(
          `windowSill_${r}_${c}`,
          { width: 1.46, height: 0.1, depth: 0.34 },
          scene,
        );
        sill.position.set(xPos, yPos - 0.76, 3.64);
        sill.material = sidewalkMat;
      }
    }

    // Okna na elewacjach bocznych.
    for (const side of [-1, 1]) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 3; c++) {
          const sideWindow = MeshBuilder.CreateBox(
            `sideWindow_${side}_${r}_${c}`,
            { width: 0.12, height: 1.25, depth: 1.1 },
            scene,
          );
          sideWindow.position.set(side * 6, firstRowY + r * floorStep, -2.2 + c * 2.2);
          sideWindow.material = glassMat;
        }
      }
    }

    // --- Otoczenie hotelu: plac, podjazd, droga, parking ---

    // Plac przed wejściem.
    const plaza = MeshBuilder.CreateBox(
      "plaza",
      { width: 20, height: 0.08, depth: 6 },
      scene,
    );
    plaza.position.set(0, 0.02, 6.5);
    plaza.material = sidewalkMat;

    // Krawężniki placu (z przerwą na podjazd).
    for (const side of [-1, 1]) {
      const frontCurb = MeshBuilder.CreateBox(
        `plazaCurbFront_${side}`,
        { width: 7, height: 0.18, depth: 0.28 },
        scene,
      );
      frontCurb.position.set(side * 6.5, 0.09, 9.5);
      frontCurb.material = curbMat;

      const sideCurb = MeshBuilder.CreateBox(
        `plazaCurbSide_${side}`,
        { width: 0.28, height: 0.18, depth: 6 },
        scene,
      );
      sideCurb.position.set(side * 10, 0.09, 6.5);
      sideCurb.material = curbMat;

      // Żywopłot wzdłuż placu.
      const hedge = MeshBuilder.CreateBox(
        `hedge_${side}`,
        { width: 1, height: 0.9, depth: 6 },
        scene,
      );
      hedge.position.set(side * 11, 0.45, 6.5);
      hedge.material = hedgeMat;
      shadows.addShadowCaster(hedge);
    }

    // Podjazd od drogi do placu.
    const driveway = MeshBuilder.CreateBox(
      "driveway",
      { width: 6, height: 0.06, depth: 16 },
      scene,
    );
    driveway.position.set(0, 0.015, 17);
    driveway.material = drivewayMat;

    // Droga publiczna w poprzek.
    const road = MeshBuilder.CreateBox(
      "road",
      { width: 90, height: 0.06, depth: 6 },
      scene,
    );
    road.position.set(0, 0.012, 27.2);
    road.material = asphaltMat;

    // Linia przerywana na środku drogi.
    for (let x = -40; x <= 40; x += 5) {
      const dash = MeshBuilder.CreateBox(
        `roadDash_${x}`,
        { width: 2.4, height: 0.02, depth: 0.18 },
        scene,
      );
      dash.position.set(x, 0.055, 27.2);
      dash.material = lineMat;
    }

    // Parking po prawej stronie podjazdu.
    const parking = MeshBuilder.CreateBox(
      "parking",
      { width: 9, height: 0.06, depth: 12 },
      scene,
    );
    parking.position.set(8, 0.015, 15);
    parking.material = drivewayMat;

    const createCar = (
      x: number,
      z: number,
      rotationY: number,
      color: Color3,
    ) => {
      const carMat = new StandardMaterial(`carMat_${x}_${z}`, scene);
      carMat.diffuseColor = color;
      carMat.specularColor = new Color3(0.4, 0.4, 0.4);

      const root = new TransformNode(`car_${x}_${z}`, scene);
      root.position.set(x, 0, z);
      root.rotation.y = rotationY;

      const body = MeshBuilder.CreateBox(
        "carBody",
        { width: 1.9, height: 0.55, depth: 4.1 },
        scene,
      );
      body.position.y = 0.6;
      body.material = carMat;
      body.parent = root;
      shadows.addShadowCaster(body);

      const cabin = MeshBuilder.CreateBox(
        "carCabin",
        { width: 1.7, height: 0.55, depth: 2.1 },
        scene,
      );
      cabin.position.set(0, 1.05, -0.15);
      cabin.material = carGlassMat;
      cabin.parent = root;
      shadows.addShadowCaster(cabin);

      for (const wx of [-0.82, 0.82]) {
        for (const wz of [-1.3, 1.3]) {
          const wheel = MeshBuilder.CreateCylinder(
            "wheel",
            { height: 0.3, diameter: 0.62, tessellation: 16 },
            scene,
          );
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(wx, 0.31, wz);
          wheel.material = tireMat;
          wheel.parent = root;
        }
      }
    };

    // Miejsca postojowe i samochody.
    for (let i = 0; i < 4; i++) {
      const bayLine = MeshBuilder.CreateBox(
        `parkingLine_${i}`,
        { width: 5, height: 0.02, depth: 0.14 },
        scene,
      );
      bayLine.position.set(6, 0.06, 9.65 + i * 2.7);
      bayLine.material = lineMat;

      createCar(6, 11 + i * 2.7, Math.PI / 2, carColors[i % carColors.length]);
    }
    const lastBayLine = MeshBuilder.CreateBox(
      "parkingLine_last",
      { width: 5, height: 0.02, depth: 0.14 },
      scene,
    );
    lastBayLine.position.set(6, 0.06, 9.65 + 4 * 2.7);
    lastBayLine.material = lineMat;

    // Latarnie wzdłuż podjazdu i drogi.
    const createLamp = (x: number, z: number) => {
      const pole = MeshBuilder.CreateCylinder(
        "lampPole",
        { height: 4.2, diameter: 0.16, tessellation: 12 },
        scene,
      );
      pole.position.set(x, 2.1, z);
      pole.material = metalMat;
      shadows.addShadowCaster(pole);

      const head = MeshBuilder.CreateSphere(
        "lampHead",
        { diameter: 0.55 },
        scene,
      );
      head.position.set(x, 4.35, z);
      head.material = lampGlowMat;
    };

    createLamp(-4.5, 12);
    createLamp(-4.5, 18);
    createLamp(-4.5, 24);
    createLamp(14, 9);
    createLamp(-14, 31);
    createLamp(14, 31);

    // Rabaty kwiatowe przy wejściu.
    for (const side of [-1, 1]) {
      const bed = MeshBuilder.CreateBox(
        `flowerBed_${side}`,
        { width: 4, height: 0.3, depth: 1.6 },
        scene,
      );
      bed.position.set(side * 6.5, 0.15, 5.4);
      bed.material = bedMat;
      shadows.addShadowCaster(bed);

      for (let f = 0; f < 5; f++) {
        const flower = MeshBuilder.CreateSphere(
          `flower_${side}_${f}`,
          { diameter: 0.42 },
          scene,
        );
        flower.position.set(
          side * 6.5 + (-1.6 + f * 0.8),
          0.42,
          5.4 + (f % 2 === 0 ? -0.3 : 0.3),
        );
        flower.material = f % 2 === 0 ? flowerRedMat : flowerYellowMat;
      }
    }

    // Drzewa.
    const createTree = (x: number, z: number, scale = 1) => {
      const trunk = MeshBuilder.CreateCylinder(
        `trunk_${x}_${z}`,
        { height: 1.6 * scale, diameter: 0.3 * scale, tessellation: 12 },
        scene,
      );
      trunk.position.set(x, 0.8 * scale, z);
      trunk.material = trunkMat;
      shadows.addShadowCaster(trunk);

      const foliage = MeshBuilder.CreateSphere(
        `foliage_${x}_${z}`,
        { diameter: 2.2 * scale, segments: 12 },
        scene,
      );
      foliage.position.set(x, 2.3 * scale, z);
      foliage.material = treeMat;
      shadows.addShadowCaster(foliage);
    };

    createTree(-15, 11, 1.1);
    createTree(-19, 1, 1);
    createTree(-15, -10, 1.15);
    createTree(15, -6, 1.1);
    createTree(20, 3, 1);
    createTree(13, -13, 1.15);
    createTree(-8, -13, 1);
    createTree(8, -14, 1.05);
    createTree(0, -15, 1.1);

    const highlightLayer = new HighlightLayer("roomHighlight", scene);
    highlightLayer.innerGlow = false;
    highlightLayer.outerGlow = true;
    highlightLayer.blurHorizontalSize = 1.2;
    highlightLayer.blurVerticalSize = 1.2;

    let hoveredMesh: Mesh | null = null;
    let selectedMesh: Mesh | null = null;
    let cameraTarget: Vector3 | null = null;
    let cameraRadius = camera.radius;
    let cameraBeta = camera.beta;

    const updateHighlights = () => {
      highlightLayer.removeAllMeshes();

      if (selectedMesh) {
        highlightLayer.addMesh(selectedMesh, SELECTED_COLOR);
      }

      if (hoveredMesh && hoveredMesh !== selectedMesh) {
        highlightLayer.addMesh(hoveredMesh, HOVER_COLOR);
      }
    };

    const pickRoom = () => {
      const pick = scene.pick(
        scene.pointerX,
        scene.pointerY,
        (mesh) => mesh.name.startsWith("window_"),
      );
      const pickedName = pick?.pickedMesh?.name;
      if (!pickedName) return null;

      const room = getRoomByWindowId(pickedName);
      const mesh = windowMeshes.get(pickedName) ?? null;
      if (!room || !mesh) return null;

      return { room, mesh };
    };

    const focusCamera = (mesh: Mesh) => {
      cameraTarget = mesh.position.clone();
      cameraRadius = 13;
      cameraBeta = Math.PI / 2.9;
    };

    clearSelectionRef.current = () => {
      selectedMesh = null;
      updateHighlights();
    };

    const pointerObserver = scene.onPointerObservable.add((pointerInfo) => {
      if (pointerInfo.type === PointerEventTypes.POINTERMOVE) {
        const result = pickRoom();
        const nextHovered = result?.mesh ?? null;

        if (nextHovered !== hoveredMesh) {
          hoveredMesh = nextHovered;
          updateHighlights();
        }

        if (canvasRef.current) {
          canvasRef.current.style.cursor = result ? "pointer" : "";
        }
      }

      if (pointerInfo.type === PointerEventTypes.POINTERTAP) {
        const result = pickRoom();
        if (!result) return;

        selectedMesh = result.mesh;
        setSelectedRoom(result.room);
        focusCamera(result.mesh);
        updateHighlights();
      }
    });

    const renderObserver = scene.onBeforeRenderObservable.add(() => {
      if (!cameraTarget) return;

      const deltaFactor = 1 - Math.pow(0.001, engine.getDeltaTime() / 1000);
      camera.target = Vector3.Lerp(camera.target, cameraTarget, deltaFactor);
      camera.radius += (cameraRadius - camera.radius) * deltaFactor;
      camera.beta += (cameraBeta - camera.beta) * deltaFactor;

      const reachedTarget = Vector3.Distance(camera.target, cameraTarget) < 0.05;
      const reachedRadius = Math.abs(camera.radius - cameraRadius) < 0.1;

      if (reachedTarget && reachedRadius) {
        camera.target = cameraTarget;
        camera.radius = cameraRadius;
        camera.beta = cameraBeta;
        cameraTarget = null;
      }
    });

    engine.runRenderLoop(() => {
      scene.render();
    });

    const handleResize = () => {
      engine.resize();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      scene.onPointerObservable.remove(pointerObserver);
      scene.onBeforeRenderObservable.remove(renderObserver);
      clearSelectionRef.current = () => {};
      highlightLayer.dispose();
      scene.dispose();
      engine.dispose();
    };
  }, []);

  const handleClosePanel = () => {
    setSelectedRoom(null);
    clearSelectionRef.current();
  };

  return (
    <div className="hotel-view">
      <button type="button" className="hotel-back" onClick={onBack}>
        ← Wróć do serwisu
      </button>

      <p className="hotel-hint">
        Kliknij okno, aby zobaczyć szczegóły pokoju
        <span>Przeciągnij, aby obrócić · Scroll, aby przybliżyć</span>
      </p>

      <canvas ref={canvasRef} className="hotel-canvas" />

      {selectedRoom && (
        <aside
          className="hotel-panel"
          aria-label={`Szczegóły pokoju ${selectedRoom.name}`}
        >
          <div className="hotel-panel__header">
            <div>
              <p className="eyebrow">{selectedRoom.category}</p>
              <h2 className="hotel-panel__title">{selectedRoom.name}</h2>
            </div>
            <button
              type="button"
              className="hotel-panel__close"
              onClick={handleClosePanel}
              aria-label="Zamknij panel pokoju"
            >
              ×
            </button>
          </div>

          <span
            className={`badge ${selectedRoom.available ? "badge--available" : "badge--unavailable"}`}
          >
            {selectedRoom.available ? "Dostępny" : "Zajęty"}
          </span>

          <p className="hotel-panel__description">{selectedRoom.description}</p>

          <dl className="hotel-panel__meta">
            <div>
              <dt>Cena</dt>
              <dd>{selectedRoom.price} zł / noc</dd>
            </div>
            <div>
              <dt>Pojemność</dt>
              <dd>{selectedRoom.capacity} os.</dd>
            </div>
            <div>
              <dt>Powierzchnia</dt>
              <dd>{selectedRoom.size} m²</dd>
            </div>
          </dl>

          <ul className="hotel-panel__features">
            {selectedRoom.features.slice(0, 4).map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>

          <div className="hotel-panel__actions">
            <button
              type="button"
              className="btn btn--primary hotel-panel__book"
              onClick={() => onViewRoom(selectedRoom.id)}
            >
              Obejrzyj pokój w 3D
            </button>
            <button
              type="button"
              className="btn btn--ghost hotel-panel__book"
              disabled={!selectedRoom.available}
              onClick={() => onBook(selectedRoom.id)}
            >
              {selectedRoom.available
                ? "Zarezerwuj ten pokój"
                : "Pokój niedostępny"}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

export default HotelScene;
