import { useMemo } from "react"
import { useKeyboardControls } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { MathUtils, Quaternion } from "three"
import { usePlayer } from "../../../Player/PlayerContext"

export function RPG_PlayerMovement() {
    const player = usePlayer()
    const [, getKeys] = useKeyboardControls()
    const orientation = useMemo(() => new Quaternion(), [])

    useFrame((_, delta) => {
        if (!player.object) return
        const { forward, backward, left, right, shift } = getKeys()
        const targetSpeed = shift ? player.sprintSpeed : player.speed
        player.currentSpeed = MathUtils.damp(player.currentSpeed, targetSpeed, 10, delta)

        // Local forward is -Z. Normalize diagonal input before applying speed.
        player.object.getWorldQuaternion(orientation)
        player.direction.set(
            Number(right) - Number(left),
            0,
            Number(backward) - Number(forward)
        ).applyQuaternion(orientation).normalize()

        player.isMoving = player.direction.lengthSq() > 0
        player.isSprinting = player.isMoving && shift
        player.velocity.copy(player.direction).multiplyScalar(player.currentSpeed)
        player.velocity.y = 0
    }, -10)

    return null
}
