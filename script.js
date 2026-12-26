const clock =
document.getElementById("clock");

function updateClock(){
 const now = new Date();
 clock.textContent = now.toLocaleTimeString();
}

setInterval(updateClock,1000);
updateClock();


document.getElementById("startbtn").addEventListener("click" , function(){
    alert("hello , welcome bhai log");
});