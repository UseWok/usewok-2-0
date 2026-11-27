(function(){
// One read-only source for Home and Explorer. Stored responses are never regenerated on navigation.
function hydrate(data){
 data=JSON.parse(JSON.stringify(data));
 data.quotes=(data.quotes||[]).map(function(q){q.p=data.prompts.find(function(p){return p.id===q.promptId;});return q;}).filter(function(q){return q.p;});
 data.answer=function(p,m){var r=p.res[m]||{};return {text:r.text||'',open:r.text||'',list:[],close:''};};
 return data;
}
window.ttExData=function(){return hydrate(window.ttHomeMetrics&&window.ttHomeMetrics.explorer||{real:true,brand:'',models:[],comps:[],prompts:[],quotes:[],sentiment:[],traits:[],rivals:[],markets:[],intent:{disc:'Discovery',comp:'Comparison',prob:'Problem',brand:'Brand',price:'Pricing'},sum:{rank:null,cited:0}});};
window.ttBrand=function(){return window.ttHomeMetrics&&window.ttHomeMetrics.explorer&&window.ttHomeMetrics.explorer.brand||'';};
window.ttBrandSite=function(){return window.ttHomeMetrics&&window.ttHomeMetrics.explorer&&window.ttHomeMetrics.explorer.domain||'';};
})();
