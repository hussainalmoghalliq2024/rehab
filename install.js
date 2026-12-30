// منزل الرحاب – شريط "ثبّت كتطبيق" على الجوال
(function(){
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
if(standalone)return;
try{if(localStorage.getItem('rehab_install_hide')==='1')return;}catch(e){}
var ua=navigator.userAgent||'';
var isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(!(isIOS||/Android/i.test(ua)))return;
var deferred=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;});
window.addEventListener('appinstalled',function(){var b=document.getElementById('inst-bar');if(b)b.remove();});
function build(){
 var bar=document.createElement('div');bar.id='inst-bar';
 bar.setAttribute('style','position:fixed;left:10px;right:10px;bottom:10px;z-index:9999;background:#1e3a8a;border-radius:16px;padding:14px;display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.35);font-family:Tajawal,sans-serif;direction:rtl;color:#fff');
 bar.innerHTML='<img src="icon-192.png" alt="" style="width:48px;height:48px;border-radius:12px;flex-shrink:0"><div style="flex:1;font-size:16px;line-height:1.5"><b>ثبّت بيت المستقبل على جوالك</b><div id="inst-help" style="font-size:14px;margin-top:2px;color:#dbeafe">يفتح من شاشة الجوال مثل أي تطبيق</div></div><button id="inst-go" style="background:#fbbf24;color:#000;border:0;border-radius:12px;padding:12px 16px;font-weight:800;font-family:inherit;font-size:16px">تثبيت</button><button id="inst-x" aria-label="إغلاق" style="background:none;border:0;color:#fff;font-size:22px;padding:0 4px">\u2715</button>';
 document.body.appendChild(bar);
 document.getElementById('inst-x').onclick=function(){bar.remove();try{localStorage.setItem('rehab_install_hide','1');}catch(e){}};
 document.getElementById('inst-go').onclick=function(){
  var h=document.getElementById('inst-help');
  if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;bar.remove();});return;}
  h.style.color='#fff';h.style.fontSize='15px';
  h.innerHTML=isIOS?'في Safari: اضغط زر المشاركة <b>\u2B06\uFE0F</b> في الأسفل، ثم اختر <b>إضافة إلى الشاشة الرئيسية</b>'
                   :'اضغط قائمة المتصفح <b>\u22EE</b> في الأعلى، ثم اختر <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b>';
 };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
