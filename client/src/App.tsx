import { Canvas } from "@react-three/fiber"
import "./App.css"
import * as THREE from "three/webgpu"

import { KeyboardControls, Sphere, Stats } from "@react-three/drei"
import { Player } from "./classes/Player/Player"
import { Pixelated } from "./components/Pixelated"
import { UIScreenProvider } from "./components/UIScreenContext"
import { TaskSelectorPawn } from "./classes/GamplayPlugins/FPS/Components/TaskSelector"
import { AuroraBackground, SimpleBackground } from "./classes/shaders/Aurora"
import { TestSDF } from "./classes/shaders/Raymarcher"


import { extend } from "@react-three/fiber"
import { MeshStandardNodeMaterial, } from "three/webgpu"
import { TestTslShader } from "./classes/shaders/SimpleTslGrid"
import { TerrainMossUI, TerrainPlane } from "./classes/Terrain/Terrain"


//import { Physics } from "@react-three/rapier";
import { useCallback, useEffect, useState } from "react"
import { TerrainProvider } from "./classes/Terrain/TerrainProvider"
import { GroundClamp, GroundClampSimple, Jump, MoveByVel } from "./classes/Player/PlayerPhysics"
import { ParentWorldPositionConstraint } from "./classes/ParentConstraints/ParentWorldPositionConstraint"
import { MouseLockProvider } from "./classes/Player/MouseLock"
import { WebGPUPostProcessingProvider } from "./classes/PostProcessing/PostProcessingContext"

import { Leva, useControls } from 'leva';
import { SnowSpritesUI } from "./classes/Terrain/SnowSprites"
import { PlayerProvider } from "./classes/Player/PlayerContext"
import { RaycastOnClick } from "./classes/Player/RaycastOnClick"
import { PP_FogPass } from "./classes/PostProcessing/Effects/PP_FogPass"
import { PP_PixelHighlights } from "./classes/PostProcessing/Effects/PP_PixelatedPass"
import { CameraUniformsProvider } from "./classes/PostProcessing/cameraUniformsContext"

