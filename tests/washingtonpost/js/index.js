// includes jQuery, but feel free to write in vanilla JS if you prefer.

//functional stuff probably not worth creating a class for...
var doc = $( 'body' );
var exampleImg = $( 'img' ).first();

var grime = document.createElement('div');
grime.id ='bkgDirt';
$( grime ).appendTo( doc );

var kingBkg = document.createElement('div');
kingBkg.id ='bkgKing';
$( kingBkg ).appendTo( doc );

var button = "<div id='dealBtn' onClick='deckOfCards.deal();'><div class='centerTxt'>CLICK TO <div id='emphasize' >DEAL</div> THE DECK OF CARDS</div></div>" ;
$( button ).appendTo( doc );

//create an object of type shuffle button
function shflBtn () {
  this.domElement = this.create();
}
//add a function to construct the shuffle button.
shflBtn.prototype.create = function () {
  var shuffleBtn = document.createElement("div");
  shuffleBtn.id = 'shflBtn';
  shuffleBtn.setAttribute('onClick', 'deckOfCards.shuffle()');
  var innerDiv = document.createElement("div");
  innerDiv.className = 'centerTxt';
  shuffleBtn.appendChild(innerDiv);
  innerDiv.innerHTML  = "CLICK TO <div id='emphasize'>SHUFFLE</div> THE DECK OF CARDS" ;
  $( shuffleBtn ).appendTo(doc);
  return shuffleBtn;
}

var shuffle = new shflBtn();


//constructor function for an object of type card...
function card(index){
  this.visible = false;
  this.index = index;
  this.suit = this.setSuit();
  this.color = this.setColor();
  this.number = this.setNumber();
  this.xCoord = this.setXCoord();
  this.yCoord = this.setYCoord();
  this.offsetX = 10;
  this.offsetY = 600;
  this.domElement = this.addCardToDom();
}

//getters for the card object
card.prototype.getSuit = function () {
  return this.suit;
}

card.prototype.getColor = function () {
  return this.color;
}

card.prototype.getNumber= function () {
  return this.number;
}

card.prototype.getXCoord = function () {
  return this.xCoord;
}

card.prototype.getYCoord = function () {
  return this.yCoord;
}



//function to add the card to the DOM.
card.prototype.addCardToDom = function (){
    //private helper function to randomly generate  a number within a positive and negative range.
    function getRandom(val) {
      max = val;
      min = val * -1;
      return Math.random() * (max - min) + min;
    }
  
    var theCard = this.createCard(this.index);
    var domElement = $(theCard).clone().appendTo(doc);
    $(domElement).addClass(this.getColor());
    var x = this.getXCoord();
    var y = this.getYCoord(); 

    $(domElement).css({
      transform: "rotate(" + getRandom(3) + "deg)",
      left: x + this.offsetX, 
      top: y + this.offsetY, 
      position:'absolute'
    });
  return domElement;
}

card.prototype.setColor = function () {
	var theColor;
	if( this.getSuit() == 'heart' || this.getSuit() == 'diamond'){
	  theColor = 'red';
  }else {	
    theColor = 'black';
  }  
  this.color = theColor;
  return theColor;
}

//get the suit for the card.
card.prototype.setSuit = function (){
  var theSuit;
  if(this.index < 13){
    theSuit = "spade";
  }else if(this.index >= 13 && i < 26){
    theSuit = "heart";
  }else if(this.index >= 26 && i < 39){
    theSuit = "diamond";
  }else{
    theSuit = "club";
  }
  this.suit = theSuit;
  return theSuit;
}

//function to get the correct number for the card.  
//remember it's not zero indexed...
card.prototype.setNumber = function (){
  var theNum = (this.index % 13) + 1;
  if(theNum == 1){ 
    return 'A'
  }else if(theNum == 11){
    return 'J';
  }else if(theNum == 12){
    return 'Q';
  }else if(theNum == 13){
    return 'K';
  }else{
    return theNum
  };
}

//function to create the tags in the upperleft and lowerright of the card.
card.prototype.createTag = function (){
  var tag = "<div class='tag topLeft'>" + this.getNumber() +"<br/>"+ this.getSuitContent() + "</div>" ;
   tag += "<div class='tag bottomRight'>" + this.getNumber() +"<br/>"+ this.getSuitContent() + "</div>" ;
  return tag;
}

//function to create the center image or unicode character
card.prototype.createCenter = function (){
  var theNum = (this.index % 13) + 1;
  var base = "<div><img class='cntrImg' src='http://www.benbathen.com/images/washington_post/";
  if(theNum == 1){ 
    var center = base + "ace.jpg' id='ace'></div>" ;
  }else if(theNum == 11){
	var center = base + "jack2.jpg'></div>" ;
  }else if(theNum == 12){
    var center = base + "queen.jpg'></div>" ;
  }else if(theNum == 13){
    var center = base + "king.jpg'></div>" ;
  }else{
      var center = "<div class='center'>" + this.getSuitContent() + "</div>" ;
  };
  return center;
}

