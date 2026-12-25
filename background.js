let streamId=null, audio=null, ctx=null, source=null, gain=null;
chrome.runtime.onMessage.addListener((msg,sender,sendResponse)=>{
 if(msg.type==="START"){
  chrome.tabCapture.getMediaStreamId({targetTabId:sender.tab?.id},id=>{
   if(chrome.runtime.lastError){sendResponse({error:chrome.runtime.lastError.message});return;}
   streamId=id;
   chrome.offscreen.hasDocument().then(has=>has?begin(id):chrome.offscreen.createDocument({url:"offscreen.html",reasons:["USER_MEDIA","AUDIO_PLAYBACK"],justification:"Capture tab audio and route it to a virtual audio cable"}).then(()=>begin(id)));
   sendResponse({ok:true});
  });return true;
 }
 if(msg.type==="STOP"){chrome.runtime.sendMessage({target:"offscreen",type:"STOP"});sendResponse({ok:true});}
 if(msg.type==="VOLUME"){chrome.runtime.sendMessage({target:"offscreen",type:"VOLUME",value:msg.value});sendResponse({ok:true});}
});
async function begin(id){chrome.runtime.sendMessage({target:"offscreen",type:"START",streamId:id});}