import { GrassScatter, InteractiveBoxesScatter, TopDownGrassScatter } from "./classes/Terrain/ScatterAPI/Scatter/TransformsProvides"
import { PinesScatter } from "./classes/Terrain/ScatterAPI/Scatter/Presets"
import { PP_LUT } from "./classes/PostProcessing/Effects/PP_3DLUTPass"
import { PP_ColorGrading } from "./classes/PostProcessing/Effects/PP_ColorGrading"
import { PP_Sharpen } from "./classes/PostProcessing/Effects/PP_Sharpen"
import { PP_DoF, PP_Scanline, PP_Vignette } from "./classes/PostProcessing/Effects/PP_Dof"
import AspectRatioCanvas from "./components/AspectRationCanvas"
import { LoadingScreen } from "./components/LoadingScreen"
import { Pause } from "./classes/Player/Pause"
import { UI_Panel } from "./classes/UI_Panels/UI_Panel"
import { Badge } from "react-bootstrap"
import { PP_PalDither } from "./classes/PostProcessing/Effects/PP_PalDither"
import { PP_Kuwahara } from "./classes/PostProcessing/Effects/Kuwahara/PP_SimpleKuwahara"
import { PP_Xdog } from "./classes/PostProcessing/Effects/Kuwahara/PP_XDog"
import { PP_GlowFieldDepth } from "./classes/PostProcessing/Effects/Volumetric/PP_GlowField"
import { MultiplayerTestLevel } from "./classes/LEVELS/Multiplayer/Multiplayer"
import { ImmortalLeva, KnightLevel } from "./classes/LEVELS/Assets/Characters/Knight"
import { SatinLevel } from "./classes/Effects/SimulationGrids/SatinFlow"
import { DryIceLevel } from "./classes/Effects/SimulationGrids/DryIce"
import { DynamicWaterSystemToggle } from "./classes/Effects/SimulationGrids/Water"
import { VatCrowds_Level } from "./classes/GamplayPlugins/VatCrowds/VatCrowds_Level"
import { VatCrowds_LevelGame } from "./classes/GamplayPlugins/VatCrowds/VatCrowds_LevelGame"
import { BrickHallsLevel, CityLevel, CubeCorridorLevel, CubeLevel, DungeonInstancedLevel, InnerNestLevel, JapanLevel, LabrinthLevel, LightmapLevel, MiningCavesLevel, NestLevel, RootsLevel, TextureDungeonLevel, VillaLevel} from "./classes/LEVELS/3D_WalkerLevel/3D_WalkerLevel"
import { TiledGrid2dTestLevel } from "./classes/LEVELS/2dTiledGridDundeons/2dTiledGrid_TestLevel"
import { RPG_MapLevel } from "./classes/LEVELS/RPG_MapLevel/RPG_MapLevel"
import { RPG_RoomLevel } from "./classes/LEVELS/RPG_MapLevel/RPG_RoomLevel"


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
  const isDebug = import.meta.env.DEV;

  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState(isDebug ? 28 : 27)

  const pickLevel = useCallback((level: number) => {
    setLoading(true)
    setLevel(-1)
    setTimeout(() => setLevel(level), 0)
  }, [])

  return (
    <>

      <UIScreenProvider>
        <AspectRatioCanvas aspectRatio="235/100">
          {true && <Leva collapsed theme={{
            sizes: {
              rootWidth: '500px',
            },
          }} />}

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
            key={level}
            //shadows={{ type: THREE.BasicShadowMap }}
            
          >
            <Stats />

            <PlayerProvider>
              <MouseLockProvider>
                <KeyboardControls map={inputMap} >

                  <UI_Panel >
                    <h2><Badge bg="secondary">Level Select</Badge></h2>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(0)}>Level 1: The Woods</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(1)}>Level 2: Cloth Flow</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(2)}>Level 3: Smoke Test</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(3)}>Level 4: Retro Pal Dither Forest </button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(4)}>Level 4: Ortho Forest </button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(5)}>Level 5: Painterly Forest </button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(6)}>Level 6: Comix Zone </button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(7)}>Level 7: GlowField </button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(9)}>Level 9: Pixel Knight </button>                    
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(10)}>Level 10: Horde Mode </button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(11)}>Level 11: Horde Mode Game</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(12)}>Level 12: BrickHalls</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(13)}>Level 13: Dojo</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(14)}>Level 14: Nest</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(15)}>Level 15: Inner Nest</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(16)}>Level 16: CUbe</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(17)}>Level 17: CUbe Corridors</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(18)}>Level 18: City</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(19)}>Level 19: Lightmap</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(20)}>Level 20: Roots</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(21)}>Level 21: MineCaves</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(22)}>Level 22: DungeonInstanced</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(23)}>Level 23: Villa</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(24)}>Level 24: TexDungeon</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(25)}>Level 25: Labrinth</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(26)}>Level 26: GridDungeon</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(27)}>Level 27: RPG_Map_Level</button>
                    <button className="btn btn-primary  btn-sm" onClick={() => pickLevel(28)}>Level 28: RPG_Room_Level</button>
                  </UI_Panel>

                  {/** LEVELS */}
                  {level == 0 && <ForestLevel />}
                  {level == 1 && <SatinLevel />}
                  {level == 2 && <DryIceLevel />}
                  {level == 3 && <PalDitherForest />}
                  {level == 4 && <OrthoForest />}
                  {level == 5 && <KuwaharaForest />}
                  {level == 6 && <XDogForest />}
                  {level == 7 && <GlowSwirl />}
                  {level == 8 && <MultiplayerTestLevel />}
                  {level == 9 && <KnightLevel />}
                  {level == 10 && <VatCrowds_Level />}
                  {level == 11 && <VatCrowds_LevelGame />}
                  {level == 12 && <BrickHallsLevel />}
                  {level == 13 && <JapanLevel />}
                  {level == 14 && <NestLevel />}
                  {level == 15 && <InnerNestLevel />}
                  {level == 16 && <CubeLevel />}
                  {level == 17 && <CubeCorridorLevel />}
                  {level == 18 && <CityLevel />}
                  {level == 19 && <LightmapLevel />}
                  {level == 20 && <RootsLevel />}
                  {level == 21 && <MiningCavesLevel />}
                  {level == 22 && <DungeonInstancedLevel />}
                  {level == 23 && <VillaLevel />}
                  {level == 24 && <TextureDungeonLevel />}
                  {level == 25 && <LabrinthLevel />}
                  {level == 26 && <TiledGrid2dTestLevel />}
                  {level == 27 && <RPG_MapLevel />}
                  {level == 28 && <RPG_RoomLevel />}

                </KeyboardControls>
              </MouseLockProvider>
            </PlayerProvider>


            {level != -1 && <EverythingIsLoaded onLoaded={() => { setLoading(false) }} />}

          </Canvas>
        </AspectRatioCanvas>
      </UIScreenProvider>

      <LoadingScreen loading={loading} />


    </>
  )
}

