import { useEffect, useRef } from "react"
import type { MapSession } from "../../GameStore"
import { useFrame, useThree } from "@react-three/fiber"
import { useControls } from "leva"
import { MathUtils } from "three"
import { useGameObject3D } from "../../../GameObjectContext"

interface CameraProps {
    track: MapSession["track"]
    mouseControls?: boolean
    turnStep?: number
    turnDuration?: number
    yaw?: number
    pitch?: number
    height?: number
    smooth?: number
    sensitivity?: number
    distance?: number
    minDistance?: number
    maxDistance?: number
    zoomSpeed?: number
    zoomSmooth?: number
}

export function RPG_Camera({
    track,
    mouseControls = false,
    turnStep = 30,
    turnDuration = 0.3,
    yaw = 130,
    pitch = 45,
    height = 2,
    smooth = 6,
    sensitivity = 0.0005,
    distance = 85,
    minDistance = 0,
    maxDistance = Infinity,
    zoomSpeed = 0.01,
    zoomSmooth = 0.1,
}: CameraProps) {
    const { objectRef: playerRef } = useGameObject3D()
    const canvas = useThree(state => state.gl.domElement)
    const [controls, setControls] = useControls("Camera", () => ({
        mouseControls: { value: mouseControls, label: "Mouse Controls" },
        distance: {
            value: distance, label: "Default Zoom", min: minDistance,
            max: Number.isFinite(maxDistance) ? maxDistance : Math.max(300, distance, minDistance),
            step: 0.5,
        },
        pitch: { value: pitch, label: "Default Pitch (°)", min: -90, max: 90, step: 1 },
        turnStep: { value: turnStep, min: 1, max: 180, step: 1, label: "Q/E step (°)" },
        turnDuration: { value: turnDuration, min: 0.1, max: 1, step: 0.05, label: "Q/E duration (s)" },
    }), [mouseControls, turnStep, turnDuration, distance, minDistance, maxDistance, pitch])
    const turns = useRef<{ angle: number, duration: number, elapsed: number }[]>([])
    const tilt = useRef(-MathUtils.degToRad(pitch))
    const pivotY = useRef<number | null>(null)
    const currentDistance = useRef(distance)
    const targetDistance = useRef(distance)

    useEffect(() => {
        setControls({ pitch, distance })
    }, [setControls, pitch, distance])

    useEffect(() => {
        const player = playerRef.current
        if (player) player.rotation.y = MathUtils.degToRad(yaw)
        turns.current.length = 0
    }, [playerRef, yaw])

    useEffect(() => {
        tilt.current = -MathUtils.degToRad(controls.pitch)
    }, [controls.pitch])

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
            if (event.target instanceof HTMLElement &&
                (event.target.isContentEditable || event.target.matches("input, textarea, select"))) return

            if (event.code !== "KeyQ" && event.code !== "KeyE") return
            const direction = event.code === "KeyQ" ? 1 : -1
            turns.current.push({
                angle: direction * MathUtils.degToRad(controls.turnStep),
                duration: controls.turnDuration,
                elapsed: 0,
            })
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [controls.turnStep, controls.turnDuration])

    useEffect(() => {
        const initial = MathUtils.clamp(controls.distance, minDistance, maxDistance)
        currentDistance.current = initial
        targetDistance.current = initial
    }, [controls.distance, minDistance, maxDistance])

    useEffect(() => {
        if (!controls.mouseControls) return

        const onDrag = (event: MouseEvent) => {
            const player = playerRef.current
            if (!player || !(event.buttons & 1)) return
            player.rotation.y -= event.movementX * sensitivity
            tilt.current = MathUtils.clamp(
                tilt.current - event.movementY * sensitivity, -Math.PI / 2, Math.PI / 2
            )
        }

        const onWheel = (event: WheelEvent) => {
            targetDistance.current = MathUtils.clamp(
                targetDistance.current + event.deltaY * zoomSpeed,
                minDistance,
                maxDistance
            )
        }
        canvas.addEventListener("mousemove", onDrag)
        canvas.addEventListener("wheel", onWheel)
        return () => {
            canvas.removeEventListener("mousemove", onDrag)
            canvas.removeEventListener("wheel", onWheel)
        }
    }, [canvas, playerRef, controls.mouseControls, sensitivity, minDistance, maxDistance, zoomSpeed])

    useFrame(({ camera }, delta) => {
        const player = playerRef.current
        if (!player) return

        // Add only this frame's rotation so overlapping taps and mouse input compose.
        const active = turns.current
        for (let i = active.length - 1; i >= 0; i--) {
            const turn = active[i]
            const before = MathUtils.smootherstep(turn.elapsed, 0, turn.duration)
            turn.elapsed += delta
            const after = MathUtils.smootherstep(turn.elapsed, 0, turn.duration)
            player.rotation.y += turn.angle * (after - before)
            if (turn.elapsed >= turn.duration) active.splice(i, 1)
        }

        // Smooth only the pivot height, before applying the zoom offset.
        player.localToWorld(camera.position.set(0, height, 0))
        pivotY.current = MathUtils.damp(
            pivotY.current ?? camera.position.y, camera.position.y, smooth, delta
        )
        camera.position.y = pivotY.current
        player.getWorldQuaternion(camera.quaternion)
        camera.rotateX(tilt.current)

        currentDistance.current += (targetDistance.current - currentDistance.current) * zoomSmooth
        camera.translateZ(currentDistance.current)

        track(player.position, MathUtils.radToDeg(player.rotation.y),
            -MathUtils.radToDeg(tilt.current), currentDistance.current)
    })

    return null
}
