import { useMemo, useRef } from "react"
import { useFrame, useLoader } from "@react-three/fiber"
import * as THREE from "three"
import { useTerrain } from "../../../Terrain/TerrainProvider"
import { createRPGTerrainMaterial } from "./RPG_TerrainMaterial"

interface TerrainProps {
    colorMap: string
    radius?: number
}

export function RPG_Terrain({ colorMap, radius = 1500 }: TerrainProps) {
    const ref = useRef<THREE.Group>(null!)
    const colorTexture = useLoader(THREE.TextureLoader, colorMap)
    colorTexture.wrapS = THREE.RepeatWrapping
    colorTexture.wrapT = THREE.RepeatWrapping
    colorTexture.colorSpace = THREE.SRGBColorSpace

    const { hf_size, width, tsl_sampleHeight, tsl_ws2sample } = useTerrain()
    const blockSize = hf_size / (width - 1)
    const segments = width * 3 + 1
    const size = blockSize * segments

    useFrame(() => {
        const parent = ref.current.parent!
        ref.current.position.setX(-parent.position.x % blockSize)
        ref.current.position.setZ(-parent.position.z % blockSize)
    })

    const material = useMemo(() => createRPGTerrainMaterial({
        colorMap: colorTexture,
        radius,
        tsl_sampleHeight,
        tsl_ws2sample,
    }), [colorTexture, radius, tsl_sampleHeight, tsl_ws2sample])

    return (
        <group name="TerrainPlane" ref={ref}>
            <mesh
                name="TerrainPlaneMesh"
                rotation-x={-Math.PI / 2}
                material={material}
                receiveShadow
                raycast={() => {}}
            >
                <planeGeometry args={[size, size, segments, segments]} />
            </mesh>
        </group>
    )
}
