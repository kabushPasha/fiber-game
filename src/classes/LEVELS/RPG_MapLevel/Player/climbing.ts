import { MathUtils, type Vector3 } from "three"
import type { PlayerStore } from "../../../Player/PlayerStore"

interface ClimbingSettings {
    angle: number
    speedPercent: number
    transition: number
    allowSprint: boolean
}

export const STAMINA_ENABLED = false
const GRAVITY = 30

// Called before MoveByVel. GroundSnap still prevents penetration during a fall.
export function updateClimbing(
    player: PlayerStore, gradient: Vector3, aboveGround: number, delta: number,
    recoveryRate: number, settings: ClimbingSettings
) {
    const slope = gradient.length()
    player.slopeAngle = MathUtils.radToDeg(Math.atan(slope))
    const steep = player.slopeAngle > settings.angle
    const grade = gradient.dot(player.direction)

    if (steep && !settings.allowSprint) player.isSprinting = false
    const baseSpeed = player.isSprinting ? player.sprintSpeed : player.speed
    const targetSpeed = steep ? baseSpeed * settings.speedPercent / 100 : baseSpeed
    // Three exponential time constants reach about 95% of the speed change.
    player.currentSpeed = settings.transition === 0
        ? targetSpeed
        : MathUtils.damp(player.currentSpeed, targetSpeed, 3 / settings.transition, delta)

    if (STAMINA_ENABLED) {
        updateStaminaAndFall(player, gradient, settings.angle, aboveGround <= 0.0001, delta, recoveryRate)
        if (player.isFalling) return
    }

    // Lift the horizontal input onto the heightfield tangent, then set its 3D speed.
    player.velocity.copy(player.direction).setY(grade).normalize().multiplyScalar(player.currentSpeed)
}

function updateStaminaAndFall(
    player: PlayerStore, gradient: Vector3, threshold: number, grounded: boolean,
    delta: number, recoveryRate: number
) {
    const steep = player.slopeAngle > threshold
    if (player.isFalling && grounded && !steep) {
        player.isFalling = false
        player.slideSpeed = 0
        player.fallSpeed = 0
        player.velocity.set(0, 0, 0)
        return
    }

    if (!player.isFalling) {
        if (steep) {
            const drain = 10 + (player.slopeAngle - threshold) * 1.5
            player.stamina = Math.max(0, player.stamina - drain * delta)
            if (player.stamina < 1e-8) player.stamina = 0
        } else {
            player.stamina = Math.min(player.maxStamina, player.stamina + recoveryRate * delta)
        }
        player.isFalling = steep && player.stamina === 0
    }

    if (player.isFalling) {
        // Steer downhill only on contact. Over a ledge, keep horizontal momentum.
        if (grounded) {
            const slope = gradient.length()
            const acceleration = GRAVITY * slope / (1 + slope * slope)
            player.slideSpeed = Math.min(8, player.slideSpeed + acceleration * delta)
            player.velocity.copy(gradient).multiplyScalar(-player.slideSpeed / slope)
            player.fallSpeed = Math.min(player.fallSpeed, player.slideSpeed * slope)
        }
        player.fallSpeed += GRAVITY * delta
        player.velocity.y = -player.fallSpeed
    }
}
