
document.addEventListener('DOMContentLoaded',()=>{
 const b=document.querySelector('.menuBtn'), n=document.querySelector('.navlinks');
 if(b&&n)b.addEventListener('click',()=>n.classList.toggle('open'));
 const y=document.querySelectorAll('[data-year]');y.forEach(e=>e.textContent=new Date().getFullYear());
});
