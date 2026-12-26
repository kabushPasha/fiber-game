import { PP_Vignette } from "../../PostProcessing/Effects/PP_Dof"
import { PP_FogPass } from "../../PostProcessing/Effects/PP_FogPass"
import { WebGPUPostProcessingProvider } from "../../PostProcessing/PostProcessingContext"
import { SimpleBackground } from "../../shaders/Aurora"
import { TerrainProvider } from "../../Terrain/TerrainProvider"
import { FollowPositionXZ } from "./Components/FollowPositionXZ"
import { RPG_Camera } from "./Camera/RPG_Camera"
import { RPG_Player } from "./Player/RPG_Player"
import { RPG_Terrain } from "./Terrain/RPG_Terrain"

export function RPG_MapLevel() {
    return (
        <>
            <WebGPUPostProcessingProvider>
                <PP_FogPass density={0.005} heightFalloff={0.02} start_distance={150} />
                <PP_Vignette />
            </WebGPUPostProcessingProvider>

            <TerrainProvider
                textureUrl="textures/HFs/ff2_hf_1k_test.exr"
                hf_height={100}
                hf_size={256}
            >
                <RPG_Player position={[-50, 0, 20]}>
                    <FollowPositionXZ>
                        <RPG_Terrain colorMap="textures/HFs/ff2_C.png" radius={1500} />
                    </FollowPositionXZ>
                    <RPG_Camera />
                </RPG_Player>
            </TerrainProvider>

            <SimpleBackground />
        </>
    )
}
