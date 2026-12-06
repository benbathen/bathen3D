
THREE.DefaultLoadingManager.onProgress = function(item, loaded, total) {
	var percentage = 100 * (loaded / total);
	$("#assets").append('<br/>' + item + ' ' + loaded + ' of ' + total);
	$("#percentage").text(percentage.toPrecision(4) + '% complete');
};

THREE.DefaultLoadingManager.onLoad = function() {
	$("#assets").append('<br/>Loading Complete.');
	$("#loading").fadeOut(3000);
};

THREE.DefaultLoadingManager.onError = function(item, loaded, total) {
	//$( "#assets" ).append('<br/>Error: ' + item);
	$("#loading").fadeOut(3000);
};


//$('#3d_ui').css('opacity', 0);
$('canvas').css('opacity', 0);
//$('#3d_ui').fadeTo(2400, 1);
$('canvas').fadeTo(2400, 1);

var index = 0;

var threedpages = new Array();
threedpages[0] = "/3DFullscreen/head_fs.shtml";
threedpages[1] = "/3DFullscreen/demon_fs.shtml";
threedpages[2] = "/3DFullscreen/spaceship_fs.shtml";
threedpages[3] = "/3DFullscreen/mcqueen_fs.shtml";
threedpages[4] = "/3DFullscreen/palace_fs.shtml";


var currentpageURL = window.location.pathname;
var currentpagetokens = currentpageURL.split("/");
var lasttoken = currentpagetokens.length;
var currentpage = currentpagetokens[lasttoken - 1];

for (var i = 0; i < threedpages.length; i++) {
	if (threedpages[i].indexOf(currentpage) != -1) {
		index = i;
	}
}

function indexforward(num) {
	console.log(index);
	index = (index + num);
	if (index >= 0) {
		index = index % 5;
	} else {
		index = 5 - Math.abs(index % 5);
	}
	console.log(index);
	window.location = threedpages[index];
}





