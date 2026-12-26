import { MathUtils, type Vector3 } from "three"
import type { PlayerStore } from "../../../Player/PlayerStore"

export const CLIMB_ANGLE = 45
const GRAVITY = 30

// Called before MoveByVel. GroundSnap still prevents penetration during a fall.
export function updateClimbing(
    player: PlayerStore, gradient: Vector3, aboveGround: number, delta: number,
    recoveryRate: number
) {
    const slope = gradient.length()
    player.slopeAngle = MathUtils.radToDeg(Math.atan(slope))
    const steep = player.slopeAngle > CLIMB_ANGLE
    const grade = gradient.dot(player.direction)
    const grounded = aboveGround <= 0.0001

    // Drop any remaining sprint momentum on the first climbing frame.
    if (steep) {
        player.isSprinting = false
        player.currentSpeed = player.speed
    }

    if (player.isFalling && grounded && !steep) {
        player.isFalling = false
        player.slideSpeed = 0
        player.fallSpeed = 0
        player.velocity.set(0, 0, 0)
        return
    }

    if (!player.isFalling) {
        if (steep) {
            const drain = 10 + (player.slopeAngle - CLIMB_ANGLE) * 1.5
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
            const acceleration = GRAVITY * slope / (1 + slope * slope)
            player.slideSpeed = Math.min(8, player.slideSpeed + acceleration * delta)
            player.velocity.copy(gradient).multiplyScalar(-player.slideSpeed / slope)
            player.fallSpeed = Math.min(player.fallSpeed, player.slideSpeed * slope)
        }
        player.fallSpeed += GRAVITY * delta
        player.velocity.y = -player.fallSpeed
        return
    }

    // Controlled movement slows equally in both directions. Falls return above.
    const speedFactor = 1 / (1 + grade * grade)
    player.velocity.copy(player.direction).multiplyScalar(player.currentSpeed * speedFactor)
    player.velocity.y = 0
}
