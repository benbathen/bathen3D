importGLSL("glsl/smokeVertexShader.glsl", "glsl/smokeFragmentShader.glsl");

var camera = new THREE.PerspectiveCamera(27, window.innerWidth / window.innerHeight, 1, 10000);
var scene = new THREE.Scene();
var renderer = new THREE.WebGLRenderer({
	antialias: false
});
var textureLoader = new THREE.TextureLoader();
var controls = new THREE.OrbitControls(camera);
controls.addEventListener('change', render);
var points;



function rand(xmin, xmax) {
	// random real number in range {min, max}, including min but excluding max
	return Math.random() * (xmax - xmin) + xmin;
}

function init(count) {
	camera.position.set(-30, 100, -100);
	camera.lookAt(new THREE.Vector3(0, 30, 0));

	var particles = count;
	var geometry = new THREE.BufferGeometry();
	var positions = new Float32Array(particles * 3);
	var velocities = new Float32Array(particles * 3);
	var size = new Float32Array(particles);
	var maxAge = new Float32Array(particles);
	var opacity = new Float32Array(particles);
	var radius = 3;
	for (var i = 0; i < positions.length; i += 3) {

		positions[i] = Math.cos(i) * rand(-radius, radius);
		positions[i + 1] = rand(-1, 30);
		positions[i + 2] = Math.sin(i) * rand(-radius, radius);

		velocities[i] = rand(-.25, .25);
		velocities[i + 1] = rand(0.75, 1.5);
		velocities[i + 2] = rand(-.25, .25);
	}

	for (var i = 0; i < positions.length; i++) {
		size[i] =  rand(32, 80);
		maxAge[i] = rand(20, 24);
		opacity[i] =  rand(0.25, 1.0);
	}

	geometry.addAttribute('position', new THREE.BufferAttribute(positions, 3));
	geometry.addAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
	geometry.addAttribute('size', new THREE.BufferAttribute(size, 1));
	geometry.addAttribute('maxAge', new THREE.BufferAttribute(maxAge, 1));
	geometry.addAttribute('opacity', new THREE.BufferAttribute(opacity, 1));

	geometry.computeBoundingSphere();

	var texture = textureLoader.load('sourceimages/particle/particle.png');

	var uniforms = {
		texture: {
			type: "t",
			value: texture
		},
		time: {
			type: "f",
			value: 0.0
		}
	};

	var material = new THREE.ShaderMaterial({
		uniforms: uniforms,
		vertexShader: document.getElementById('smokeVertexShader').textContent,
		fragmentShader: document.getElementById('smokeFragmentShader').textContent,
		transparent: true,
		alphaTest: 0.5,
	});

	material.depthTest = false;

	points = new THREE.Points(geometry, material);
	scene.add(points);


	renderer.setClearColor(0x555555);
	renderer.setPixelRatio(window.devicePixelRatio);
	renderer.setSize(window.innerWidth, window.innerHeight);
	document.body.appendChild(renderer.domElement);
}

function setAspectRatio() {
	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();
	renderer.setSize(window.innerWidth, window.innerHeight);
}

window.onresize = setAspectRatio;

function animate(){
	points.material.uniforms.time.value += 0.1;
	render();
}

function render() {
	requestAnimationFrame(animate);
	var time = Date.now() * 0.001;
	renderer.render(scene, camera);
	//controls.update();
}
init(1000);
animate();
