(function(){
  // Mobile only: move Antoine Valton's existing card, with its authentic photo and content, to position 2.
  var media=window.matchMedia('(max-width:767px)'),card=null,parent=null,originalNext=null;
  function locate(){
    if(card)return true;
    var nodes=document.querySelectorAll('.review_card__wrap');
    for(var i=0;i<nodes.length;i++)if(nodes[i].textContent.indexOf('Antoine Valton')>=0){card=nodes[i];parent=card.parentNode;originalNext=card.nextSibling;return true;}
    return false;
  }
  function place(){
    if(!locate())return;
    if(media.matches){var second=parent.children[1];if(second!==card)parent.insertBefore(card,second||null);}
    else if(originalNext)parent.insertBefore(card,originalNext);
  }
  place();
  if(media.addEventListener)media.addEventListener('change',place);
})();
