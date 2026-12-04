const DB_NAME='QuemEVoceDB', STORE='photos';
let db, photos=[], spinning=false, toastTimer;
const $=id=>document.getElementById(id);
const theme=$('theme'), description=$('description'), grid=$('photoGrid'), track=$('rouletteTrack');
function notify(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id',autoIncrement:true})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function tx(mode,fn){return new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);let result;fn(s,v=>result=v);t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error)})}
async function loadPhotos(){photos=await tx('readonly',(s,set)=>{const r=s.getAll();r.onsuccess=()=>set(r.result)});render()}
function makeURL(blob){return URL.createObjectURL(blob)}
function render(){
  $('photoCount').textContent=`${photos.length} ${photos.length===1?'foto':'fotos'}`;
  $('photoHint').textContent=photos.length<2?'Adicione pelo menos 2 fotos para sortear.':'Tudo pronto para sortear!';
  $('spinBtn').disabled=photos.length<2||spinning;
  if(!photos.length){grid.innerHTML='<div class="empty-state"><div class="empty-icon">▧</div><strong>Sua roleta está vazia</strong><span>As fotos adicionadas aparecerão aqui.</span></div>';track.innerHTML='<div class="roulette-placeholder">Suas fotos vão aparecer aqui</div>';return}
  grid.innerHTML=photos.map((p,i)=>`<div class="photo-item"><img src="${makeURL(p.blob)}" alt="Foto ${i+1}"><button class="remove-photo" data-id="${p.id}" aria-label="Excluir foto">×</button></div>`).join('');
  track.innerHTML=photos.map((p,i)=>`<div class="roulette-card"><img src="${makeURL(p.blob)}" alt="Participante ${i+1}"></div>`).join('');
  grid.querySelectorAll('.remove-photo').forEach(b=>b.addEventListener('click',()=>removePhoto(Number(b.dataset.id))));
}
async function addFiles(fileList){
  const list=[...fileList].filter(f=>f.type.startsWith('image/'));
  if(!list.length)return;
  for(const file of list){
    try{
      const blob=await compressImage(file);
      await tx('readwrite',(s)=>s.add({blob,createdAt:Date.now()}));
    }catch(e){console.error(e);notify('Não foi possível salvar uma das imagens.')}
  }
  await loadPhotos();notify(`${list.length} ${list.length===1?'foto adicionada':'fotos adicionadas'}!`);
}
function compressImage(file){return new Promise(resolve=>{
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const max=1600,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(b=>{URL.revokeObjectURL(url);resolve(b||file)},'image/jpeg',.86)};
  img.onerror=()=>{URL.revokeObjectURL(url);resolve(file)};img.src=url;
})}
async function removePhoto(id){await tx('readwrite',s=>s.delete(id));await loadPhotos();notify('Foto removida.')}
function shufflePick(){return Math.floor(Math.random()*photos.length)}
function spin(){
  if(spinning||photos.length<2)return;
  if(!theme.value.trim()){theme.focus();notify('Escreva um tema antes de sortear.');return}
  if(!description.value.trim()){description.focus();notify('Escreva uma descrição para o resultado.');return}
  spinning=true;$('spinBtn').disabled=true;
  const winnerIndex=shufflePick(),winner=photos[winnerIndex];
  const cardWidth=114,viewport=$('roulette').clientWidth;
  const repeated=[];
  for(let round=0;round<18;round++)photos.forEach((p,i)=>repeated.push({p,original:i}));
  const winningRound=15,winningPosition=winningRound*photos.length+winnerIndex;
  const sequence=repeated.slice(0,winningPosition+1);
  track.innerHTML=sequence.map(({p})=>`<div class="roulette-card"><img src="${makeURL(p.blob)}"></div>`).join('');
  track.style.transition='none';track.style.transform='translateX(0px)';track.offsetHeight;
  const target=winningPosition*cardWidth-(viewport/2-cardWidth/2);
  track.style.transition='transform 7s cubic-bezier(.10,.72,.10,1)';
  track.style.transform=`translateX(-${Math.max(0,target)}px)`;
  setTimeout(()=>{spinning=false;showResult(winner);render()},7150);
}
function showResult(winner){
  $('winnerImage').src=makeURL(winner.blob);
  $('winnerTheme').textContent=theme.value.trim();
  $('winnerDescription').textContent=description.value.trim();
  $('resultOverlay').classList.add('show');
}
function closeResult(){$('resultOverlay').classList.remove('show')}
$('cameraInput').addEventListener('change',e=>{addFiles(e.target.files);e.target.value=''});
$('galleryInput').addEventListener('change',e=>{addFiles(e.target.files);e.target.value=''});
$('spinBtn').addEventListener('click',spin);
$('closeResult').addEventListener('click',closeResult);$('backBtn').addEventListener('click',closeResult);
$('againBtn').addEventListener('click',()=>{closeResult();setTimeout(spin,250)});
$('resetBtn').addEventListener('click',async()=>{if(!confirm('Deseja apagar todas as fotos e limpar o tema e a descrição?'))return;await tx('readwrite',s=>s.clear());theme.value='';description.value='';await loadPhotos();notify('Projeto limpo.')});
(async()=>{try{db=await openDB();await loadPhotos()}catch(e){console.error(e);notify('Seu navegador não permitiu o armazenamento local.')}})();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn));
