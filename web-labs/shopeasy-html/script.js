const b=document.querySelector('.burger'),n=document.querySelector('nav');
b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
const badge=document.querySelector('.badge');
document.querySelectorAll('[data-add]').forEach(x=>x.addEventListener('click',()=>{badge.textContent=+badge.textContent+1}));
const f=document.querySelector('form');
if(f)f.addEventListener('submit',e=>{e.preventDefault();f.innerHTML='<p><b>Спасибо!</b> Мы ответим вам в ближайшее время.</p>'});
