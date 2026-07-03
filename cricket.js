function hitBall(){

    let ball=document.getElementById("ball");

    let x=Math.random()*500+80;
    let y=Math.random()*330+50;

    ball.style.left=x+"px";
    ball.style.top=y+"px";

}