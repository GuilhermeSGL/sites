const $=id=>document.getElementById(id),H=document.documentElement
const items=[
['joelho','Ortopedia','Fisioterapia ortopédica','Para quem sente dor ou dificuldade de movimento e para quem está em recuperação após uma lesão ou cirurgia.','#b5b37c','#666634'],
['brinquedo','Pediatria','Fisioterapia pediátrica','Acompanhamento do desenvolvimento motor da criança, com atividades adaptadas a cada fase.','#f8d9ad','#b48359'],
['pelve','Pélvica','Fisioterapia pélvica','Uma conversa reservada e uma avaliação individual orientam o cuidado com os músculos da região pélvica.','#ecc8b3','#ad735d'],
['pilates','Pilates','Pilates','Exercícios acompanhados para trabalhar controle do movimento, postura e força.','#cec9a1','#807e59'],
['rpg','RPG','RPG Souchard','A Reeducação Postural Global trabalha a postura com alongamentos orientados.','#c1be9d','#777950'],
['mao','Acupuntura','Acupuntura','Agulhas finas são aplicadas em pontos do corpo. A indicação depende de uma avaliação individual.','#efcda3','#b47c4b']]
const rail=$('rail'),detail=$('detail'),stage=$('rolagem'),mode=$('modo')
let current=0,progress=0
function object(i){
 const [k,,,,a,b]=items[i]
 return '<span class="object" data-key="'+k+'" style="--light:'+a+';--shade:'+b+'"><img alt="" src="../equilibry-recursos/'+k+'-c.webp"></span>'
}
items.forEach(([k,title,long],i)=>{
 const el=document.createElement('button');el.className='card';el.innerHTML=object(i)+'<b>'+title+'</b>';el.onclick=()=>openItem(i)
 rail.append(el);$('service').add(new Option(long))
})
function select(i,move=false){
 current=(i+items.length)%items.length
 Array.from(rail.children).forEach((b,j)=>b.classList.toggle('selected',j===current))
 if(move&&document.body.classList.contains('prancha')){rail.children[current].scrollIntoView({block:'nearest'});return}if(move){let b=rail.children[current];rail.scrollTo({left:b.offsetLeft-rail.offsetLeft-(rail.clientWidth-b.clientWidth)/2,behavior:completo()?'smooth':'instant'})}
}
function openItem(i){
 select(i);$('model').innerHTML=object(i);detail.querySelector('h2').textContent=items[i][2];detail.querySelector('p').textContent=items[i][3];detail.showModal()
}
$('choose').onclick=()=>{$('service').selectedIndex=current+1;detail.close();$('agendar').scrollIntoView({block:'center'});$('service').focus({preventScroll:true})}
$('prev').onclick=()=>select(current-1,true);$('next').onclick=()=>select(current+1,true)
rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1),true);rail.children[current].focus({preventScroll:true})}}
let timer
rail.onscroll=()=>{if(document.body.classList.contains('prancha'))return;clearTimeout(timer);timer=setTimeout(()=>{if(innerWidth<=800){let i=Array.from(rail.children).findIndex(b=>Math.abs(b.getBoundingClientRect().left+b.clientWidth/2-innerWidth/2)<b.clientWidth/2);if(i>=0)select(i)}},100)}
for(const [i,b] of Array.from(rail.children).entries())b.onpointerenter=e=>{if(e.pointerType==='mouse'&&innerWidth>800)select(i)}
$('menu').onclick=()=>{$('menu').setAttribute('aria-expanded',$('menu').getAttribute('aria-expanded')!=='true')}
$('nav').onclick=()=>{$('menu').setAttribute('aria-expanded',false)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('menu').setAttribute('aria-expanded',false)})
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('plan').onclick=()=>{$('payment').selectedIndex=1}
$('agendar').onsubmit=e=>{
 e.preventDefault()
 let k=$('service').selectedIndex
 $('msg').querySelector('p').textContent='Olá, Equilibry! Gostaria de marcar uma avaliação para '+($('person').selectedIndex?'uma criança':'um adulto')+(k?', com interesse em '+items[k-1][2]:'')+'. '+($('payment').selectedIndex?'Podem confirmar a cobertura do meu convênio? ':'O atendimento será particular. ')+'Quais horários estão disponíveis?'
 if($('periodo').selectedIndex)$('msg').querySelector('p').textContent+=' Tenho preferência pelo período da '+$('periodo').value.toLowerCase()+'.'
 $('msg').showModal()
}
const completo=()=>H.dataset.mode==='on'
const clamp=n=>Math.max(0,Math.min(1,n))
function scrollScene(){if(stage.hidden)return;
 progress=completo()?clamp(-stage.getBoundingClientRect().top/Math.max(1,stage.offsetHeight-$('scene').clientHeight)):1
 const t=clamp((progress-.15)/.77);if(!completo()&&document.body.classList.contains('atlas'))progress=0
 $('reveal').style.setProperty('--edge',(115-130*t)+'%')
 document.querySelector('.before').style.opacity=clamp((.56-progress)*11)
 document.querySelector('.before').inert=progress>.55;const after=document.querySelector('.after')
 after.style.opacity=clamp((progress-.56)*6);after.inert=progress<.58
}
function change(on){
 H.dataset.mode=on?'on':'off';mode.setAttribute('aria-checked',on);scrollScene()
}
let start=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData
try{let x=localStorage.getItem('eq8-'+document.body.className);if(x&&start)start=x==='on'}catch{}
change(start);select(0)
mode.onclick=()=>{change(!completo());try{localStorage.setItem('eq8-'+document.body.className,H.dataset.mode)}catch{}}
addEventListener('scroll',scrollScene,{passive:true});addEventListener('resize',scrollScene)
async function getAsset(k){const res=await fetch('../equilibry-recursos/'+k+'.bin');if(!res.ok)throw Error(k);return new Uint8Array(await res.arrayBuffer())}
if($('sala')){
 const gallery=[['sala.webp','O espaço','Um lugar para conversar, avaliar o movimento e planejar o cuidado.'],['atendimento.webp','A avaliação','Uma conversa sobre a rotina e uma avaliação individual do movimento.'],['foto.webp','O movimento','O acompanhamento considera as atividades que você quer retomar.']]
 let i=0
 function slide(step){i=(i+step+3)%3;const [img,title,copy]=gallery[i];$('sala').src='../equilibry-recursos/'+img;$('sala').alt=title+' · Imagem ilustrativa';document.querySelector('.legenda span').textContent='0'+(i+1)+' / 03';document.querySelector('.legenda h3').textContent=title;document.querySelector('.legenda p').textContent=copy;if(completo())$('sala').animate([{opacity:.45},{opacity:1}],{duration:420})}
 $('avanca').onclick=()=>slide(1);$('volta').onclick=()=>slide(-1)
 let touch=0;$('sala').ontouchstart=e=>touch=e.touches[0].clientX;$('sala').ontouchend=e=>{let d=touch-e.changedTouches[0].clientX;if(Math.abs(d)>55)slide(Math.sign(d))}
}


