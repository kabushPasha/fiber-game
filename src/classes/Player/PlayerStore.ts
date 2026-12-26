import { Vector3, type Group } from "three"

// Mutable frame data. Read it in useFrame, without subscribing React to each update.
export class PlayerStore {
    object: Group | null = null
    readonly velocity = new Vector3()
    readonly direction = new Vector3()
    speed = 10
    sprintSpeed = 45
    currentSpeed = this.speed
    isMoving = false
    isSprinting = false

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
    }
}
