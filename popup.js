const status=document.getElementById("status");
document.getElementById("start").onclick=async()=>{try{await chrome.runtime.sendMessage({type:"START"});status.textContent="Capture started for this tab";}catch(e){status.textContent="Could not start: "+e.message;}};
document.getElementById("stop").onclick=async()=>{await chrome.runtime.sendMessage({type:"STOP"});status.textContent="Stopped";};
document.getElementById("volume").oninput=e=>{document.getElementById("val").textContent=e.target.value+"%";chrome.runtime.sendMessage({type:"VOLUME",value:Number(e.target.value)/100});};