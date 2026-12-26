import { useLayoutEffect, useRef, type ReactNode } from "react"
import { Sphere } from "@react-three/drei"
import type { Group } from "three"
import { GameObject3D } from "../../../GameObjectContext"
import { usePlayer } from "../../../Player/PlayerContext"
import { GroundSnap, MoveByVel } from "../../../Player/PlayerPhysics"
import { RPG_PlayerMovement } from "./RPG_PlayerMovement"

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
    const playerRef = useRef<Group>(null!)
    const player = usePlayer()

    useLayoutEffect(() => {
        player.speed = speed
        player.sprintSpeed = sprintSpeed
        if (!player.object) player.currentSpeed = speed
    }, [player, speed, sprintSpeed])

    useLayoutEffect(() => {
        player.object = playerRef.current
        return () => {
            player.object = null
            player.resetMovement()
        }
    }, [player])

    return (
        <GameObject3D ref={playerRef} name="Player" position={position}>
            <RPG_PlayerMovement />
            <MoveByVel velocity={player.velocity} />
            <GroundSnap />
            {children}
            {showSphere && <Sphere scale={0.5} />}
        </GameObject3D>
    )
}
