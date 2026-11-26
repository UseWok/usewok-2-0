(function(){
  // The server detects the country before serving the page. This only keeps later DOM updates consistent.
  var currency=window.ttCurrency==='eur'?'eur':'usd',symbol=currency==='eur'?'€':'$';
  window.ttCurrency=currency;window.ttCurrencySymbol=symbol;
  window.ttMoney=function(value){return symbol+value;};
  if(currency!=='usd')return;
  function replace(root){
    var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),node;
    while((node=walker.nextNode()))if(node.nodeValue&&node.nodeValue.indexOf('€')>=0)node.nodeValue=node.nodeValue.replace(/€/g,'$');
  }
  window.ttCurrencyReplace=replace;
  if(document.documentElement)replace(document.documentElement);
  new MutationObserver(function(records){records.forEach(function(record){
    if(record.type==='characterData'&&record.target.nodeValue&&record.target.nodeValue.indexOf('€')>=0)record.target.nodeValue=record.target.nodeValue.replace(/€/g,'$');
    record.addedNodes.forEach(function(node){if(node.nodeType===3){if(node.nodeValue&&node.nodeValue.indexOf('€')>=0)node.nodeValue=node.nodeValue.replace(/€/g,'$');}else if(node.nodeType===1)replace(node);});
  });}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
})();
