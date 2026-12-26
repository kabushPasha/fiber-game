import { DoubleSide, type Texture } from "three"
import { MeshStandardNodeMaterial } from "three/webgpu"
import { float, modelWorldMatrix, positionLocal, texture, vec3, vec4 } from "three/tsl"
import type { TerrainData } from "../../../Terrain/TerrainProvider"

type TerrainMaterialProps = Pick<TerrainData, "tsl_sampleHeight" | "tsl_ws2sample"> & {
    colorMap: Texture
    radius: number
}

export function createRPGTerrainMaterial({
    colorMap,
    radius,
    tsl_sampleHeight,
    tsl_ws2sample,
}: TerrainMaterialProps) {
    const mat = new MeshStandardNodeMaterial();
    mat.side = DoubleSide

    const worldPos = modelWorldMatrix.mul(vec4(positionLocal.xyz, 1));
    const heightSample = tsl_sampleHeight(worldPos);

    const samplePos = tsl_ws2sample(worldPos.toVertexStage());
    const C = texture(colorMap, samplePos);

    mat.colorNode = vec3(0, 0, 0);
    mat.emissiveNode = C.mul(0.5);

    const R = float(radius);
    const x = positionLocal.x;
    const y = positionLocal.y;
    const dist = x.mul(x).add(y.mul(y)).sqrt();
    // Correct angle: atan2(y, x)
    const fi = y.atan(x);
    // Angular distance
    const Theta = dist.div(R);

    const spherePos = vec3(
        R.mul(Theta.sin()).mul(fi.cos()),
        R.mul(Theta.sin()).mul(fi.sin()),
        R.mul(Theta.cos())
    );

    mat.positionNode = spherePos
        .sub(vec3(0, 0, R))
        .add(spherePos.normalize().mul(heightSample));

    return mat;
}
