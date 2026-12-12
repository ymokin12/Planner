(function(){'use strict';
/* ---- иконки: рисуем PNG 192/512 прямо в браузере ---- */
function icon(size,mask){
  var c=document.createElement('canvas');c.width=c.height=size;
  var x=c.getContext('2d'),s=size,p=mask?0.10:0.04; /* safe-zone для maskable */
  x.fillStyle='#0c0e18';x.fillRect(0,0,s,s);
  var g=x.createLinearGradient(s*p,s*p,s*(1-p),s*(1-p));
  g.addColorStop(0,'#8f7bff');g.addColorStop(.55,'#4f8dff');g.addColorStop(1,'#2fd4c6');
  var cx=s*(p+(1-2*p)*0.475),cy=s*(p+(1-2*p)*0.53),r=s*(1-2*p)*0.24;
  x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
  x.fillStyle='#0c0e18';x.beginPath();x.arc(cx,cy,r*0.575,0,7);x.fill();
  x.fillStyle='#ff5a45';x.beginPath();x.arc(s*(p+(1-2*p)*0.656),s*(p+(1-2*p)*0.344),s*(1-2*p)*0.10,0,7);x.fill();
  x.strokeStyle='#f1ecdf';x.lineWidth=s*(1-2*p)*0.045;x.lineCap='round';x.lineJoin='round';
  x.beginPath();
  x.moveTo(cx-r*0.42,cy+r*0.02);x.lineTo(cx-r*0.10,cy+r*0.34);x.lineTo(cx+r*0.48,cy-r*0.34);
  x.stroke();
  return c.toDataURL('image/png');
}
var manifestHref='./manifest.webmanifest';
try{
  var i192=icon(192,false),i512=icon(512,false),i512m=icon(512,true);
  var base=location.href.split(/[?#]/)[0],dir=base.replace(/[^/]*$/,'');
  var man={name:'планер. — локальный планер задач',short_name:'планер.',description:'Личный планер: задачи, проекты, неделя, прогресс. Данные хранятся на устройстве.',lang:'ru',id:dir,start_url:base,scope:dir,display:'standalone',orientation:'any',background_color:'#0c0e18',theme_color:'#0c0e18',categories:['productivity','lifestyle'],icons:[
    {src:i192,sizes:'192x192',type:'image/png',purpose:'any'},
    {src:i512,sizes:'512x512',type:'image/png',purpose:'any'},
    {src:i512m,sizes:'512x512',type:'image/png',purpose:'maskable'}
  ]};
  manifestHref='data:application/manifest+json;charset=utf-8,'+encodeURIComponent(JSON.stringify(man));
  var at=document.createElement('link');at.rel='apple-touch-icon';at.href=i192;document.head.append(at);
}catch(e){}
var ml=document.querySelector('link[rel="manifest"]');
if(!ml){ml=document.createElement('link');ml.rel='manifest';document.head.append(ml)}
ml.href=manifestHref;
[['apple-mobile-web-app-capable','yes'],['mobile-web-app-capable','yes'],['apple-mobile-web-app-status-bar-style','black-translucent'],['apple-mobile-web-app-title','планер.']].forEach(function(kv){
  var m=document.createElement('meta');m.name=kv[0];m.content=kv[1];document.head.append(m);
});
/* ---- стили кнопки / модалки / тоста в палитре планера ---- */
var st=document.createElement('style');
st.textContent='#pwaBtn{background:linear-gradient(120deg,var(--violet,#8f7bff),var(--blue,#4f8dff));border:none;color:#fdf9ef;height:40px;padding:0 14px;border-radius:12px;font:600 12.5px system-ui;display:inline-flex;align-items:center;gap:7px;cursor:pointer;box-shadow:0 6px 18px rgba(143,123,255,.35);flex:none}#pwaBtn:active{transform:scale(.96)}#pwaBtn svg{width:15px;height:15px}#pwaModal{position:fixed;inset:0;z-index:120;display:none;align-items:center;justify-content:center;padding:16px}#pwaModal.open{display:flex}#pwaModal .sc{position:absolute;inset:0;background:rgba(5,6,12,.6);backdrop-filter:blur(4px)}#pwaModal .card{position:relative;width:min(430px,100%);background:var(--surface,#161a2e);color:var(--text,#f1ecdf);border:1px solid var(--line2,#3c4478);border-radius:18px;padding:22px;font:14px/1.6 system-ui;box-shadow:0 30px 80px rgba(0,0,0,.5)}#pwaModal h2{font:700 20px Georgia,serif;margin:0 0 10px}#pwaModal li{margin:7px 0 7px 18px}#pwaModal .x{margin-top:14px;width:100%;height:40px;border-radius:12px;border:1px solid var(--line2,#3c4478);background:var(--surface2,#1d2240);color:var(--text,#f1ecdf);font:600 13px system-ui;cursor:pointer}#pwaToast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:130;background:var(--surface2,#1d2240);color:var(--text,#f1ecdf);border:1px solid var(--mint,#35d99a);border-radius:14px;padding:11px 16px;font:600 12.5px system-ui;box-shadow:0 14px 40px rgba(0,0,0,.4);opacity:0;pointer-events:none;transition:opacity .3s;max-width:calc(100vw - 32px);text-align:center}#pwaToast.show{opacity:1}';
document.head.append(st);
var m=document.createElement('div');m.id='pwaModal';
m.innerHTML='<div class="sc"></div><div class="card"><h2>Установка планера</h2><div id="pwaHow"></div><button class="x">Понятно</button></div>';
document.body.append(m);
m.querySelector('.sc').onclick=m.querySelector('.x').onclick=function(){m.classList.remove('open')};
var tt=document.createElement('div');tt.id='pwaToast';document.body.append(tt);var tmr=0;
function toast(s){tt.textContent=s;tt.classList.add('show');clearTimeout(tmr);tmr=setTimeout(function(){tt.classList.remove('show')},5000)}
/* ---- инструкции, если браузер не показал свой диалог ---- */
var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),android=/Android/.test(ua);
var how=ios?'<p>Safari ставит вручную:</p><ol><li>Кнопка <b>«Поделиться»</b>.</li><li><b>«На экран „Домой“»</b> → «Добавить».</li><li>Планер появится как отдельное приложение.</li></ol>':android?'<p>Через меню Chrome:</p><ol><li>Меню <b>⋮</b> справа вверху.</li><li><b>«Установить приложение»</b> — теперь пункт активен.</li><li>Подтверди — иконка на рабочем столе.</li></ol>':'<p>В Chrome на компьютере:</p><ol><li>Иконка установки в адресной строке,</li><li>или <b>⋮ → «Установить страницу как приложение»</b>.</li></ol>';
if(!/^https?:$/.test(location.protocol))how='<p>Chrome устанавливает только страницы по <b>HTTPS</b>, а сейчас открыт локальный файл. Открой адрес с GitHub Pages — и установка заработает.</p>';
function standalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
/* ---- кнопка в шапке ---- */
var btn=null,promptEv=null;
function makeBtn(){
  if(btn||standalone())return;
  btn=document.createElement('button');btn.id='pwaBtn';
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5M4 20h16"/></svg>Установить';
  var tb=document.querySelector('.tb-in'),th=document.getElementById('themeBtn');
  if(tb)tb.insertBefore(btn,th||null);
  else{btn.style.cssText='position:fixed;right:14px;top:14px;z-index:50';document.body.append(btn)}
  btn.onclick=function(){
    if(promptEv){promptEv.prompt();promptEv.userChoice.then(function(c){
      if(c.outcome==='accepted'){toast('Планер установлен ✓');if(btn){btn.remove();btn=null}}
      else toast('Установка отменена');
      promptEv=null;
    })}
    else{document.getElementById('pwaHow').innerHTML=how;m.classList.add('open')}
  };
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();promptEv=e;makeBtn()});
window.addEventListener('appinstalled',function(){toast('Планер установлен ✓');if(btn){btn.remove();btn=null}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',makeBtn);else makeBtn();
/* ---- офлайн-кэш и обновления ---- */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('sw.js',{scope:'./'}).then(function(reg){
      if(reg.active&&!navigator.serviceWorker.controller)toast('Офлайн-режим готов ✓');
      reg.addEventListener('updatefound',function(){
        var w=reg.installing;if(!w)return;
        w.addEventListener('statechange',function(){
          if(w.state==='installed'&&navigator.serviceWorker.controller)toast('Обновление готово — закрой и открой приложение');
        });
      });
    }).catch(function(){});
  });
}
})();
