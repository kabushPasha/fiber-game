import { Html } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import { usePlayer } from "../../../Player/PlayerContext"

export function PlayerStamina() {
    const player = usePlayer()
    const fill = useRef<HTMLDivElement>(null)
    const bar = useRef<HTMLDivElement>(null)

    useFrame(() => {
        if (!bar.current || !fill.current) return
        if (player.stamina >= player.maxStamina) {
            if (!bar.current.hidden) bar.current.hidden = true
            return
        }
        if (bar.current.hidden) bar.current.hidden = false
        fill.current.style.transform = `scaleX(${player.stamina / player.maxStamina})`
    })

    return (
        <Html center position={[0, 1, 0]} pointerEvents="none" zIndexRange={[10, 0]}>
            <div ref={bar} hidden style={{
                width: 42, height: 4, background: "#10241ed9", transform: "translateY(-32px)",
                filter: "drop-shadow(0 1px 2px #0009)", pointerEvents: "none",
            }}>
                <div ref={fill} style={{ height: "100%", background: "#69e7b0", transformOrigin: "left" }} />
            </div>
        </Html>
    )
}
