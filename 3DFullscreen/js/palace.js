
$( document ).ready(function() {
	var scene = new THREE.Scene();
	var scene2 = new THREE.Scene();
	var controls;
	var renderer;

	renderer = new THREE.WebGLRenderer({
		alpha: true,
		antialiasing: true
	});
	renderer.sortObjects = true;
	renderer.setPixelRatio(2);
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.setClearColor(0x000000, 0);
	renderer.autoClear = false;

	document.body.appendChild(renderer.domElement);
	var loader = new THREE.JSONLoader(); // init the loader util
	var textureLoader = new THREE.TextureLoader();
	var tex;
	// create a camera
	var camera = new THREE.PerspectiveCamera(55, window.innerWidth / innerHeight, 0.1, 20000);
	var combVec = new THREE.Vector3(-45, 15, 45);
	camera.position.set(combVec.x, combVec.y, combVec.z);
	camera.lookAt(new THREE.Vector3(0, 20, 50));
	//controls = new cameraControls(camera, new THREE.Vector3(0, 1, 0), 0.0001);
	controls = new THREE.OrbitControls(camera);
	controls.addEventListener('change', render);
	scene.fog = new THREE.Fog(0x6283AA, 200, 700);

	//create the empty groups for the scene heirarchy
	var group_l = new THREE.Object3D();
	var group_r = new THREE.Object3D();
	var group_main = new THREE.Object3D();

	//create a variable to hold the total radius of the stars, sky, sprites etc...
	var universe = 3000;
	var skyRadius = universe * 0.5;


	//create the background
	var geometry = new THREE.SphereGeometry(universe, 128, 128);
	var skyTex = textureLoader.load('sourceimages/palace/sky.png');
	skyTex.wrapS = skyTex.wrapT = THREE.RepeatWrapping;


	skyUniforms = {
			offset: {type: 'f', value: 0},
			skyTexture: {type: 't', value: skyTex }
		};

	var skyMaterial = new THREE.ShaderMaterial( {
					uniforms: skyUniforms,
					vertexShader: document.getElementById( 'skyVertexShader' ).textContent,
					fragmentShader: document.getElementById( 'skyFragmentShader').textContent,
					side: THREE.BackSide,
					transparent: true,
					blending: THREE.AdditiveBlending,
				} );
				
	skyMaterial.depthWrite = true;
	var sky = new THREE.Mesh(geometry, skyMaterial);
	scene2.add(sky);


	//create a cubeCamera for the reflections on the palace
	cubeCamera = new THREE.CubeCamera(1, universe * 2, 1024); // parameters: near, far, resolution
	cubeCamera.renderTarget.texture.minFilter = THREE.LinearMipMapLinearFilter; // mipmap filter
	scene.add(cubeCamera);

	// create a key light
	var pointLight1 = new THREE.PointLight(0xFFFFFF);
	pointLight1.position.set(0, 30, 20);
	pointLight1.intensity = 1;
	scene.add(pointLight1);

	// create a key light
	var pointLight2 = new THREE.PointLight(0xAAAAEE);
	pointLight2.position.set(0, -20, -20);
	pointLight2.intensity = .5;
	scene.add(pointLight2);

	var offset = 0;
	// load the palace
	loader.load('models/palace/palace.js', function(geometry) {
		var palTex = textureLoader.load('sourceimages/palace/palace_mix.jpg');
		
		var lightMap = textureLoader.load('sourceimages/palace/palace_lightmap.jpg');

		var marbleYellowTex = textureLoader.load('sourceimages/palace/marble.jpg');
		marbleYellowTex.wrapS = marbleYellowTex.wrapT = THREE.RepeatWrapping;

		
		var marbleRedTex = textureLoader.load('sourceimages/palace/marble_red.jpg');
		marbleRedTex.wrapS = marbleRedTex.wrapT = THREE.RepeatWrapping;

		
		uniforms1 = {
			cameraPosition: { value: camera.position},
			offset:       { value: offset},
			texture: {value: palTex },
			marbleYellowTex: {value: marbleYellowTex},
			marbleRedTex: {value: marbleRedTex},
			lightMap: {value: lightMap}
		};
		
		material = new THREE.ShaderMaterial( {
					uniforms: uniforms1,
					vertexShader: document.getElementById( 'palaceVertexShader' ).textContent,
					fragmentShader: document.getElementById( 'palaceFragmentShader').textContent,
					side: THREE.FrontSide,
					transparent: true,
					opacity: 0.5
					} );
		material.reflectivity = 0.4;
		material.side = THREE.FrontSide;
		mesh = new THREE.Mesh(geometry, material);
		mesh.position.y = 0.05;
		//hide the palace and render a cube map
	   // cubeCamera.position.y = 10;
	   // cubeCamera.position.z = 10;
	   // cubeCamera.updateCubeMap(renderer, scene);
		mesh.visible = true;
		group_main.add(mesh);
	});

	// load the Bowl
	loader.load('models/palace/bowl.js', function(geometry) {
		tex = textureLoader.load('sourceimages/palace/bowl_diffuse.jpg');
		var spec_tex = textureLoader.load('sourceimages/palace/bowl_diffuse.jpg');
		spec_tex.magFilter = THREE.NearestFilter;
		spec_tex.minFilter = THREE.NearestFilter;
		var material = new THREE.MeshBasicMaterial({
			map: tex,
			specularMap: spec_tex,
			transparent: false,
		   // envMap: cubeCamera.renderTarget,
		});
		material.reflectivity = .6;
		material.side = THREE.DoubleSide;
		mesh = new THREE.Mesh(geometry, material);
		group_l.add(mesh);
		group_l.position.y = 8;
		group_l.position.x = 26;
		group_main.add(group_l);
	});

	sparkCount = 2000;

	//create the smoke			
	var smoke_l = new smoke(1000, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 'sourceimages/particle/particle.png');
	//setTimeout(function(){ smoke_l.position.y = 2 }, 1000);
	group_l.add(smoke_l.points);
	var sparks_l = new sparks(sparkCount, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 
'sourceimages/particle/spark.png');
	sparks_l.points.position.y = 5;
	group_l.add(sparks_l.points);
	
	
	var waterTex = textureLoader.load('sourceimages/palace/water.jpg');
	waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping;
	circleUniforms = {
			circPos: {type: "v3", value: new THREE.Vector3(0, 0, 0)},
			offset: {type: "f", value: 0},
			texture: {type: "t", value: waterTex }
		};

	var circleMat = new THREE.ShaderMaterial( {
					uniforms: circleUniforms,
					vertexShader: document.getElementById( 'circleVertexShader' ).textContent,
					fragmentShader: document.getElementById( 'circleFragmentShader').textContent,
					side: THREE.DoubleSide,
					transparent: true,
					blending: THREE.AdditiveBlending,
				} );
	
	var circleGeo = new THREE.CircleGeometry( 6.5, 32 );
	var circle = new THREE.Mesh( circleGeo, circleMat );
	circle.rotation.x = 1.552;
	circle.position.y = 6;
	
	var circPos = new THREE.Vector3();
	circPos.setFromMatrixPosition( circle.matrixWorld );
	circleUniforms.circPos.value = circPos;
	
	group_l.add( circle );


	// load the Bowl
	loader.load('models/palace/bowl.js', function(geometry) {
		tex = textureLoader.load('sourceimages/palace/bowl_diffuse.jpg');
		var spec_tex = textureLoader.load('sourceimages/palace/bowl_diffuse.jpg');
		spec_tex.magFilter = THREE.NearestFilter;
		spec_tex.minFilter = THREE.NearestFilter;
		var material = new THREE.MeshBasicMaterial({
			map: tex,
			specularMap: spec_tex,
			transparent: false,
		  //  envMap: cubeCamera.renderTarget,
		});
		material.reflectivity = .6;
		material.side = THREE.DoubleSide;
		mesh = new THREE.Mesh(geometry, material);
		group_r.add(mesh);
		group_r.position.y = 8;
		group_r.position.x = -26;
		group_main.add(group_r);
	});

	//create the smoke			
	var smoke_r = new smoke(1000, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 'sourceimages/particle/particle.png');
	//setTimeout(function(){ smoke_r.position.y = 2 }, 1000);
	group_r.add(smoke_r.points);
	var sparks_r = new sparks(sparkCount, camera, 'glsl/smokeVertexShader.glsl', 'glsl/smokeFragmentShader.glsl', 
'sourceimages/particle/spark.png');
	sparks_r.points.position.y = 5;
	group_r.add(sparks_r.points);
	var circleGeo = new THREE.CircleGeometry( 6.5, 32 );
	var circle = new THREE.Mesh( circleGeo, circleMat );
	circle.rotation.x = 1.552;
	circle.position.y = 6;
	group_r.add( circle );
	
	scene.add(group_main);

	//calculate the distance for the moons
	var diff = (universe - skyRadius) / 2;
	var dist = (skyRadius + diff) * -1;

	//create the small moon
	var map = textureLoader.load("sourceimages/palace/small_moon.png");
	var material = new THREE.SpriteMaterial({
		map: map,
		color: 0xffffff,
		transparent: true,
		opacity: 1,
		fog: false,
	});
	
	material.depthWrite = false;
	var sprite = new THREE.Sprite(material);
	sprite.material.depthTest = false;
	sprite.position.set(0, 0, dist);
	var scale = 500;
	sprite.scale.set(scale, scale, scale);
	var small_moon_group = new THREE.Object3D();
	small_moon_group.position.set(0, 0, 0);
	small_moon_group.add(sprite);
	small_moon_group.rotation.x = (Math.PI / 19);
	small_moon_group.rotation.y = (Math.PI / 9) * -1;
	scene2.add(small_moon_group);

	//create the BIG moon
	var map = textureLoader.load("sourceimages/palace/big_moon.png");
	var material = new THREE.SpriteMaterial({
		map: map,
		color: 0xffffff,
		transparent: true,
		opacity: 1,
		fog: false,
	});
	
	material.depthWrite = false;
	material.blending = THREE.NormalBlending;
	var sprite = new THREE.Sprite(material);
	sprite.position.set(0, 0, dist);
	var scale = 1200;
	sprite.scale.set(scale, scale, scale);
	var moon_group = new THREE.Object3D();
	moon_group.position.set(0, 0, 0);
	moon_group.add(sprite);
	moon_group.rotation.x = .1;
	moon_group.rotation.y = (Math.PI / 4) * -1;
	scene2.add(moon_group);
	scene2.add(small_moon_group);
	
	var strs = new stars(1000, 2900, 'glsl/starsVertexShader.glsl', 'glsl/starsFragmentShader.glsl', 'sourceimages/particle/sparkle.png');
	scene2.add(strs.points);


	/*
	//create only one material for all the sprite stars
	var map = textureLoader.load("sourceimages/palace/nova.png");
	var material = new THREE.SpriteMaterial({
		map: map,
		color: 0xffffff,
		transparent: true,
		opacity: 1,
		fog: false
	});
	material.depthWrite = false;
	material.blending = THREE.NormalBlending;


	//create the geometry for the sprite stars at random positions
	var center = new THREE.Vector3(0, 0, 0);
	var outSphr = new THREE.Sphere(center, universe);
	var nnrSphr = new THREE.Sphere(center, skyRadius);
	for (var i = 0; i < 100; i++) {
		var pos = universe * 2;
		var randPos = new THREE.Vector3((Math.random() * pos) - (pos / 2), (Math.random() * pos), (Math.random() * pos) - (pos / 2));
		if (!nnrSphr.containsPoint(randPos) && outSphr.containsPoint(randPos)) {
			var sprite = new THREE.Sprite(material);
			sprite.position.set(randPos.x, randPos.y, randPos.z);
			var scale = (Math.random() * 100) + 50;
			sprite.scale.set(scale, scale, scale);
			scene.add(sprite);
		} else {
			i--;
		}
	}
	*/

	var simplex = new SimplexNoise();
	var count = Math.random() * 10;
	var scalePos = .015;


	function setAspectRatio() {
		camera.aspect = window.innerWidth / window.innerHeight;
		camera.updateProjectionMatrix();
		renderer.setSize(window.innerWidth, window.innerHeight);
	}

	window.onresize = setAspectRatio;


	var render = function() {
		smoke_l.animate();
		smoke_r.animate();
		sparks_l.animate();
		sparks_r.animate();
		circleMat.uniforms.offset.value += 0.01;
		skyMaterial.uniforms.offset.value += -1;
		//cubeCamera.updateCubeMap(renderer, scene);
		count += .0025;
		group_r.position.x += (simplex.noise2D(count, count - 5) * scalePos);
		group_r.position.y += (simplex.noise2D(count + 1, count - 5) * scalePos);
		group_r.position.z += (simplex.noise2D(count + 2, count - 6) * scalePos);

		group_l.position.x += (simplex.noise2D(count, count - 3) * scalePos);
		group_l.position.y += (simplex.noise2D(count + 5, count - 2) * scalePos);
		group_l.position.z += (simplex.noise2D(count + 4, count - 1) * scalePos);

		group_main.position.x += (simplex.noise2D(count, count - 3) * 0.025);
		group_main.position.y += (simplex.noise2D(count + 5, count - 2) * 0.025);
		group_main.position.z += (simplex.noise2D(count + 4, count - 1) * 0.025);
		//group_main.rotation.y += -0.001;

		group_r.rotation.y += (Math.PI / 300);
		group_l.rotation.y += (Math.PI / 300);

		requestAnimationFrame(render);
		
		renderer.clear();
		
		renderer.render( scene2, camera );
		
		renderer.clearDepth();
		
		renderer.render(scene, camera);
		controls.update();
	};

	render();

});
