(function(){
// Defense: the cover of an agent's profile. Black, with one plain line in white: what the agent actually does,
// said the way a colleague would say it.
if(window.ttDfBanner)return;
var LINE={
  research:'Same questions, every assistant, every day. Then it opens every link they cite.',
  strategy:'Finds the questions you lose and turns each one into a brief.',
  writer:'Writes the page an assistant would rather quote than the one it quotes today.',
  promoter:'Puts each article where the assistants actually read.',
  techseo:'Makes sure a crawler can read your pages before a buyer does.',
  visibility:'Counts how often each assistant names you, and who it names instead.',
  community:'Answers the threads assistants keep quoting back to your buyers.',
  authority:'Gets your name onto the sites assistants already trust.'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
window.ttDfBanner=function(k){return '<div class=tt-dfb data-k="'+esc(k)+'"><p class=tt-dfb-q>'+esc(LINE[k]||'')+'</p></div>';};
window.ttDfBanner.line=function(k){return LINE[k]||'';};
})();
