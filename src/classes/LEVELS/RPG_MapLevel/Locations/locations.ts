import { MathUtils } from "three"

export const PORTAL_RADIUS = 3

// The heightfield repeats every hf_size units. Use the closest copy of each site.
export function offset(value: number, period: number) {
    return value - Math.round(value / period) * period
}

export function generateLocations(seed = 731) {
    function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
    }

    // Keep an entrance a short walk forward from the initial spawn.
    const yaw = MathUtils.degToRad(130)
    const locations = [{ id: 1, x: -50 - 9 * Math.sin(yaw), z: 20 - 9 * Math.cos(yaw) }]
    for (let attempt = 0; locations.length < 30 && attempt < 1000; attempt++) {
        const x = (random() - 0.5) * 256
        const z = (random() - 0.5) * 256
        if (locations.some(site => Math.hypot(offset(x - site.x, 256), offset(z - site.z, 256)) < 22)) continue
        locations.push({ id: locations.length + 1, x, z })
    }
    return locations
}
