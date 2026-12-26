import { Vector3, type Group } from "three"

// Mutable frame data. Read it in useFrame, without subscribing React to each update.
export class PlayerStore {
    object: Group | null = null
    readonly velocity = new Vector3()
    readonly direction = new Vector3()
    speed = 10
    sprintSpeed = 25
    currentSpeed = this.speed
    isMoving = false
    isSprinting = false
    maxStamina = 50
    stamina = this.maxStamina
    slopeAngle = 0
    isFalling = false
    fallSpeed = 0
    slideSpeed = 0

    get position() {
        return this.object?.position
    }

    get rotation() {
        return this.object?.rotation
    }

    resetMovement() {
        this.velocity.set(0, 0, 0)
        this.direction.set(0, 0, 0)
        this.currentSpeed = this.speed
        this.isMoving = false
        this.isSprinting = false
        this.stamina = this.maxStamina
        this.slopeAngle = 0
        this.isFalling = false
        this.fallSpeed = 0
        this.slideSpeed = 0
    }
}
