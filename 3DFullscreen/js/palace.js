(function () {
	'use strict';

	Bathen3D.onReady(function () {
		var scene = new THREE.Scene();
		var scene2 = new THREE.Scene();

		var renderer = Bathen3D.createRenderer({ alpha: true, antialias: true });
		renderer.sortObjects = true;
		renderer.setClearColor(0x000000, 0);
		renderer.autoClear = false;
		document.body.appendChild(renderer.domElement);

		var loader = new THREE.JSONLoader();
		var textureLoader = new THREE.TextureLoader();

		var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 20000);
		camera.position.set(-45, 15, 45);
		camera.lookAt(new THREE.Vector3(0, 20, 50));
		var controls = new THREE.OrbitControls(camera);
		scene.fog = new THREE.Fog(0x6283AA, 200, 700);

		var group_l = new THREE.Object3D();
		var group_r = new THREE.Object3D();
		var group_main = new THREE.Object3D();

		group_l.position.set(26, 8, 0);
		group_r.position.set(-26, 8, 0);

		var universe = 3000;
		var skyRadius = universe * 0.5;

		function setRepeat(tex) {
			tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
		}

		// Background sky dome
		var skyGeo = new THREE.SphereGeometry(universe, 128, 128);
		var skyTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/sky.png', setRepeat);
		var skyUniforms = {
			offset: { type: 'f', value: 0 },
			skyTexture: { type: 't', value: skyTex }
		};
		var skyMaterial = new THREE.ShaderMaterial({
			uniforms: skyUniforms,
			vertexShader: document.getElementById('skyVertexShader').textContent,
			fragmentShader: document.getElementById('skyFragmentShader').textContent,
			side: THREE.BackSide,
			transparent: true,
			blending: THREE.AdditiveBlending,
			depthWrite: true
		});
		scene2.add(new THREE.Mesh(skyGeo, skyMaterial));

		// Lights
		var pointLight1 = new THREE.PointLight(0xFFFFFF, 1);
		pointLight1.position.set(0, 30, 20);
		scene.add(pointLight1);

		var pointLight2 = new THREE.PointLight(0xAAAAEE, 0.5);
		pointLight2.position.set(0, -20, -20);
		scene.add(pointLight2);

		// Load the palace
		loader.load('models/palace/palace.js', function (geometry) {
			var palTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/palace_mix.jpg');
			var lightMap = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/palace_lightmap.jpg');
			var marbleYellowTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/marble.jpg', setRepeat);
			var marbleRedTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/marble_red.jpg', setRepeat);

			var palaceMat = new THREE.ShaderMaterial({
				uniforms: {
					cameraPosition: { value: camera.position },
					offset: { value: 0 },
					texture: { value: palTex },
					marbleYellowTex: { value: marbleYellowTex },
					marbleRedTex: { value: marbleRedTex },
					lightMap: { value: lightMap }
				},
				vertexShader: document.getElementById('palaceVertexShader').textContent,
				fragmentShader: document.getElementById('palaceFragmentShader').textContent,
				side: THREE.FrontSide,
				transparent: true,
				opacity: 0.5
			});
			palaceMat.reflectivity = 0.4;
			var palaceMesh = new THREE.Mesh(geometry, palaceMat);
			palaceMesh.position.y = 0.05;
			group_main.add(palaceMesh);
		});

		// Load bowl geometry & texture ONCE and instance into both left and right groups
		loader.load('models/palace/bowl.js', function (geometry) {
			var bowlTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/bowl_diffuse.jpg');
			var bowlMat = new THREE.MeshBasicMaterial({
				map: bowlTex,
				specularMap: bowlTex,
				transparent: false,
				side: THREE.DoubleSide
			});
			bowlMat.reflectivity = 0.6;
			group_l.add(new THREE.Mesh(geometry, bowlMat));
			group_r.add(new THREE.Mesh(geometry, bowlMat));
		});

		var sparkCount = 2000;

		var smoke_l = new smoke(1000, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 'sourceimages/particle/particle.png', textureLoader);
		group_l.add(smoke_l.points);
		var sparks_l = new sparks(sparkCount, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 'sourceimages/particle/spark.png', textureLoader);
		sparks_l.points.position.y = 5;
		group_l.add(sparks_l.points);

		var waterTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/water.jpg', setRepeat);
		var circleUniforms = {
			circPos: { type: 'v3', value: new THREE.Vector3(0, 0, 0) },
			offset: { type: 'f', value: 0 },
			texture: { type: 't', value: waterTex }
		};
		var circleMat = new THREE.ShaderMaterial({
			uniforms: circleUniforms,
			vertexShader: document.getElementById('circleVertexShader').textContent,
			fragmentShader: document.getElementById('circleFragmentShader').textContent,
			side: THREE.DoubleSide,
			transparent: true,
			blending: THREE.AdditiveBlending
		});

		// Share single CircleGeometry across both left and right bowls
		var circleGeo = new THREE.CircleGeometry(6.5, 32);
		var circle_l = new THREE.Mesh(circleGeo, circleMat);
		circle_l.rotation.x = 1.552;
		circle_l.position.y = 6;
		circleUniforms.circPos.value.setFromMatrixPosition(circle_l.matrixWorld);
		group_l.add(circle_l);

		var smoke_r = new smoke(1000, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 'sourceimages/particle/particle.png', textureLoader);
		group_r.add(smoke_r.points);
		var sparks_r = new sparks(sparkCount, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 'sourceimages/particle/spark.png', textureLoader);
		sparks_r.points.position.y = 5;
		group_r.add(sparks_r.points);

		var circle_r = new THREE.Mesh(circleGeo, circleMat);
		circle_r.rotation.x = 1.552;
		circle_r.position.y = 6;
		group_r.add(circle_r);

		group_main.add(group_l);
		group_main.add(group_r);
		scene.add(group_main);

		// Moons
		var diff = (universe - skyRadius) / 2;
		var dist = (skyRadius + diff) * -1;

		var smallMoonTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/small_moon.png');
		var smallMoonMat = new THREE.SpriteMaterial({
			map: smallMoonTex,
			color: 0xffffff,
			transparent: true,
			opacity: 1,
			fog: false,
			depthWrite: false,
			depthTest: false
		});
		var smallMoonSprite = new THREE.Sprite(smallMoonMat);
		smallMoonSprite.position.set(0, 0, dist);
		smallMoonSprite.scale.set(500, 500, 500);
		var small_moon_group = new THREE.Object3D();
		small_moon_group.add(smallMoonSprite);
		small_moon_group.rotation.x = Math.PI / 19;
		small_moon_group.rotation.y = (Math.PI / 9) * -1;

		var bigMoonTex = Bathen3D.getTexture(textureLoader, 'sourceimages/palace/big_moon.png');
		var bigMoonMat = new THREE.SpriteMaterial({
			map: bigMoonTex,
			color: 0xffffff,
			transparent: true,
			opacity: 1,
			fog: false,
			depthWrite: false,
			blending: THREE.NormalBlending
		});
		var bigMoonSprite = new THREE.Sprite(bigMoonMat);
		bigMoonSprite.position.set(0, 0, dist);
		bigMoonSprite.scale.set(1200, 1200, 1200);
		var moon_group = new THREE.Object3D();
		moon_group.add(bigMoonSprite);
		moon_group.rotation.x = 0.1;
		moon_group.rotation.y = (Math.PI / 4) * -1;
		scene2.add(moon_group);
		scene2.add(small_moon_group);

		var strs = new stars(1000, 2900, 'glsl/starsVertexShader.glsl', 'glsl/starsFragmentShader.glsl', 'sourceimages/particle/sparkle.png', textureLoader);
		scene2.add(strs.points);

		var simplex = new SimplexNoise();
		var count = Math.random() * 10;
		var scalePos = 0.015;
		var rotStep = Math.PI / 300;
		var circleOffsetUniform = circleMat.uniforms.offset;
		var skyOffsetUniform = skyMaterial.uniforms.offset;

		Bathen3D.bindResize(renderer, camera);
		Bathen3D.registerCleanup(function () {
			Bathen3D.disposeScene([scene, scene2], renderer);
		});

		Bathen3D.createLoop(function () {
			smoke_l.animate();
			smoke_r.animate();
			sparks_l.animate();
			sparks_r.animate();
			circleOffsetUniform.value += 0.01;
			skyOffsetUniform.value -= 1;

			count += 0.0025;
			var nL1 = simplex.noise2D(count, count - 3);
			var nL2 = simplex.noise2D(count + 5, count - 2);
			var nL3 = simplex.noise2D(count + 4, count - 1);

			group_r.position.x += simplex.noise2D(count, count - 5) * scalePos;
			group_r.position.y += simplex.noise2D(count + 1, count - 5) * scalePos;
			group_r.position.z += simplex.noise2D(count + 2, count - 6) * scalePos;

			group_l.position.x += nL1 * scalePos;
			group_l.position.y += nL2 * scalePos;
			group_l.position.z += nL3 * scalePos;

			// Reuses identical simplex noise samples instead of computing them twice per frame
			group_main.position.x += nL1 * 0.025;
			group_main.position.y += nL2 * 0.025;
			group_main.position.z += nL3 * 0.025;

			group_r.rotation.y += rotStep;
			group_l.rotation.y += rotStep;

			controls.update();
			renderer.clear();
			renderer.render(scene2, camera);
			renderer.clearDepth();
			renderer.render(scene, camera);
		});
	});
})();
