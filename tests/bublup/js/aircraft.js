//global variable to contain the air traffic control system
var atcs;

//define an object of type airTrafficControlSystem
function airTrafficControlSystem() {
    this.queue = [];
    this.dequeued = [];
    this.number = 0;
}

//functions for the air traffic control system
airTrafficControlSystem.prototype.incrementNum = function() {
    this.number = this.number + 1;
    return this.number;
}

//function to enqueue an aircraft.
airTrafficControlSystem.prototype.enqueue = function() {
    var index = this.queue.length;
    var type = $("#typeSelector").val();
    var size = $("#sizeSelector").val();
    var number = this.incrementNum();

    var newAircraft = new aircraft(index, type, number, size, new Date());
    this.queue.push(newAircraft);
    this.redraw();
}

airTrafficControlSystem.prototype.getArrayOfSmallPlanes = function(planeArr) {
    arrayOfSmallPlanes = [];
    for (i = 0; i < planeArr.length; i++) {
        if (planeArr[i].size == 'small') {
            arrayOfSmallPlanes.push(planeArr[i]);
        }
    }
    return arrayOfSmallPlanes;
}

airTrafficControlSystem.prototype.getArrayOfLargePlanes = function(planeArr) {
    arrayOfLargePlanes = [];
    for (i = 0; i < planeArr.length; i++) {
        if (planeArr[i].size == 'large') {
            arrayOfLargePlanes.push(planeArr[i]);
        }
    }
    return arrayOfLargePlanes;
}

airTrafficControlSystem.prototype.getArrayOfPassengerPlanes = function() {
    var arrayOfPassengerPlanes = [];
    for (i = 0; i < this.queue.length; i++) {
        if (this.queue[i].type == 'passenger') {
            arrayOfPassengerPlanes.push(this.queue[i]);
        }
    }
    return arrayOfPassengerPlanes;
}

airTrafficControlSystem.prototype.getArrayOfCargoPlanes = function() {
    var arrayOfCargoPlanes = [];
    for (i = 0; i < this.queue.length; i++) {
        if (this.queue[i].type == 'cargo') {
            arrayOfCargoPlanes.push(this.queue[i]);
        }
    }
    return arrayOfCargoPlanes;
}

airTrafficControlSystem.prototype.isQueueEmpty = function() {
    if (this.queue.length == 0) {
        return true;
    }
    return false;
}

airTrafficControlSystem.prototype.resetIndexes = function() {
    for (i = 0; i < this.queue.length; i++) {
        this.queue[i].index = i;
    }
}

airTrafficControlSystem.prototype.getFirstEnqueued = function(planeArr) {
    var indexToRemove = -1;
    if (planeArr.length > 0) {
        var currDate = planeArr[0].timeEnqueued;
        for (i = 0; i < planeArr.length - 1; i++) {
            if (planeArr[i].timeEnqueued < currDate) {
                currDate = plane[i].timeEnqueued;
                indexToRemove = planeArr[i].index;
            }
        }
        if (indexToRemove == -1) {
            return planeArr[0].index;
        } else {
            return indexToRemove;
        }
    }
    return -1;
}


//function to dequeue aircraft in order of priority.
airTrafficControlSystem.prototype.dequeue = function() {
    indexToRemove = -1;
	//check if there are any aircraft in the queue
    if (!this.isQueueEmpty()) {
		//if there are iterate through and get an array of all the passenger planes
        var arrayOfPlanes = this.getArrayOfPassengerPlanes();

		//if there are no passenger planes iterate through and get an  array of all the cargo planes
        if (arrayOfPlanes.length == 0) {
            arrayOfPlanes = this.getArrayOfCargoPlanes();
        }

		//iterate through the resulting list and look for large planes
        var largePlanes = this.getArrayOfLargePlanes(arrayOfPlanes);

		//if there are large planes get the first one enqueued
        if (largePlanes.length > 0) {
            indexToRemove = this.getFirstEnqueued(largePlanes);
        } else {
			//if there are no large planes iterate through and get an array of all the small planes
            var smallPlanes = this.getArrayOfSmallPlanes(arrayOfPlanes);
            if (smallPlanes.length > 0) {
				//if there are small planes the the first one enqueued 
                indexToRemove = this.getFirstEnqueued(smallPlanes);
            }
        }

        if (indexToRemove != -1) {
            this.dequeued.push(this.queue[indexToRemove]);
            this.queue.splice(indexToRemove, 1);
            this.redraw();
            this.resetIndexes();
        }
    } else {
        var msg = document.getElementById("queue");
        msg.innerHTML = "QUEUE IS EMPTY!!";
    }
}

