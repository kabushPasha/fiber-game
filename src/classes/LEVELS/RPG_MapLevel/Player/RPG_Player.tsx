import { useEffect, useRef, type ReactNode } from "react"
import { Sphere, useKeyboardControls } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { GameObject3D } from "../../../GameObjectContext"
import { useMouseLock } from "../../../Player/MouseLock"
import { usePlayer } from "../../../Player/PlayerContext"
import { GroundClamp, MoveByVel } from "../../../Player/PlayerPhysics"
import { RPG_Camera } from "./RPG_Camera"

interface PlayerProps {
    children?: ReactNode
    position?: [number, number, number]
    speed?: number
    sprintSpeed?: number
    showSphere?: boolean
}

export function RPG_Player({
    children,
    position = [-50, 0, 20],
    speed = 10,
    sprintSpeed = 45,
    showSphere = true,
}: PlayerProps) {
    const playerRef = useRef<THREE.Group>(null!);
    const { setPlayer } = usePlayer()

    useEffect(() => {
        if (playerRef.current) setPlayer(playerRef.current)
    }, [playerRef, setPlayer])

    const [, get] = useKeyboardControls()

    const { isLocked, lockOnClick } = useMouseLock()

    const currentSpeed = useRef(speed)

    const orient = new THREE.Quaternion()
    const player_forward = new THREE.Vector3()
    const player_right = new THREE.Vector3()

    useFrame((_, delta) => {
        if (!(isLocked || !lockOnClick)) return

        const { forward, backward, left, right, shift } = get()

        // Target Speed
        const targetSpeed = shift ? sprintSpeed : speed
        currentSpeed.current = THREE.MathUtils.damp(currentSpeed.current, targetSpeed, 10, delta)

        playerRef.current.getWorldQuaternion(orient)
        player_forward.set(0, 0, -1).applyQuaternion(orient)
        player_right.set(1, 0, 0).applyQuaternion(orient)

        // Input Vectors
        const z = (Number(forward) - Number(backward))
        const x = (Number(right) - Number(left))

        // construct move
        const move = new THREE.Vector3()
        move.addScaledVector(player_forward, z)
        move.addScaledVector(player_right, x)

        const vel = playerRef.current.userData.vel

        if (move.lengthSq() > 0) {
            move.normalize().multiplyScalar(currentSpeed.current)
            vel.x = move.x
            vel.z = move.z
        } else {
            vel.x = 0
            vel.z = 0
        }

    }, -10)

    useEffect(() => {
        if (!playerRef.current.userData.vel)
            playerRef.current.userData.vel = new THREE.Vector3(0, 0, 0)
    }, [playerRef])

    return (
        <GameObject3D ref={playerRef} name="Player" position={position}>
            {children}
            <MoveByVel />
            <GroundClamp />
            <RPG_Camera />
            {showSphere && <Sphere scale={0.5} />}
        </GameObject3D>
    )
}
