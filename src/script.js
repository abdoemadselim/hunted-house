import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/Addons.js"
import GUI from "lil-gui"
import { Timer } from "three/addons/Addons.js"
import { Sky } from 'three/addons/objects/Sky.js'

const gui = new GUI()

// Textures
// -- Color textures: albedo, diffuse, base color (theses represents colors)
// -- Data textures: normal maps, roughness maps, AO(ambient occlusion), height maps (displacement)

// sRGB: stores colors in 3 channels (RGB where each channel pixel brightness is stored in 8 bits (0(dark): 255(white)))
// each combination of the different 3 channels values results in a single different color

// sRGB doesn't use linear storage (128 is not half light as 255) (as human eye perceive light as less, so 128 should be bright than half of the light)
// Linear VS sRGB
// linear: 155 --> ~180 (sRGB)

// why we need to set the colorspace of texture to sRGB first in threejs?
// ThreeJS assumes linear encoding, thus would apply light to the values as it is (for instance 128 in sRGB  should be less in linear, and not 128, thus the pixels would be wrongly lighter), 
// where it's sRGB and 125 should be converted to linear first 
// by setting the color space to sRGB --> threejs converts it to linear first, and then apply the lightening to it, and then convert them back to sRGB

const canvas = document.querySelector(".webgl")

// scene
const scene = new THREE.Scene()

// Lights
const ambientLight = new THREE.AmbientLight("#86cdff", 0.275)
const directionalLight = new THREE.DirectionalLight("#86cdff", 1)
directionalLight.position.set(3, 2, -8)

const doorLight = new THREE.PointLight("#ff7d46", 5)
doorLight.position.set(0, 2.2, 2.5)

scene.add(ambientLight)
scene.add(directionalLight)
scene.add(doorLight)

// Textures
const textureLoader = new THREE.TextureLoader()
const floorAlphaTexture = textureLoader.load("/textures/floor/alpha.webp")

// Floor Textures

// A: AO (ambient occlusion)
// R: Roughness: 0.0 (perfectly smooth: perfectly reflect images on it like mirrors or polished metal), 1 (perfectly rough, reflect blurred image) 
// M: Metalness: 0.0 (non-metal, thus doesn't reflect at all like wood and stone), 1 (metal like gold or steel)
// It stores the data of each map in one of the three channels (RGB)
const floorARMTexture = textureLoader.load("/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_arm_1k.webp") // diffuse = the color applied it
const floorColorTexture = textureLoader.load('/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_diff_1k.webp')
const floorDisplacementTexture = textureLoader.load('/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_disp_1k.webp')
const floorNormalTexture = textureLoader.load("/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_nor_gl_1k.webp") // displacement (grayscale: white is the highest, black is the lowest) = move the vertices up and down to give depth

floorColorTexture.repeat.set(8, 8)
floorNormalTexture.repeat.set(8, 8)
floorARMTexture.repeat.set(8, 8)
floorDisplacementTexture.repeat.set(8, 8)

floorColorTexture.wrapS = THREE.RepeatWrapping
floorARMTexture.wrapS = THREE.RepeatWrapping
floorNormalTexture.wrapS = THREE.RepeatWrapping
floorDisplacementTexture.wrapS = THREE.RepeatWrapping

floorColorTexture.wrapT = THREE.RepeatWrapping
floorARMTexture.wrapT = THREE.RepeatWrapping
floorNormalTexture.wrapT = THREE.RepeatWrapping
floorDisplacementTexture.wrapT = THREE.RepeatWrapping

floorColorTexture.colorSpace = THREE.SRGBColorSpace


// Walls Textures
const wallARMTexture = textureLoader.load("/textures/wall/castle_brick_broken_06_1k/castle_brick_broken_06_arm_1k.webp") // diffuse = the color applied it
const wallColorTexture = textureLoader.load('/textures/wall/castle_brick_broken_06_1k/castle_brick_broken_06_diff_1k.webp')
const wallNormalTexture = textureLoader.load("/textures/wall/castle_brick_broken_06_1k/castle_brick_broken_06_nor_gl_1k.webp") // displacement (grayscale: white is the highest, black is the lowest) = move the vertices up and down to give depth

wallColorTexture.colorSpace = THREE.SRGBColorSpace

