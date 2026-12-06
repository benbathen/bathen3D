function generateDonut(d3, queue) {
	'use strict';
	d3.select("svg").remove();
	
	function dataNode(label, count) {
		this.label = label;
		this.count = count;
	}
	
	var dataset = [];
	var passengerLarge = 0;
	var passengerSmall = 0;
	var cargoLarge = 0;
	var cargoSmall = 0;
	if(queue != null && queue != undefined && queue.length > 0){
		for(var i = 0; i < queue.length; i++){
			if(queue[i].type == 'passenger' && queue[i].size == 'large'){
				passengerLarge++;
			}else if(queue[i].type == 'passenger' && queue[i].size == 'small'){
				passengerSmall++;
			}else if(queue[i].type == 'cargo' && queue[i].size == 'large'){
				cargoLarge++;
			}else{
				cargoSmall++;
			}
		}
		dataset.push(new dataNode('passengerLarge', passengerLarge));
		dataset.push(new dataNode('passengerSmall', passengerSmall));
		dataset.push(new dataNode('cargoLarge', cargoLarge));
		dataset.push(new dataNode('cargoSmall', cargoSmall));
	}else{
		dataset.push(new dataNode('passengerLarge', 1));
	}
	

	var total = passengerLarge + passengerSmall + cargoLarge + cargoSmall;
	
	function getPassengerCount(passengerString){
			switch(passengerString) {
			case "passengerLarge":
				return passengerLarge;
			case "passengerSmall":
				return passengerSmall;
			case "cargoLarge":
				return cargoLarge;	
			case "cargoSmall":
				return cargoSmall;	
			default:
				return 0;
		}
	}
	
	function getPercent(passengerString){
		var passengerCount = getPassengerCount(passengerString);
		var passengerPercent = ( passengerCount / total ) * 100 || 0;
		return passengerPercent;
	}

	
	var width = $('#chart').width();
	var height = $("#chart").height();
	var radius = Math.min(width, height) / 2;
	var donutWidth = 80; 

	var svg = d3.select('#chart')
		.append('svg')
		.attr('width', width )
		.attr('height', height)
		.append('g')
		.attr('transform', 'translate(' + (width / 2) +	',' + (height / 2) + ')');

			
	var arc = d3.arc()
		.innerRadius(radius - donutWidth) 
		.outerRadius(radius);

	var pie = d3.pie()
		.value(function(d) {
			return d.count;
		})
		.sort(null);

	var path = svg.selectAll('path')
		.data(pie(dataset))
		.enter()
		.append('path')
		.attr('d', arc)
		.attr('stroke', 'black')
		.attr('stroke-width', 1.5)
		.attr("transform", "translate(12.5, 12.5)")
		.attr("transform", "scale(0.8)")
		.attr('acType', function(d){return d.data.label})
		.attr('fill', function(d, i) {
			if(d.data.label == 'passengerLarge'){
				return 'darkgreen';
			}else if(d.data.label == 'passengerSmall'){
				return 'lightgreen';
			}else if(d.data.label == 'cargoLarge'){
				return 'darkblue';
			}else{
				return 'lightblue';
			}
		})
		.text('passenger')
		.on("mouseover", showLabels)
		.on("mousemove", showLabels)
		.on("mouseout", hideLabels);
		

	function showLabels(){
		console.log(this);
		var point = [0, 0];
		point = d3.mouse(this);
		$('#dataLabels').css('left', point[0] - 145);
		$('#dataLabels').css('top', point[1] + 165);
		$('#dataLabels').show();
		var stats = $('#dataLabels').children();
		
		for(var i = 0; i < stats.length; stats++){
			var acType = this.getAttribute("acType");
			$('#stats').text(acType + ":   " + getPercent(acType).toPrecision(3) + "%");
			$('#stats').show();
		};
	}
	
	function hideLabels(){
		console.log(this);
		var point = [0, 0];
		point = d3.mouse(this);
		$('#dataLabels').hide();
	}

};

generateDonut(d3, []);