//function to generate dom elements from the data and append them to the display for each airplane.
//also updates the UI with dequeued airplanes.
airTrafficControlSystem.prototype.redraw = function() {
    var q = document.getElementById("queue");
    q.innerHTML = "";

    var dq = document.getElementById("dequeuedDiv");
    dq.innerHTML = "";

    for (i = 0; i < this.queue.length; i++) {
        var AC = this.queue[i];
        var domElement = document.createElement("div");
        domElement.className = 'aircraftDom';

        var nameElement = document.createElement("span");
        nameElement.className = 'nameCol';
        nameElement.innerHTML = AC.name;
        domElement.appendChild(nameElement);

        var numberElement = document.createElement("span");
        numberElement.className = 'numberCol';
        numberElement.innerHTML = "#" + AC.number;
        domElement.appendChild(numberElement);

        var typeElement = document.createElement("span");
        typeElement.className = 'typeCol';
        typeElement.innerHTML = AC.type;
        domElement.appendChild(typeElement);

        var sizeElement = document.createElement("span");
        sizeElement.className = 'sizeCol'
        sizeElement.innerHTML = AC.size;
        domElement.appendChild(sizeElement);

        var dateElement = document.createElement("span");
        dateElement.className = 'dateCol';
        options = {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
            hour12: false
        };

        dateElement.innerHTML = AC.timeEnqueued.toLocaleString('en-us', options) + ":" + AC.timeEnqueued.getMilliseconds();
        domElement.appendChild(dateElement);

        $("#queue").append(domElement);
    }

    for (i = 0; i < this.dequeued.length; i++) {
        var txt = document.createElement('div');
        txt.innerHTML = this.dequeued[i].toString();
        console.log(txt);
        dq.appendChild(txt);
    }
}

//define an object of type aircraft
function aircraft(index, type, number, size, date) {
	this.index = index;
	this.name = this.getRandomName();
	this.number = number;
	this.type = type,
	this.size = size,
	this.timeEnqueued = date;
}

//function to generate a random name for each airplane.  made up of airline names and a random number.
aircraft.prototype.getRandomName = function(){
	var airlines = ["Alaska ", "American", "Delta", "Lufthansa", "Southwest", "Jet Blue", "Carrier", "Hawaiian", "Frontier", "Spirit", "United", "Virgin"];
	var airline = airlines[ Math.floor( Math.random() * airlines.length ) ];
	var number = Math.floor(Math.random() * 10000);
	var name = airline + "-" + number;
	return name;
}


//functions for the aircraft object
aircraft.prototype.setDomElement = function() {
    var domElement = document.createElement("div");
    domElement.innerHTML = "aircraft";
    return domElement;
}

//add a toString method to the aircraft object
aircraft.prototype.toString = function aircraftToString() {
    var ret = "#" + this.number + ' ' + this.type + ' ' + this.size;
    return ret;
}

function boot() {
    atcs = new airTrafficControlSystem();
    atcs.redraw();
    var msg = document.getElementById("queue");
    options = {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: false
    };
    msg.innerHTML = "REBOOTED THE SYSTEM: " + new Date().toLocaleString("en-us", options) + " the queue has been cleared...";
}


//functions to attach to the buttons with error checking...
function enqueue() {
    if (atcs == null) {
        var msg = document.getElementById("queue");
        msg.innerHTML = "SYSTEM MUST BE BOOTED BEFORE YOU CAN ENQUEUE AIRCRAFT!!";
    } else {
        atcs.enqueue();
    }
}

function dequeue() {
    if (atcs == null) {
        var msg = document.getElementById("queue");
        msg.innerHTML = "SYSTEM MUST BE BOOTED BEFORE YOU CAN DEQUEUE AIRCRAFT!!";
    } else {
        atcs.dequeue();
    }
}