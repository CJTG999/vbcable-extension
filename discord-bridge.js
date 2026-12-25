(() => {
  if (window.__discordAudioBridgeLoaded) return;
  window.__discordAudioBridgeLoaded = true;
  const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  let sharedStream=null, sharedContext=null, sharedGain=null, sharedSource=null, statusEl=null, gainSlider=null;

  function status(text){if(statusEl)statusEl.textContent=text;}
  async function stopCapture(){
    if(sharedStream)sharedStream.getTracks().forEach(t=>t.stop());
    sharedStream=null;
    if(sharedSource){try{sharedSource.disconnect();}catch{}}
    if(sharedContext){try{await sharedContext.close();}catch{}}
    sharedContext=null;sharedSource=null;sharedGain=null;
    status("Stopped. Discord will use your normal mic.");
  }
  async function startCapture(){
    try{
      sharedStream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});
      const tracks=sharedStream.getAudioTracks();
      if(!tracks.length){sharedStream.getTracks().forEach(t=>t.stop());sharedStream=null;status("No audio captured. Enable Share audio in Chrome's picker.");return;}
      sharedContext=new AudioContext();
      if(sharedContext.state==="suspended")await sharedContext.resume();
      sharedSource=sharedContext.createMediaStreamSource(new MediaStream(tracks));
      sharedGain=sharedContext.createGain();
      sharedGain.gain.value=Number(gainSlider.value)/100;
      sharedSource.connect(sharedGain);
      status("Screen audio captured. Toggle Discord mic off/on to refresh its input.");
      sharedStream.getVideoTracks()[0]?.addEventListener("ended",stopCapture);
    }catch(err){status("Capture cancelled/failed: "+(err.message||err));}
  }
  navigator.mediaDevices.getUserMedia=async function(constraints){
    const mic=await originalGetUserMedia(constraints);
    if(!sharedGain||!constraints||!constraints.audio)return mic;
    try{
      const destination=sharedContext.createMediaStreamDestination();
      const micSource=sharedContext.createMediaStreamSource(new MediaStream(mic.getAudioTracks()));
      micSource.connect(destination);
      sharedGain.connect(destination);
      status("Screen audio mixed into Discord's microphone stream.");
      return new MediaStream([...mic.getVideoTracks(),...destination.stream.getAudioTracks()]);
    }catch(err){status("Mixing failed: "+err.message);return mic;}
  };
  function addPanel(){
    if(!document.body||document.getElementById("discord-audio-bridge-panel"))return;
    const panel=document.createElement("div");
    panel.id="discord-audio-bridge-panel";
    panel.innerHTML='<div style="font-weight:700;margin-bottom:8px">Audio Bridge</div><button id="dab-start">Share screen audio</button> <button id="dab-stop">Stop</button><label style="display:block;margin-top:10px;font-size:12px">Volume <span id="dab-value">100%</span><input id="dab-volume" type="range" min="0" max="100" value="100" style="width:100%;margin-top:6px"></label><div id="dab-status" style="font-size:11px;color:#c8cce0;margin-top:8px;line-height:1.4">Ready. Start sharing, then toggle Discord mic off/on.</div><button id="dab-hide" style="margin-top:8px;background:#343743">Hide</button>';
    panel.style.cssText="position:fixed;z-index:2147483647;right:18px;bottom:100px;width:230px;padding:14px;border-radius:12px;background:#1b1d26;color:#fff;font:13px system-ui;box-shadow:0 8px 30px #0008;border:1px solid #45495a";
    const style=document.createElement("style");
    style.textContent="#discord-audio-bridge-panel button{border:0;border-radius:7px;padding:8px 10px;background:#5865f2;color:#fff;cursor:pointer;margin-right:5px;font-weight:600}#discord-audio-bridge-panel input{accent-color:#5865f2}";
    panel.append(style);document.body.append(panel);
    statusEl=panel.querySelector("#dab-status");gainSlider=panel.querySelector("#dab-volume");
    panel.querySelector("#dab-start").addEventListener("click",startCapture);
    panel.querySelector("#dab-stop").addEventListener("click",stopCapture);
    gainSlider.addEventListener("input",()=>{if(sharedGain)sharedGain.gain.value=Number(gainSlider.value)/100;panel.querySelector("#dab-value").textContent=gainSlider.value+"%";});
    panel.querySelector("#dab-hide").addEventListener("click",()=>panel.remove());
  }
  const observer=new MutationObserver(()=>{if(document.body){addPanel();observer.disconnect();}});
  observer.observe(document.documentElement,{childList:true,subtree:true});
  if(document.body)addPanel();
})();