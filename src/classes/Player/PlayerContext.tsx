import { createContext, useContext, useState, type PropsWithChildren } from "react"
import { PlayerStore } from "./PlayerStore"

const PlayerContext = createContext<PlayerStore | null>(null)

export function usePlayer() {
    const player = useContext(PlayerContext)
    if (!player) throw new Error("usePlayer must be used within PlayerProvider")
    return player
}

export function PlayerProvider({ children }: PropsWithChildren) {
    const [player] = useState(() => new PlayerStore())
    return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>
}
