"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Canvas,
  useFrame,
  useLoader,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { Mesh, Vector3, type PerspectiveCamera } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Pin } from "@/lib/form";
import type { Category } from "@/lib/labels";

const MODEL = "/maison.glb";
/** The model has no roof: it is meant to be seen from above. */
const VIEW = { x: 0.5, y: 0.9, z: 0.8 };
const CENTER = new Vector3(0, 0.5, 0);
const PIN_HEIGHT = 0.9;

/** Fixed colours: the pins sit on the house, not on the page background. */
const PIN_COLOR: Record<Category, string> = {
  leak: "#1b62b3",
  safety: "#c22f1c",
  works: "#a86e00",
  other: "#56645b",
};

const withMeshopt = (loader: GLTFLoader) => {
  loader.setMeshoptDecoder(MeshoptDecoder);
};

// Starts the download without waiting for the canvas to be measured.
useLoader.preload(GLTFLoader, MODEL, withMeshopt);

export type HousePin = Pin & {
  id: number;
  title: string;
  category: Category;
  done: boolean;
};

type SceneProps = {
  pins: HousePin[];
  selectedId: number | null;
  placing: boolean;
  onSelect: (id: number) => void;
  onPlace: (pin: Pin) => void;
};

export default function HouseScene({
  pins,
  selectedId,
  placing,
  onSelect,
  onPlace,
}: SceneProps) {
  const [ready, setReady] = useState(false);
  const markers = useRef(new Map<number, HTMLButtonElement>());

  return (
    <>
      <Canvas
        frameloop="demand"
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ fov: 35, near: 0.5, far: 120 }}
        aria-label="Maquette 3D de la maison"
        fallback={
          <p className="p-6">
            Ce navigateur n&apos;affiche pas la 3D. La liste des travaux reste
            disponible à côté.
          </p>
        }
      >
        <hemisphereLight args={["#ffffff", "#9aa58f", 2.2]} />
        <directionalLight
          position={[9, 16, 6]}
          intensity={2.4}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
        >
          <orthographicCamera
            attach="shadow-camera"
            args={[-12, 12, 12, -12, 1, 40]}
          />
        </directionalLight>
        <FitHouse />
        <Controls />
        <Suspense fallback={null}>
          <House
            placing={placing}
            onPlace={onPlace}
            onReady={() => setReady(true)}
          />
        </Suspense>
        <FollowPins pins={pins} markers={markers} />
      </Canvas>

      {!ready && (
        <p
          role="status"
          className="absolute inset-0 grid place-items-center font-semibold"
        >
          La maison arrive…
        </p>
      )}

      {/* Real buttons above the canvas, moved by FollowPins. */}
      <div
        hidden={!ready}
        className={`pointer-events-none absolute inset-0 overflow-hidden ${placing ? "opacity-45" : ""}`}
      >
        {pins.map((pin) => (
          <button
            key={pin.id}
            ref={(element) => {
              if (element) markers.current.set(pin.id, element);
              else markers.current.delete(pin.id);
            }}
            aria-label={pin.done ? `${pin.title} (fait)` : pin.title}
            aria-pressed={pin.id === selectedId}
            disabled={placing}
            onClick={() => onSelect(pin.id)}
            className="group absolute top-0 left-0 -mt-5.5 -ml-5.5 grid size-11 place-items-center enabled:pointer-events-auto hover:z-20 focus-visible:z-20 aria-pressed:z-10"
          >
            <span
              className="grid size-6 place-items-center rounded-full border-2 border-white text-xs font-bold text-white shadow-md transition-transform group-hover:scale-125 group-aria-pressed:scale-150 motion-reduce:transition-none"
              style={{ background: pin.done ? "#2f8a5b" : PIN_COLOR[pin.category] }}
            >
              {pin.done && "✓"}
            </span>
            <span className="pointer-events-none absolute top-full left-1/2 hidden w-max max-w-48 -translate-x-1/2 rounded-md bg-surface px-2 py-1 text-sm font-semibold text-ink shadow-md group-hover:block group-focus-visible:block group-aria-pressed:block">
              {pin.title}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Keeps each button over its point of the house. */
function FollowPins({
  pins,
  markers,
}: {
  pins: HousePin[];
  markers: React.RefObject<Map<number, HTMLButtonElement>>;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const [point] = useState(() => new Vector3());

  useEffect(() => invalidate(), [pins, invalidate]);

  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    for (const pin of pins) {
      const marker = markers.current.get(pin.id);
      if (!marker) continue;
      point.set(pin.x, pin.y, pin.z).project(camera);
      const left = ((point.x + 1) / 2) * size.width;
      const top = ((1 - point.y) / 2) * size.height;
      marker.style.transform = `translate(${left}px, ${top}px)`;
    }
  });

  return null;
}

function Controls() {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(CENTER);
    controls.enablePan = false;
    controls.minDistance = 6;
    controls.maxDistance = 60;
    controls.maxPolarAngle = Math.PI / 2.5;
    const redraw = () => invalidate();
    controls.addEventListener("change", redraw);
    controls.update();
    return () => controls.dispose();
  }, [camera, canvas, invalidate]);

  return null;
}

/** Backs the camera off on narrow screens so the whole house stays visible. */
function FitHouse() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const aspect = useThree((state) => state.size.width / state.size.height);
  const invalidate = useThree((state) => state.invalidate);
  const fitted = useRef(false);

  useLayoutEffect(() => {
    if (fitted.current || !Number.isFinite(aspect)) return;
    fitted.current = true;
    const distance = 17.5 / Math.min(1, aspect / 1.5);
    camera.position.set(
      VIEW.x * distance,
      VIEW.y * distance,
      VIEW.z * distance,
    );
    invalidate();
  }, [camera, aspect, invalidate]);

  return null;
}

function House({
  placing,
  onPlace,
  onReady,
}: Pick<SceneProps, "placing" | "onPlace"> & { onReady: () => void }) {
  const { scene } = useLoader(GLTFLoader, MODEL, withMeshopt);

  useLayoutEffect(() => {
    scene.traverse((object) => {
      if (object instanceof Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    onReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per model
  }, [scene]);

  const place = (event: ThreeEvent<MouseEvent>) => {
    // A drag that turns the house also ends with a click.
    if (!placing || event.delta > 6) return;
    event.stopPropagation();
    const round = (value: number) => Math.round(value * 100) / 100;
    onPlace({
      x: round(event.point.x),
      y: round(event.point.y + PIN_HEIGHT),
      z: round(event.point.z),
    });
  };

  return <primitive object={scene} onClick={place} />;
}