// Roof textures
const roofARMTexture = textureLoader.load("/textures/roof/plank_flooring_04_1k/plank_flooring_04_arm_1k.webp") // diffuse = the color applied it
const roofColorTexture = textureLoader.load('/textures/roof/plank_flooring_04_1k/plank_flooring_04_diff_1k.webp')
const roofNormalTexture = textureLoader.load("/textures/roof/plank_flooring_04_1k/plank_flooring_04_nor_gl_1k.webp") // displacement (grayscale: white is the highest, black is the lowest) = move the vertices up and down to give depth

roofColorTexture.colorSpace = THREE.SRGBColorSpace

roofColorTexture.repeat.set(3, 1)
roofNormalTexture.repeat.set(3, 1)
roofARMTexture.repeat.set(3, 1)

roofColorTexture.wrapS = THREE.RepeatWrapping
roofARMTexture.wrapS = THREE.RepeatWrapping
roofNormalTexture.wrapS = THREE.RepeatWrapping

// Door textures
const doorColorTexture = textureLoader.load('/textures/door/color.webp')
const doorAlphaTexture = textureLoader.load('/textures/door/alpha.webp')
const doorAmbientOcclusionTexture = textureLoader.load('/textures/door/ambientOcclusion.webp')
const doorHeightTexture = textureLoader.load('/textures/door/height.webp')
const doorNormalTexture = textureLoader.load('/textures/door/normal.webp')
const doorMetalnessTexture = textureLoader.load('/textures/door/metalness.webp')
const doorRoughnessTexture = textureLoader.load('/textures/door/roughness.webp')

doorColorTexture.colorSpace = THREE.SRGBColorSpace

// Bush textures
const bushARMTexture = textureLoader.load("/textures/bush/leaves_forest_ground_1k/leaves_forest_ground_arm_1k.webp") // diffuse = the color applied it
const bushColorTexture = textureLoader.load('/textures/bush/leaves_forest_ground_1k/leaves_forest_ground_diff_1k.webp')
const bushNormalTexture = textureLoader.load("/textures/bush/leaves_forest_ground_1k/leaves_forest_ground_nor_gl_1k.webp") // displacement (grayscale: white is the highest, black is the lowest) = move the vertices up and down to give depth

bushColorTexture.repeat.set(2, 1)
bushARMTexture.repeat.set(2, 1)
bushNormalTexture.repeat.set(2, 1)

bushColorTexture.wrapS = THREE.RepeatWrapping
bushARMTexture.wrapS = THREE.RepeatWrapping
bushNormalTexture.wrapS = THREE.RepeatWrapping

bushColorTexture.colorSpace = THREE.SRGBColorSpace

// Grave textures
const graveARMTexture = textureLoader.load("/textures/grave/plastered_stone_wall_1k/plastered_stone_wall_arm_1k.webp") // diffuse = the color applied it
const graveColorTexture = textureLoader.load('/textures/grave/plastered_stone_wall_1k/plastered_stone_wall_diff_1k.webp')
const graveNormalTexture = textureLoader.load("/textures/grave/plastered_stone_wall_1k/plastered_stone_wall_nor_gl_1k.webp") // displacement (grayscale: white is the highest, black is the lowest) = move the vertices up and down to give depth

graveColorTexture.repeat.set(0.3, 0.4)
graveARMTexture.repeat.set(0.3, 0.4)
graveNormalTexture.repeat.set(0.3, 0.4)

graveColorTexture.wrapS = THREE.RepeatWrapping
graveARMTexture.wrapS = THREE.RepeatWrapping
graveNormalTexture.wrapS = THREE.RepeatWrapping

graveColorTexture.colorSpace = THREE.SRGBColorSpace

// Meshes
// Floor
const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20, 100, 100),
    new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        alphaMap: floorAlphaTexture,
        transparent: true, // to make the alphamap work (it informs three that the material could be transparent)
        map: floorColorTexture,
        displacementMap: floorDisplacementTexture,
        normalMap: floorNormalTexture,
        aoMap: floorARMTexture,
        roughnessMap: floorARMTexture,
        metalnessMap: floorARMTexture,
        displacementScale: 0.3,
        displacementBias: -0.2
    })
)
floorMesh.rotateX(-Math.PI / 2)
scene.add(floorMesh)

