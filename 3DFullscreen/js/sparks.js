function preExistsException(message) {
    this.message = message;
    this.name = "ArgumentException";
}


function sparks(count, camera, vertexShaderPath, fragmentShaderPath, imagePath) {
    this.vertexShaderPath = vertexShaderPath;
    this.fragmentShaderPath = fragmentShaderPath;
    this.points = null;
    this.imagePath = imagePath;

    this.importGLSL(vertexShaderPath, fragmentShaderPath);
    this.createSparks(count, camera);
}

sparks.prototype.rand = function(xmin, xmax) {
    return Math.random() * (xmax - xmin) + xmin;
}

sparks.prototype.importGLSL = function() {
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


sparks.prototype.createSparks = function(count, camera) {
    var textureLoader = new THREE.TextureLoader();
    var particles = count;
    var geometry = new THREE.BufferGeometry();
    var positions = new Float32Array(particles * 3);
    var velocities = new Float32Array(particles * 3);
    var size = new Float32Array(particles);
    var maxAge = new Float32Array(particles);
    var opacity = new Float32Array(particles);
	var color = new Float32Array(particles * 3);
    var radius = 5;
    for (var i = 0; i < positions.length; i += 3) {

        positions[i] = Math.cos(i) * this.rand(-radius, radius);
        positions[i + 1] = this.rand(-1, 30);
        positions[i + 2] = Math.sin(i) * this.rand(-radius, radius);

		var spread = 1.5;
        velocities[i] = this.rand(-spread, spread);
        velocities[i + 1] = this.rand(0.5, 10.5);
        velocities[i + 2] = this.rand(-spread, spread);
		
		color[i + 0] = this.rand(0.4, 0.5);
		color[i + 1] = this.rand(0.4, 1);
		color[i + 2] = this.rand(0.4, 0.5);
    }

    for (var i = 0; i < positions.length; i++) {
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

    var texture = textureLoader.load(this.imagePath);

    var uniforms = {
		camPos: {
			type: "v3",
			value: camera.position
		},
        texture: {
            type: "t",
            value: texture
        },
        time: {
            type: "f",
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

    this.points = new THREE.Points(geometry, this.material);
    this.points.renderOrder = 10;
    return this.points;
}

sparks.prototype.animate = function() {
    try {
        this.points.material.uniforms.time.value += 0.1;
    } catch (err) {
        console.log(err);
    }
}