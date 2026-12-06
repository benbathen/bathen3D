"use strict"

angular.module('aircraftApp', []);

angular.module('aircraftApp').controller('MainController', ['$scope', function($scope){
	//global variable to contain the air traffic control system
	$scope.atcs = null;
	
	$scope.type = "passenger";
	$scope.size = "small";

	//define an object of type airTrafficControlSystem
	function airTrafficControlSystem() {
		this.queue = [];
		this.dequeued = [];
		this.number = 0;
	}
	
	airTrafficControlSystem.prototype.getQueue = function(){
		return this.queue.slice();
	}
	
	airTrafficControlSystem.prototype.getDequeued = function(){
		return this.dequeued.slice();
	}

	//functions for the air traffic control system
	airTrafficControlSystem.prototype.incrementNum = function() {
		this.number = this.number + 1;
		return this.number;
	}

	//function to enqueue an aircraft.
	airTrafficControlSystem.prototype.enqueue = function() {
		var index = this.queue.length;
		var number = this.incrementNum();
		generateDonut(d3, $scope.atcs.queue.slice());
		var newAircraft = new aircraft(index, $scope.type, number, $scope.size, new Date());
		this.queue.push(newAircraft);
	}

	airTrafficControlSystem.prototype.getArrayOfSmallPlanes = function(planeArr) {
		var arrayOfSmallPlanes = [];
		for (var i = 0; i < planeArr.length; i++) {
			if (planeArr[i].size == 'small') {
				arrayOfSmallPlanes.push(planeArr[i]);
			}
		}
		return arrayOfSmallPlanes;
	}

	airTrafficControlSystem.prototype.getArrayOfLargePlanes = function(planeArr) {
		var arrayOfLargePlanes = [];
		for (var i = 0; i < planeArr.length; i++) {
			if (planeArr[i].size == 'large') {
				arrayOfLargePlanes.push(planeArr[i]);
			}
		}
		return arrayOfLargePlanes;
	}

	airTrafficControlSystem.prototype.getArrayOfPassengerPlanes = function() {
		var arrayOfPassengerPlanes = [];
		for (var i = 0; i < this.queue.length; i++) {
			if (this.queue[i].type == 'passenger') {
				arrayOfPassengerPlanes.push(this.queue[i]);
			}
		}
		return arrayOfPassengerPlanes;
	}

	airTrafficControlSystem.prototype.getArrayOfCargoPlanes = function() {
		var arrayOfCargoPlanes = [];
		for (var i = 0; i < this.queue.length; i++) {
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
		for (var i = 0; i < this.queue.length; i++) {
			this.queue[i].index = i;
		}
	}

	airTrafficControlSystem.prototype.getFirstEnqueued = function(planeArr) {
		var indexToRemove = -1;
		if (planeArr.length > 0) {
			var currDate = planeArr[0].timeEnqueued;
			for (var i = 0; i < planeArr.length - 1; i++) {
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
		var indexToRemove = -1;

		if (!this.isQueueEmpty()) {
			var arrayOfPlanes = this.getArrayOfPassengerPlanes();

			if (arrayOfPlanes.length == 0) {
				arrayOfPlanes = this.getArrayOfCargoPlanes();
			}

			var largePlanes = this.getArrayOfLargePlanes(arrayOfPlanes);

			if (largePlanes.length > 0) {
				indexToRemove = this.getFirstEnqueued(largePlanes);
			} else {
				var smallPlanes = this.getArrayOfSmallPlanes(arrayOfPlanes);
				if (smallPlanes.length > 0) {
					indexToRemove = this.getFirstEnqueued(smallPlanes);
				}
			}

			if (indexToRemove != -1) {
				this.queue[indexToRemove].timeDequeued = new Date();
				this.queue[indexToRemove].datedqstring = this.queue[indexToRemove].formatDateString(this.queue[indexToRemove].timeDequeued);
				this.dequeued.push(this.queue[indexToRemove]);
				this.queue.splice(indexToRemove, 1);
				this.resetIndexes();
			}
		} else {
			showSysMsg( "THE QUEUE IS EMPTY, YOU NEED TO ENQUEUE MORE AIRCRAFT IN ORDER TO USE THE DEQUEUE BUTTON." );
		}
		generateDonut(d3, $scope.atcs.queue.slice());
	}


	//define an object of type aircraft
	function aircraft(index, type, number, size, date) {
		this.index = index;
		this.name = this.getRandomName();
		this.number = number;
		this.type = type,
		this.size = size,
		this.timeEnqueued = date;
		this.datestring = this.formatDateString(this.timeEnqueued);
		this.timeDequeued = null;
		this.datedqstring = null;
	}
	
	aircraft.prototype.formatDateString = function (date){
		var hours = date.getHours();
		if (hours > 12) {
			hours -= 12;
		} else if (hours === 0) {
		   hours = 12;
		}
		
		return date.getDay() + "/" + date.getMonth() + "/" + date.getYear() + " " + hours + ":" + date.getMinutes() + ":" + date.getSeconds() + ":" + date.getMilliseconds();
	}

	//function to generate a random name for each airplane.  made up of airline names and a random number.
	aircraft.prototype.getRandomName = function(){
		var airlines = ["Alaska ", "American", "Delta", "Lufthansa", "Southwest", "Jet Blue", "Carrier", "Hawaiian", "Frontier", "Spirit", "United", "Virgin"];
		var airline = airlines[ Math.floor( Math.random() * airlines.length ) ];
		var number = Math.floor(Math.random() * 10000);
		var name = airline + "-" + number;
		return name;
	}

	//add a toString method to the aircraft object
	aircraft.prototype.toString = function aircraftToString() {
		var ret = this.name + " # " + this.number + '  ' + this.type + '  ' + this.size;
		return ret;
	}

	$scope.boot = function (){
		$scope.atcs= new airTrafficControlSystem();
		var options = {	year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric',	minute: 'numeric', second: 'numeric', hour12: false	};
		generateDonut(d3, $scope.atcs.queue.slice());
		showSysMsg("REBOOTED THE SYSTEM: " + new Date().toLocaleString("en-us", options) + "  the queue has been cleared...");
	}
	
	function showSysMsg(msg){
		document.getElementById("systemMsg").innerHTML="";
		$("#systemMsg").append(msg);
		$("#systemMsg").show();
		setTimeout(function(){ $("#systemMsg").fadeOut(500); }, 2000);
	}
	
	//functions to attach to the buttons with error checking...
	$scope.enqueue = function () {
		document.getElementById("systemMsg").innerHTML="";
		if ($scope.atcs== null) {
			showSysMsg("SYSTEM MUST BE BOOTED  BEFORE YOU CAN ENQUEUE AIRCRAFT!!");

		} else {
			$scope.atcs.enqueue();
		}
	}

	$scope.dequeue = function () {
		document.getElementById("systemMsg").innerHTML="";
		if ($scope.atcs== null) {
			showSysMsg("SYSTEM MUST BE BOOTED  BEFORE YOU CAN DEQUEUE AN AIRCRAFT!!");
		} else {
			$scope.atcs.dequeue();
		}
	}
}]);





