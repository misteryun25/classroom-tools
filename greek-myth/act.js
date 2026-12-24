/* Shared helpers for activity pages: language switch (zh / en) and bilingual rendering */
window.L=(zh,en)=>`<span lang="zh-Hant">${zh}</span><span lang="en">${en}</span>`;
window.getLang=()=>document.documentElement.dataset.lang;
window.setLang=l=>{
  document.documentElement.dataset.lang=l;
  try{localStorage.setItem('myth-lang',l)}catch(e){}
  document.querySelectorAll('a[data-keep]').forEach(a=>{const u=a.getAttribute('href').split('?')[0];a.setAttribute('href',u+'?lang='+l)});
  const h=document.querySelector('a[data-home]');if(h)h.setAttribute('href',l==='en'?'en.html':'index.html');
  document.dispatchEvent(new CustomEvent('langchange',{detail:l}));
};
(function(){
  let l=new URLSearchParams(location.search).get('lang');
  if(!l){try{l=localStorage.getItem('myth-lang')}catch(e){}}
  document.documentElement.dataset.lang=l==='zh'?'zh':l==='en'?'en':'zh';
  addEventListener('DOMContentLoaded',()=>{
    setLang(getLang());
    const b=document.getElementById('langBtn');
    if(b)b.onclick=()=>setLang(getLang()==='en'?'zh':'en');
  });
})();
