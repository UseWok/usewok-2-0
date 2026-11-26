(function(){
  // Phone: Antoine Valton's card moves to position 2. iPad: it swaps places with Christophe Navarro's card. Desktop: original order.
  var phone=window.matchMedia('(max-width:767px)'),tablet=window.matchMedia('(min-width:768px) and (max-width:1199px)');
  var a=null,c=null,parent=null,order=null;
  function find(name){var n=document.querySelectorAll('.review_card__wrap');for(var i=0;i<n.length;i++)if(n[i].textContent.indexOf(name)>=0)return n[i];return null;}
  function place(){
    if(!a){a=find('Antoine Valton');c=find('Christophe Navarro');if(!a)return;parent=a.parentNode;order=[].slice.call(parent.children);}
    order.forEach(function(el){parent.appendChild(el);});
    if(phone.matches){var s=parent.children[1];if(s!==a)parent.insertBefore(a,s||null);}
    else if(tablet.matches&&c&&c.parentNode===parent){var mark=document.createComment('');parent.insertBefore(mark,a);parent.insertBefore(a,c);parent.insertBefore(c,mark);mark.remove();}
  }
  place();
  [phone,tablet].forEach(function(m){if(m.addEventListener)m.addEventListener('change',place);});
})();