export function EverythingIsLoaded({ onLoaded }: { onLoaded: () => void }) {
  useEffect(() => { onLoaded(); }, [onLoaded]);
  return null;
}



export function ForestLevel() {

  const controlls = useControls("Lights", {
    ambient_intensity: { value: 0.5, min: 0, max: 5 },
    directional_intensity: { value: 0.6, min: 0, max: 3 },
    directional_angle: { value: { x: 0, y: 0, z: 0 } },
  }, { collapsed: true });

  return <>
    {1 &&
      <CameraUniformsProvider>
        <WebGPUPostProcessingProvider >
          <PP_PixelHighlights />
          <PP_FogPass density={0.5 * 0.01} heightFalloff={0.01} />
          <PP_Sharpen />
          <PP_DoF />
          <PP_ColorGrading />
          <PP_LUT />
          <PP_Vignette />
          <PP_Scanline />
        </WebGPUPostProcessingProvider>
      </CameraUniformsProvider>
    }

    <Pixelated resolution={256} enabled={true} />

    <group name="Lights">
      <ambientLight intensity={controlls.ambient_intensity} />
      <directionalLight position={[10, 5, 0]} intensity={controlls.directional_intensity} />
    </group>

    <TerrainProvider textureUrl="textures/HFs/height.png">

      <Player >
        <ParentWorldPositionConstraint>
          {1 && <TerrainPlane />}
        </ParentWorldPositionConstraint>
        {1 && <MoveByVel />}
        <Jump />
        <GroundClamp />
      </Player>

      {1 && <>
        {/** Geometry */}
        {1 && <GrassScatter />}
        {1 && <InteractiveBoxesScatter />}
        {1 && <PinesScatter />}
        {1 && <TerrainMossUI />}
        {1 && <DynamicWaterSystemToggle />}

        {1 && <SnowSpritesUI active={true} showControls={true} />}
      </>}

    </TerrainProvider>

    {false && <Pause />}

    {1 && <SimpleBackground />}

    {0 && <TaskSelectorPawn />}
    {0 && <AuroraBackground />}
    {0 && <TestSDF />}
    {false && <TestTslShader />}
    {0 && <RaycastOnClick />}
  </>
}

export function PalDitherForest() {

  return <>
    {1 &&
      <CameraUniformsProvider>
        <WebGPUPostProcessingProvider >

          <PP_FogPass density={0.5 * 0.01} heightFalloff={0.01} />
          <PP_Sharpen kernelSize={1} strength={0.15} />
          <PP_ColorGrading />
          <PP_Vignette />
          <PP_PalDither show_preview={false} />
          <PP_Scanline />

        </WebGPUPostProcessingProvider>
      </CameraUniformsProvider>
    }


    <Pixelated resolution={256} enabled={true} />

    <group name="Lights">
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 5, 0]} intensity={0.5} />
    </group>

    <TerrainProvider textureUrl="textures/HFs/height.png">

      <Player >
        <ParentWorldPositionConstraint>
          {1 && <TerrainPlane />}
        </ParentWorldPositionConstraint>
        {1 && <MoveByVel />}
        <Jump />
        <GroundClamp />
      </Player>

      {1 && <>
        {1 && <GrassScatter />}
        {1 && <PinesScatter />}
        {0 && <SnowSpritesUI active={true} showControls={true} />}
      </>}

    </TerrainProvider>

    {1 && <SimpleBackground />}
  </>
}

export function OrthoForest() {

  return <>
    {1 &&
      <CameraUniformsProvider>
        <WebGPUPostProcessingProvider >
          {1 && <>
            <PP_Sharpen kernelSize={1} strength={0.15} enabled={true} />
            {1 && <PP_ColorGrading />}
            {1 && <PP_Vignette />}
            {1 && <PP_PalDither palette="lowlands15-1x.png" dither={0.01} gamma={0.8} />}
            {1 && <PP_Scanline />}
          </>}
        </WebGPUPostProcessingProvider>
      </CameraUniformsProvider>
    }


    <Pixelated resolution={128} enabled={true} />

    <group name="Lights">
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 5, 0]} intensity={0.5} />
    </group>

    <TerrainProvider textureUrl="textures/HFs/height.png">

      <Player camera_props={{ default_pitch: 45, min_pitch: 0.3, max_pitch: 1.0, ortho: true }} >
        <ParentWorldPositionConstraint>
          {1 && <TerrainPlane />}
        </ParentWorldPositionConstraint>
        {1 && <MoveByVel speed={0.5} />}
        <Jump />
        <GroundClamp />
      </Player>

      {1 && <>
        {1 && <TopDownGrassScatter />}
        {1 && <PinesScatter />}
        {0 && <SnowSpritesUI active={true} showControls={true} fallSpeed={0.0} areaSize={100} count={1000} />}
        {0 && <DynamicWaterSystemToggle />}
        {0 && <TerrainMossUI />}
      </>}

    </TerrainProvider>

    {1 && <SimpleBackground />}
  </>
}

