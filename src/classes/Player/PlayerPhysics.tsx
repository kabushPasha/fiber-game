import { useFrame } from "@react-three/fiber"
import { useGameObject3D } from "../GameObjectContext"
import * as THREE from "three";
import { useTerrain } from "../Terrain/TerrainProvider";

export function MoveByVel({ speed = 1 }: { speed?: number }) {
    const { objectRef } = useGameObject3D()

    useFrame((_, delta) => {
        const obj = objectRef.current
        if (!obj) return

        const vel: THREE.Vector3 = obj.userData.vel ??= new THREE.Vector3(0, 0, 0)

        // Move object
        obj.position.addScaledVector(vel, delta * speed)
    }, -6)

    return null
}

export function GroundSnap() {
    const { objectRef } = useGameObject3D()
    const terrain = useTerrain()
    const worldPos = new THREE.Vector3()

    useFrame(() => {
        const obj = objectRef.current
        if (!obj) return

        obj.getWorldPosition(worldPos)
        worldPos.y = terrain.getHeightAtPos(worldPos)
        obj.position.copy(obj.parent ? obj.parent.worldToLocal(worldPos) : worldPos)
        if (obj.userData.vel) obj.userData.vel.y = 0
    }, -5.5) // After movement (-6), before terrain tracking (-5) and camera (0).

    return null
}
