var controls;
var scene = new THREE.Scene();
var renderer;

$(document).ready(function () {

    renderer = new THREE.WebGLRenderer({ antialiasing: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(2);
    renderer.setClearColor(0xFFCC22, 1);
    document.body.appendChild(renderer.domElement);

    var loader = new THREE.JSONLoader(); // init the loader util
    var textureLoader = new THREE.TextureLoader();

    var group = new THREE.Object3D();
    // load the body mesh
    loader.load('models/demon/body.js', function (geometry) {
        var body_tex = textureLoader.load('sourceimages/demon/body_color.gif');
        var material = new THREE.MeshBasicMaterial({ map: body_tex, transparent: false, opacity: 1 });
        material.side = THREE.FrontSide;
        bodymesh = new THREE.Mesh(geometry, material);
        group.add(bodymesh);
    });

    // load the head and hands mesh
    loader.load('models/demon/head_hands.js', function (geometry) {
        var head_tex = textureLoader.load('sourceimages/demon/facehands_color.gif');
        var material = new THREE.MeshBasicMaterial({ map: head_tex, transparent: false, opacity: 1 });
        material.side = THREE.FrontSide;
        headmesh = new THREE.Mesh(geometry, material);
        group.add(headmesh);
    });

    // load the teeth mesh
    loader.load('models/demon/teeth.js', function (geometry) {
        var teeth_tex = textureLoader.load('sourceimages/demon/eyes_teeth.png');
        var material = new THREE.MeshBasicMaterial({ map: teeth_tex, transparent: true, opacity: .99 });
        material.side = THREE.FrontSide;
        teethmesh = new THREE.Mesh(geometry, material);
        group.add(teethmesh);
    });

    // plane
    var shadow_tex = textureLoader.load('sourceimages/demon/shadow.png');
    var plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: shadow_tex, transparent: true, opacity: .99 }));
    plane.overdraw = true;
    plane.rotation.set(Math.PI / -2, 0, 0);
    group.add(plane);

    scene.add(group);

    var map1 = textureLoader.load('sourceimages/demon/ground/ground_color2.jpg')
    map1.wrapS = map1.wrapT = THREE.RepeatWrapping;

    var map2 = textureLoader.load('sourceimages/demon/ground/ground_displacement.jpg')
    map2.wrapS = map2.wrapT = THREE.RepeatWrapping;

    var dispMap = textureLoader.load('sourceimages/demon/ground/fractal_grime.jpg')
    dispMap.wrapS = dispMap.wrapT = THREE.RepeatWrapping;

    var transition = textureLoader.load('sourceimages/demon/ground/ground_colorTransition.jpg')
    transition.wrapS = transition.wrapT = THREE.RepeatWrapping;

    //create the ground Geometry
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


    var plane = new THREE.Mesh(new THREE.PlaneGeometry(128, 128, 128, 128), groundMat);
    plane.position.y = - 0.05;
    plane.rotation.set(Math.PI / -2, 0, 0);
    group.add(plane);

    scene.add(group);

    // create a camera
    var camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(4, 3, 4);
    camera.rotation.set(0, 0, 0);
    //controls = new cameraControls(camera, new THREE.Vector3(0, 1, 0), 0.0001);
	controls = new THREE.OrbitControls(camera);
	controls.addEventListener('change', render);



    // Load the background texture
    var texture = textureLoader.load('sourceimages/demon/background.gif');
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    var backgroundMesh = new THREE.Mesh(
        new THREE.SphereGeometry(50, 32, 32, 0, Math.PI * 2.0, 0, Math.PI / 2.0),
        new THREE.MeshBasicMaterial({
            map: texture,
            side: THREE.BackSide
        }));
    scene.add(backgroundMesh);


    function setAspectRatio() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    window.onresize = setAspectRatio;

    var render = function () {
        requestAnimationFrame(render);
        group.rotation.y += 0.00025;
        renderer.render(scene, camera);
        renderer.autoClear = false;
        renderer.clear();
        renderer.render(scene, camera);
	controls.update();
    };

    render();

});
