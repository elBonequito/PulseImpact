'use strict';
// Visible HTML buttons are available before game initialization finishes.
(function(){
 const options=document.getElementById('menuOptions');
 const message=document.getElementById('desc');
 let ready=false,failure='';
 function status(){if(message)message.textContent=failure||'Carregando o jogo…';}
 function activate(action){
  if(!ready){status();return;}
  if(action==='start')start(true,true);
  else showMenu(action);
 }
 window.PulseMenu={activate,
  ready(){ready=true;failure='';if(message)message.textContent='';showMenu('home');},
  failed(file){if(ready)return;failure='Não foi possível carregar '+file+'. Extraia o ZIP completo e abra o index.html da pasta extraída.';status();}
 };
 options.addEventListener('click',function(event){const button=event.target.closest('[data-menu-action]');if(button)activate(button.dataset.menuAction);});
 window.addEventListener('error',function(event){
  if(ready)return;
  const file=event.target?.getAttribute?.('src');
  if(file)window.PulseMenu.failed(file);
  else if(event.message){failure='Falha ao iniciar o jogo: '+event.message;status();}
 },true);
})();
