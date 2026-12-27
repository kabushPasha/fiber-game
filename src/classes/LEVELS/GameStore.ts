import { useCallback, useEffect, useRef, useState } from "react"
import type { Vector3 } from "three"

export type WorldView = {
    position: [number, number, number]
    yaw: number
    pitch: number
    distance: number
}

export type MapSession = {
    spawn: WorldView
    track: (position: Vector3, yaw: number, pitch: number, distance: number) => void
}

export function useGameStore() {
    const [level, setLevel] = useState<27 | 28>(27)
    const [loading, setLoading] = useState(true)
    const [locationId, setLocationId] = useState<number | null>(null)
    // Restore the camera and player when map controls resume.
    const [spawn, setSpawn] = useState<WorldView>({
        position: [-50, 0, 20], yaw: 130, pitch: 45, distance: 85,
    })
    const view = useRef<WorldView | null>(null)
    const track = useCallback<MapSession["track"]>((position, yaw, pitch, distance) => {
        const current = view.current ??= { position: [0, 0, 0], yaw, pitch, distance }
        position.toArray(current.position)
        current.yaw = yaw
        current.pitch = pitch
        current.distance = distance
    }, [])
    const pickLevel = useCallback((next: 27 | 28) => {
        if (loading || next === level) return
        if (next === 28 && view.current) setSpawn(structuredClone(view.current))
        // Returning to the resident map doesn't need a loading screen.
        setLoading(next === 28)
        if (next === 27) setLocationId(null)
        setLevel(next)
    }, [level, loading])
    const onLoaded = useCallback(() => setLoading(false), [])

    useEffect(() => {
        if (loading || (level === 27 && locationId === null)) return
        function interact(event: KeyboardEvent) {
            if (event.code !== "KeyR" || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
            if (event.target instanceof HTMLElement &&
                (event.target.isContentEditable || event.target.matches("input, textarea, select"))) return
            pickLevel(level === 27 ? 28 : 27)
        }
        window.addEventListener("keydown", interact)
        return () => window.removeEventListener("keydown", interact)
    }, [level, loading, locationId, pickLevel])

    return { level, loading, spawn, track, locationId, setLocationId, pickLevel, onLoaded }
}
