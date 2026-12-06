function preExistsException(message) {
    this.message = message;
    this.name = "ArgumentException";
}


function stars(count, radius, vertexShaderPath, fragmentShaderPath, imagePath) {
    this.vertexShaderPath = vertexShaderPath;
    this.fragmentShaderPath = fragmentShaderPath;
    this.points = null;
	this.radius = radius;
    this.imagePath = imagePath;
    this.importGLSL(vertexShaderPath, fragmentShaderPath);
    this.createStars(count, this.radius);
}

stars.prototype.rand = function(xmin, xmax) {
    return Math.random() * (xmax - xmin) + xmin;
}

stars.prototype.importGLSL = function() {
	try{
		var vertexFile = this.vertexShaderPath.split('/').pop().split('.')[0]
		var fragmentFile = this.fragmentShaderPath.split('/').pop().split('.')[0]

		if ($("#" + vertexFile).length == 0 ) {
			$.ajax({
				url: this.vertexShaderPath,
				type: 'GET',
				async: false,
				success: function(data) {
					var newdiv = document.createElement("script");
					newdiv.type = 'x-shader/x-vertex';
					newdiv.id = vertexFile;
					newdiv.appendChild(document.createTextNode(data));
					$(document.body).prepend(newdiv);

				}
			})

			console.log( "imported vertexShader: " + this.vertexShaderPath );
		} else {
			throw new preExistsException("A GLSL shader named " + vertexFile + " already exists!!");
		}


		if ( $("#" + fragmentFile).length == 0 ) {
			$.ajax({
				url: this.fragmentShaderPath,
				type: 'GET',
				async: false,
				success: function(data) {
					var newdiv = document.createElement("script");
					newdiv.type = 'x-shader/x-fragment';
					newdiv.id = fragmentFile;
					newdiv.appendChild(document.createTextNode(data));
					$(document.body).prepend(newdiv);

				},
			})

			console.log( "imported fragmentShader: " + this.fragmentShaderPath );
		} else {
			throw new preExistsException("A GLSL shader named " + fragmentFile + " already exists!!");
		}
	}catch(err){
		console.log(err.message);
	}
}


stars.prototype.createStars = function(count, radius) {
    var textureLoader = new THREE.TextureLoader();
    var particles = count;
    var geometry = new THREE.BufferGeometry();
    var positions = new Float32Array(particles * 3);
    var size = new Float32Array(particles);
    var opacity = new Float32Array(particles);
    var radius = this.radius;
    for (var i = 0; i < positions.length; i += 3) {
		var rndVec = new THREE.Vector3(this.rand(-radius, radius), this.rand(-100, radius), this.rand(-radius, radius));
		rndVec = rndVec.setLength(radius);
        positions[i + 0] = rndVec.x;
        positions[i + 1] = rndVec.y;
        positions[i + 2] = rndVec.z;
    }

    for (var i = 0; i < positions.length; i++) {
        size[i] = this.rand(0, 30);
        opacity[i] = this.rand(0.01, 1.0);
    }

    geometry.addAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.addAttribute('size', new THREE.BufferAttribute(size, 1));
    geometry.addAttribute('opacity', new THREE.BufferAttribute(opacity, 1));

    geometry.computeBoundingSphere();

    var texture = textureLoader.load(this.imagePath);

    var uniforms = {
        texture: {
            type: "t",
            value: texture
        },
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
}

stars.prototype.animate = function() {
    try {
        //this.points.material.uniforms.time.value += 0.1;
    } catch (err) {
        console.log(err);
    }
}