export function KuwaharaForest() {

  return <>
    {1 &&
      <CameraUniformsProvider>
        <WebGPUPostProcessingProvider >
          {1 && <>
            <PP_Sharpen kernelSize={1} strength={0.1} enabled={false} />
            <PP_Vignette />
            <PP_Kuwahara />
          </>}
        </WebGPUPostProcessingProvider>
      </CameraUniformsProvider>
    }



    <Pixelated resolution={256} enabled={true} />

    <group name="Lights">
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 5, 0]} intensity={0.5} />
    </group>

    <TerrainProvider textureUrl="textures/HFs/height.png">

      <Player camera_props={{ default_pitch: 45, min_pitch: 0.3, max_pitch: 0.6, ortho: true }} show_sphere={false}>
        <ParentWorldPositionConstraint>
          {1 && <TerrainPlane />}
        </ParentWorldPositionConstraint>
        {1 && <MoveByVel />}
        <Jump />
        <GroundClamp />

        <ImmortalLeva />
      </Player>

      {1 && <>
        {0 && <GrassScatter />}
        {1 && <TopDownGrassScatter />}
        {1 && <PinesScatter />}
        {0 && <SnowSpritesUI active={true} showControls={true} fallSpeed={0.0} areaSize={100} count={1000} />}
        {0 && <DynamicWaterSystemToggle />}
        {1 && <TerrainMossUI />}
      </>}

    </TerrainProvider>

    {1 && <SimpleBackground />}
  </>
}

export function XDogForest() {

  return <>
    {1 &&
      <CameraUniformsProvider>
        <WebGPUPostProcessingProvider >
          {1 && <>
            <PP_Sharpen kernelSize={1} strength={0.1} enabled={false} />
            <PP_Xdog />
            <PP_FogPass density={0.5 * 0.01} heightFalloff={0.01} />
            <PP_Vignette />
            <PP_PalDither palette="slso8-1x.png" dither={0.01} />
          </>}
        </WebGPUPostProcessingProvider>
      </CameraUniformsProvider>
    }


    <Pixelated resolution={512} enabled={true} />

    <group name="Lights">
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 5, 0]} intensity={0.5} />
    </group>

    <TerrainProvider textureUrl="textures/HFs/height.png">

      <Player >
        <ParentWorldPositionConstraint>
          {1 && <TerrainPlane />}
        </ParentWorldPositionConstraint>
        {1 && <MoveByVel />}
        <Jump />
        <GroundClamp />

      </Player>

      {1 && <>
        {1 && <GrassScatter />}
        {1 && <PinesScatter />}
        {1 && <SnowSpritesUI active={true} showControls={true} fallSpeed={0.0} areaSize={100} count={1000} />}
        {0 && <DynamicWaterSystemToggle />}
      </>}

    </TerrainProvider>

    {0 && <SimpleBackground />}
  </>
}









export function GlowSwirl() {
  return <>
    {1 &&
      <CameraUniformsProvider>
        <WebGPUPostProcessingProvider >
          {1 && <>
            <PP_GlowFieldDepth />
          </>}
        </WebGPUPostProcessingProvider>
      </CameraUniformsProvider>
    }

    <Pixelated resolution={256} enabled={true} />



    <Player >
      {1 && <MoveByVel speed={0.5} />}
      <GroundClampSimple />
    </Player>

    {0 && <>
      <Sphere></Sphere>
      <mesh
        rotation={[-Math.PI * 0.5, 0, 0]}
        position={[0, 0, 0]}
        material={new THREE.MeshStandardMaterial()}
      >
        <planeGeometry args={[100, 100, 2, 2]} />
      </mesh>
    </>}
  </>
}





export default App;




