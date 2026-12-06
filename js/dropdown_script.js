function showDD() {
    $('#dropDown').fadeIn('fast');
    var pos = $('#galleryBtn').position();
    $('#dropDown').css("left", pos.left + 20);
    $('#dropDown').css("top", pos.top + 45);
}

function hideDD() {
    setTimeout(function() {
        $('#dropDown').fadeOut('fast');
    }, 3000);
}