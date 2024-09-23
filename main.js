let scene, camera, renderer, robot, trees = [];
let moveSpeed = 0.1;
let robotBoundingBox;

function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gameCanvas') });
    renderer.setSize(window.innerWidth, window.innerHeight);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.25;
    controls.screenSpacePanning = false;
    controls.maxPolarAngle = Math.PI / 2;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    // Ground
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Load robot
    const loader = new THREE.GLTFLoader();
    loader.load('models/robot.glb', (gltf) => {
        robot = gltf.scene;
        robot.scale.set(0.5, 0.5, 0.5);
        scene.add(robot);
        robotBoundingBox = new THREE.Box3().setFromObject(robot);
        camera.position.set(0, 5, 10);
        camera.lookAt(robot.position);
    });

    // Load trees
    const colladaLoader = new THREE.ColladaLoader();
    for (let i = 0; i < 10; i++) {
        colladaLoader.load('models/tree.dae', (collada) => {
            const tree = collada.scene;
            tree.scale.set(0.5, 0.5, 0.5);
            tree.position.set(
                Math.random() * 40 - 20,
                0,
                Math.random() * 40 - 20
            );
            scene.add(tree);
            trees.push(tree);
        });
    }

    window.addEventListener('resize', onWindowResize, false);
    document.addEventListener('keydown', onKeyDown, false);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onKeyDown(event) {
    const keyCode = event.which;
    if (robot) {
        let newPosition = robot.position.clone();
        switch (keyCode) {
            case 37: // left arrow
                newPosition.x -= moveSpeed;
                break;
            case 38: // up arrow
                newPosition.z -= moveSpeed;
                break;
            case 39: // right arrow
                newPosition.x += moveSpeed;
                break;
            case 40: // down arrow
                newPosition.z += moveSpeed;
                break;
        }
        if (!checkCollision(newPosition)) {
            robot.position.copy(newPosition);
            robotBoundingBox.setFromObject(robot);
            camera.position.x = robot.position.x;
            camera.position.z = robot.position.z + 10;
            camera.lookAt(robot.position);
        }
    }
}

function checkCollision(newPosition) {
    const tempBox = robotBoundingBox.clone();
    tempBox.min.add(newPosition.sub(robot.position));
    tempBox.max.add(newPosition.sub(robot.position));
    
    for (let tree of trees) {
        const treeBox = new THREE.Box3().setFromObject(tree);
        if (tempBox.intersectsBox(treeBox)) {
            return true;
        }
    }
    return false;
}

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}

init();
animate();
