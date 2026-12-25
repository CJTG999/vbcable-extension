const status=document.getElementById("status");
document.getElementById("start").onclick=async()=>{
 try{
  const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});
  const audioTracks=stream.getAudioTracks();
  if(!audioTracks.length){stream.getTracks().forEach(t=>t.stop());status.textContent="No shared audio. In Chrome's picker, enable Share audio.";return;}
  const ctx=new AudioContext(),source=ctx.createMediaStreamSource(new MediaStream(audioTracks)),gain=ctx.createGain(),dest=ctx.createMediaStreamDestination(),player=new Audio();
  gain.gain.value=Number(document.getElementById("volume").value)/100;
  source.connect(gain);gain.connect(dest);player.srcObject=dest.stream;player.autoplay=true;
  const devices=await navigator.mediaDevices.enumerateDevices();
  const cable=devices.find(d=>d.kind==="audiooutput"&&/cable input|vb-audio|virtual cable/i.test(d.label));
  if(cable&&player.setSinkId)await player.setSinkId(cable.deviceId);
  await player.play();status.textContent=cable?"Capturing and routing to "+cable.label:"Capturing audio. Set this extension page's audio output to your virtual cable in Chrome/Windows.";
  document.getElementById("volume").oninput=e=>{gain.gain.value=e.target.value/100;document.getElementById("val").textContent=e.target.value+"%";};
  stream.getVideoTracks()[0]?.addEventListener("ended",()=>{audioTracks.forEach(t=>t.stop());ctx.close();player.pause();status.textContent="Screen sharing ended.";});
  document.getElementById("stop").onclick=()=>{stream.getTracks().forEach(t=>t.stop());ctx.close();player.pause();status.textContent="Stopped.";};
 }catch(e){status.textContent="Capture cancelled or failed: "+e.message;}
};