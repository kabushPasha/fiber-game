import { useFrame } from "@react-three/fiber"
import type { Vector3 } from "three"
import { useGameObject3D } from "../../../../GameObjectContext"

export function MoveByVel({ velocity }: { velocity: Vector3 }) {
    const { objectRef } = useGameObject3D()

    useFrame((_, delta) => {
        const obj = objectRef.current
        if (!obj) return

        obj.position.addScaledVector(velocity, delta)
    }, -6)

    return null
}
