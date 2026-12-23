const resize=(w,h,limit)=>{const ratio=Math.min(1,limit/Math.max(w,h));const canvas=document.createElement('canvas');canvas.width=Math.max(2,2*Math.round(w*ratio/2));canvas.height=Math.max(2,2*Math.round(h*ratio/2));return canvas;};
async function photo(file){
 const bitmap=await createImageBitmap(file),canvas=resize(bitmap.width,bitmap.height,1800);
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.83));
 if(!blob)throw new Error('Cannot compress this image.');
 return blob.size<file.size?new File([blob],'guide.webp',{type:blob.type}):file;
}
async function movie(file,progress){
 const video=document.createElement('video'),url=URL.createObjectURL(file);let stream,source,frame,recorder;
 try{
  video.playsInline=true;video.muted=true;
  await new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=()=>reject(new Error('Choose a playable MP4 or WebM file.'));video.src=url});
  if(!video.captureStream||!window.MediaRecorder)throw new Error('Use a current desktop Chromium browser for video compression.');
  if(!Number.isFinite(video.duration)||video.duration>600)throw new Error('Choose a clip under ten minutes.');
  const canvas=resize(video.videoWidth,video.videoHeight,1280),ctx=canvas.getContext('2d');
  stream=canvas.captureStream(24);source=video.captureStream();source.getAudioTracks().forEach(track=>stream.addTrack(track));
  const mimeType=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp8,opus'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!mimeType)throw new Error('No video encoder available.');
  recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:1600000,audioBitsPerSecond:96000});
  const parts=[];const done=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>parts.push(e.data);recorder.onstop=resolve;recorder.onerror=video.onerror=()=>reject(new Error('Video encoding failed.'));video.onended=()=>recorder.stop()});
  function draw(){ctx.drawImage(video,0,0,canvas.width,canvas.height);progress(Math.round(100*video.currentTime/video.duration));frame=requestAnimationFrame(draw)}
  draw();recorder.start(1000);await video.play();await done;
  const type=mimeType.split(';')[0],out=new File(parts,'guide.'+type.split('/')[1],{type});
  if(!out.size)throw new Error('Video encoding failed.');return out.size<file.size?out:file;
 } finally {cancelAnimationFrame(frame);video.pause();if(recorder?.state==='recording')recorder.stop();for(const s of [stream,source])s?.getTracks().forEach(t=>t.stop());URL.revokeObjectURL(url)}
}
export async function compressGuide(file,progress){if(!/^(image\/(png|jpeg|webp)|video\/(mp4|webm))$/.test(file.type))throw new Error('Choose PNG, JPG, WebP, MP4 or WebM.');return file.type.startsWith('video/')?movie(file,progress):photo(file)}