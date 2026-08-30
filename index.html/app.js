const canvas=document.getElementById('canvas'), panelContent=document.getElementById('panelContent');
let selected=null, currentTool='select', zoom=1, history=[];
const tools=document.querySelectorAll('.tool');
const state=()=>canvas.innerHTML;
function saveHistory(){history.push(state()); if(history.length>20)history.shift()}
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),1800)}
function selectEl(el){document.querySelectorAll('.element').forEach(x=>x.classList.remove('selected'));selected=el;if(el){el.classList.add('selected');showProperties(el)}else panelContent.innerHTML=''}
function makeDraggable(el){let sx,sy,ox,oy,drag=false;
 el.addEventListener('pointerdown',e=>{if(e.target.classList.contains('resize-handle'))return;drag=true;sx=e.clientX;sy=e.clientY;ox=el.offsetLeft;oy=el.offsetTop;el.setPointerCapture(e.pointerId);selectEl(el);e.stopPropagation()});
 el.addEventListener('pointermove',e=>{if(!drag)return;el.style.left=Math.max(0,ox+(e.clientX-sx)/zoom)+'px';el.style.top=Math.max(0,oy+(e.clientY-sy)/zoom)+'px'});
 el.addEventListener('pointerup',()=>{if(drag){drag=false;saveHistory()}});
 const h=document.createElement('div');h.className='resize-handle';el.appendChild(h);let rs,sw,sh;
 h.addEventListener('pointerdown',e=>{rs=true;sw=el.offsetWidth;sh=el.offsetHeight;sx=e.clientX;sy=e.clientY;e.stopPropagation();h.setPointerCapture(e.pointerId)});
 h.addEventListener('pointermove',e=>{if(!rs)return;el.style.width=Math.max(40,sw+(e.clientX-sx)/zoom)+'px';if(!el.classList.contains('text-el'))el.style.height=Math.max(30,sh+(e.clientY-sy)/zoom)+'px'});
 h.addEventListener('pointerup',()=>{if(rs){rs=false;saveHistory()}});
}
function addElement(el){el.classList.add('element');el.style.left=(80+Math.random()*160)+'px';el.style.top=(70+Math.random()*120)+'px';canvas.appendChild(el);makeDraggable(el);selectEl(el);document.getElementById('welcomeText')?.remove();saveHistory()}
function showProperties(el){let html='<h3>คุณสมบัติ</h3>';
 if(el.classList.contains('text-el'))html+=`<label>ข้อความ</label><textarea id="pText">${el.firstChild.textContent}</textarea><label>ขนาดตัวอักษร</label><input id="pFont" type="range" min="16" max="90" value="${parseInt(getComputedStyle(el).fontSize)}"><label>สีข้อความ</label><input id="pColor" type="color" value="${rgbToHex(getComputedStyle(el).color)}">`;
 else html+=`<label>สีองค์ประกอบ</label><input id="pBg" type="color" value="${rgbToHex(getComputedStyle(el).backgroundColor)||'#a78bfa'}">`;
 html+='<button id="deleteEl" style="margin-top:15px;width:100%">🗑 ลบองค์ประกอบ</button>';panelContent.innerHTML=html;
 document.getElementById('pText')?.addEventListener('input',e=>{el.firstChild.textContent=e.target.value});
 document.getElementById('pFont')?.addEventListener('input',e=>el.style.fontSize=e.target.value+'px');
 document.getElementById('pColor')?.addEventListener('input',e=>el.style.color=e.target.value);
 document.getElementById('pBg')?.addEventListener('input',e=>el.style.background=e.target.value);
 document.getElementById('deleteEl').onclick=()=>{el.remove();selected=null;panelContent.innerHTML='';saveHistory()};
}
function rgbToHex(rgb){if(!rgb||rgb==='transparent')return '#a78bfa';let a=rgb.match(/\d+/g);if(!a)return '#a78bfa';return '#'+a.slice(0,3).map(x=>Number(x).toString(16).padStart(2,'0')).join('')}
function toolPanel(name){if(name==='text')panelContent.innerHTML=`<h3>เพิ่มข้อความ</h3><label>พิมพ์ข้อความ</label><input id="newText" value="ข้อความของฉัน"><button class="primary" id="addText">เพิ่มลงงาน</button>`;
 if(name==='shape')panelContent.innerHTML=`<h3>รูปทรง</h3><label>เลือกรูปทรง</label><select id="shapeType"><option value="square">สี่เหลี่ยม</option><option value="circle">วงกลม</option><option value="rounded">มุมโค้ง</option></select><label>สี</label><input id="shapeColor" type="color" value="#a78bfa"><button class="primary" id="addShape">เพิ่มรูปทรง</button>`;
 if(name==='image')panelContent.innerHTML=`<h3>เพิ่มรูปภาพ</h3><input id="imageFile" type="file" accept="image/*"><p class="hint">เลือกรูปจากเครื่องของคุณ</p>`;
 if(name==='background')panelContent.innerHTML=`<h3>พื้นหลัง</h3><input id="canvasBg" type="color" value="#ffffff"><button class="primary" id="applyBg">ใช้สีพื้นหลัง</button>`;
 if(name==='select')panelContent.innerHTML='<h3>เครื่องมือเลือก</h3><p class="hint">แตะหรือคลิกองค์ประกอบบนพื้นที่ออกแบบ แล้วลากเพื่อย้ายตำแหน่ง</p>';
 document.getElementById('addText')?.addEventListener('click',()=>{let e=document.createElement('div');e.className='text-el';e.textContent=document.getElementById('newText').value||'ข้อความ';addElement(e)});
 document.getElementById('addShape')?.addEventListener('click',()=>{let e=document.createElement('div');e.className='shape '+document.getElementById('shapeType').value;e.style.background=document.getElementById('shapeColor').value;addElement(e)});
 document.getElementById('imageFile')?.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let im=document.createElement('img');im.className='image-el';im.src=r.result;addElement(im)};r.readAsDataURL(f)});
 document.getElementById('applyBg')?.addEventListener('click',()=>{canvas.style.background=document.getElementById('canvasBg').value;saveHistory()});
}
tools.forEach(t=>t.onclick=()=>{tools.forEach(x=>x.classList.remove('active'));t.classList.add('active');currentTool=t.dataset.tool;toolPanel(currentTool)});
canvas.addEventListener('pointerdown',e=>{if(e.target===canvas||e.target.classList.contains('welcome'))selectEl(null)});
document.getElementById('newBtn').onclick=()=>{if(confirm('เริ่มงานใหม่หรือไม่?')){canvas.innerHTML='<div id="welcomeText" class="welcome">เริ่มออกแบบได้เลย ✨<br><small>เลือกเครื่องมือด้านซ้ายเพื่อเพิ่มองค์ประกอบ</small></div>';canvas.style.background='#fff';history=[];toast('สร้างงานใหม่แล้ว')}};
document.getElementById('zoomIn').onclick=()=>setZoom(zoom+.1);document.getElementById('zoomOut').onclick=()=>setZoom(zoom-.1);
function setZoom(v){zoom=Math.min(1.5,Math.max(.5,v));canvas.style.transform=`scale(${zoom})`;document.getElementById('zoomLabel').textContent=Math.round(zoom*100)+'%'}
document.getElementById('saveBtn').onclick=()=>{localStorage.setItem('designspark',canvas.innerHTML);localStorage.setItem('designspark-bg',canvas.style.background);toast('บันทึกงานในเครื่องแล้ว')};
document.getElementById('downloadBtn').onclick=()=>{const data='<svg xmlns="http://www.w3.org/2000/svg" width="760" height="520"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:760px;height:520px;position:relative;background:'+ (canvas.style.background||'#fff') +'">'+canvas.innerHTML+'</div></foreignObject></svg>';const a=document.createElement('a');a.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data);a.download='designspark.svg';a.click();toast('ดาวน์โหลดไฟล์แล้ว')};
document.getElementById('undoBtn').onclick=()=>{if(history.length>1){history.pop();canvas.innerHTML=history[history.length-1];canvas.querySelectorAll('.element').forEach(makeDraggable);toast('ย้อนกลับแล้ว')}};
document.getElementById('redoBtn').onclick=()=>toast('เวอร์ชันตัวอย่างยังไม่เก็บประวัติทำซ้ำ');
if(localStorage.getItem('designspark')){canvas.innerHTML=localStorage.getItem('designspark');canvas.style.background=localStorage.getItem('designspark-bg')||'#fff';canvas.querySelectorAll('.element').forEach(makeDraggable)}
saveHistory();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
