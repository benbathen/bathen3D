
var cameraControls = function (camera, target, speed) {
	this.startX = 0;
	this.startY = 0;
	this.panSpeed = speed;
	this.target = target;
	this.camera = camera;

	document.addEventListener('mousedown', onDocumentMouseDown, false);
	function onDocumentMouseDown(e) {
		if (event.which == 1) {
			startX = e.clientX;
			startY = e.clientY;

			addEventListener("mousemove", moved);
			e.preventDefault();
		}
	}

	function moved(e) {
		if (e.which != 1) {
			removeEventListener("mousemove", moved);
		} else {

			var endX = e.clientX;
			var endY = e.clientY;

			var deltaX = endX - startX;
			var deltaY = endY - startY;

			var tx = -1 * deltaX * 0.0001;
			var ty = deltaY * 0.0001;

			camera.translateX(tx);
			camera.translateY(ty);
		}
	}

	window.addEventListener("wheel", zoom);

	function zoom(e) {
		camera.translateZ(e.deltaY / 100);

	}
}


cameraControls.prototype.setPanSpeed = function (speed) {
	this.panSpeed = speed;
}

cameraControls.prototype.setTarget = function (target) {
	this.target = target;
}

cameraControls.prototype.update = function () {
	this.camera.lookAt( this.target );
}








