/* 会社員のAI実験室 — 作品ポスターの壁（道具箱とトップで共用） */
window.labWall=(function(){
  var MOOD={solo:'fun',group:'group',useful:'use'};
  // 番号・公開日・NEW を付ける。data-mood がない作品は、これまでの分類から決める
  function dress(cards){
    var newest=Math.max.apply(null,cards.map(function(c){return +c.dataset.added}));
    cards.forEach(function(c){
      if(!c.dataset.mood)c.dataset.mood=MOOD[c.dataset.tag]||'fun';
      if(c.querySelector('.lab-card__meta'))return;
      var dd=(c.dataset.date||'').split('-'),m=document.createElement('p');
      m.className='lab-card__meta';
      m.textContent='No.'+('00'+c.dataset.added).slice(-3)+(dd.length===3?'　'+(+dd[1])+'/'+(+dd[2])+'公開':'');
      var b=c.querySelector('.lab-card__body');b.insertBefore(m,b.firstChild);
      if(+c.dataset.added===newest){var n=document.createElement('span');n.className='lab-card__new';n.textContent='NEW';c.appendChild(n)}
    });
  }
  // 大きいポスターの数は、壁の最後の段に穴があかない数にする（PCは4列、大きいものは4枠分）
  function size(cards,all){
    var vis=cards.filter(function(c){return !c.hidden}),n=vis.length;
    var want=all?(n%4||4):(n>4?n%4:0);
    var order=vis.slice().sort(function(a,b){return b.dataset.added-a.dataset.added});
    var pick=order.slice(0,1).concat(order.slice(1).filter(function(c){return c.hasAttribute('data-big')})).slice(0,want);
    cards.forEach(function(c){c.classList.toggle('is-big',pick.indexOf(c)>=0)});
  }
  return {dress:dress,size:size};
})();
