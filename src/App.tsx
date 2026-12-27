import { Canvas } from "@react-three/fiber"
import "./App.css"
import * as THREE from "three/webgpu"

import { KeyboardControls, Stats } from "@react-three/drei"
import { UIScreenProvider } from "./components/UIScreenContext"
import { extend } from "@react-three/fiber"
import { MeshStandardNodeMaterial, } from "three/webgpu"
import { Suspense, useEffect } from "react"
import { useGameStore } from "./classes/LEVELS/GameStore"
import { Leva } from 'leva';
import { PlayerProvider } from "./classes/Player/PlayerContext"
import AspectRatioCanvas from "./components/AspectRationCanvas"
import { LoadingScreen } from "./components/LoadingScreen"
import { UI_Panel } from "./classes/UI_Panels/UI_Panel"
import { Badge } from "react-bootstrap"
import { RPG_MapLevel } from "./classes/LEVELS/RPG_MapLevel/RPG_MapLevel"
import { RoomLayer } from "./classes/LEVELS/RPG_RoomLevel/RPG_RoomLevel"

extend({ MeshStandardNodeMaterial })

export const inputMap = [
  { name: "forward", keys: ["ArrowUp", "w", "W", "Ц", "ц"] },
  { name: "backward", keys: ["ArrowDown", "s", "S", "Ы", "ы"] },
  { name: "left", keys: ["ArrowLeft", "a", "A", "Ф", "ф"] },
  { name: "right", keys: ["ArrowRight", "d", "D", "В", "в"] },
  { name: "E", keys: ["E", "e", "У", "у"] },
  { name: "jump", keys: ["Space"] },
  { name: "shift", keys: ["Shift"] },
  { name: "pause", keys: ["Backspace"] },  
]

const App = () => {

  const { loading, level, spawn, track, locationId, setLocationId, pickLevel, onLoaded } = useGameStore()

  return (
    <>

      <UIScreenProvider>
        <AspectRatioCanvas aspectRatio="235/100">
          <Leva collapsed theme={{
            sizes: {
              rootWidth: '500px',
            },
          }} />

          <Canvas
            camera={{ fov: 50, aspect: 2.35, position: [0, 0, 0] }}

            gl={async (props) => {
              const renderer = new THREE.WebGPURenderer({
                ...props,
                antialias: false,
              } as any)

              renderer.setPixelRatio(1)             
              await renderer.init()

              return renderer
            }}
            style={{ background: "black" }}
          >
            <Stats />

            <PlayerProvider>
              <KeyboardControls map={inputMap} >

                <UI_Panel >
                  <h2><Badge bg="secondary">Level Select</Badge></h2>
                  <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(27)}>Level 27: RPG_Map_Level</button>
                  <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(28)}>Level 28: RPG_Room_Level</button>
                </UI_Panel>

                {/** LEVELS */}
                <RPG_MapLevel active={level === 27} spawn={spawn} track={track} onNearby={setLocationId} />
                <Suspense fallback={null}>
                  <RoomLayer active={level === 28} />
                  <EverythingIsLoaded key={level} onLoaded={onLoaded} />
                </Suspense>

              </KeyboardControls>
            </PlayerProvider>


          </Canvas>
        </AspectRatioCanvas>
      </UIScreenProvider>

      {!loading && (level === 28 || locationId !== null) && (
        <div style={{
          position: "fixed", left: "50%", bottom: "12%", transform: "translateX(-50%)",
          background: "#101922eb", color: "white", border: "1px solid #ffdc8599",
          borderRadius: 10, padding: "8px 16px", pointerEvents: "none", zIndex: 20,
        }}>
          {locationId !== null && <span style={{ color: "#ffdc85" }}>Локация {locationId} · </span>}
          <kbd>R</kbd> {level === 27 ? "Войти" : "Вернуться на карту"}
        </div>
      )}
      <LoadingScreen loading={loading} />

    </>
  )
}

export function EverythingIsLoaded({ onLoaded }: { onLoaded: () => void }) {
  useEffect(() => { onLoaded(); }, [onLoaded]);
  return null;
}

export default App;
