(function () {
	'use strict';

	Bathen3D.onReady(function () {
		var scene = new THREE.Scene();
		var renderer = Bathen3D.createRenderer({ antialias: true });
		renderer.setClearColor(0xFFCC22, 1);
		document.body.appendChild(renderer.domElement);

		var loader = new THREE.JSONLoader();
		var textureLoader = new THREE.TextureLoader();

		var group = new THREE.Object3D();

		// Load the body mesh
		loader.load('models/demon/body.js', function (geometry) {
			var bodyTex = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/body_color.gif');
			var material = new THREE.MeshBasicMaterial({
				map: bodyTex,
				transparent: false,
				opacity: 1,
				side: THREE.FrontSide
			});
			group.add(new THREE.Mesh(geometry, material));
		}, undefined, function () {});

		// Load the head and hands mesh
		loader.load('models/demon/head_hands.js', function (geometry) {
			var headTex = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/facehands_color.gif');
			var material = new THREE.MeshBasicMaterial({
				map: headTex,
				transparent: false,
				opacity: 1,
				side: THREE.FrontSide
			});
			group.add(new THREE.Mesh(geometry, material));
		}, undefined, function () {});

		// Load the teeth mesh
		loader.load('models/demon/teeth.js', function (geometry) {
			var teethTex = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/eyes_teeth.png');
			var material = new THREE.MeshBasicMaterial({
				map: teethTex,
				transparent: true,
				opacity: 0.99,
				side: THREE.FrontSide
			});
			group.add(new THREE.Mesh(geometry, material));
		}, undefined, function () {});

		// Ground contact shadow plane
		var shadowTex = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/shadow.png');
		var shadowPlane = new THREE.Mesh(
			new THREE.PlaneGeometry(2, 2),
			new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.99 })
		);
		shadowPlane.rotation.set(Math.PI / -2, 0, 0);
		group.add(shadowPlane);

		function setRepeat(tex) {
			tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
		}

		var map1 = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/ground/ground_color2.jpg', setRepeat);
		var map2 = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/ground/ground_displacement.jpg', setRepeat);
		var dispMap = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/ground/fractal_grime.jpg', setRepeat);
		var transition = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/ground/ground_colorTransition.jpg', setRepeat);

		// Displaced ground plane using custom GLSL shader
		var groundMat = new THREE.ShaderMaterial({
			uniforms: {
				map1: { value: map1 },
				map2: { value: map2 },
				transition: { value: transition },
				dispMap: { value: dispMap }
			},
			vertexShader: document.getElementById('groundVertexShader').textContent,
			fragmentShader: document.getElementById('groundFragmentShader').textContent,
			wireframe: false,
			transparent: false
		});

		var groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(128, 128, 128, 128), groundMat);
		groundPlane.position.y = -0.05;
		groundPlane.rotation.set(Math.PI / -2, 0, 0);
		group.add(groundPlane);

		scene.add(group);

		// Camera & OrbitControls
		var camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
		camera.position.set(4, 3, 4);
		camera.rotation.set(0, 0, 0);
		var controls = new THREE.OrbitControls(camera);

		// Background sky dome
		var bgTex = Bathen3D.getTexture(textureLoader, 'sourceimages/demon/background.gif', setRepeat);
		var backgroundMesh = new THREE.Mesh(
			new THREE.SphereGeometry(50, 32, 32, 0, Math.PI * 2.0, 0, Math.PI / 2.0),
			new THREE.MeshBasicMaterial({
				map: bgTex,
				side: THREE.BackSide
			})
		);
		scene.add(backgroundMesh);

		Bathen3D.bindResize(renderer, camera);
		Bathen3D.registerCleanup(function () {
			Bathen3D.disposeScene(scene, renderer);
		});

		// Single render pass per frame (eliminates previous redundant double render)
		Bathen3D.createLoop(function () {
			group.rotation.y += 0.00025;
			controls.update();
			renderer.render(scene, camera);
		});
	});
})();
