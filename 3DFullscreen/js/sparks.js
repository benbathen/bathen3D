function sparks(count, camera, vertexShaderPath, fragmentShaderPath, imagePath, sharedTextureLoader) {
	this.vertexShaderPath = vertexShaderPath;
	this.fragmentShaderPath = fragmentShaderPath;
	this.points = null;
	this.imagePath = imagePath;

	if (typeof window.importGLSL === 'function') {
		window.importGLSL(vertexShaderPath, fragmentShaderPath);
	}
	this.createSparks(count, camera, sharedTextureLoader);
}

sparks.prototype.rand = function (xmin, xmax) {
	return Math.random() * (xmax - xmin) + xmin;
};

sparks.prototype.createSparks = function (count, camera, sharedTextureLoader) {
	var textureLoader = sharedTextureLoader || new THREE.TextureLoader();
	var particles = count;
	var geometry = new THREE.BufferGeometry();
	var positions = new Float32Array(particles * 3);
	var velocities = new Float32Array(particles * 3);
	var size = new Float32Array(particles);
	var maxAge = new Float32Array(particles);
	var opacity = new Float32Array(particles);
	var color = new Float32Array(particles * 3);
	var radius = 5;
	var spread = 1.5;

	// Single-pass initialization over exactly `particles` elements (fixes 3x over-iteration)
	for (var i = 0; i < particles; i++) {
		var i3 = i * 3;
		positions[i3] = Math.cos(i3) * this.rand(-radius, radius);
		positions[i3 + 1] = this.rand(-1, 30);
		positions[i3 + 2] = Math.sin(i3) * this.rand(-radius, radius);

		velocities[i3] = this.rand(-spread, spread);
		velocities[i3 + 1] = this.rand(0.5, 10.5);
		velocities[i3 + 2] = this.rand(-spread, spread);

		color[i3] = this.rand(0.4, 0.5);
		color[i3 + 1] = this.rand(0.4, 1);
		color[i3 + 2] = this.rand(0.4, 0.5);

		size[i] = this.rand(1, 6);
		maxAge[i] = this.rand(1, 5);
		opacity[i] = this.rand(0.8, 1.0);
	}

	geometry.addAttribute('position', new THREE.BufferAttribute(positions, 3));
	geometry.addAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
	geometry.addAttribute('size', new THREE.BufferAttribute(size, 1));
	geometry.addAttribute('maxAge', new THREE.BufferAttribute(maxAge, 1));
	geometry.addAttribute('opacity', new THREE.BufferAttribute(opacity, 1));
	geometry.addAttribute('color', new THREE.BufferAttribute(color, 3));

	geometry.computeBoundingSphere();

	var texture = window.Bathen3D
		? window.Bathen3D.getTexture(textureLoader, this.imagePath)
		: textureLoader.load(this.imagePath);

	var uniforms = {
		camPos: {
			type: 'v3',
			value: camera.position
		},
		texture: {
			type: 't',
			value: texture
		},
		time: {
			type: 'f',
			value: Math.random() * 10000
		}
	};

	this.material = new THREE.ShaderMaterial({
		uniforms: uniforms,
		vertexShader: document.getElementById('sparksVertexShader').textContent,
		fragmentShader: document.getElementById('sparksFragmentShader').textContent,
		transparent: true,
		alphaTest: 0.5,
		blending: THREE.AdditiveBlending
	});

	this.material.depthTest = false;
	this.timeUniform = uniforms.time;

	this.points = new THREE.Points(geometry, this.material);
	this.points.renderOrder = 10;
	return this.points;
};

sparks.prototype.animate = function () {
	if (this.timeUniform) {
		this.timeUniform.value += 0.1;
	}
};