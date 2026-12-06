
function indexforward()
{
	var threedpages = new Array();
	threedpages[0] = "head_fs.html";
	threedpages[1] = "demon_fs.html";
	threedpages[2] = "spaceship_fs.html";
	threedpages[3] = "mcqueen_fs.html";
	threedpages[4] = "palace_fs.html";

	var currentpageURL = window.location.pathname;
	var currentpagetokens = currentpageURL.split("/");
	var lasttoken = currentpagetokens.length;
	var currentpage = currentpagetokens[lasttoken - 1];

	var index = 0;
	for (var i = 0; i < threedpages.length; i++){
		if (threedpages[i] == currentpage){
			index = (i + 1) % 5;
		}
	}

	window.location = threedpages[index];
}

function createNextButton(){	
	//create the next button
	var nextBtn = document.createElement("h2");
	nextBtn.setAttribute('onclick', 'indexforward();');
	nextBtn.innerHTML = "NEXT MODEL>";
	nextBtn.style.position="absolute";
	document.body.appendChild(nextBtn);
	nextBtn.style.position="absolute";
}

function buildNavMenu()
{
	var navItems = new Array("HOME", "GALLERY", "RESUME", "SCRIPTS", "LINKS", "TUTORIAL", "CONTACT");

	//create the navigation list
	var navList = document.createElement("ul");
	for(var i = 0; i < navItems.length; i++){
		navList.innerHTML += "<li ><a id='" + navItems[i] + "' href = '../" + navItems[i].toLowerCase() + ".shtml'>" + navItems[i] + "</h1></li>";
	}	
	document.body.appendChild(navList);
	
	$( "#HOME" ).attr( "href", "../index.html" );
	$( "#GALLERY" ).attr( "href", "../galleryPages/stills.shtml" );
	
	//create the title
	var label = document.createElement("h1");
	label.innerHTML = "BEN BATHEN TECHNICAL ARTIST";
	document.body.appendChild(label);

	//create the directions
	var directions = document.createElement("h3");
	directions.innerHTML = "LEFT CLICK AND DRAG TO ROTATE<br/> MIDDLE MOUSE BUTTON TO ZOOM<br/> RIGHT CLICK TO PAN";

	document.body.appendChild(directions);
}