;(()=>{
const pool=new Map()
async function create(key){
 const cv=document.createElement('canvas')
 cv.setAttribute('aria-hidden','true')
 const gl=cv.getContext('webgl2',{antialias:true,alpha:true})
 if(!gl)return
 const bytes=await getAsset(key)
 const buf=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
const prog=gl.createProgram()
function shader(type,src){
 let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(prog,sh)
}
shader(gl.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
uniform mat4 mvp,mv;
out vec3 N,V;
void main(){
vec4 p=vec4(pos,1.);
gl_Position=mvp*p;N=transpose(inverse(mat3(mv)))*normal;V=-(mv*p).xyz;
}`)
shader(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec3 N,V;
uniform vec4 paint;
out vec4 color;
void main(){
vec3 n=normalize(N),v=normalize(V),l=normalize(vec3(-.45,.82,.55)),r=normalize(vec3(.85,.5,-.65));
float diff=max(dot(n,l),0.),rim=max(dot(n,r),0.);
vec3 base=mix(paint.rgb,vec3(dot(paint.rgb,vec3(.299,.587,.114))),.28)*vec3(1.,.94,.82);
vec3 ambient=vec3(.22,.24,.18)+.13*n.y;
vec3 c=base*(ambient+diff*vec3(.89,.84,.73)+rim*vec3(.92,1.,.77));
c+=mix(vec3(.34),base,paint.a)*pow(max(dot(n,normalize(l+v)),0.),55.)+vec3(.84)*pow(max(dot(n,normalize(r+v)),0.),65.);
c+=vec3(.16,.25,.09)*pow(1.-max(0.,dot(n,v)),3.);
color=vec4(pow(max(c,vec3(0.)),vec3(.4545)),1.);
}`)
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
const loc=['mvp','mv','paint'].map(k=>gl.getUniformLocation(prog,k)),parts=[]
const [count,steps]=new Uint32Array(buf,0,2);let off=8
function bind(type,len){
 gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,new Uint8Array(buf,off,len),gl.STATIC_DRAW);off+=len
}
for(let i=0;i<count;i++){
 let [v,n]=new Uint32Array(buf,off,2),d=new Float32Array(buf,off+8,4);off+=24
 let vao=gl.createVertexArray();gl.bindVertexArray(vao)
 bind(gl.ARRAY_BUFFER,v*12)
 for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.SHORT,true,0,j*v*6)}
 bind(gl.ELEMENT_ARRAY_BUFFER,2*n)
 off=(off+3)&~3;parts.push({vao,n,d})
}
const frames=new Float32Array(buf,off),mat=new Float32Array(32)

