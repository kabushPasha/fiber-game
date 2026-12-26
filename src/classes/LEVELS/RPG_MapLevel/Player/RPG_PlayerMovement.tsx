import { useLayoutEffect, useMemo } from "react"
import { useKeyboardControls } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useControls } from "leva"
import { MathUtils, Quaternion, Vector3 } from "three"
import { usePlayer } from "../../../Player/PlayerContext"
import { useTerrain } from "../../../Terrain/TerrainProvider"
import { updateClimbing } from "./climbing"

export function RPG_PlayerMovement() {
    const player = usePlayer()
    const { maxStamina, recoveryRate } = useControls("Stamina", {
        maxStamina: { value: 50, min: 1, max: 500, step: 1, label: "Max stamina" },
        recoveryRate: { value: 100, min: 1, max: 100, step: 1, label: "Recovery (pts/s)" },
    })
    const { getGradientAtPos, getHeightAtPos } = useTerrain()
    const worldPos = useMemo(() => new Vector3(), [])
    const gradient = useMemo(() => new Vector3(), [])
    const [, getKeys] = useKeyboardControls()
    const orientation = useMemo(() => new Quaternion(), [])

    useLayoutEffect(() => {
        const fraction = player.stamina / player.maxStamina
        player.maxStamina = maxStamina
        player.stamina = fraction * maxStamina
    }, [player, maxStamina])

    useFrame((_, delta) => {
        if (!player.object) return
        const { forward, backward, left, right, shift } = getKeys()

        // Local forward is -Z. Normalize diagonal input before applying speed.
        player.object.getWorldQuaternion(orientation)
        player.direction.set(
            Number(right) - Number(left),
            0,
            Number(backward) - Number(forward)
        ).applyQuaternion(orientation).normalize()

        player.isSprinting = shift && player.direction.lengthSq() > 0 && !player.isFalling
        const targetSpeed = player.isSprinting ? player.sprintSpeed : player.speed
        player.currentSpeed = MathUtils.damp(player.currentSpeed, targetSpeed, 10, delta)

        player.object.getWorldPosition(worldPos)
        getGradientAtPos(worldPos, gradient)
        const clearance = player.isFalling ? worldPos.y - getHeightAtPos(worldPos) : 0
        updateClimbing(player, gradient, clearance, delta, recoveryRate)
        player.isMoving = player.velocity.lengthSq() > 0
    }, -10)

    return null
}
