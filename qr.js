function generateQR(){

    let text = document.getElementById("text").value;
    let qr = document.getElementById("qrImage");

    if(text==""){
        alert("Please enter some text");
        return;
    }

    qr.src =
    "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data="
    + encodeURIComponent(text);

    qr.style.display="block";
}