let active=false,target=null,last=-100
function frame(t){
 if(!target||document.hidden||!completo()||gl.isContextLost()){active=false;cv.remove();return}
 requestAnimationFrame(frame)
 if(key==="espinha"&&cv.parentNode&&cv.dataset.progress===String(progress)&&cv.width>1&&cv.dataset.w===String(innerWidth))return; if(t-last<31)return;cv.dataset.progress=progress;cv.dataset.w=innerWidth
 last=t
 let w=Math.min(2048,Math.round(Math.min(target.clientWidth,target.clientHeight)*Math.max(1.5,devicePixelRatio)))
 if(cv.width!==w){cv.width=cv.height=w;gl.viewport(0,0,w,w)}
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 let f=(key==="espinha"?progress*.98:t/6800%1)*steps,a=Math.floor(f),b=(a+1)%steps,k=f-a
 parts.forEach(({vao,n,d},i)=>{
  if(i===({brinquedo:2,pelve:0,pilates:8})[key])return;let x=(a*count+i)*32,y=(b*count+i)*32
  for(let j=0;j<32;j++)mat[j]=frames[x+j]*(1-k)+frames[y+j]*k
  gl.bindVertexArray(vao)
  gl.uniformMatrix4fv(loc[0],false,mat,0,16);gl.uniformMatrix4fv(loc[1],false,mat,16,16)
  gl.uniform4fv(loc[2],d);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)
 })
 if(cv.parentNode!==target){target.prepend(cv);target.classList.add("live")}
}
cv.addEventListener('webglcontextlost',()=>{target?.classList.remove('live');cv.remove()})
return el=>{
 if(target!==el)target?.classList.remove("live");target=el
 if(!el){cv.remove();if(cv.width>512)cv.width=cv.height=1}
 else if(!active){active=true;requestAnimationFrame(frame)}
}
}

function visible(el){
 const r=el.getBoundingClientRect()
 return r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0
}
function update(){
 const wanted=new Map()
 if(completo()&&!document.hidden){
  if(detail.open){let el=$('model').firstChild;wanted.set(el.dataset.key,el)}
  else{
   if(visible(stage)&&progress>.18)wanted.set('espinha',$('spine'))
   if(visible(rail))for(let b of rail.children){
    if(!visible(b)||(!b.classList.contains('selected')&&innerWidth<1024))continue
    let el=b.firstChild;wanted.set(el.dataset.key,el)
   }
  }
 }
 for(const key of wanted.keys())if(!pool.has(key)){
  const obj={};pool.set(key,obj)
  create(key).then(fn=>{obj.fn=fn;update()}).catch(e=>console.warn('Modo estático',key,e))
 }
 for(const [key,item] of pool)item.fn?.(wanted.get(key))
}
const watch=new IntersectionObserver(update)
for(const el of [stage,rail,...rail.children])watch.observe(el)
const changes=new MutationObserver(update)
changes.observe(H,{attributes:true,attributeFilter:['data-mode']})
changes.observe(detail,{attributes:true,attributeFilter:['open']})
changes.observe(rail,{attributes:true,subtree:true,attributeFilter:['class']})
document.addEventListener('visibilitychange',update)
let spineWanted=false
window.addEventListener('scroll',()=>{if((progress>.18)!==spineWanted){spineWanted=progress>.18;update()}},{passive:true})
window.addEventListener('resize',update)
update()
})()
