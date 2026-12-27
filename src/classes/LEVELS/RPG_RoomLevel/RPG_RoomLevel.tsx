import { createPortal, useFrame, useLoader, useThree } from "@react-three/fiber";
import { OBJLoader } from "three/examples/jsm/Addons.js";
import { useLayoutEffect, useRef, useState } from "react";
import { degToRad } from "three/src/math/MathUtils.js";
import { folder, useControls } from "leva";
import { DoubleSide, TextureLoader } from "three";
import * as THREE from "three";
import { useKeyboardControls } from "@react-three/drei";

// A separate scene keeps the map's camera, background and GPU buffers intact.
export function RoomLayer({ active }: { active: boolean }) {
    const [scene] = useState(() => new THREE.Scene())
    const [camera] = useState(() => new THREE.PerspectiveCamera(50, 2.35))
    const size = useThree(state => state.size)
    useLayoutEffect(() => {
        camera.aspect = size.width / size.height
        camera.updateProjectionMatrix()
    }, [camera, size.width, size.height])

    return createPortal(active ? <RPG_RoomLevel /> : null, scene, { camera })
}

export function RPG_RoomLevel() {
    const object = useLoader(
        OBJLoader,
        'models/Level/RPG_Geo/room_001.obj'
    )

    const texture = useLoader(
        TextureLoader,
        'models/Level/RPG_Geo/test_bg.png'
    )

    useLayoutEffect(() => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshBasicMaterial({ map: texture, side: DoubleSide })
        const originals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
        object.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                originals.set(child, child.material)
                child.material = material
            }
        })
        return () => {
            originals.forEach((original, mesh) => { mesh.material = original })
            material.dispose()
        }
    }, [object, texture])

    const { camera } = useThree()
    useFrame(({ gl, scene }) => gl.render(scene, camera), 1)

    const controls = useControls('Camera', {
        Position: folder({
            posX: { value: -10, min: -20, max: 20, step: 0.1 },
            posY: { value: 15, min: -20, max: 20, step: 0.1 },
            posZ: { value: -10, min: -20, max: 20, step: 0.1 },
        }),

        Rotation: folder({
            rotX: { value: -45, min: -180, max: 180, step: 1 },
            rotY: { value: -135, min: -180, max: 180, step: 1 },
            rotZ: { value: 0, min: -180, max: 180, step: 1 },
        }),
        zoom: { value: 1.6, min: 0.1, max: 5, step: 0.1 },
    })

    useLayoutEffect(() => {
        camera.position.set(
            controls.posX,
            controls.posY,
            controls.posZ
        )

        camera.rotation.set(
            degToRad(controls.rotX),
            degToRad(controls.rotY),
            degToRad(controls.rotZ),
            'YXZ'
        )

        camera.zoom = controls.zoom
        camera.updateProjectionMatrix()
    }, [camera, controls])

    const [, get] = useKeyboardControls()

    const sphereRef = useRef<THREE.Mesh>(null!)

    const moveSpeed = 5
    const sprintMultiplier = 3

    // Reusable movement vectors
    const forwardDir = new THREE.Vector3()
    const rightDir = new THREE.Vector3()
    const moveDir = new THREE.Vector3()
    const worldUp = new THREE.Vector3(0, 1, 0)

    useFrame((_, delta) => {
        const { forward, backward, left, right, shift } = get()

        if (!sphereRef.current) return

        // Get camera forward direction
        camera.getWorldDirection(forwardDir)

        // Project onto ground (XZ plane)
        forwardDir.y = 0
        forwardDir.normalize()

        // Calculate camera right direction
        rightDir.crossVectors(forwardDir, worldUp).normalize()

        // Combine movement directions
        moveDir.set(0, 0, 0)

        if (forward) moveDir.add(forwardDir)
        if (backward) moveDir.sub(forwardDir)

        if (right) moveDir.add(rightDir)
        if (left) moveDir.sub(rightDir)

        // Prevent diagonal movement from being faster
        if (moveDir.lengthSq() > 0) {
            moveDir.normalize()

            const speed = moveSpeed * (shift ? sprintMultiplier : 1)

            sphereRef.current.position.addScaledVector(
                moveDir,
                speed * delta
            )
        }

        // Keep sphere on ground
        sphereRef.current.position.y = 0.5
    })

    return (
        <>
            <primitive object={object} />

            {1 &&
                <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, -0.01, 0]}
                >
                    <planeGeometry args={[50, 50, 50, 50]} />

                    <meshBasicMaterial
                        color="lime"
                        wireframe
                        side={DoubleSide}
                    />
                </mesh>
            }

            <mesh ref={sphereRef} position={[0, 0, 0]}>
                <sphereGeometry args={[0.5, 24, 24]} />
                <meshBasicMaterial color="orange" />
            </mesh>
        </>
    )
}
