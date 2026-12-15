/* kwinstblocks local-only video library. No network calls, feed or localStorage access. */
(()=>{
  'use strict';
  const SECTION_ID='videos';
  const DB_NAME='kwinstblocks-local-videos-v1';
  const DB_VERSION=1;
  const STORE='videos';
  const CARD_ID='kw-local-videos-card-v1';
  const $=id=>document.getElementById(id);
  const section=$(SECTION_ID);
  if(!section||$(CARD_ID))return;

  const card=document.createElement('div');
  card.className='card';
  card.id=CARD_ID;
  card.innerHTML='<h2>Vídeos neste aparelho</h2><p class="muted">Esta área é separada do feed: escolha vídeos da galeria para guardar e assistir somente neste navegador/aparelho. Não publica nem compartilha com outros aparelhos.</p><label class="account-field" for="kwLocalVideoAuthorV1">NOME DO AUTOR</label><input class="account-input" id="kwLocalVideoAuthorV1" type="text" maxlength="60" autocomplete="name" placeholder="Digite o nome do autor"><label class="account-field" for="kwLocalVideoFileV1">VÍDEO DA GALERIA</label><input class="account-input" id="kwLocalVideoFileV1" type="file" accept="video/*"><div class="buttons"><button type="button" id="kwLocalVideoSaveV1">Guardar neste aparelho</button></div><p id="kwLocalVideoStatusV1" class="muted" role="status" aria-live="polite">Seus vídeos desta área ficam guardados neste aparelho.</p><div id="kwLocalVideoListV1" aria-label="Vídeos guardados neste aparelho"></div>';
  section.append(card);

  const author=$( 'kwLocalVideoAuthorV1'), fileInput=$('kwLocalVideoFileV1'), saveButton=$('kwLocalVideoSaveV1'), status=$('kwLocalVideoStatusV1'), list=$('kwLocalVideoListV1');
  let db=null, objectUrls=[];
  const setStatus=text=>{status.textContent=text};
  function openDb(){
    return new Promise((resolve,reject)=>{
      if(!('indexedDB' in window)){reject(new Error('indexeddb-unavailable'));return}
      let request;
      try{request=indexedDB.open(DB_NAME,DB_VERSION)}catch(e){reject(e);return}
      request.onupgradeneeded=()=>{
        const d=request.result;
        if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id'});
      };
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error||new Error('open-failed'));
      request.onblocked=()=>reject(new Error('open-blocked'));
    });
  }
  function transaction(mode,action){
    return new Promise((resolve,reject)=>{
      let tx;
      try{tx=db.transaction(STORE,mode);action(tx.objectStore(STORE),tx)}catch(e){reject(e);return}
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error||new Error('transaction-failed'));
      tx.onabort=()=>reject(tx.error||new Error('transaction-aborted'));
    });
  }
  function newId(){return (window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
  function cleanUrls(){objectUrls.forEach(url=>URL.revokeObjectURL(url));objectUrls=[]}
  async function render(){
    if(!db)return;
    let records;
    try{records=await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly'),r=tx.objectStore(STORE).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error||new Error('read-failed'))})}
    catch(_){setStatus('Não consegui ler os vídeos locais. Os dados anteriores foram preservados.');return}
    cleanUrls();list.replaceChildren();
    records.sort((a,b)=>(a.savedAt||0)-(b.savedAt||0));
    for(const record of records){
      const item=document.createElement('article');item.style.cssText='margin:16px 0;padding:12px;border:1px solid #d6e5e3;border-radius:12px';
      const heading=document.createElement('h3');heading.textContent=record.name||'Vídeo';
      const byline=document.createElement('p');byline.className='muted';byline.textContent='Autor: '+(record.author||'Não informado');
      const player=document.createElement('video');player.controls=true;player.playsInline=true;player.preload='none';player.setAttribute('aria-label','Vídeo local: '+(record.name||'vídeo'));
      const url=URL.createObjectURL(record.blob);objectUrls.push(url);player.src=url;
      item.append(heading,byline,player);list.append(item);
    }
    if(records.length)setStatus(records.length===1?'1 vídeo guardado somente neste aparelho.':records.length+' vídeos guardados somente neste aparelho.');
    else setStatus('Nenhum vídeo guardado ainda. O conteúdo desta área não vai para o feed.');
  }
  saveButton.addEventListener('click',async()=>{
    const name=author.value.trim(),file=fileInput.files&&fileInput.files[0];
    if(!name){setStatus('Digite o nome do autor antes de guardar.');author.focus();return}
    if(!file){setStatus('Escolha um vídeo da galeria primeiro.');fileInput.focus();return}
    if(file.type&&!file.type.toLowerCase().startsWith('video/')){setStatus('Escolha um arquivo de vídeo. Nada foi guardado.');return}
    if(!db){setStatus('O armazenamento local não está disponível neste navegador.');return}
    saveButton.disabled=true;
    try{
      const record={id:newId(),name:file.name||'Vídeo sem nome',author:name,blob:file,type:file.type||'application/octet-stream',savedAt:Date.now()};
      await transaction('readwrite',store=>store.add(record));
      fileInput.value='';
      await render();
      setStatus('Vídeo guardado somente neste aparelho; ele não foi publicado nem compartilhado.');
    }catch(_){setStatus('Não foi possível guardar o vídeo (talvez falte espaço). Os vídeos anteriores foram mantidos.');}
    finally{saveButton.disabled=false}
  });
  openDb().then(async opened=>{db=opened;db.onversionchange=()=>db.close();await render()}).catch(()=>setStatus('Não foi possível abrir o armazenamento persistente deste navegador. Nenhum dado foi enviado.'));
  window.addEventListener('pagehide',cleanUrls,{once:true});
})();
