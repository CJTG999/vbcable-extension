let ctx,stream,source,gain,destination,audio;
chrome.runtime.onMessage.addListener(async msg=>{
 if(msg.target!=="offscreen")return;
 if(msg.type==="START"){
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:{mandatory:{chromeMediaSource:"tab",chromeMediaSourceId:msg.streamId}},video:false});
   ctx=new AudioContext();source=ctx.createMediaStreamSource(stream);gain=ctx.createGain();gain.gain.value=1;
   destination=ctx.createMediaStreamDestination();source.connect(gain);gain.connect(destination);
   audio=new Audio();audio.srcObject=destination.stream;audio.autoplay=true;
   // Select the installed virtual cable's playback endpoint in Chrome's audio output picker if available.
   const devices=await navigator.mediaDevices.enumerateDevices();
   const cable=devices.find(d=>d.kind==="audiooutput"&&/cable input|vb-audio|virtual cable/i.test(d.label));
   if(cable&&audio.setSinkId)await audio.setSinkId(cable.deviceId);
   await audio.play();
  }catch(e){console.error("Audio Bridge:",e);}
 }
 if(msg.type==="VOLUME"&&gain)gain.gain.value=msg.value;
 if(msg.type==="STOP"){stream?.getTracks().forEach(t=>t.stop());audio?.pause();ctx?.close();stream=null;audio=null;ctx=null;}
});