import { PostProcessingEffect, useWebGPUPostProcessing } from "../PostProcessingContext";
import { useCallback, useEffect, useMemo } from "react";
import { float, Fn, length, mix, smoothstep, uniform, uv } from "three/tsl";
import { folder, useControls } from "leva";
import * as THREE from "three/webgpu"

export function PP_Vignette() {
    const { scenePass } = useWebGPUPostProcessing();

    const { enabled, intensity, smoothness } = useControls("Render", {
        PostProcess: folder({
            Vignette: folder({
                enabled: true,
                intensity: { value: 0.5, min: 0.0, max: 1.0, step: 0.01 },
                smoothness: { value: 0.65, min: 0.0, max: 1.0, step: 0.01 }
            })
        })
    });

    const uniforms = useMemo(() => ({
        intensity: uniform(float(intensity)),
        smoothness: uniform(float(smoothness))
    }), []);

    useEffect(() => {
        uniforms.intensity.value = intensity;
        uniforms.smoothness.value = smoothness;
    }, [intensity, smoothness]);

    const effect = useCallback((inputNode: any) => {
        if (!inputNode || !scenePass || !enabled) return inputNode;

        const vignettePass = vignette(
            inputNode,
            uniforms.intensity,
            uniforms.smoothness,
            uv()
        );

        return vignettePass;
    }, [enabled, scenePass]);

    PostProcessingEffect(effect);
    return null;
}

/**
 * Returns a radial gradient from center (white) to edges (black).
 * Useful for masking effects based on distance from center.
 *
 * @tsl
 * @function
 * @param {Node<float>} [scale=1.0] - Controls the size of the gradient (0 = all black, 1 = full circle).
 * @param {Node<float>} [softness=0.5] - Controls the edge softness (0 = hard edge, 1 = soft gradient).
 * @param {Node<vec2>} [coord=uv()] - The input UV coordinates.
 * @return {Node<float>} 1.0 at center, 0.0 at edges.
 */
export const circle = Fn(([scale = float(1.0), softness = float(0.5), coord = uv()]: [THREE.Node, THREE.Node, THREE.Node]) => {

    // Center UV coordinates (-0.5 to 0.5)
    const centered = coord.sub(0.5);

    // Calculate distance from center (0 at center, ~0.707 at corners)
    const dist = length(centered).mul(2.0);

    // Calculate inner and outer edges based on scale and softness
    const outer = scale;
    const inner = scale.sub(softness.mul(scale));

    // Smoothstep for soft/hard transition
    return smoothstep(outer, inner, dist);

});

/**
 * Applies vignette effect to darken the edges of the screen.
 *
 * @tsl
 * @function
 * @param {Node<vec3>} color - The input color.
 * @param {Node<float>} [intensity=0.4] - The intensity of the vignette (0-1).
 * @param {Node<float>} [smoothness=0.5] - The smoothness of the vignette falloff.
 * @param {Node<vec2>} [coord=uv()] - The UV coordinates to use for vignette calculation.
 * @return {Node<vec3>} The color with vignette applied.
 */
export const vignette = Fn(([color, intensity = float(0.4), smoothness = float(0.5), coord = uv()]: [THREE.Node, THREE.Node, THREE.Node, THREE.Node]) => {

    // Use circle for radial gradient (1.42 ≈ √2 covers full diagonal)
    const mask = circle(float(1.42), smoothness, coord);

    // Apply vignette: center = 1, edges = (1 - intensity)
    const vignetteAmount = mix(float(1.0).sub(intensity), float(1.0), mask);

    return color.mul(vignetteAmount);

});
