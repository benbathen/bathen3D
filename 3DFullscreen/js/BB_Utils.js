/*
//a series of utilities for working with javascript
//
*/

//import two files one for the vertex shader and one for the fragment shader.  
//append them as special scripts at the top of the body.
function importGLSL (vertexPath, fragmentPath){
	var vertexFile = vertexPath.split('/').pop().split('.')[0]
	var fragmentFile = fragmentPath.split('/').pop().split('.')[0]		
	
	$.ajax({
		url: vertexPath,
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

	$.ajax({
		url: fragmentPath,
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
	
	return true;
}

function rand(xmin, xmax) {
	// random real number in range {min, max}, including min but excluding max
	return Math.random() * (xmax - xmin) + xmin;
}