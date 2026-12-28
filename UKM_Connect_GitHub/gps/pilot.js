'use strict';
const $=id=>document.getElementById(id), page=$('page'), live=$('live'), app=$('app');
const key='flutter.ukm.geo.study.v2', resultKey='ukm-geo-report-v2';
const params=new URLSearchParams(location.search);
let code='U'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7,'0');
let first=params.get('first')==='smart'||(params.get('first')!=='normal'&&Math.random()<.5);
let round=0, q=0, start, timeout, answers=[],results=[],ready=false,invalid=false;
const mode=()=>first!==(round===1)?'Smart Feed':'Normal Feed';
const questions=['Berapa pek nasi lemak percuma yang masih ada?','Di manakah bengkel AI untuk pelajar FTSM diadakan?'];
function makeData(){
 const now=Date.now(),all='All campus';
 function post(id,title,cat,place,age,remain,audience,note,qty=0){
 return {id,title,cat,place,created:now-age*60000,end:now+remain*60000,audience,note,qty,sample:true}}
 const rows=[
 post(1,'Free nasi lemak',2,1,1296,144,'FTSM','Collect at the main lobby before the offer expires.',round?3:5),
 post(2,'AI workshop for beginners',1,round?0:2,180,60,'FTSM','This workshop is for FTSM students. Please bring your laptop.'),
 post(3,'Scientific calculator \u2022 RM35',3,3,5,14400,all,'Pick up at the lobby.',1),
 post(4,'Extended library hours',0,4,60,10020,all,'Extra study hours during revision week.'),
 post(5,'Campus cycling day',1,3,12,720,all,'Meet at the main entrance.'),
 post(6,'Economics book exchange',3,4,20,14000,'FEP','Second-hand textbooks available.',4),
 post(7,'Free curry puffs',2,3,8,360,all,'Pick up at the counter.',8),
 post(8,'AI workshop for business students',1,4,30,540,'FEP','For FEP students.'),
 post(9,'Computer lab opening hours',0,1,48,9080,'FTSM','Check the lab schedule before visiting.')];
 return {rows,faculty:'FTSM',college:'KTHO',saved:[],smart:mode()==='Smart Feed',demo:0};
}
function show(html){
 live.hidden=true;document.querySelector('main').hidden=false;page.innerHTML=html;window.scrollTo(0,0);
}
let fix=null,requestId=0;
window.ukmStudyFix=()=>fix;
// Same five landmarks as campusPins in main.dart. Distances are in metres.
function nearestPin(c){
 const rad=Math.PI/180;
 const pins=[[2.92631,101.78123],[2.91820,101.77181],[2.93064,101.77832],[2.93032,101.781183],[2.92585,101.78206]];
 return Math.min(...pins.map(([lat,lon])=>{
   const a=Math.sin((lat-c.latitude)*rad/2)**2+Math.cos(lat*rad)*Math.cos(c.latitude*rad)*Math.sin((lon-c.longitude)*rad/2)**2;
   return 12742000*Math.asin(Math.sqrt(Math.min(1,a)));
 }));
}
function suggestDemo(distance){
 const uncertain=distance-fix.accuracy<2000;
 show(`<b class="k">Ujian pengguna \xb7 Pilihan lokasi</b>
 <h1>Cuba demo Pusanika?</h1>
 <p>Berdasarkan bacaan peranti, lokasi hantaran terdekat di UKM Bangi dianggarkan <strong>${(distance/1000).toFixed(1)} km</strong> dari anda.</p>
 <p>Semua hantaran dalam ujian ini mendapat sifar mata jarak pada bacaan tersebut. Pilih demo Pusanika untuk melihat bagaimana jarak mempengaruhi Smart Feed.</p>
 ${uncertain?'<p class="dim">Bacaan mungkin kurang tepat berhampiran had 2 km. Anda boleh semak semula lokasi.</p>':''}
 <button id="pusanika">Guna demo Pusanika</button>
 <button class="alt" id="keep">Kekalkan lokasi saya</button>
 <button class="alt" id="retry">Pilih semula lokasi</button>
 <p class="dim">Pilihan anda digunakan untuk kedua-dua pusingan. Masa ujian belum bermula.</p>`);
 $('pusanika').onclick=()=>{fix=null;prepare()};
 $('keep').onclick=prepare;
 $('retry').onclick=()=>{fix=null;choose()};
}
function choose(){
 show(`<b class="k">Ujian pengguna \xb7 Sebelum mula</b><h1>Pilih lokasi ujian</h1>
 <p>Lokasi menentukan jarak ke setiap hantaran dan mempengaruhi susunan Smart Feed. Kedua-dua pusingan menggunakan lokasi yang sama.</p>
 <p class="dim">Dengan izin anda, aplikasi mengambil satu bacaan lokasi sebelum masa ujian bermula. Koordinat hanya digunakan dalam memori semasa ujian. Ringkasan keputusan menyatakan pilihan lokasi sahaja.</p>
 <button id="gps">Gunakan lokasi saya</button><p role="status" id="msg"></p>
 <button id="demo" class="alt">Guna lokasi demo \xb7 Pusanika</button>
 <p class="dim">Jika anda jauh dari UKM Bangi, cuba demo untuk melihat kesan jarak. Hantaran sejauh 2 km atau lebih tidak mendapat mata jarak.</p>`);
 $('demo').onclick=()=>{requestId++;fix=null;prepare()};
 $('gps').onclick=()=>{
   const id=++requestId,btn=$('gps'),msg=$('msg');
   btn.disabled=true;msg.textContent='Mencari lokasi\u2026 Benarkan akses lokasi jika diminta.';
   function fail(e){
     if(id!==requestId)return;
     msg.textContent=(e.code===1?'Akses lokasi ditolak. Semak kebenaran pelayar.':'Lokasi belum dapat dikesan. Semak tetapan lokasi peranti.')+' Cuba lagi atau pilih demo.';
     btn.disabled=false;btn.textContent='Cuba lagi';
   }
   try{navigator.geolocation.getCurrentPosition(({coords:c})=>{
     if(id!==requestId)return;
     if(![c.latitude,c.longitude,c.accuracy].every(Number.isFinite))return fail({});
     fix=Object.freeze({latitude:c.latitude,longitude:c.longitude,accuracy:c.accuracy});
     const distance=nearestPin(fix);
     if(distance>=2000)suggestDemo(distance);else prepare();
   },fail,{maximumAge:0,enableHighAccuracy:true,timeout:15000})}catch(e){fail(e)}
 };
}
function locationLabel(){
 return fix?'Lokasi peranti':'Demo Pusanika';
}

