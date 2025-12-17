import * as THREE from 'three';

// --- Global Variables ---
let scene, camera, renderer;
let terrain, shapes = [];
let audioContext, analyser, dataArray, source;

// --- Initialization ---
function init() {
    // 1. Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x1a0b2e, 0.02); // Deep purple fog

    // 2. Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    camera.position.y = 2;

    // 3. Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // Alpha true for background visibility if needed
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('app').appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xff00ff, 1);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // 5. Objects (Initial Placeholder)
    createTerrain();
    createShapes();

    // 6. Events
    window.addEventListener('resize', onWindowResize);

    // 7. Loop
    animate();
}

function createTerrain() {
    // Grid terrain
    // 64x64 segments to ensure we have enough vertices for smooth waves
    const geometry = new THREE.PlaneGeometry(30, 30, 64, 64);
    const material = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        wireframe: true,
        transparent: true,
        opacity: 0.5
    });
    terrain = new THREE.Mesh(geometry, material);
    terrain.rotation.x = -Math.PI / 2;
    scene.add(terrain);
}

function createShapes() {
    // Add multiple floating shapes
    const geometries = [
        new THREE.IcosahedronGeometry(0.8),
        new THREE.TorusGeometry(0.6, 0.2, 16, 100),
        new THREE.OctahedronGeometry(0.8)
    ];

    const colors = [0xff00ff, 0xffff00, 0x00ff00];
    const positions = [
        { x: 0, y: 3, z: 0 },
        { x: -4, y: 4, z: -2 },
        { x: 4, y: 2, z: -2 }
    ];

    for (let i = 0; i < 3; i++) {
        const material = new THREE.MeshBasicMaterial({ color: colors[i], wireframe: true });
        const shape = new THREE.Mesh(geometries[i], material);
        shape.position.set(positions[i].x, positions[i].y, positions[i].z);
        scene.add(shape);
        shapes.push(shape);
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    // Default animation
    if (terrain) {
        // terrain.rotation.z += 0.002;
    }

    updateAudioData();

    shapes.forEach(shape => {
        shape.rotation.x += 0.01;
        shape.rotation.y += 0.01;
    });

    renderer.render(scene, camera);
}

// --- UI Handling ---
// Move listeners before init to ensure they attach even if init fails
const btnMic = document.getElementById('btn-mic');
const btnDemo = document.getElementById('btn-demo');

if (btnMic) {
    btnMic.addEventListener('click', () => {
        console.log('Mic button clicked');
        startVisualizer('mic');
    });
} else {
    console.error('Mic button not found!');
}

if (btnDemo) {
    btnDemo.addEventListener('click', () => {
        console.log('Demo button clicked');
        startVisualizer('demo');
    });
} else {
    console.error('Demo button not found!');
}

// Start
try {
    init();
} catch (e) {
    console.error("Initialization error:", e);
    alert("3D failed to initialize. Check console.");
}

// --- Audio Variables ---
// Moved to top to avoid TDZ

function startVisualizer(sourceType) {
    document.getElementById('overlay').classList.add('hidden');
    console.log(`Starting with source: ${sourceType}`);

    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (sourceType === 'mic') {
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                source = audioContext.createMediaStreamSource(stream);
                setupAnalyser();
                // Note: Mic source usually shouldn't be connected to destination to avoid feedback loop
            })
            .catch(err => console.error('Error accessing microphone:', err));
    } else if (sourceType === 'demo') {
        const audio = new Audio('https://p.scdn.co/mp3-preview/f83458d6611ae9589420f71c447ac9d2e3049cb8?cid=162b7dc01f3a4a2ca983d0c9d536161c'); // Creative Commons/Preview snippet
        audio.crossOrigin = "anonymous";
        audio.loop = true;
        audio.play();

        source = audioContext.createMediaElementSource(audio);
        setupAnalyser();
        analyser.connect(audioContext.destination); // Connect to speakers
    }
}

function setupAnalyser() {
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);
    source.connect(analyser);
    console.log("Audio Initialized");
}

function updateAudioData() {
    if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        // dataArray now contains frequency data (0-255)
        // We will map this to visual parameters

        // Example: Use low freq (bass) for scale
        const lowerHalf = dataArray.slice(0, dataArray.length / 2);
        const lowerMax = Math.max(...lowerHalf);
        const lowerAvg = lowerHalf.reduce((a, b) => a + b, 0) / lowerHalf.length;

        const scale = 1 + (lowerAvg / 256) * 1.5;

        shapes.forEach(shape => {
            shape.scale.set(scale, scale, scale);
        });

        // Example: Terrain displacement can go here
        updateTerrain(dataArray);
    }
}

function updateTerrain(data) {
    if (!terrain) return;

    const positions = terrain.geometry.attributes.position.array;
    // PlaneGeometry(w, h, wSeg, hSeg) has (wSeg+1) * (hSeg+1) vertices.
    // 64 segments -> 65 * 65 vertices.
    const widthVerts = 65;

    // We will scroll the terrain by shifting data or using a time offset
    // Simpler approach: Map frequency data to center rows and propagate out?
    // Or just map Y-position (which acts as Z-depth in 3D) to frequency bins.

    // Let's create a rolling landscape effect.
    // We already have vertex data.

    // For a synthwave grid, we typically want the audio to deform the "horizon" or create ripples.
    // Let's map frequency to the first few rows (closest to camera or farthest) and smooth it out.
    // But since the camera is stationary, let's just make the whole grid react.

    let k = 0;
    for (let i = 0; i < widthVerts; i++) {
        for (let j = 0; j < widthVerts; j++) {
            // Get data index (wrap around data array length)
            const dataIndex = (i * j) % data.length;
            const freqValue = data[dataIndex];

            // Apply displacement to Z (perpendicular to plane)
            // positions is [x, y, z, x, y, z...]
            // The plane is initialized flat on Z=0 (local space), then rotated.
            // So we modify local Z.

            // Smooth it out
            const z = (freqValue / 256.0) * 2.0;

            // To prevent chaotic noise, perhaps only apply to the center or create a wave?
            // Let's try simple per-vertex mapping first.
            positions[3 * k + 2] = z; // Local Z

            k++;
        }
    }
    terrain.geometry.attributes.position.needsUpdate = true;
}
