
(()=>{const brand=document.getElementById('brandHomeBtn');if(!brand)return;brand.addEventListener('click',()=>{const inspector=document.getElementById('inspector');if(inspector?.classList.contains('open'))document.getElementById('closeInspector')?.click();const home=document.getElementById('openBtn')||document.getElementById('guidedExitBtn');if(home)home.click();});})();