//function to create the base card
card.prototype.createCard = function (){
  var card = "<div class='card' id=card_" + this.index + ">" + this.createTag(this.index) + this.createCenter(this.index)+"</div>";
  return card;
}

//get the content for the suit
card.prototype.getSuitContent = function (){
  if(this.index < 13){
    return "<div id='spade'>&spades;</div>";
  }else if(this.index >= 13 && i < 26){
    return "<div id='heart'>&hearts;</div>";
  }else if(this.index >= 26 && i < 39){
   return "<div id='diam'>&diams;</div>";
  }else{
    return "<div id='club'>&clubs;</div>";
  }
}

//function to generate the X (horizontal) position of the card.
card.prototype.setXCoord = function (){
  return ((this.index % 13) * 190) ;
}

//function to generate the Y (vertical) position of the card.
card.prototype.setYCoord = function getY(){
  var yCoord = Math.floor(this.index / 13) * 145;
  yCoord += this.index * 10;
  return yCoord;
}

card.prototype.spin = function () {
  //private helper function to randomly generate  a number within a positive and negative range.
  function getRandom(val) {
    max = val;
    min = val * -1;
    return Math.random() * (max - min) + min;
  }
  
  $( "#" + this.domElement[0].id ).animate({  borderSpacing: getRandom(-3) - 360 }, {
      step: function( now ) {
        $(this).css('transform','rotate('+ now +'deg)');  
      },
      duration: 800
  },'smooth');
}

card.prototype.translate = function () {
  $( "#" + this.domElement[0].id ).css({top: 0, left: 0,});
  $( "#" + this.domElement[0].id ).animate({  top: this.yCoord + this.offsetY, left: this.xCoord + this.offsetX }, 500);
  this.spin();
}

card.prototype.showCard = function (){ 
  $( "#card_" + deckOfCards.cardIndex ).fadeIn(300);
  //deckOfCards.cards[deckOfCards.cardIndex].spin();
  deckOfCards.cards[deckOfCards.cardIndex].translate();
  this.visible = true;
  
  deckOfCards.cardIndex++;
  if(deckOfCards.cardIndex == 52){
     deckOfCards.cardIndex = 0;
  }
}

card.prototype.hideCard = function (){    
  $( "#card_" + deckOfCards.cardIndex ).hide();
  deckOfCards.cardIndex++;
  if(deckOfCards.cardIndex == 52){
     deckOfCards.cardIndex = 0;
  }
  this.visible = false;
}

//create an object of type deck
function deck() {
    this.cards = this.populateCards();
    this.cardIndex = 0;
}

//add a fuction or method to populate the array of cards.
deck.prototype.populateCards = function () {
      var cardArray = [];
      for(i = 0; i < 52; i++){
        var theCard = new card(i);
        cardArray.push(theCard);
        theCard.addCardToDom();
     }
    return cardArray;
}

//add a function to deal the cards to the deck object
deck.prototype.deal = function () {
  $( exampleImg ).show();
  for(i = 0; i < this.cards.length; i++){
     this.cards[i].hideCard();
  }
  for(i = 0; i < this.cards.length; i++){
     var time = i * 200;
     setTimeout(this.cards[i].showCard, time);
  }
  $( exampleImg ).hide();
}


//still working on this.  not quite working.
//will eventually be the callback function for the shuffle button...
deck.prototype.shuffle = function () {
  for(i = 0; i < this.cards.length; i += 4){
    var rndIndex1 = i;
    var rndIndex2 = (51 - i) ;

    var cardA = this.cards[rndIndex1];
    var cardB = this.cards[rndIndex2];

    aXCoord = cardA.getXCoord();
    aYCoord = cardA.getYCoord();
    bXCoord = cardB.getXCoord();
    bYCoord = cardB.getYCoord();

    $( "#" + cardA.domElement[0].id ).css({top: bYCoord + cardB.offsetY, left: bXCoord + cardB.offsetX});
    $( "#" + cardB.domElement[0].id ).css({top: aYCoord + cardA.offsetY, left: aXCoord + cardA.offsetX});
    
    cardA.xCoord = aXCoord;
    cardA.yCoord = aYCoord;
    cardB.xCoord = bXCoord;
    cardB.yCoord = bYCoord;
    this.cards[rndIndex1].spin();
    this.cards[rndIndex2].spin();
  }
  console.log("you shuffled the deck!");
}

//create an instance of type deck
var deckOfCards = new deck();


//just for fun.  no practical application really.
function rndSpin(){
    var rndIndex = Math.floor(Math.random() * 52);
    deckOfCards.cards[rndIndex].spin();
}

setInterval(rndSpin, 2000);