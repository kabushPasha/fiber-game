import type { MapSession } from "../GameStore"
import { LocationManager } from "./Locations/LocationManager"
import { PP_Vignette } from "../../PostProcessing/Effects/PP_Dof"
import { PP_FogPass } from "../../PostProcessing/Effects/PP_FogPass"
import { WebGPUPostProcessingProvider } from "../../PostProcessing/PostProcessingContext"
import { SimpleBackground } from "../../shaders/Aurora"
import { TerrainProvider } from "../../Terrain/TerrainProvider"
import { FollowPositionXZ } from "./Components/FollowPositionXZ"
import { RPG_Camera } from "./Camera/RPG_Camera"
import { RPG_Player } from "./Player/RPG_Player"
import { RPG_Terrain } from "./Terrain/RPG_Terrain"

const WORLD_RADIUS = 1500

interface MapProps extends MapSession {
    active: boolean
    onNearby: (id: number | null) => void
}

export function RPG_MapLevel({ active, spawn, track, onNearby }: MapProps) {
    return (
        <>
            <WebGPUPostProcessingProvider active={active}>
                <PP_FogPass density={0.005} heightFalloff={0.02} start_distance={150} />
                <PP_Vignette />
            </WebGPUPostProcessingProvider>

            <TerrainProvider
                textureUrl="textures/HFs/ff2_hf_1k_test.exr"
                hf_height={100}
                hf_size={256}
            >
                <RPG_Player active={active} position={spawn.position}>
                    <FollowPositionXZ>
                        <RPG_Terrain colorMap="textures/HFs/ff2_C.png" radius={WORLD_RADIUS} />
                    </FollowPositionXZ>
                    {active && <RPG_Camera track={track} yaw={spawn.yaw} pitch={spawn.pitch} distance={spawn.distance} />}
                </RPG_Player>
                {active && <LocationManager onNearby={onNearby} radius={WORLD_RADIUS} />}
            </TerrainProvider>

            <SimpleBackground />
        </>
    )
}
