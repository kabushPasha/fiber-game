import { folder, useControls } from "leva"
import type { TerrainProps } from "./TerrainProvider"

export function useTerrainControlsUI({ hf_size = 512, hf_height = 25, showUI = true }: TerrainProps) {
    const controls = useControls({
        Terrain: folder({
            Heightfield: folder({
                hf_size: { value: hf_size, min: 1, max: 5000, step: 1 },
                hf_height: { value: hf_height, min: 0, max: 500, step: 1 },
            }, { collapsed: true }),
        }, { render: () => showUI }),
    }, [showUI, hf_size, hf_height])

    return showUI ? controls : { hf_size, hf_height }
}
