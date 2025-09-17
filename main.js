// Three.js is now loaded globally from CDN

const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, 0.1, 1000);
camera.position.set(0,0,5);
const controls = new THREE.OrbitControls(camera, renderer.domElement);

// === Lights ===
scene.add(new THREE.DirectionalLight(0xffffff, 1).position.set(5,10,5));
scene.add(new THREE.AmbientLight(0x404040));

// === Test cube to verify scene is working ===
const testGeometry = new THREE.BoxGeometry(1, 1, 1);
const testMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const testCube = new THREE.Mesh(testGeometry, testMaterial);
testCube.position.set(0, 0, 0);
scene.add(testCube);
console.log('Test cube added to scene');

// === Load FBX model ===
const loader = new THREE.FBXLoader();
loader.load('./model.fbx', (fbx)=>{
  console.log('FBX loaded successfully:', fbx);
  console.log('FBX bounding box:', fbx.geometry.boundingBox);
  fbx.scale.set(0.01,0.01,0.01); // adjust scale if needed
  scene.add(fbx);
  console.log('FBX added to scene');
}, (progress) => {
  console.log('Loading progress:', (progress.loaded / progress.total * 100) + '%');
}, (error) => {
  console.error('Error loading FBX:', error);
});

// === Path points ===
const points = [
  new THREE.Vector3(-2,0,0),
  new THREE.Vector3(-1,1,1),
  new THREE.Vector3(0,0,2),
  new THREE.Vector3(1,-1,1),
  new THREE.Vector3(2,0,0),
  new THREE.Vector3(-2,0,0) // close the loop
];
const curve = new THREE.CatmullRomCurve3(points, true);
const tubeGeo = new THREE.TubeGeometry(curve, 400, 0.05, 12, true);

// === Flowing texture ===
const canvas = document.createElement('canvas');
canvas.width = 256; canvas.height = 16;
const ctx = canvas.getContext('2d');
const grad = ctx.createLinearGradient(0,0,canvas.width,0);
grad.addColorStop(0.0,'rgba(255,255,255,0.0)');
grad.addColorStop(0.5,'rgba(255,255,255,1.0)');
grad.addColorStop(1.0,'rgba(255,255,255,0.0)');
ctx.fillStyle = grad;
ctx.fillRect(0,0,canvas.width,canvas.height);

const tex = new THREE.CanvasTexture(canvas);
tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
tex.repeat.set(10,1);

const tubeMat = new THREE.MeshBasicMaterial({
  map: tex,
  color: 0x66ccff,
  transparent: true
});
const tube = new THREE.Mesh(tubeGeo, tubeMat);
scene.add(tube);

// === Bloom effect ===
const composer = new THREE.EffectComposer(renderer);
composer.addPass(new THREE.RenderPass(scene, camera));
composer.addPass(new THREE.UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight),
  1.0, // strength
  0.6, // radius
  0.0  // threshold
));

// === Resize ===
addEventListener('resize', ()=>{
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

// === Animate ===
function animate(){
  requestAnimationFrame(animate);
  tubeMat.map.offset.x = (tubeMat.map.offset.x + 0.01) % 1; // flow speed
  composer.render();
}
animate();
