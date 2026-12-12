(function(){'use strict';
var css='#pwaBtn{background:linear-gradient(120deg,var(--violet,#8f7bff),var(--blue,#4f8dff));border:none;color:#fdf9ef;height:40px;padding:0 14px;border-radius:12px;font:600 12.5px system-ui;display:inline-flex;align-items:center;gap:7px;cursor:pointer;box-shadow:0 6px 18px rgba(143,123,255,.35);flex:none}#pwaBtn:active{transform:scale(.96)}#pwaBtn svg{width:15px;height:15px}#pwaModal{position:fixed;inset:0;z-index:120;display:none;align-items:center;justify-content:center;padding:16px}#pwaModal.open{display:flex}#pwaModal .sc{position:absolute;inset:0;background:rgba(5,6,12,.6);backdrop-filter:blur(4px)}#pwaModal .card{position:relative;width:min(430px,100%);background:var(--surface,#161a2e);color:var(--text,#f1ecdf);border:1px solid var(--line2,#3c4478);border-radius:18px;padding:22px;font:14px/1.6 system-ui;box-shadow:0 30px 80px rgba(0,0,0,.5)}#pwaModal h2{font:700 20px Georgia,serif;margin:0 0 10px}#pwaModal li{margin:7px 0 7px 18px}#pwaModal .x{margin-top:14px;width:100%;height:40px;border-radius:12px;border:1px solid var(--line2,#3c4478);background:var(--surface2,#1d2240);color:var(--text,#f1ecdf);font:600 13px system-ui;cursor:pointer}#pwaToast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:130;background:var(--surface2,#1d2240);color:var(--text,#f1ecdf);border:1px solid var(--mint,#35d99a);border-radius:14px;padding:11px 16px;font:600 12.5px system-ui;box-shadow:0 14px 40px rgba(0,0,0,.4);opacity:0;pointer-events:none;transition:opacity .3s;max-width:calc(100vw - 32px);text-align:center}#pwaToast.show{opacity:1}';
var st=document.createElement('style');st.textContent=css;document.head.append(st);
var m=document.createElement('div');m.id='pwaModal';
m.innerHTML='<div class="sc"></div><div class="card"><h2>Установка планера</h2><div id="pwaHow"></div><button class="x">Понятно</button></div>';
document.body.append(m);
m.querySelector('.sc').onclick=m.querySelector('.x').onclick=function(){m.classList.remove('open')};
var tt=document.createElement('div');tt.id='pwaToast';document.body.append(tt);var tmr=0;
function toast(s){tt.textContent=s;tt.classList.add('show');clearTimeout(tmr);tmr=setTimeout(function(){tt.classList.remove('show')},5000)}
var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),android=/Android/.test(ua);
var how=ios?'<p>Safari не показывает кнопку сам, но ставит вручную:</p><ol><li>Кнопка <b>«Поделиться»</b> (квадрат со стрелкой).</li><li><b>«На экран „Домой“»</b> → «Добавить».</li><li>Планер появится как отдельное приложение, работает офлайн.</li></ol>':android?'<p>Если кнопки установки нет:</p><ol><li>Меню Chrome <b>⋮</b> справа вверху.</li><li><b>«Установить приложение»</b> (или «Добавить на главный экран»).</li><li>Подтверди — иконка появится на рабочем столе.</li></ol>':'<p>В Chrome на компьютере:</p><ol><li>Иконка установки в адресной строке справа,</li><li>или меню <b>⋮ → «Установить страницу как приложение»</b>.</li></ol>';
if(!/^https?:$/.test(location.protocol))how='<p>Chrome устанавливает приложения только со страниц по <b>HTTPS</b>. Сейчас файл открыт локально (<b>'+location.protocol+'</b>), поэтому установка недоступна.</p><p>Положи папку с планером на статику — <b>GitHub Pages</b> или <b>Netlify Drop</b> (сервер поднимать не нужно), открой ссылку и нажми «Установить». Данные останутся на устройстве.</p>';
function standalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
var btn=null,promptEv=null;
function makeBtn(){if(btn||standalone())return;btn=document.createElement('button');btn.id='pwaBtn';btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5M4 20h16"/></svg>Установить';
var tb=document.querySelector('.tb-in'),th=document.getElementById('themeBtn');
if(tb)tb.insertBefore(btn,th||null);else{btn.style.cssText='position:fixed;right:14px;top:14px;z-index:50';document.body.append(btn)}
btn.onclick=function(){if(promptEv){promptEv.prompt();promptEv.userChoice.then(function(c){if(c.outcome==='accepted'){toast('Планер установлен ✓');btn.remove();btn=null}else toast('Установка отменена');promptEv=null})}else{document.getElementById('pwaHow').innerHTML=how;m.classList.add('open')}}}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();promptEv=e;makeBtn()});
window.addEventListener('appinstalled',function(){toast('Планер установлен ✓');if(btn){btn.remove();btn=null}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',makeBtn);else makeBtn();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
window.addEventListener('load',function(){
navigator.serviceWorker.register('sw.js',{scope:'./'}).then(function(reg){
if(reg.active&&!navigator.serviceWorker.controller)toast('Офлайн-режим готов ✓');
reg.addEventListener('updatefound',function(){var w=reg.installing;if(!w)return;
w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)toast('Обновление готово — закрой и открой приложение')})});
}).catch(function(){})});
}
})();
