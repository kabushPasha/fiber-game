import { useMemo, useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Group, Vector3 } from "three"
import { usePlayer } from "../../../Player/PlayerContext"
import { useTerrain } from "../../../Terrain/TerrainProvider"
import { generateLocations, offset, PORTAL_RADIUS } from "./locations"

const sites = generateLocations()

function LocationPortal({ marker }: { marker: RefObject<Group | null> }) {
    return (
        <group ref={marker}>
            <mesh>
                <sphereGeometry args={[PORTAL_RADIUS, 24, 16]} />
                <meshBasicMaterial color="#ffbf47" transparent opacity={0.32} depthWrite={false} />
            </mesh>
            <mesh>
                <sphereGeometry args={[0.55, 16, 12]} />
                <meshBasicMaterial color="#fff4b8" />
            </mesh>
            <mesh rotation-x={Math.PI / 2}>
                <torusGeometry args={[PORTAL_RADIUS, 0.08, 6, 48]} />
                <meshBasicMaterial color="#ffdc79" />
            </mesh>
        </group>
    )
}

interface LocationProps {
    radius: number
    onNearby: (id: number | null) => void
}

export function LocationManager({ radius, onNearby }: LocationProps) {
    const player = usePlayer()
    const { hf_size, width, getHeightAtPos } = useTerrain()
    const active = useRef<number | null>(null)
    const locations = useMemo(() => sites.map(site => {
        const point = new Vector3(site.x, 0, site.z)
        point.y = getHeightAtPos(point)
        return { id: site.id, point, marker: { current: null as Group | null } }
    }), [getHeightAtPos])

    useFrame(() => {
        const pos = player.position
        if (!pos) return
        const block = hf_size / (width - 1)
        const cx = pos.x - pos.x % block
        const cz = pos.z - pos.z % block
        let nearest = null
        let closest = PORTAL_RADIUS ** 2
        for (const { id, point, marker } of locations) {
            const group = marker.current
            if (!group) continue
            // Match the grid snapping and spherical bend in RPG_TerrainMaterial.
            const dx = offset(point.x - pos.x, hf_size) + pos.x - cx
            const dz = offset(point.z - pos.z, hf_size) + pos.z - cz
            const distance = Math.hypot(dx, dz)
            const angle = distance / radius
            const r = radius + point.y
            const scale = distance > 0 ? r * Math.sin(angle) / distance : 1
            group.position.set(cx + dx * scale, r * Math.cos(angle) - radius + 1, cz + dz * scale)
            const d2 = group.position.distanceToSquared(pos)
            if (d2 <= closest) {
                nearest = id
                closest = d2
            }
        }
        if (active.current !== nearest) {
            active.current = nearest
            onNearby(nearest)
        }
    })

    return locations.map(({ id, marker }) => <LocationPortal key={id} marker={marker} />)
}
