function stars(count, radius, vertexShaderPath, fragmentShaderPath, imagePath, sharedTextureLoader) {
	this.vertexShaderPath = vertexShaderPath;
	this.fragmentShaderPath = fragmentShaderPath;
	this.points = null;
	this.radius = radius;
	this.imagePath = imagePath;

	if (typeof window.importGLSL === 'function') {
		window.importGLSL(vertexShaderPath, fragmentShaderPath);
	}
	this.createStars(count, this.radius, sharedTextureLoader);
}

stars.prototype.rand = function (xmin, xmax) {
	return Math.random() * (xmax - xmin) + xmin;
};

stars.prototype.createStars = function (count, radius, sharedTextureLoader) {
	var textureLoader = sharedTextureLoader || new THREE.TextureLoader();
	var particles = count;
	var geometry = new THREE.BufferGeometry();
	var positions = new Float32Array(particles * 3);
	var size = new Float32Array(particles);
	var opacity = new Float32Array(particles);
	var r = this.radius;

	// Single-pass initialization with scalar normalization (0 heap Vector3 allocations, fixes 3x over-iteration)
	for (var i = 0; i < particles; i++) {
		var i3 = i * 3;
		var x = this.rand(-r, r);
		var y = this.rand(-100, r);
		var z = this.rand(-r, r);
		var len = Math.sqrt(x * x + y * y + z * z) || 1;
		var scale = r / len;
		positions[i3] = x * scale;
		positions[i3 + 1] = y * scale;
		positions[i3 + 2] = z * scale;

		size[i] = this.rand(0, 30);
		opacity[i] = this.rand(0.01, 1.0);
	}

	geometry.addAttribute('position', new THREE.BufferAttribute(positions, 3));
	geometry.addAttribute('size', new THREE.BufferAttribute(size, 1));
	geometry.addAttribute('opacity', new THREE.BufferAttribute(opacity, 1));

	geometry.computeBoundingSphere();

	var texture = window.Bathen3D
		? window.Bathen3D.getTexture(textureLoader, this.imagePath)
		: textureLoader.load(this.imagePath);

	var uniforms = {
		texture: {
			type: 't',
			value: texture
		}
	};

	this.material = new THREE.ShaderMaterial({
		uniforms: uniforms,
		vertexShader: document.getElementById('starsVertexShader').textContent,
		fragmentShader: document.getElementById('starsFragmentShader').textContent,
		transparent: true,
		alphaTest: 0.5,
		blending: THREE.AdditiveBlending
	});

	this.material.depthTest = false;

	this.points = new THREE.Points(geometry, this.material);
	this.points.renderOrder = 10;
	return this.points;
};

stars.prototype.animate = function () {};