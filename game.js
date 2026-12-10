(()=>{
const c=document.querySelector("canvas"),g=c.getContext("2d"),$=id=>document.getElementById(id);
let W,H,D=1,last=0,minutes=480,player={x:-35,y:42},cam={x:0,y:0},joy={x:0,y:0,on:false},sprint=false,flash=0;
const mini=$("minimap"),mg=mini?.getContext("2d");
const terrainAtlas=new Image();let terrainReady=false,asphaltPattern=null,sidewalkPattern=null;
terrainAtlas.onload=()=>{
terrainReady=true;
const makeTile=(sx,sy,base)=>{let c=document.createElement("canvas");c.width=256;c.height=148;let cx=c.getContext("2d");cx.fillStyle=base;cx.fillRect(0,0,256,148);cx.drawImage(terrainAtlas,sx,sy,256,148,0,0,256,148);return g.createPattern(c,"repeat")};
asphaltPattern=makeTile(0,0,"#464846");sidewalkPattern=makeTile(0,148,"#77766d");
};
terrainAtlas.onerror=()=>console.warn("Terrain atlas unavailable; vector ground fallback active.");
terrainAtlas.src="assets/terrain/terrain_atlas.svg";
const urbanAtlas=new Image();let urbanReady=false;
urbanAtlas.onload=()=>{urbanReady=true;};
urbanAtlas.onerror=()=>console.warn("Urban prop atlas unavailable.");
urbanAtlas.src="assets/props/urban_props_atlas.svg";
const urbanProps=[
[0,-52,-26,.36],[0,52,-26,.36],[0,48,72,.36],[1,-92,-12,.37],
[2,-24,-48,.42],[2,28,35,.42],[3,84,36,.43],[4,-74,36,.34],
[5,105,58,.34],[6,-105,8,.38],[7,-84,28,.42],[8,138,-48,.44],
[9,-142,95,.46],[10,95,112,.43],[11,-30,128,.38],[12,-38,-82,.38],
[13,72,-92,.38],[14,10,158,.43],[15,54,132,.35]
];


let hp=100,food=100,water=100,energy=100,cans=2,bottles=2;
const iso=(x,y)=>({x:(x-y)*.866,y:(x+y)*.5}),scr=(x,y)=>{let p=iso(x-cam.x,y-cam.y);return{x:W/2+p.x,y:H*.51+p.y}};
function resize(){D=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*D;c.height=H*D;g.setTransform(D,0,0,D,0,0)}addEventListener("resize",resize);addEventListener("orientationchange",()=>setTimeout(resize,200));resize();
const ORIGIN={lat:13.69762,lon:-89.19118};
const geo=(lat,lon)=>({x:(lon-ORIGIN.lon)*108000*Math.cos(ORIGIN.lat*Math.PI/180),y:(ORIGIN.lat-lat)*110700});
const landmark=(id,name,lat,lon,w,d,h,type)=>({id,name,...geo(lat,lon),w,d,h,type,lat,lon});
const places=[
landmark("cat","CATEDRAL METROPOLITANA",13.69859,-89.19108,58,46,34,"cathedral"),
landmark("barrios","PLAZA GERARDO BARRÍOS",13.69762,-89.19118,70,58,0,"plaza"),
landmark("palace","PALACIO NACIONAL",13.69725,-89.19200,62,50,27,"palace"),
landmark("binaes","BINAES · BIBLIOTECA NACIONAL",13.69671,-89.19126,54,43,42,"binaes"),
landmark("libertad","PLAZA LIBERTAD",13.69756,-89.18950,68,55,0,"plaza"),
landmark("theatre","TEATRO NACIONAL",13.69860,-89.19039,52,42,28,"theatre"),
landmark("morazan","PLAZA MORAZÁN",13.69935,-89.19210,58,46,0,"plaza"),
landmark("rosario","IGLESIA EL ROSARIO",13.69750,-89.18885,46,36,25,"rosario"),
landmark("market","MERCADO CENTRAL",13.69585,-89.19300,76,58,21,"market"),
landmark("excuartel","MERCADO EX-CUARTEL",13.69945,-89.18900,68,52,19,"market"),
landmark("calvario","IGLESIA EL CALVARIO",13.69480,-89.19355,48,38,27,"church"),
landmark("sagrado","BASÍLICA SAGRADO CORAZÓN",13.69390,-89.19450,52,42,30,"church"),
landmark("sanjose","PARQUE SAN JOSÉ",13.70080,-89.18880,58,48,0,"park")
];
// Ejes urbanos aproximados, medidos en metros desde Plaza Gerardo Barrios.
// Se ajustarán a las geometrías catastrales cuando se incorpore la descarga vectorial.
const avenueAxes=[-560,-445,-335,-225,-115,0,112,224,338,455,570];
const streetAxes=[-500,-390,-280,-170,-58,54,166,278,390,505];
const blocks=[];
for(let ix=0;ix<avenueAxes.length-1;ix++)for(let iy=0;iy<streetAxes.length-1;iy++){
const bx=(avenueAxes[ix]+avenueAxes[ix+1])/2,by=(streetAxes[iy]+streetAxes[iy+1])/2;
if(places.some(p=>Math.abs(p.x-bx)<p.w*.7+19&&Math.abs(p.y-by)<p.d*.7+19))continue;
const seed=(ix*37+iy*71+ix*iy*13);
blocks.push({name:"EDIFICIO ABANDONADO",x:bx,y:by,w:Math.min(avenueAxes[ix+1]-avenueAxes[ix]-22,48+(seed%3)*5),d:Math.min(streetAxes[iy+1]-streetAxes[iy]-22,37+(seed%4)*4),h:10+(seed%4)*3,type:"ruin",seed});
}
const structures=[...places.filter(p=>p.h>0)],z=[];for(let i=0;i<9;i++)z.push({x:(i%5-2)*88+35,y:(Math.floor(i/5)-1)*112+48,hp:50,s:1.0+i%4*.12,cool:0});
function poly(a,fill,stroke){g.beginPath();a.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}}
function dia(x,y,rx,ry,col,stroke){poly([{x,y:y-ry},{x:x+rx,y},{x,y:y+ry},{x:x-rx,y}],col,stroke)}
function ln(x,y,a,b,col,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
let osmLoaded=false,osmRoads=[],osmBuildings=[];
const roadWidths={motorway:12,trunk:11,primary:10,secondary:9,tertiary:8,residential:6,unclassified:5,service:4,footway:2,pedestrian:3};
function drawOSMRoads(){
for(const r of osmRoads){if(r.points.length<2)continue;let pts=r.points.map(p=>scr(p.x,p.y));
g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.lineCap="round";g.lineJoin="round";
let width=roadWidths[r.kind]||5;
g.strokeStyle="#242c29";g.lineWidth=width+7;g.stroke();
g.strokeStyle=(r.kind==="pedestrian"||r.kind==="footway")?(sidewalkPattern||"#a99d7c"):(asphaltPattern||"#59615a");g.lineWidth=width+2;g.stroke();
if(["primary","secondary","tertiary","residential"].includes(r.kind)){g.strokeStyle="#8b897766";g.lineWidth=1;g.setLineDash([7,12]);g.stroke();g.setLineDash([]);}
}
}
function drawOSMBuildings(){
for(const b of osmBuildings){if(b.points.length<4)continue;let center=b.points.reduce((a,p)=>({x:a.x+p.x/b.points.length,y:a.y+p.y/b.points.length}),{x:0,y:0});if(places.some(p=>Math.hypot(p.x-center.x,p.y-center.y)<Math.max(p.w,p.d)*.75))continue;
let base=b.points.map(p=>scr(p.x,p.y)),height=b.height,top=base.map(p=>({x:p.x,y:p.y-height}));
poly(base,"#202a24aa");for(let i=0;i<base.length;i++){let j=(i+1)%base.length;poly([base[i],base[j],top[j],top[i]],b.color,"#353b32");}
poly(top,b.roof,"#77725f");if(b.name&&height>10){let p=scr(center.x,center.y);g.font="bold 7px system-ui";g.textAlign="center";g.fillStyle="#e0d4b5";g.fillText(b.name.slice(0,28),p.x,p.y-height-4);}
}
}
async function cachedJson(key,url){
try{const response=await fetch(url,{cache:"force-cache"});if(!response.ok)throw new Error("HTTP "+response.status);const data=await response.json();try{localStorage.setItem(key,JSON.stringify(data));}catch(e){}return data;}
catch(error){try{const cached=localStorage.getItem(key);if(cached){toast("Usando cartografía guardada en este dispositivo.");return JSON.parse(cached);}}catch(e){}throw error;}
}
let heritagePolygons=[];
const heritageColors={"Integral":"#d77b5f","Parcial 1":"#d7a15e","Parcial 2":"#d4c66d","Contextual 1":"#927d67","Contextual 2":"#b09a7d","Sin Valor Cultural":"#68715f"};
async function loadOPAMSSHeritage(){
const url="https://geovisor.opamss.org.sv/server/rest/services/Geoportal_OPAMSS_CHSS/FeatureServer/1282/query?where=1%3D1&outFields=objectid,n_intvcion,est_consrv,aband,altura&geometry=-89.2005,13.6925,-89.1845,13.7035&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outSR=4326&returnGeometry=true&f=geojson";
try{const data=await cachedJson("deadzone_opamss_chss_v1",url);
for(const f of data.features||[]){let g=f.geometry;if(!g)continue;let rings=g.type==="Polygon"?g.coordinates:g.type==="MultiPolygon"?g.coordinates.flat():[];for(const ring of rings){if(ring.length<4)continue;heritagePolygons.push({points:ring.map(p=>geo(p[1],p[0])),level:f.properties?.n_intvcion||"Patrimonio",condition:f.properties?.est_consrv||"",abandoned:f.properties?.aband||"",height:Number(f.properties?.altura)||0,color:heritageColors[f.properties?.n_intvcion]||"#b49a76"});}}
}catch(e){console.warn("Capa patrimonial OPAMSS no disponible en esta sesión.",e);}
}
function drawHeritage(){
for(const h of heritagePolygons){let pts=h.points.map(p=>scr(p.x,p.y));poly(pts,null,h.color);if(h.abandoned&&String(h.abandoned).toLowerCase().includes("si")){let c=h.points.reduce((a,p)=>({x:a.x+p.x/h.points.length,y:a.y+p.y/h.points.length}),{x:0,y:0}),p=scr(c.x,c.y);g.fillStyle="#d7a15e";g.beginPath();g.arc(p.x,p.y,3,0,Math.PI*2);g.fill();}}
}
async function loadOSM(){
const bbox="13.6925,-89.2005,13.7035,-89.1845";
const q='[out:json][timeout:25];(way["highway"]('+bbox+');way["building"]('+bbox+'););out body;>;out skel qt;';
try{
let data;for(const endpoint of ["https://overpass-api.de/api/interpreter?data=","https://overpass.kumi.systems/api/interpreter?data="]){try{data=await cachedJson("deadzone_osm_chss_v1",endpoint+encodeURIComponent(q));break}catch(err){console.warn("Fuente cartográfica no disponible:",endpoint)}}if(!data)throw new Error("No hay servicio OSM disponible");const nodes=new Map(data.elements.filter(e=>e.type==="node").map(n=>[n.id,{lat:n.lat,lon:n.lon}]));
const ways=data.elements.filter(e=>e.type==="way");
for(const w of ways){let ll=w.nodes.map(id=>nodes.get(id)).filter(Boolean);if(ll.length<2)continue;let points=ll.map(p=>geo(p.lat,p.lon));
if(w.tags?.highway)osmRoads.push({points,kind:w.tags.highway,name:w.tags.name||w.tags.ref||""});
if(w.tags?.building&&points.length>=4){let levels=Number(w.tags["building:levels"]||0),height=Number(String(w.tags.height||"").replace(" m",""))||Math.max(6,levels*3.1||9);osmBuildings.push({points,height:Math.min(42,height),name:w.tags.name||"",roof:w.tags.building==="industrial"?"#625f51":"#766e5c",color:"#635f50"});}
}
if(osmRoads.length>0){osmLoaded=true;toast("Mapa urbano sincronizado · OpenStreetMap");}
}catch(e){console.warn("No se pudo cargar la cartografía OSM; se muestran solo hitos geográficos.",e);}
}
function texturePoly(points,sx,sy){
if(!terrainReady)return false;
g.save();g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.clip();
const minX=cam.x-1150,maxX=cam.x+1150,minY=cam.y-950,maxY=cam.y+950;
for(let x=Math.floor(minX/148)*148;x<maxX;x+=148)for(let y=Math.floor(minY/148)*148;y<maxY;y+=148){
let p=scr(x,y);if(p.x<-260||p.x>W+260||p.y<-160||p.y>H+160)continue;
g.drawImage(terrainAtlas,sx,sy,256,148,p.x-128,p.y-74,256,148);
}
g.restore();return true;
}
function textureBand(axis,value,width,lo,hi,sx,sy,fill){
let pts=axis==="x"?[[value-width/2,lo],[value+width/2,lo],[value+width/2,hi],[value-width/2,hi]]:[[lo,value-width/2],[hi,value-width/2],[hi,value+width/2],[lo,value+width/2]];
let screen=pts.map(v=>scr(v[0],v[1]));
if(!texturePoly(screen,sx,sy))poly(screen,fill,"#252e29");
}
function ground(){
g.fillStyle="#46513f";g.fillRect(0,0,W,H);
if(osmLoaded){drawOSMRoads();return;}
const minX=cam.x-1050,maxX=cam.x+1050,minY=cam.y-900,maxY=cam.y+900;
for(let x of avenueAxes)if(x>minX&&x<maxX)textureBand("x",x,23,minY,maxY,0,148,"#817d68");
for(let y of streetAxes)if(y>minY&&y<maxY)textureBand("y",y,23,minX,maxX,0,148,"#817d68");
for(let x of avenueAxes)if(x>minX&&x<maxX)textureBand("x",x,14,minY,maxY,0,0,"#343d3b");
for(let y of streetAxes)if(y>minY&&y<maxY)textureBand("y",y,14,minX,maxX,0,0,"#343d3b");
for(let x of avenueAxes)if(x>minX&&x<maxX)for(let y of streetAxes)if(y>minY&&y<maxY){
let p=scr(x,y);dia(p.x,p.y,8,4,"#8b866d");
for(let k=-2;k<=2;k++)ln(p.x+k*5-10,p.y-7,p.x+k*5-6,p.y-5,"#c5bda0",1.3);
}
}
function label(o,p){
if(!o.id)return;
const nearby=places.map(q=>({q,d:Math.hypot(q.x-player.x,q.y-player.y)})).sort((a,b)=>a.d-b.d);
const rank=nearby.findIndex(v=>v.q.id===o.id),dist=nearby[rank]?.d??1e9;
if(rank>2||dist>230)return;
g.font="bold 9px system-ui";
let t=o.name.replace(" · BIBLIOTECA NACIONAL"," · BINAES"),w=Math.min(g.measureText(t).width+16,190),yy=p.y-(o.h||0)-o.d*.35-24;
if(p.x<-w||p.x>W+w||yy<-20||yy>H+20)return;
g.fillStyle="#0b120de8";g.strokeStyle="#d1bd8b";g.lineWidth=1.2;
g.beginPath();g.roundRect(p.x-w/2,yy-10,w,18,5);g.fill();g.stroke();
g.fillStyle="#f0dfb4";g.textAlign="center";g.fillText(t,p.x,yy+2);
}
function walls(p,w,d,h,a="#a69b7f",b="#716a58",top="#9b9077"){poly([{x:p.x-w,y:p.y},{x:p.x,y:p.y+d},{x:p.x,y:p.y+d-h},{x:p.x-w,y:p.y-h}],a);poly([{x:p.x,y:p.y+d},{x:p.x+w,y:p.y},{x:p.x+w,y:p.y-h},{x:p.x,y:p.y+d-h}],b);poly([{x:p.x-w,y:p.y-h},{x:p.x,y:p.y+d-h},{x:p.x+w,y:p.y-h},{x:p.x,y:p.y-d-h}],top)}
function drawBuilding(o){
let p=scr(o.x,o.y),w=o.w*.52,d=o.d*.52,h=o.h;
const seed=o.seed||0,style=seed%5;
const wallA=["#8e8068","#81745f","#9a8d75","#766c5a","#897b65"][style],wallB=["#5f594a","#69604e","#6f6655","#554f43","#625a4b"][style],roof=["#a89b80","#766f60","#8a5f4c","#646458","#9b896b"][style];
dia(p.x+7,p.y+7,w+12,d+10,"#11191499");
walls(p,w,d,h,o.type==="binaes"?"#31545a":wallA,o.type==="binaes"?"#223e46":wallB,o.type==="binaes"?"#47717a":roof);
if(o.type==="ruin"){
 if(style===0){poly([{x:p.x-w+4,y:p.y-h+4},{x:p.x-w*.15,y:p.y-h-13},{x:p.x+w*.12,y:p.y-h+4}],"#625d50");poly([{x:p.x+w*.15,y:p.y-h+2},{x:p.x+w*.45,y:p.y-h-9},{x:p.x+w*.72,y:p.y-h+2}],"#756c58");}
 if(style===1){poly([{x:p.x-w*.65,y:p.y-h+4},{x:p.x-w*.12,y:p.y-h-5},{x:p.x+w*.2,y:p.y-h+3}],"#4b4c43");ln(p.x-w*.3,p.y-h-4,p.x+w*.48,p.y-h+3,"#393b35",3);}
 if(style===2){poly([{x:p.x-w*.8,y:p.y-h+4},{x:p.x-w*.3,y:p.y-h-16},{x:p.x+w*.3,y:p.y-h-5},{x:p.x+w*.65,y:p.y-h+3}],"#79503e");}
 if(style===3){poly([{x:p.x-w*.7,y:p.y-h+2},{x:p.x-w*.2,y:p.y-h-7},{x:p.x+w*.15,y:p.y-h+3}],"#42483f");poly([{x:p.x+w*.15,y:p.y-h+3},{x:p.x+w*.45,y:p.y-h-12},{x:p.x+w*.7,y:p.y-h+2}],"#555448");}
 if(style===4){poly([{x:p.x-w*.6,y:p.y-h+3},{x:p.x-w*.2,y:p.y-h-11},{x:p.x+w*.4,y:p.y-h-2},{x:p.x+w*.65,y:p.y-h+3}],"#8d6349");}
 for(let row=0;row<2;row++)for(let col=0;col<4;col++){let wx=p.x-w+10+col*(w*2-20)/4,wy=p.y-h+11+row*13;if(((col*3+row+seed)%5)===0){g.fillStyle="#262b27";g.fillRect(wx,wy,7,9);}else{g.fillStyle="#343c38";g.fillRect(wx,wy,6,8);g.fillStyle="#8b795e";g.fillRect(wx+1,wy+1,4,2);}}
 if(seed%3===0){ln(p.x-w*.3,p.y-h+3,p.x-w*.12,p.y+2,"#302f29",3);ln(p.x+w*.1,p.y-h+5,p.x+w*.25,p.y+4,"#302f29",2);}
 if(seed%4===1){g.fillStyle="#292e29";g.beginPath();g.ellipse(p.x+w*.2,p.y-h+3,10,4,-.2,0,Math.PI*2);g.fill();}
}else if(o.type==="cathedral"){
 poly([{x:p.x-w+12,y:p.y-h+4},{x:p.x,y:p.y+d-h+5},{x:p.x+w-10,y:p.y-h+4},{x:p.x,y:p.y-d-h+4}],"#854b3b");
 for(let side of [-1,1]){let tx=p.x+side*w*.64,ty=p.y-h-15;g.fillStyle="#8d846d";g.fillRect(tx-10,ty,20,38);g.fillStyle="#293533";g.fillRect(tx-6,ty+8,12,13);poly([{x:tx-12,y:ty},{x:tx,y:ty-17},{x:tx+12,y:ty}],"#77705d");ln(tx,ty-18,tx,ty-28,"#c7b88d",2);}
 g.fillStyle="#263536";g.beginPath();g.arc(p.x,p.y-30,12,0,Math.PI*2);g.fill();g.fillStyle="#2c302b";g.fillRect(p.x-12,p.y-14,24,24);
}else if(o.type==="palace"){
 for(let i=0;i<7;i++){let xx=p.x-w+18+i*(w*2-36)/6;g.fillStyle="#ded0ac";g.fillRect(xx,p.y-h+10,7,40);g.fillStyle="#655d4b";g.fillRect(xx-2,p.y-h+9,11,4);}
 poly([{x:p.x-40,y:p.y-h+9},{x:p.x,y:p.y-h-20},{x:p.x+40,y:p.y-h+9}],"#d0c1a0","#746b57");g.fillStyle="#30332d";g.fillRect(p.x-16,p.y-h+22,32,35);
}else if(o.type==="binaes"){
 for(let f=0;f<5;f++){let yy=p.y-h+14+f*17;ln(p.x-w+4,yy,p.x-3,yy+d*.43,"#8eb1aa",2);ln(p.x+3,yy+d*.43,p.x+w-4,yy,"#86a7a1",2);}
 for(let i=0;i<5;i++)ln(p.x-w+15+i*15,p.y-h+7,p.x-w+16+i*15,p.y-5,"#9ab8ad",1);
}else if(o.type==="theatre"){
 poly([{x:p.x-w*.65,y:p.y-h+10},{x:p.x,y:p.y-h-18},{x:p.x+w*.65,y:p.y-h+10}],"#d2bd94","#695b47");
 for(let i=0;i<5;i++){let xx=p.x-w*.55+i*w*.275;g.fillStyle="#dfcba4";g.fillRect(xx,p.y-h+12,6,30);}g.fillStyle="#28312e";g.fillRect(p.x-12,p.y-16,24,23);
}else if(o.type==="rosario"||o.type==="church"){
 poly([{x:p.x-w*.7,y:p.y-h+3},{x:p.x-w*.35,y:p.y-h-22},{x:p.x+w*.5,y:p.y-h-15},{x:p.x+w*.75,y:p.y-h+5}],"#7d5c49");g.fillStyle="#263c3b";g.fillRect(p.x-14,p.y-32,28,32);if(o.type==="church")ln(p.x,p.y-h-22,p.x,p.y-h-39,"#d1c19a",2);
}else if(o.type==="market"){
 for(let i=0;i<7;i++){let xx=p.x-w+12+i*13;poly([{x:xx,y:p.y-h+5},{x:xx+13,y:p.y-h+9},{x:xx+12,y:p.y-h+20},{x:xx-1,y:p.y-h+16}],i%2?"#8a573f":"#8a8060");}
}
label(o,p);
}
function drawPlaza(o){
let p=scr(o.x,o.y),w=o.w*.55,d=o.d*.55,pts=[{x:p.x,y:p.y-d},{x:p.x+w,y:p.y},{x:p.x,y:p.y+d},{x:p.x-w,y:p.y}];
if(!texturePoly(pts,256,148))dia(p.x,p.y,w,d,o.id==="barrios"?"#77715b":"#696d58","#a69b79");
for(let i=0;i<7;i++)dia(p.x-w+25+i*24,p.y-d+17+(i%3)*13,5,3,"#999071");
for(let i=0;i<8;i++)ln(p.x-60+(i*37)%130,p.y-30+(i*23)%60,p.x-52+(i*37)%130,p.y-26+(i*23)%60,"#3e453d");
g.fillStyle="#777464";g.fillRect(p.x-7,p.y-18,14,28);g.fillStyle="#4a4b40";g.fillRect(p.x-3,p.y-29,6,11);label(o,p)
}
function drawPark(o){let p=scr(o.x,o.y);dia(p.x,p.y,o.w*.55,o.d*.55,"#596a49","#9b9871");for(let i=0;i<13;i++){let xx=p.x-65+(i*31)%130,yy=p.y-28+(i*19)%58;g.fillStyle="#344d35";g.beginPath();g.arc(xx,yy,8,0,7);g.fill();g.fillStyle="#665b43";g.fillRect(xx-2,yy+3,4,12)}label(o,p)}
function car(x,y){let p=scr(x,y);g.fillStyle="#202622";g.fillRect(p.x-13,p.y-6,27,13);g.fillStyle="#76523d";g.fillRect(p.x-9,p.y-5,18,10);g.fillStyle="#202a2b";g.fillRect(p.x-4,p.y-4,7,8)}
function person(o,color){
let p=scr(o.x,o.y),isPlayer=o===player;
g.fillStyle="#10151199";g.beginPath();g.ellipse(p.x,p.y+5,isPlayer?11:9,4,0,0,Math.PI*2);g.fill();
g.strokeStyle="#20251f";g.lineWidth=4;g.lineCap="round";
ln(p.x-3,p.y-3,p.x-6,p.y+4,"#252a23",3);ln(p.x+3,p.y-3,p.x+6,p.y+4,"#252a23",3);
g.fillStyle=color;g.beginPath();g.roundRect(p.x-6,p.y-19,12,17,3);g.fill();
g.fillStyle=isPlayer?"#c6a27c":"#9a8063";g.beginPath();g.arc(p.x,p.y-23,5.5,0,Math.PI*2);g.fill();
g.fillStyle=isPlayer?"#3d493e":"#343b31";g.beginPath();g.arc(p.x,p.y-25,6,Math.PI,Math.PI*2);g.fill();
g.strokeStyle=color;g.lineWidth=3;ln(p.x-5,p.y-15,p.x-10,p.y-7,color,3);ln(p.x+5,p.y-15,p.x+10,p.y-7,color,3);
}
function drawMinimap(){
if(!mg||!mini)return;
const mw=mini.width, mh=mini.height, scale=Math.min((mw-22)/1500,(mh-22)/1250);
mg.clearRect(0,0,mw,mh);mg.fillStyle="#101915ee";mg.fillRect(0,0,mw,mh);
const mx=x=>mw/2+x*scale,my=y=>mh/2+y*scale;
mg.save();mg.beginPath();mg.rect(5,5,mw-10,mh-10);mg.clip();
if(osmLoaded){mg.strokeStyle="#a1a18b";mg.lineWidth=1.7;for(const r of osmRoads){if(r.points.length<2)continue;mg.beginPath();r.points.forEach((p,i)=>i?mg.lineTo(mx(p.x),my(p.y)):mg.moveTo(mx(p.x),my(p.y)));mg.stroke();}
mg.fillStyle="#596b59";for(const b of osmBuildings){if(b.points.length<3)continue;mg.beginPath();b.points.forEach((p,i)=>i?mg.lineTo(mx(p.x),my(p.y)):mg.moveTo(mx(p.x),my(p.y)));mg.closePath();mg.fill();}}
else{mg.strokeStyle="#7d8977";mg.lineWidth=2;for(const x of avenueAxes){mg.beginPath();mg.moveTo(mx(x),0);mg.lineTo(mx(x),mh);mg.stroke()}for(const y of streetAxes){mg.beginPath();mg.moveTo(0,my(y));mg.lineTo(mw,my(y));mg.stroke()}}
for(const p of places){mg.fillStyle=p.type==="plaza"?"#e0c58c":"#b96f58";mg.beginPath();mg.arc(mx(p.x),my(p.y),p.type==="plaza"?3.5:2.5,0,Math.PI*2);mg.fill();}
mg.fillStyle="#f3f0d7";mg.beginPath();mg.arc(mx(player.x),my(player.y),4,0,Math.PI*2);mg.fill();mg.strokeStyle="#f3f0d7";mg.lineWidth=1;mg.beginPath();mg.arc(mx(player.x),my(player.y),7,0,Math.PI*2);mg.stroke();
mg.restore();mg.fillStyle="#f0d7a1";mg.font="bold 8px system-ui";mg.textAlign="left";mg.fillText(osmLoaded?"CENTRO · MAPA REAL":"CENTRO · MAPA BASE",9,12);mg.textAlign="right";mg.fillText("N ↑",mw-9,12);
}
function drawUrbanProps(){
if(!urbanReady)return;
for(const [id,x,y,scale] of urbanProps){
const p=scr(x,y),size=256*scale;
if(p.x<-size||p.x>W+size||p.y<-size||p.y>H+size)continue;
g.drawImage(urbanAtlas,(id%4)*256,Math.floor(id/4)*256,256,256,p.x-size*.5,p.y-size*.88,size,size);
}
}
function draw(){ground();places.filter(p=>p.type==="plaza").forEach(drawPlaza);places.filter(p=>p.type==="park").forEach(drawPark);if(osmLoaded){drawOSMBuildings();drawHeritage();}else structures.filter(o=>{let p=scr(o.x,o.y);return p.x>-230&&p.x<W+230&&p.y>-230&&p.y<H+230}).sort((a,b)=>a.x+a.y-b.x-b.y).forEach(drawBuilding);drawUrbanProps();if(osmLoaded){for(let i=0;i<Math.min(12,osmRoads.length);i++){let r=osmRoads[(i*13)%osmRoads.length];if(r.points.length)car(r.points[Math.floor(r.points.length/2)].x,r.points[Math.floor(r.points.length/2)].y);}}z.forEach(o=>person(o,"#69784e"));person(player,"#c2c99a");if(flash>0){let p=scr(player.x+30,player.y);g.strokeStyle="#f0d7a1";g.lineWidth=3;g.beginPath();g.arc(p.x,p.y-10,22,-1,1);g.stroke()}g.fillStyle="#e3dfc8";g.font="bold 10px system-ui";g.textAlign="right";g.fillText("N ↑",W-18,H-18);drawMinimap()}
function nearest(){let o=null,d=1e9;places.forEach(p=>{let n=Math.hypot(player.x-p.x,player.y-p.y);if(n<d){d=n;o=p}});return{o,d}}
function toast(t){$("msg").textContent=t}
function update(dt){minutes+=dt*1.7;food=Math.max(0,food-dt*.045);water=Math.max(0,water-dt*.07);energy=Math.max(0,Math.min(100,energy+(sprint?-dt*.85:dt*.28)));let dx=joy.x,dy=joy.y,l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}if(l>.035){let v=sprint&&energy>1?7.2:4.3;player.x+=dx*v*dt;player.y+=dy*v*dt}cam.x+=(player.x-cam.x)*Math.min(1,dt*4.5);cam.y+=(player.y-cam.y)*Math.min(1,dt*4.5);z.forEach(o=>{let vx=player.x-o.x,vy=player.y-o.y,d=Math.hypot(vx,vy);if(d>25){o.x+=vx/d*1.05*dt;o.y+=vy/d*1.05*dt}else if(o.cool<=0){hp=Math.max(0,hp-4);o.cool=1.2;toast("¡Un infectado te está atacando!")};o.cool=Math.max(0,o.cool-dt)});if(food===0||water===0)hp=Math.max(0,hp-dt*1.4);flash=Math.max(0,flash-dt);$("hp").textContent=Math.ceil(hp);$("food").textContent=Math.ceil(food);$("water").textContent=Math.ceil(water);$("energy").textContent=Math.ceil(energy);$("clock").textContent=String(Math.floor(minutes/60)%24).padStart(2,"0")+":"+String(Math.floor(minutes%60)).padStart(2,"0");$("state").textContent=hp<=0?"ESTADO: CAÍDO":hp<35?"ESTADO: CRÍTICO":"SUPERVIVIENTE: ESTABLE";let n=nearest();$("location").textContent=n.d<195?n.o.name:"CALLES DEL CENTRO HISTÓRICO"}
function loop(t){let dt=Math.min((t-last)/1000||0,.04);last=t;if(hp>0)update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
function attack(){flash=.22;let ok=false;z.forEach(o=>{if(Math.hypot(o.x-player.x,o.y-player.y)<18){o.hp-=25;ok=true;if(o.hp<=0)o.x=o.y=99999}});toast(ok?"Golpe conectado.":"No alcanzaste al infectado.")}
function loot(){let n=nearest();if(n.d<65||structures.some(o=>Math.hypot(o.x-player.x,o.y-player.y)<42)){cans++;bottles++;$("cans").textContent=cans;$("bottles").textContent=bottles;toast("Encontraste comida y agua entre los escombros.")}else toast("Acércate a un edificio para buscar suministros.")}
let inv=false;function inventory(v){inv=v;$("inventory").classList.toggle("hidden",!v)}$("bag").onclick=()=>inventory(!inv);$("close").onclick=()=>inventory(false);$("hit").onclick=attack;$("loot").onclick=loot;$("eat").onclick=()=>{if(cans){cans--;food=Math.min(100,food+35);$("cans").textContent=cans;toast("Comiste algo.")}else toast("No tienes comida.")};$("drink").onclick=()=>{if(bottles){bottles--;water=Math.min(100,water+40);$("bottles").textContent=bottles;toast("Bebiste agua.")}else toast("No tienes agua.")};
const joyel=$("joy"),stick=$("stick");function move(e){let r=joyel.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,m=Math.hypot(dx,dy),max=31;if(m>max){dx=dx/m*max;dy=dy/m*max}joy.x=dx/max;joy.y=dy/max;stick.style.transform="translate("+dx+"px,"+dy+"px)"}joyel.addEventListener("pointerdown",e=>{joy.on=true;joyel.setPointerCapture(e.pointerId);move(e)});joyel.addEventListener("pointermove",e=>{if(joy.on)move(e)});function end(){joy.on=false;joy.x=joy.y=0;stick.style.transform="translate(0,0)"}joyel.addEventListener("pointerup",end);joyel.addEventListener("pointercancel",end);$("run").addEventListener("pointerdown",e=>{e.preventDefault();sprint=true});["pointerup","pointercancel","pointerleave"].forEach(ev=>$("run").addEventListener(ev,()=>sprint=false));
const fs=$("fullscreen"),shell=$("shell");function standalone(){return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches}async function full(){try{if(document.fullscreenElement){await document.exitFullscreen();shell.classList.remove("immersive");fs.textContent="⛶";return}if(shell.requestFullscreen){await shell.requestFullscreen();shell.classList.add("immersive");fs.textContent="⤢";if(screen.orientation?.lock){try{await screen.orientation.lock("landscape")}catch(e){}}}else if(standalone()){shell.classList.toggle("immersive");toast("Modo inmersivo activado.")}else toast("En iPhone: Compartir → Añadir a pantalla de inicio para ocultar Safari.")}catch(e){toast("Añade DEAD ZONE a la pantalla de inicio para jugar sin Safari.")}}fs.onclick=full;document.addEventListener("fullscreenchange",()=>{let a=!!document.fullscreenElement;shell.classList.toggle("immersive",a);fs.textContent=a?"⤢":"⛶";setTimeout(resize,100)});
loadOSM();loadOPAMSSHeritage();
})();