gui.add(floorMesh.material, "displacementScale").min(0).max(1).step(0.001).name("floorDisplacementScale")
gui.add(floorMesh.material, "displacementBias").min(-1).max(1).step(0.001).name("floorDisplacementBias")

// House Container
const house = new THREE.Group()
scene.add(house)

// Walls
const walls = new THREE.Mesh(
    new THREE.BoxGeometry(4, 2.5, 4),
    new THREE.MeshStandardMaterial({
        map: wallColorTexture,
        aoMap: wallARMTexture,
        metalnessMap: wallARMTexture,
        roughnessMap: wallARMTexture,
        normalMap: wallNormalTexture
    })
)

walls.position.y += 1.25
house.add(walls)

// Roof
const roof = new THREE.Mesh(
    new THREE.ConeGeometry(3.5, 1.5, 4),
    new THREE.MeshStandardMaterial({
        map: roofColorTexture,
        metalnessMap: roofARMTexture,
        roughnessMap: roofARMTexture,
        aoMap: roofARMTexture,
        normalMap: roofNormalTexture
    })
)

roof.rotateY(Math.PI / 4)
roof.position.y += 0.75 + 2.5
house.add(roof)

// Door
const door = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.2, 100, 100),
    new THREE.MeshStandardMaterial({
        map: doorColorTexture,
        alphaMap: doorAlphaTexture,
        transparent: true,
        aoMap: doorAmbientOcclusionTexture,
        metalnessMap: doorMetalnessTexture,
        roughnessMap: doorRoughnessTexture,
        normalMap: doorNormalTexture,
        displacementMap: doorHeightTexture,
        displacementScale: 0.15,
        displacementBias: -0.04
    })
)

door.position.z = 2
door.position.y = 1.1
house.add(door)

// Window
const houseWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 1.1, 100, 100),
    new THREE.MeshStandardMaterial({
        color: 'red',
        side: THREE.DoubleSide
    })
)

houseWindow.position.z = -2.02
houseWindow.position.y = 1.25
house.add(houseWindow)

// Ghosts
const ghost1 = new THREE.PointLight("#8800ff", 6)
const ghost2 = new THREE.PointLight("#ff0088", 6)
const ghost3 = new THREE.PointLight("#ff0000", 6)

scene.add(ghost1, ghost2, ghost3)

// Bushes
const bushGeometry = new THREE.SphereGeometry(1, 16, 16)
const bushMaterial = new THREE.MeshStandardMaterial({
    color: '#ccffcc',
    map: bushColorTexture,
    aoMap: bushARMTexture,
    metalnessMap: bushARMTexture,
    roughnessMap: bushARMTexture,
    normalMap: bushNormalTexture
})

const bush1 = new THREE.Mesh(bushGeometry, bushMaterial)
bush1.scale.set(0.5, 0.5, 0.5)
bush1.position.set(0.8, 0.2, 2.2)
bush1.rotateX(-0.75)

const bush2 = new THREE.Mesh(bushGeometry, bushMaterial)
bush2.scale.set(0.25, 0.25, 0.25)
bush2.position.set(1.4, 0.1, 2.1)
bush2.rotateX(-0.75)

const bush3 = new THREE.Mesh(bushGeometry, bushMaterial)
bush3.scale.set(0.4, 0.4, 0.4)
bush3.position.set(- 0.8, 0.1, 2.2)
bush3.rotateX(-0.75)

const bush4 = new THREE.Mesh(bushGeometry, bushMaterial)
bush4.scale.set(0.15, 0.15, 0.15)
bush4.position.set(- 1, 0.05, 2.6)
bush4.rotateX(-0.75)

const graveGeometry = new THREE.BoxGeometry(0.6, 0.8, 0.2)
const graveMaterial = new THREE.MeshStandardMaterial({
    map: graveColorTexture,
    aoMap: graveARMTexture,
    metalnessMap: graveARMTexture,
    roughnessMap: graveARMTexture,
    normalMap: graveNormalTexture
})

const graves = new THREE.Group()
scene.add(graves)

