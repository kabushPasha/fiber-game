import { useEffect, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { SmoothChild } from "../../../ParentConstraints/SmoothChild"
import { LZ_CamerOrientationController } from "../../../Player/CameraController"

interface CameraProps {
    smooth?: number
    distance?: number
    yaw?: number
    pitch?: number
}

export function RPG_Camera({
    smooth = 6,
    distance = 85,
    yaw = 130,
    pitch = 35,
}: CameraProps) {
    const { camera } = useThree()
    const targetZ = useRef(0) // target for smooth scroll

    // WHEEL ZOOM
    useEffect(() => {
        const onWheel = (e: WheelEvent) => {
            targetZ.current += e.deltaY * 0.01 // adjust scroll speed
            targetZ.current = Math.max(0, targetZ.current) // clamp to positive Z
        }

        document.addEventListener("wheel", onWheel)

        targetZ.current = distance
        camera.position.z = distance

        return () => {
            document.removeEventListener("wheel", onWheel)
        }
    }, [camera, distance])

    useFrame(() => {
        camera.position.z += (targetZ.current - camera.position.z) * 0.1 // smooth factor
    })

    return (
        <LZ_CamerOrientationController default_yaw={yaw} default_pitch={pitch}>
            <SmoothChild smooth={smooth}>
                <primitive object={camera} />
            </SmoothChild>
        </LZ_CamerOrientationController>
    )
}
