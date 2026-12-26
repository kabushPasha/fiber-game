import { useFrame } from "@react-three/fiber"
import { useGameObject3D } from "../GameObjectContext"
import * as THREE from "three";
import { useTerrain } from "../Terrain/TerrainProvider";

export function MoveByVel({ velocity }: { velocity: THREE.Vector3 }) {
    const { objectRef } = useGameObject3D()

    useFrame((_, delta) => {
        const obj = objectRef.current
        if (!obj) return

        obj.position.addScaledVector(velocity, delta)
    }, -6)

    return null
}

export function GroundSnap({ body }: { body: { isFalling: boolean } }) {
    const { objectRef } = useGameObject3D()
    const terrain = useTerrain()
    const worldPos = new THREE.Vector3()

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
