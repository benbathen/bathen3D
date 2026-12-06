var scene = new THREE.Scene();

var camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

var renderer = new THREE.WebGLRenderer({alpha: true});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x222222);
document.body.appendChild(renderer.domElement);

var textureLoader = new THREE.TextureLoader();
var tex = textureLoader.load('sourceimages/customShader/colorMap.png');
tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
tex.repeat.set( 10, 10 );

var offset = 0.5;

uniforms1 = {
		cameraPosition: { value: camera.position},
		offset:       { value: offset},
		texture: {value: tex }
	};

var material = new THREE.ShaderMaterial( {
			uniforms: uniforms1,
			vertexShader: document.getElementById( 'vertexShader' ).textContent,
			fragmentShader: document.getElementById( 'fragmentShader').textContent,
			side: THREE.FrontSide,
			transparent: true,
			opacity: 0.5
			} );
			
var geometry = new THREE.SphereGeometry(2.75, 64, 64);

var cube = new THREE.Mesh(geometry, material);
scene.add(cube);

function getRand(min, max) {
    return Math.random() * (max - min) + min;
}


for(i = 0; i < 200; i++){
	var dup = cube.clone();
	dup.position.set(getRand(-100, 100), getRand(-100, 100), Math.random() * -100);
	scene.add(dup);
}

var render = function() {
	material.uniforms.offset.value += 0.001
	requestAnimationFrame(render);
	renderer.render(scene, camera);
	};
	
render();