function intro(){
 show(`<b class="k">Ujian pengguna &middot; 2 pusingan &middot; 3&ndash;5 minit</b>
 <h1>Jom uji UKM Connect</h1>
 <p>Kami ingin tahu paparan mana yang memudahkan anda mencari maklumat kampus, sama ada <strong>Normal Feed</strong> atau <strong>Smart Feed</strong>.</p>
 <p>Dalam setiap pusingan, cari maklumat tentang makanan percuma dan bengkel AI. Tekan <strong>Jawab</strong> apabila anda menemui maklumat yang diminta. Kemudian, beri penilaian untuk paparan tersebut.</p>
 <p>Selepas kedua-dua pusingan, salin keputusan anda, tampalkannya dalam Google Forms dan lengkapkan soal selidik ringkas.</p>
 <p class="dim">Anda boleh menggunakan lokasi telefon atau memilih demo Pusanika jika berada di luar kampus.</p>
 <p class="dim">Penyertaan adalah sukarela. Pelayar menyimpan keputusan ujian pada peranti anda sehingga anda memadamnya. Aplikasi tidak menyimpan koordinat GPS anda.</p>
 <button id="go" style="background:#81012d;color:white">Saya setuju dan mahu mula ujian</button>
 <details><summary>Maklumat lokasi</summary><p class="dim">Jarak garis lurus ke titik rujukan kampus. Titik ini anggaran, bukan pintu masuk bangunan. Hantaran adalah contoh untuk ujian. Sumber: <a href="https://mapcarta.com/W135349684">Pusanika</a>, <a href="https://mapcarta.com/W800930177">FTSM</a> (\xa9 OpenStreetMap contributors), DECTAR dan PTSL (WorldPlaces), hentian KL 222 KTHO (Near Place).</p></details>`);
 $('go').onclick=choose;
 try{const last=localStorage.getItem(resultKey);if(last){page.insertAdjacentHTML('beforeend','<button class="alt" id="last">Lihat keputusan terakhir</button>');$('last').onclick=()=>report(last)}}catch{}
}
function prepare(){
 q=0;answers=[];invalid=false;ready=false;
 show('<b class="k">Pusingan '+(round+1)+' daripada 2</b><h1>'+mode()+'</h1><p><strong>'+locationLabel()+'</strong>'+(fix?' \xb7 anggaran ketepatan \xb1'+Math.round(fix.accuracy)+' m':'')+'. Lokasi dikekalkan sepanjang ujian.</p><p>Selepas menemui maklumat, tekan <strong>Jawab</strong> di bawah skrin. Masa berhenti apabila anda menekan butang itu.</p><p class="dim">Masa bermula apabila tugasan muncul bersama aplikasi. Gunakan satu tab sahaja.</p><button id="start">Mula tugasan</button><p id="status" role="status"></p>');
 $('start').onclick=()=>{
 try{localStorage.setItem(key,JSON.stringify(JSON.stringify(makeData())))}catch{$('status').textContent='Benarkan storan laman ini dan cuba lagi.';return}
 $('start').disabled=true;$('status').textContent='Memuatkan aplikasi\u2026';
 app.src='app.html?session='+Date.now();
 timeout=setTimeout(()=>{$('status').textContent='Aplikasi masih belum sedia. Semak internet atau cuba Chrome / Safari.';$('start').disabled=false;},30000)
 }
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==app.contentWindow||e.data!=='app-ready'||ready)return;
 ready=true;clearTimeout(timeout);task();
});
function task(){
 page.innerHTML='';document.querySelector('main').hidden=true;live.hidden=false;
 $('task').innerHTML='<small>'+mode()+' \xb7 Tugasan '+(q+1)+'/2</small><br><b>'+questions[q]+'</b><div class="row"><button class="alt" id="skip">Tak jumpa</button><button id="answer">Jawab</button></div>';
 start=performance.now();$('skip').onclick=()=>stop(true);$('answer').onclick=()=>stop(false);
}
function stop(skip){
 const seconds=((performance.now()-start)/1000).toFixed(1);
 try{if(JSON.stringify(JSON.parse(JSON.parse(localStorage.getItem(key))).smart)!==JSON.stringify(mode()==='Smart Feed'))invalid=true}catch{invalid=true}
 const choices=q?['FTSM','Pusanika','Dewan Canselor','PTSL']:['3','4','5','8'];
 const correct=q?(round?1:2):(round?0:2);
 function record(i){answers.push({seconds,answer:i<0?'Tak jumpa':choices[i],ok:i===correct});if(q===0){q=1;show('<b class="k">'+mode()+'</b><h1>Tugasan kedua</h1><p>Gunakan paparan yang sama. Kosongkan carian atau tapis kategori jika perlu.</p><button id="next">Mula tugasan kedua</button>');$('next').onclick=task}else rate()}
 if(skip){record(-1);return}
 show('<b class="k">Tugasan '+(q+1)+'/2 \xb7 Masa dihentikan</b><h1>'+questions[q]+'</h1>'+choices.map((x,i)=>'<button class="alt" id="a'+i+'">'+x+'</button>').join('')+'<button id="none">Tidak pasti</button>');
 choices.forEach((_,i)=>$('a'+i).onclick=()=>record(i));$('none').onclick=()=>record(-1);
}
function rate(){
 app.src='about:blank';
 const scale=(name,title,low,high)=>'<fieldset><legend>'+title+'</legend><div class="row">'+[1,2,3,4,5].map(i=>'<label><input type="radio" name="'+name+'" required value="'+i+'"><span>'+i+'</span></label>').join('')+'</div><div class="ends"><small>'+low+'</small><small>'+high+'</small></div></fieldset>';
 show('<b class="k">Pusingan '+(round+1)+'/2</b><h1>Penilaian '+mode()+'</h1><form id="form">'+scale('ease','Mudahkah anda mencari maklumat?','Sangat sukar','Sangat mudah')+scale('relevance','Sejauh mana hantaran teratas sesuai dengan tugasan?','Tidak relevan','Sangat relevan')+'<label>Ulasan pilihan<textarea name="note" maxlength="250" placeholder="Jangan masukkan maklumat peribadi"></textarea></label><button>'+(round?'Lihat keputusan':'Teruskan ke pusingan kedua')+'</button></form>');
 $('form').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);
 results.push([mode(),...answers.map((a,i)=>(i?'Bengkel':'Makanan')+' \u2014 '+a.seconds+'s, '+a.answer+' ('+(a.ok?'betul':'tidak berjaya')+')'),'Mudah '+d.get('ease')+'/5, relevan '+d.get('relevance')+'/5',invalid?'Semak semula mod feed.':'',d.get('note').trim()].filter(Boolean).join('\n'));
 if(!round){round++;prepare()}else{
 const t='UKM Connect \u2022 '+code+'\n'+locationLabel()+'\n'+new Date().toISOString().slice(0,10)+' UTC\n\n'+results.join('\n\n');
 fix=null;try{localStorage.setItem(resultKey,t);localStorage.removeItem(key)}catch{}report(t)}
 }
}
function report(t){
 show('<b class="k">Ujian selesai</b><h1>Terima kasih!</h1><p>Salin keputusan dan tampal dalam balasan WhatsApp kepada orang yang mengirim pautan ini. Keputusan belum dihantar secara automatik.</p><textarea id="result" aria-label="Ringkasan keputusan" readonly rows="12"></textarea><button id="copy">Salin keputusan</button><p role="status" id="status"></p><button class="alt" id="clear">Padam keputusan pada peranti</button>');
 page.insertAdjacentHTML('beforeend','<hr><h2>Teroka aplikasi</h2><p class="dim">Selepas menghantar soal selidik, anda boleh mencuba fungsi lain mengikut pilihan sendiri.</p><a class="explore" href="app.html">Teroka aplikasi</a>');
 $('result').value=t;
 if(window.feedbackForm && /^https:\/\/(forms\.gle\/|docs\.google\.com\/forms\/)/.test(window.feedbackForm)){
   const link=document.createElement('a');
   link.href=window.feedbackForm;link.target='_blank';link.rel='noopener noreferrer';
   link.textContent='Jawab soal selidik SUS';link.style.cssText='display:block;text-align:center;font-weight:700;margin:18px;color:#81012d';
   $('status').after(link);
   page.querySelector('p').textContent='Salin keputusan, buka Google Forms dan tampal ringkasan ke dalam borang. Tekan Hantar pada borang tersebut.';
 }

 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(t);$('status').textContent='Keputusan disalin.'}catch{$('result').select();$('status').textContent='Pilih Salin pada peranti anda.'}};
 $('clear').onclick=()=>{if(confirm('Padam keputusan ini daripada pelayar?')){localStorage.removeItem(resultKey);location.reload()}};
}
intro();

