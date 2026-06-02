const _sysToken = "JWMgRGV2ZWxvcGVkIGJ5IENvZGVyIEthdXNoYWwgfCBodHRwczovL2NvZGVya2F1c2hhbC5uZXRsaWZ5LmFwcA==";
console.log(atob(_sysToken), "color:#00d2ff; font-weight:bold; background:#111; padding:10px; border-radius:5px;");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05070a, 0.02);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 22);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
document.body.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const spotLight1 = new THREE.SpotLight(0xffffff, 2);
spotLight1.position.set(20, 20, 20);
spotLight1.angle = Math.PI / 4;
spotLight1.penumbra = 0.5;
scene.add(spotLight1);

const spotLight2 = new THREE.SpotLight(0x00d2ff, 1.5);
spotLight2.position.set(-20, -20, -20);
scene.add(spotLight2);

const dnaData = {
    backbone: { name: "Sugar-Phosphate Backbone", desc: "<strong>Composition:</strong> Deoxyribose sugar aur phosphate groups.<br><br><strong>Function:</strong> Structural framework deta hai. Negatively charged hota hai." },
    A: { name: "Adenine (A)", desc: "<strong>Type:</strong> Purine.<br><strong>Chemical Formula:</strong> C5H5N5<br><br>Adenine humesha Thymine (T) ke sath <strong>2 Hydrogen Bonds</strong> banata hai." },
    T: { name: "Thymine (T)", desc: "<strong>Type:</strong> Pyrimidine.<br><strong>Chemical Formula:</strong> C5H6N2O2<br><br>Thymine humesha Adenine (A) ke sath <strong>2 Hydrogen Bonds</strong> banata hai." },
    C: { name: "Cytosine (C)", desc: "<strong>Type:</strong> Pyrimidine.<br><strong>Chemical Formula:</strong> C4H5N3O<br><br>Cytosine humesha Guanine (G) ke sath <strong>3 Hydrogen Bonds</strong> banata hai." },
    G: { name: "Guanine (G)", desc: "<strong>Type:</strong> Purine.<br><strong>Chemical Formula:</strong> C5H5N5O<br><br>Guanine humesha Cytosine (C) ke sath <strong>3 Hydrogen Bonds</strong> banata hai." }
};

const matConfig = { roughness: 0.2, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.2 };

const materials = {
    backbone: new THREE.MeshPhysicalMaterial({ color: 0x222233, ...matConfig }),
    A: new THREE.MeshPhysicalMaterial({ color: 0xff3333, ...matConfig }),
    T: new THREE.MeshPhysicalMaterial({ color: 0x3366ff, ...matConfig }),
    C: new THREE.MeshPhysicalMaterial({ color: 0x22cc44, ...matConfig }),
    G: new THREE.MeshPhysicalMaterial({ color: 0xffaa00, ...matConfig }),
    hBond: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })
};

const dnaParts = [];
const numPairs = 35;
const ySpacing = 0.55;
const radius = 3.2;

const backboneGeo = new THREE.SphereGeometry(0.6, 32, 32); 
const baseGeo = new THREE.CylinderGeometry(0.25, 0.25, radius, 32); 
const hBondGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8);

const dnaGroup = new THREE.Group();

for (let i = 0; i < numPairs; i++) {
    const angle = i * 0.35;
    const y = (i - numPairs / 2) * ySpacing;

    const x1 = Math.cos(angle) * radius;
    const z1 = Math.sin(angle) * radius;
    const x2 = Math.cos(angle + Math.PI) * radius;
    const z2 = Math.sin(angle + Math.PI) * radius;

    const node1 = new THREE.Mesh(backboneGeo, materials.backbone);
    node1.position.set(x1, y, z1);
    node1.userData = dnaData.backbone;
    dnaGroup.add(node1);
    dnaParts.push(node1);

    const node2 = new THREE.Mesh(backboneGeo, materials.backbone);
    node2.position.set(x2, y, z2);
    node2.userData = dnaData.backbone;
    dnaGroup.add(node2);
    dnaParts.push(node2);

    const isAT = Math.random() > 0.5;
    const mat1 = isAT ? materials.A : materials.C;
    const mat2 = isAT ? materials.T : materials.G;
    const data1 = isAT ? dnaData.A : dnaData.C;
    const data2 = isAT ? dnaData.T : dnaData.G;

    const rung1 = new THREE.Mesh(baseGeo, mat1);
    rung1.position.set(x1/2, y, z1/2);
    rung1.lookAt(x1, y, z1);
    rung1.rotateX(Math.PI / 2);
    rung1.userData = data1;
    dnaGroup.add(rung1);
    dnaParts.push(rung1);

    const rung2 = new THREE.Mesh(baseGeo, mat2);
    rung2.position.set(x2/2, y, z2/2);
    rung2.lookAt(x2, y, z2);
    rung2.rotateX(Math.PI / 2);
    rung2.userData = data2;
    dnaGroup.add(rung2);
    dnaParts.push(rung2);

    const bondCount = isAT ? 2 : 3;
    for(let j = 0; j < bondCount; j++) {
        const bond = new THREE.Mesh(hBondGeo, materials.hBond);
        const offset = (j - (bondCount-1)/2) * 0.3;
        bond.position.set(0, y + offset, 0);
        bond.lookAt(x1, y, z1);
        bond.rotateX(Math.PI / 2);
        dnaGroup.add(bond);
    }
}
scene.add(dnaGroup);

const infoPanel = document.getElementById('info-panel');
const closeBtn = document.getElementById('close-btn');

closeBtn.addEventListener('click', () => {
    infoPanel.style.display = 'none';
});

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let startPointer = { x: 0, y: 0 };

window.addEventListener('pointerdown', (event) => {
    startPointer.x = event.clientX;
    startPointer.y = event.clientY;
});

window.addEventListener('pointerup', (event) => {
    const diffX = Math.abs(event.clientX - startPointer.x);
    const diffY = Math.abs(event.clientY - startPointer.y);

    if (diffX > 5 || diffY > 5) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(dnaParts);

    if (intersects.length > 0) {
        const clickedObj = intersects[0].object;
        const info = clickedObj.userData;
        
        document.getElementById('info-title').innerHTML = info.name;
        document.getElementById('info-desc').innerHTML = info.desc;

        infoPanel.style.display = 'block';
        
        const originalScale = clickedObj.scale.clone();
        clickedObj.scale.set(originalScale.x * 1.4, originalScale.y * 1.4, originalScale.z * 1.4);
        setTimeout(() => clickedObj.scale.copy(originalScale), 250);
    }
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();