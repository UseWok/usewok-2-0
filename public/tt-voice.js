(function(){
// Precise voice input in every language: the microphone is recorded while the browser shows a live preview,
// then the recording is transcribed by Whisper (language detected automatically) and replaces the preview.
if(window.ttVoice)return;
var MR=window.MediaRecorder;
function pick(){if(!MR||!MR.isTypeSupported)return '';var t=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];
  for(var i=0;i<t.length;i++)if(MR.isTypeSupported(t[i]))return t[i];return '';}
function token(){try{return window.ttToken?ttToken():'';}catch(e){return '';}}
// Whisper invents stock phrases on silence or noise ("Thanks for watching", subtitle credits): never written down.
var JUNK=/(thanks? (you )?for watching|subscribe to|sous-titr|amara\.org|merci d'avoir regard|untertitel|ondertitel|sottotitoli|subtítulos|legendas pela|字幕|请不吝点赞|продолжение следует|www\.|\.com\b)/i;
function script(s){s=String(s||'');if(/[\u4e00-\u9fff\u3040-\u30ff]/.test(s))return 'cjk';if(/[\u0400-\u04ff]/.test(s))return 'cyr';if(/[\u0600-\u06ff]/.test(s))return 'ar';if(/[\u0590-\u05ff]/.test(s))return 'he';if(/[a-z]/i.test(s))return 'lat';return '';}
// The live recognizer listens in the language the person most likely speaks: the interface language when one was
// picked, otherwise the browser's own language (a French browser with the English interface still dictates in French).
function lang(){var c=window.ttLangCode||'',t=window.ttLangTag||'';if(c&&c!=='en'&&t)return t;return navigator.language||t||'en-US';}
// Keeps Whisper's text unless it is a hallucination or clearly in another writing system than what was heard live.
function pickText(w,live){w=String(w||'').trim();live=String(live||'').trim();
  if(!w||JUNK.test(w)&&!JUNK.test(live))return live||'';
  var a=script(w),b=script(live);if(live&&a&&b&&a!==b)return live;return w;}
window.ttVoice={
  lang:lang,
  supported:!!(MR&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),
  // start() → session: finish() resolves with the transcript ('' when nothing was understood, null on failure); cancel() drops it
  start:function(){
    var chunks=[],rec=null,stream=null,dead=false,stopped=null,type=pick();
    var ready=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}).then(function(s){
      stream=s;if(dead){s.getTracks().forEach(function(t){t.stop();});return;}
      rec=new MR(s,type?{mimeType:type,audioBitsPerSecond:64000}:undefined);
      stopped=new Promise(function(r){rec.onstop=r;});
      rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};rec.start(1000);});
    function release(){if(stream)stream.getTracks().forEach(function(t){t.stop();});}
    return {
      ready:ready,
      cancel:function(){dead=true;try{if(rec&&rec.state!=='inactive')rec.stop();}catch(e){}release();},
      // live: what the browser recognizer heard, used to reject a wrong Whisper result
      finish:function(live){
        return ready.then(function(){if(!rec)return null;try{if(rec.state!=='inactive')rec.stop();}catch(e){}
          return stopped.then(function(){release();if(dead)return null;
            var mime=(rec.mimeType||type||'audio/webm').split(';')[0],blob=new Blob(chunks,{type:mime});
            if(blob.size<1500)return '';
            return fetch('/api/transcribe',{method:'POST',headers:{authorization:'Bearer '+token(),'content-type':mime},body:blob})
              .then(function(r){return r.ok?r.json():null;}).then(function(j){var t=j&&typeof j.text==='string'?pickText(j.text,live):null;return t||(live?String(live).trim():t);});});
        }).catch(function(){release();return null;});
      }
    };
  }
};
})();
