import { useLayoutEffect, useRef, type ReactNode } from "react"
import { Sphere } from "@react-three/drei"
import { useControls } from "leva"
import type { Group } from "three"
import { GameObject3D } from "../../../GameObjectContext"
import { usePlayer } from "../../../Player/PlayerContext"
import { GroundSnap } from "./Physics/GroundSnap"
import { MoveByVel } from "./Physics/MoveByVel"
import { RPG_PlayerMovement } from "./RPG_PlayerMovement"
import { PlayerStamina } from "./PlayerStamina"
import { STAMINA_ENABLED } from "./climbing"

interface PlayerProps {
    active?: boolean
    children?: ReactNode
    position?: [number, number, number]
    speed?: number
    sprintSpeed?: number
    showSphere?: boolean
}

export function RPG_Player({
    active = true,
    children,
    position = [-50, 0, 20],
    speed = 10,
    sprintSpeed = 25,
    showSphere = true,
}: PlayerProps) {
    const playerRef = useRef<Group>(null!)
    const player = usePlayer()
    const movement = useControls("Movement", {
        speed: { value: speed, min: 1, max: 50, step: 0.5, label: "Walk speed" },
        sprintSpeed: { value: sprintSpeed, min: 1, max: 100, step: 0.5, label: "Sprint speed" },
    }, [speed, sprintSpeed])

    useLayoutEffect(() => {
        player.speed = movement.speed
        player.sprintSpeed = movement.sprintSpeed
        if (!player.object) player.currentSpeed = movement.speed
    }, [player, movement.speed, movement.sprintSpeed])

    useLayoutEffect(() => {
        player.object = playerRef.current
        return () => {
            player.object = null
            player.resetMovement()
        }
    }, [player])

    return (
        <GameObject3D ref={playerRef} name="Player" position={position}>
            {active && <>
                <RPG_PlayerMovement />
                <MoveByVel velocity={player.velocity} />
                <GroundSnap body={player} />
                {STAMINA_ENABLED && <PlayerStamina />}
            </>}
            {children}
            {showSphere && <Sphere scale={0.5} />}
        </GameObject3D>
    )
}
