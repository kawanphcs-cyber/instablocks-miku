(()=>{
  const section=document.getElementById('conta');
  if(!section) return;
  const card=section.querySelector('.card');
  const box=document.createElement('div');
  box.style.cssText='margin:16px 0;padding:14px;background:#f5fbfa;border-radius:12px';
  box.innerHTML='<strong>Foto de perfil</strong><p class="muted" style="margin:6px 0">A foto fica apenas neste navegador. Outras pessoas ainda não conseguem vê-la.</p><img id="kwAvatar" alt="Sua foto de perfil" hidden style="width:80px;height:80px;border-radius:50%;object-fit:cover;display:none;margin:8px 0"><label for="kwAvatarFile" style="display:inline-block;padding:9px 12px;background:#007f86;color:white;border-radius:9px;cursor:pointer">Escolher foto</label><input id="kwAvatarFile" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"><button type="button" id="kwAvatarRemove" style="margin-left:8px" hidden>Remover</button><p id="kwAvatarStatus" role="status" class="muted"></p>';
  card.insertBefore(box,card.querySelector('.account-preview'));
  const file=box.querySelector('#kwAvatarFile'),img=box.querySelector('#kwAvatar'),remove=box.querySelector('#kwAvatarRemove'),status=box.querySelector('#kwAvatarStatus'),key='kwinstblocks.profilePhoto.v1';
  function show(src){img.src=src||'';img.hidden=!src;img.style.display=src?'block':'none';remove.hidden=!src}
  try{show(localStorage.getItem(key))}catch(_){status.textContent='Não foi possível acessar a foto salva.'}
  file.addEventListener('change',()=>{const f=file.files&&file.files[0];if(!f)return;if(!f.type.startsWith('image/')||f.size>10485760){status.textContent='Escolha uma imagem de até 10 MB.';file.value='';return}const url=URL.createObjectURL(f),image=new Image();image.onload=()=>{try{const c=document.createElement('canvas'),scale=Math.min(1,256/Math.max(image.width,image.height));c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));c.getContext('2d').drawImage(image,0,0,c.width,c.height);const data=c.toDataURL('image/jpeg',0.8);localStorage.setItem(key,data);show(data);status.textContent='Foto salva neste navegador.'}catch(_){status.textContent='Não foi possível salvar a foto neste navegador.'}finally{URL.revokeObjectURL(url);file.value=''}};image.onerror=()=>{URL.revokeObjectURL(url);status.textContent='Não consegui abrir esta imagem.';file.value=''};image.src=url});
  remove.addEventListener('click',()=>{try{localStorage.removeItem(key);show('');status.textContent='Foto removida deste navegador.'}catch(_){status.textContent='Não foi possível remover a foto.'}});
})();