for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2 // Values from 0 up to 2PI (full circle)

    const radius = 4 * Math.random() + 3
    const x = Math.cos(angle) * radius // Remember: x = cos, and y = sin (y is just a generic name, we will consider y as z here, cause we want to move the object on the x, z axises)
    const z = Math.sin(angle) * radius

    const graveMesh = new THREE.Mesh(graveGeometry, graveMaterial)
    graveMesh.position.set(x, 0.4 * Math.random(), z)

    graveMesh.rotation.x = (Math.random() - 0.5) * 0.4
    graveMesh.rotation.y = (Math.random() - 0.5) * 0.4
    graveMesh.rotation.z = (Math.random() - 0.5) * 0.4

    graves.add(graveMesh)
}

house.add(bush1, bush2, bush3, bush4)

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

// Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 11

// orbit control
const control = new OrbitControls(camera, canvas)
control.enableDamping = true

// renderer
const renderer = new THREE.WebGLRenderer({
    canvas
})
renderer.setSize(sizes.width, sizes.height)

const timer = new Timer()

// Sky
const sky = new Sky()
sky.scale.setScalar(450000);

sky.material.uniforms['turbidity'].value = 10
sky.material.uniforms['rayleigh'].value = 3
sky.material.uniforms['mieCoefficient'].value = 0.005
sky.material.uniforms['mieDirectionalG'].value = 0.7
sky.material.uniforms['sunPosition'].value.set(0.3, -0.038, -0.95)

scene.add(sky)

// Fog
scene.fog = new THREE.FogExp2("#04343f", 0.1)

const tick = () => {
    control.update()

    timer.update()
    const elapsedTime = timer.getElapsed()

    // Timer.getElapsed: the time since the start of the timer in seconds
    // * 0.5: decreases the difference in time between the two frames to half, thus half the angle, thus half the space movement
    const ghost1Angle = elapsedTime * 0.5
    const ghost1Radius = 6
    const ghost1X = Math.cos(ghost1Angle) * ghost1Radius
    const ghost1Z = Math.sin(ghost1Angle) * ghost1Radius
    const ghost1Y = Math.sin(ghost1Angle) * Math.sin(ghost1Angle * 2.34) * Math.sin(ghost1Angle * 3.45)

    ghost1.position.x = ghost1X;
    ghost1.position.y = ghost1Y;
    ghost1.position.z = ghost1Z;

    const ghost2Angle = -elapsedTime * 0.3
    const ghost2Radius = 4
    const ghost2X = Math.cos(ghost2Angle) * ghost2Radius
    const ghost2Z = Math.sin(ghost2Angle) * ghost2Radius
    const ghost2Y = Math.sin(ghost2Angle) * Math.sin(ghost2Angle * 2.34) * Math.sin(ghost2Angle * 3.45)

    ghost2.position.x = ghost2X;
    ghost2.position.y = ghost2Y;
    ghost2.position.z = ghost2Z;

    const ghost3Angle = elapsedTime * 0.23
    const ghost3Radius = 3
    const ghost3X = Math.cos(ghost3Angle) * ghost3Radius
    const ghost3Z = Math.sin(ghost3Angle) * ghost3Radius
    const ghost3Y = Math.sin(ghost3Angle) * Math.sin(ghost3Angle * 2.34) * Math.sin(ghost3Angle * 3.45)

    ghost3.position.x = ghost3X;
    ghost3.position.y = ghost3Y;
    ghost3.position.z = ghost3Z;

    renderer.render(scene, camera)
}

renderer.setAnimationLoop(tick)

// Shadows
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

directionalLight.castShadow = true
walls.castShadow = true
walls.receiveShadow = true

floorMesh.receiveShadow = true
roof.castShadow

for (const grave of graves.children) {
    grave.castShadow = true;
    grave.receiveShadow = true;
}

// Mappings
directionalLight.shadow.mapSize.width = 256;
directionalLight.shadow.mapSize.height = 256;
directionalLight.shadow.camera.top = 8
directionalLight.shadow.camera.right = 8
directionalLight.shadow.camera.bottom = - 8
directionalLight.shadow.camera.left = - 8
directionalLight.shadow.camera.near = 1
directionalLight.shadow.camera.far = 20


window.addEventListener("resize", () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height

    renderer.setSize(sizes.width, sizes.height)
})