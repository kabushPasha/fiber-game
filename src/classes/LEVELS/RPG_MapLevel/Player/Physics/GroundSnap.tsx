import { useFrame } from "@react-three/fiber"
import { Vector3 } from "three"
import { useGameObject3D } from "../../../../GameObjectContext"
import { useTerrain } from "../../../../Terrain/TerrainProvider"

export function GroundSnap({ body }: { body: { isFalling: boolean } }) {
    const { objectRef } = useGameObject3D()
    const terrain = useTerrain()
    const worldPos = new Vector3()

    useFrame(() => {
        const obj = objectRef.current
        if (!obj) return

        obj.getWorldPosition(worldPos)
        const ground = terrain.getHeightAtPos(worldPos)
        if (body.isFalling && worldPos.y > ground) return
        worldPos.y = ground
        obj.position.copy(obj.parent ? obj.parent.worldToLocal(worldPos) : worldPos)
    }, -5.5) // After movement (-6), before terrain tracking (-5) and camera (0).

    return null
}
