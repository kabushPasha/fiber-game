import * as THREE from 'three/webgpu';

import { useLoader, useThree } from '@react-three/fiber';
import { useEffect } from 'react';

export function SimpleBackground() {
    const colorMap = useLoader(THREE.TextureLoader, "textures/hdri/clouds.jpg")
    colorMap.mapping = THREE.EquirectangularReflectionMapping;
    colorMap.colorSpace = THREE.SRGBColorSpace;

    const { scene } = useThree()
    useEffect(() => { scene.background = colorMap;  }, [])
    return null;    
}
