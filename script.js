
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const KEY="explorerWorld03";
const GOLD="https://asseramer3-arch.github.io/Explorer-2/?coin=EXPLORER-W01";
const BASE="https://raw.githubusercontent.com/asseramer3-arch/Explorer-3/main/";
const read=(k,d)=>{try{return localStorage.getItem(KEY+k)??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(KEY+k,v)}catch{}};
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[rand(0,a.length-1)];
const shuffle=a=>{
 a=[...a];
 for(let i=a.length-1;i>0;i--){
  const j=rand(0,i);
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
};
let device=read("Device","");
let name=read("Name","");
let quest=Number(read("Quest","0"));
let completed=[];
try{completed=[...new Set(JSON.parse(read("Games","[]")))].filter(n=>Number.isInteger(n)&&n>=76&&n<=100)}catch{}
let page="",scene="town",index=0;
let px=480,py=330,objects=[];
let timers=[],typing=null,line="";
let keys=new Set(),jx=0,jy=0,fire=false;
let editing=false,inventoryReturn="home";
const touch=()=>["Mobile","Tablet","Other","VR"].includes(device);
function later(fn,ms){timers.push(setTimeout(fn,ms))}
function show(id){
 timers.forEach(clearTimeout);
 timers=[];
 clearInterval(typing);
 typing=null;
 keys.clear();
 jx=jy=0;
 fire=false;
 page=id;
 document.querySelectorAll("main section").forEach(s=>s.hidden=s.id!==id);
 $("touchControls").hidden=!touch()||!["world","boss"].includes(id);
 $("actionButton").textContent=id==="boss"?"ENERGY":"E";
 $("knob").style.transform="translate(-50%,-50%)";
 window.scrollTo(0,0);
}
function xp(){
 $("level").textContent="LEVEL "+Math.min(100,76+completed.length);
 $("xp").textContent=completed.length*100+" XP";
 $("progressFill").style.width=completed.length*4+"%";
 $("progressText").textContent=completed.length+" / 25 completed";
}
function complete(n){
 if(!completed.includes(n))completed.push(n);
 save("Games",JSON.stringify(completed));
 xp();
}
document.querySelectorAll("[data-device]").forEach(b=>{
 b.onclick=()=>{
  device=b.dataset.device;
  save("Device",device);
  show("home");
 };
});
$("settings").onclick=()=>show("device");
$("fullscreen").onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch{alert("Open the game in its own browser tab for fullscreen.")}
};
$("resume").hidden=read("Unlocked","no")!=="yes";

let audio;
function sound(freq=600,duration=.12){
 try{
  audio=audio||new(window.AudioContext||window.webkitAudioContext)();
  audio.resume();
  const o=audio.createOscillator(),g=audio.createGain();
  o.frequency.value=freq;
  g.gain.setValueAtTime(.035,audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
  o.connect(g);g.connect(audio.destination);
  o.start();o.stop(audio.currentTime+duration);
 }catch{}
}

// STORY

const story=[
 ["CREATOR","Neon Hooded Confusion Avatar.png","hey... , u made it! , wonder how u managed to make it here."],
 ["CREATOR","Neon Shadow Avatar_ Shocked Expression.png","DID U USE CHEATS OR SMTH?!?!?, actually , there are no cheats but ts journey u passed was great ..... right?."],
 ["CREATOR","Neon Hooded Cyber Warrior.png","no wonder how u made it but let me give u a tour to this new world!!!."],
 ["CREATOR","Neon Scholar with Glowing Book.png","well go to my friend dark and he will tour u hes just down there , having his own business, but he needs the golden key u took from world 1"],
 ["DARK","dark1.png","well well well... , look who we have here..."],
 ["DARK","dark2.png","AYYYY WSP BRO , do u have a name??!?!?!?"],
 ["DARK","dark3.png","{name} welcome to the HOME TOWN"],
 ["DARK","dark4.png","this is a town where all characters of games are here , they live in homes , but they like it here , well ima get you a home wait for just a sec"],
 ["DARK","dark2.png","and u can customize ur avatar , its acctually pretty sick tbh , well {name} go change"],
 ["DARK","dark3.png","DAMNNN THATS SICK , ur outfit is peak , now go and finish em!"]
];
function finishText(){
 clearInterval(typing);typing=null;
 $("words").textContent=line;
 $("nickname").hidden=index!==5;
 if(index===1)$("portrait").src=BASE+encodeURIComponent("Neon Hooded Cyber Warrior.png");
}
function dialogue(){
 clearInterval(typing);
 const [speaker,img,words]=story[index];
 $("speaker").textContent=speaker;
 $("portrait").hidden=false;
 $("portrait").src=BASE+encodeURIComponent(img);
 $("nickname").hidden=true;
 $("nickname").value=name;
 $("next").disabled=false;
 line=words.replaceAll("{name}",name);
 $("words").textContent="";
 let i=0;
 typing=setInterval(()=>{
  i+=2;
  $("words").textContent=line.slice(0,i);
  if(index===1&&line.slice(0,i).includes("actually"))
   $("portrait").src=BASE+encodeURIComponent("Neon Hooded Cyber Warrior.png");
  if(i>=line.length)finishText();
 },25);
}
$("start").onclick=()=>{index=0;show("story");dialogue()};
$("next").onclick=()=>{
 if(typing)return finishText();
 if(index===3)return show("gate");
 if(index===5){
  name=$("nickname").value.trim();
  if(!name)return;
  save("Name",name);
 }
 if(index===7){
  $("portrait").hidden=true;
  $("words").textContent="Dark is preparing your house...";
  $("next").disabled=true;
  later(()=>{save("HouseKey","yes");index=8;dialogue()},3000);
  return;
 }
 if(index===8)return customize(true);
 if(index===9){
  save("Unlocked","yes");
  $("resume").hidden=false;
  return room("house");
 }
 index++;dialogue();
};
$("unlock").onclick=()=>{
 if($("key").value.trim()!==GOLD){
  $("gateStatus").textContent="Invalid golden key.";
  return;
 }
 index=4;show("story");dialogue();sound(850,.3);
};
$("key").onkeydown=e=>{if(e.key==="Enter")$("unlock").click()};
$("nickname").onkeydown=e=>{if(e.key==="Enter")$("next").click()};

// GRAPHICS ENGINE

const ctx=$("map").getContext("2d");
const bg=document.createElement("canvas");
bg.width=960;bg.height=540;
const m=bg.getContext("2d");
function rect(c,x,y,w,h,col){
 c.fillStyle=col;c.fillRect(x,y,w,h);
}
function circle(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();
 c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function ellipse(c,x,y,rx,ry,col){
 c.fillStyle=col;c.beginPath();
 c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
}
function poly(c,points,col){
 c.fillStyle=col;c.beginPath();
 points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 c.closePath();c.fill();
}
function stroke(c,points,width,col){
 c.strokeStyle=col;c.lineWidth=width;
 c.lineCap="round";c.lineJoin="round";
 c.beginPath();
 points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 c.stroke();
}
function text(c,t,x,y,size=16,col="white"){
 c.fillStyle=col;c.font=`bold ${size}px monospace`;
 c.textAlign="center";c.fillText(t,x,y);
}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,"#00000000");
 circle(c,x,y,r,g);
}
function object(x,y,w,h,label,action,solid=true){
 objects.push({x,y,w,h,label,action,solid});
}

// CHARACTER CREATOR

const defaults={
 skin:"#e9c39c",hair:"#30241b",hairStyle:"Classic",
 outfit:"T-Shirt",shirt:"#ffd000",pants:"#242936",
 shoes:"#111111",accessory:"None"
};
let avatar={...defaults};
try{avatar={...defaults,...JSON.parse(read("Avatar","{}"))}}catch{}
function drawAvatar(c,x,y,s=1,a=avatar){
 c.save();c.translate(x,y);c.scale(s,s);
 const r=(x,y,w,h,col)=>rect(c,x,y,w,h,col);
 ellipse(c,0,24,17,5,"#0005");
 if(a.hairStyle==="Long")r(-13,-30,26,34,a.hair);
 r(-10,9,9,13,a.pants);r(1,9,9,13,a.pants);
 r(-12,20,12,5,a.shoes);r(0,20,12,5,a.shoes);
 r(-16,-8,6,20,a.skin);r(10,-8,6,20,a.skin);
 r(-10,-9,20,22,a.shirt);r(-10,9,20,4,"#0003");
 r(-16,-9,6,a.outfit==="T-Shirt"?9:18,a.shirt);
 r(10,-9,6,a.outfit==="T-Shirt"?9:18,a.shirt);
 if(a.outfit==="Hoodie"){
  r(-4,-5,2,8,"#eee");r(2,-5,2,8,"#eee");
  r(-6,5,12,5,"#0004");
 }
 if(a.outfit==="Jacket"){
  r(-3,-9,6,22,"#eee");
  r(-8,2,4,3,"#222");r(4,2,4,3,"#222");
 }
 r(-10,-28,20,20,a.skin);r(-11,-30,22,7,a.hair);
 if(a.hairStyle==="Spiky"){
  r(-10,-35,5,9,a.hair);r(-2,-38,5,12,a.hair);r(6,-34,5,9,a.hair);
 }
 if(a.hairStyle==="Classic")r(-11,-24,5,8,a.hair);
 if(a.hairStyle==="Long"){
  r(-13,-26,5,25,a.hair);r(8,-26,5,25,a.hair);
 }
 r(-6,-20,4,4,"#181818");r(3,-20,4,4,"#181818");
 r(-2,-12,5,2,"#70452d");
 if(a.accessory==="Glasses"){
  c.strokeStyle="#111";c.lineWidth=1.5;
  c.strokeRect(-9,-22,8,8);c.strokeRect(2,-22,8,8);
  r(-1,-19,3,2,"#111");
 }
 if(a.accessory==="Headphones"){
  r(-13,-32,26,3,"#333");r(-15,-21,6,10,"#ffd000");
  r(9,-21,6,10,"#ffd000");
 }
 if(a.accessory==="Cap"){
  r(-11,-34,22,10,a.shirt);r(-12,-26,30,4,"#222");
 }
 if(a.accessory==="Crown"){
  r(-13,-34,26,7,"#ffd000");
  r(-13,-41,6,10,"#ffd000");
  r(-3,-44,6,13,"#ffd000");
  r(7,-41,6,10,"#ffd000");
 }
 c.restore();
}
function preview(){
 const c=$("preview").getContext("2d");
 rect(c,0,0,260,300,"#24291f");
 glow(c,130,140,125,"#d9b54b44");
 drawAvatar(c,130,180,3.5);
 $("avatarName").textContent=name;
}
function sync(){
 Object.keys(defaults).forEach(k=>$(k).value=avatar[k]);
 preview();
}
Object.keys(defaults).forEach(k=>$(k).oninput=()=>{
 avatar[k]=$(k).value;preview();
});
function customize(fromStory){
 editing=fromStory;show("customizer");sync();
}
$("randomize").onclick=()=>{
 const colors=["#ffd000","#2563eb","#9333ea","#22c55e","#111111","#ffffff","#ff3333"];
 ["hair","shirt","pants","shoes"].forEach(k=>avatar[k]=pick(colors));
 avatar.hairStyle=pick(["Classic","Spiky","Long","Short"]);
 avatar.outfit=pick(["T-Shirt","Hoodie","Jacket"]);
 avatar.accessory=pick(["None","Glasses","Headphones","Cap","Crown"]);
 sync();
};
$("saveAvatar").onclick=()=>{
 save("Avatar",JSON.stringify(avatar));
 if(editing){index=9;show("story");dialogue()}
 else room("house");
};

// LANDSCAPE ENGINE

function grass(){
 rect(m,0,0,960,540,"#426c3b");
 for(let i=0;i<2600;i++)
 rect(m,rand(0,960),rand(0,540),rand(2,7),rand(1,3),
 pick(["#7c9d5344","#244c3155","#98b75a44"]));
}
function tree(x,y,s=1){
 m.save();m.translate(x,y);m.scale(s,s);
 ellipse(m,0,20,39,17,"#10291c77");
 rect(m,-7,-15,14,42,"#553822");
 rect(m,-5,-13,5,35,"#97633d");
 poly(m,[[-6,13],[-22,28],[-4,23]],"#553822");
 poly(m,[[6,13],[22,28],[4,23]],"#553822");
 const leaves=[[-25,-22,24],[-8,-40,28],[17,-35,27],[28,-13,23],[0,-10,32],[-26,-3,22]];
 leaves.forEach(([a,b,r])=>{
  circle(m,a,b,r,"#153c29");
  circle(m,a-3,b-6,r*.87,"#28603a");
  circle(m,a-6,b-11,r*.62,"#3b7845");
 });
 for(let i=0;i<12;i++)
 rect(m,Math.sin(i*4.7)*27,-25+Math.cos(i*2.3)*21,5,3,"#6a995044");
 m.restore();
 object(x-13*s,y-8*s,26*s,32*s,"",null);
}
function flower(x,y,col){
 rect(m,x,y,2,8,"#38723a");
 circle(m,x-2,y,3,col);circle(m,x+3,y,3,col);
 circle(m,x,y-3,3,col);circle(m,x,y,2,"#ffdf76");
}
function rock(x,y,s=1){
 m.save();m.translate(x,y);m.scale(s,s);
 ellipse(m,0,7,15,7,"#10291c77");
 poly(m,[[-15,5],[-10,-9],[3,-14],[15,-3],[12,9]],"#64756c");
 poly(m,[[-10,-9],[3,-14],[7,-5],[-5,1]],"#98a79a");
 m.restore();
}
function lamp(x,y){
 ellipse(m,x,y+4,12,5,"#0004");
 rect(m,x-3,y-40,6,44,"#343a32");
 rect(m,x-10,y-52,20,17,"#3b3a2d");
 rect(m,x-7,y-49,14,11,"#ffe39b");
 poly(m,[[x-13,y-52],[x,y-63],[x+13,y-52]],"#343a32");
 glow(m,x,y-43,34,"#ffe39b55");
}
function bench(x,y){
 rect(m,x+3,y+4,76,24,"#0003");
 rect(m,x,y,76,8,"#79502f");
 rect(m,x,y+11,76,15,"#c29255");
 rect(m,x+5,y+24,7,12,"#42382a");
 rect(m,x+64,y+24,7,12,"#42382a");
 object(x,y,76,28,"Sit on bench",()=>{
  $("hint").textContent="A peaceful place to rest.";
 });
}
function cobble(x,y,w,h){
 rect(m,x,y,w,h,"#766d58");
 for(let j=0;j<h;j+=18)
 for(let i=0;i<w;i+=28){
  rect(m,x+i+1,y+j+1,Math.max(0,Math.min(26,w-i-1)),
  Math.max(0,Math.min(16,h-j-1)),
  pick(["#b4aa8f","#c3b79b","#a69b83"]));
 }
}

// REALISTIC HOUSE ARCHITECTURE

function building(x,y,w,h,label,roof,action){
 const r=(a,b,c,d,col)=>rect(m,a,b,c,d,col);
 const roofTop=y-40;
 const roofBottom=y+28;
 const front=y+36;

 ellipse(m,x+w/2,y+h,w*.64,23,"#14271b55");

 // Stone foundation and exterior walls
 r(x-5,y+h-14,w+10,19,"#77766c");
 r(x,y,w,h-14,"#e0c99c");
 r(x+w-10,y,10,h-14,"#b49b75");
 r(x,y,8,h-14,"#78583b");
 r(x+w-8,y,8,h-14,"#78583b");
 r(x,y+h-20,w,7,"#78583b");

 for(let row=0;row<4;row++){
  for(let col=0;col<7;col++){
   const xx=x+13+col*29+(row%2)*8;
   const yy=front+10+row*17;
   if(xx<x+w-20&&yy<y+h-22)
   r(xx,yy,13,5,"#bba27c66");
  }
 }

 // Complete roof, aligned across the house
 const roofShape=[
  [x-12,roofBottom],
  [x+24,roofTop],
  [x+w-24,roofTop],
  [x+w+12,roofBottom]
 ];
 poly(m,roofShape,roof);

 // Clip every roof tile inside the roof
 m.save();
 m.beginPath();
 roofShape.forEach(([a,b],i)=>i?m.lineTo(a,b):m.moveTo(a,b));
 m.closePath();m.clip();

 for(let row=0;row<8;row++){
  const yy=roofTop+row*9;
  r(x-15,yy,w+30,3,"#0003");
  for(let col=0;col<13;col++){
   const xx=x-15+col*22+(row%2)*11;
   r(xx,yy+3,19,2,"#ffffff18");
   r(xx,yy+2,2,7,"#0003");
  }
 }
 m.restore();

 r(x+24,roofTop-3,w-48,6,"#0004");
 r(x-13,roofBottom,w+26,7,"#493c32");

 // Brick chimney
 r(x+w-55,roofTop-12,25,42,"#795d4b");
 r(x+w-55,roofTop-12,6,42,"#aa8970");
 for(let i=0;i<4;i++)
 r(x+w-55,roofTop+i*9,25,2,"#493b32");
 r(x+w-60,roofTop-17,35,8,"#b59b83");

 // Detailed windows and shutters
 [x+22,x+w-66].forEach(xx=>{
  r(xx-5,front+17,54,45,"#634b36");
  r(xx,front+22,44,35,"#79b6d2");
  poly(m,[[xx+3,front+25],[xx+24,front+25],[xx+3,front+51]],"#b9e4ef88");
  r(xx+20,front+22,4,35,"#e5d6b1");
  r(xx,front+38,44,4,"#e5d6b1");
  r(xx-12,front+20,7,39,"#765238");
  r(xx+49,front+20,7,39,"#765238");
  r(xx-5,front+60,54,9,"#895b38");
  for(let i=0;i<5;i++)
  flower(xx+3+i*10,front+57,i%2?"#ef929e":"#f4d47e");
 });

 // Door and steps
 const dx=x+w/2-23,dy=y+h-65;
 r(dx-5,dy-5,56,65,"#63452e");
 r(dx,dy,46,60,"#986c42");
 r(dx+6,dy+6,34,19,"#745031");
 r(dx+6,dy+30,34,22,"#745031");
 circle(m,dx+36,dy+29,3,"#e9c365");
 r(dx-9,y+h-5,64,8,"#aaa498");
 r(dx-15,y+h+3,76,8,"#c3bbae");

 // Sign above the entrance
 r(x+w/2-72,front,144,18,"#493c2d");
 text(m,label,x+w/2,front+13,12,"#fff2c8");

 object(x-8,roofTop,w+16,h+40,label,action);
}
function fountain(){
 ellipse(m,480,260,75,42,"#0003");
 ellipse(m,480,248,68,40,"#777e76");
 ellipse(m,480,241,61,34,"#d0d4c7");
 ellipse(m,480,239,51,26,"#4f9fae");
 ellipse(m,480,238,42,18,"#72c1ce");
 rect(m,474,205,12,34,"#c4c9be");
 ellipse(m,480,203,24,10,"#d9ddd1");
 ellipse(m,480,201,18,6,"#70b9c9");
 object(425,210,110,65,"Town fountain",()=>{
  $("hint").textContent="The fountain of golden wishes.";
  sound(740,.2);
 });
}
function market(x,y,col,label){
 rect(m,x+4,y+5,110,70,"#0003");
 rect(m,x,y+25,110,45,"#93633b");
 for(let i=0;i<6;i++)
 rect(m,x+i*18,y,18,30,i%2?"#eee0bc":col);
 rect(m,x,y+30,5,45,"#5a3d28");
 rect(m,x+105,y+30,5,45,"#5a3d28");
 for(let i=0;i<7;i++)
 circle(m,x+13+i*14,y+43,6,pick(["#e56c45","#d6bd42","#79a74d"]));
 text(m,label,x+55,y+63,11);
 object(x,y,110,70,label,()=>{
  $("hint").textContent="Welcome to the Home Town market!";
 });
}

// HOME TOWN — NEW LAYOUT

function town(){
 grass();
 cobble(0,235,960,90);
 cobble(405,0,150,540);
 cobble(310,155,340,210);

 // Gardens and entrance paths
 rect(m,55,55,245,175,"#365d36");
 rect(m,660,55,245,175,"#365d36");
 cobble(150,210,55,35);
 cobble(755,210,55,35);

 building(65,65,220,150,"YOUR HOUSE","#985046",()=>room("house"));
 building(675,65,220,150,"DARK'S HOUSE","#393e66",()=>room("dark"));

 // Trees deliberately separated from all buildings
 [[355,100,.65],[605,100,.65],
 [40,485,.75],[920,485,.75],
 [220,465,.65],[740,465,.65]]
 .forEach(([x,y,s])=>tree(x,y,s));

 for(let i=0;i<8;i++){
  if(i!==3&&i!==4){
   flower(72+i*28,226,pick(["#ef9db3","#f4dc7a","#eee4ef"]));
   flower(682+i*28,226,pick(["#ef9db3","#f4dc7a","#eee4ef"]));
  }
 }

 fountain();
 bench(320,165);bench(560,165);
 [[300,265],[660,265],[350,355],[610,355]]
 .forEach(([x,y])=>lamp(x,y));

 market(65,355,"#a64842","MARKET");
 market(785,355,"#4e729a","SUPPLIES");

 // Museum architecture
 rect(m,270,395,420,135,"#0004");
 rect(m,275,385,410,135,"#d4c7a5");
 poly(m,[[255,390],[480,338],[705,390]],"#ad8d36");
 poly(m,[[280,383],[480,347],[680,383]],"#d7b95e");

 for(let i=0;i<6;i++){
  const x=292+i*69;
  rect(m,x,400,17,104,"#b2a58a");
  rect(m,x+3,400,8,104,"#eee0bc");
  rect(m,x-5,397,27,8,"#e5d9bc");
  rect(m,x-5,500,27,8,"#a7987b");
 }

 rect(m,432,438,96,82,"#493b26");
 rect(m,440,444,80,76,"#a48a45");
 rect(m,478,444,4,76,"#66502a");
 circle(m,472,485,3,"#ffe18b");
 circle(m,488,485,3,"#ffe18b");
 text(m,"ARCADE MUSEUM",480,382,19,"#342b1b");
 rect(m,265,520,430,8,"#b5ab92");
 rect(m,255,528,450,10,"#d5cbb2");

 object(275,390,410,135,"Enter arcade museum",()=>room("museum"));

 for(let i=0;i<35;i++){
  flower(rand(20,190),rand(435,525),pick(["#ef9db3","#f4dc7a","#eee4ef"]));
  flower(rand(770,940),rand(435,525),pick(["#ef9db3","#f4dc7a","#eee4ef"]));
 }

 rect(m,875,250,75,35,"#765330");
 rect(m,880,255,65,25,"#967044");
 text(m,"FOREST →",912,272,11,"#fff3d0");
 object(910,220,50,100,"Explore the forest",()=>room("forest"),false);
}

// HOUSE INTERIOR

function woodFloor(){
 rect(m,0,0,960,540,"#a67c4d");
 for(let y=0;y<540;y+=22)
 for(let x=-80;x<960;x+=100){
  const xx=x+(y/22%2)*50;
  rect(m,xx,y,98,20,pick(["#b58a57","#bf9563","#ac814e"]));
  rect(m,xx+8,y+5,40,1,"#6c482633");
 }
 rect(m,0,0,960,42,"#d3c4a4");
 rect(m,0,38,960,8,"#73573a");
 rect(m,0,0,12,540,"#795c3d");
 rect(m,948,0,12,540,"#795c3d");
}
function rug(x,y,w,h,col){
 rect(m,x+5,y+5,w,h,"#0003");
 rect(m,x,y,w,h,col);
 m.strokeStyle="#d9c48b";m.lineWidth=3;
 m.strokeRect(x+8,y+8,w-16,h-16);
 for(let i=0;i<w;i+=10){
  rect(m,x+i,y-4,3,4,"#d9c48b");
  rect(m,x+i,y+h,3,4,"#d9c48b");
 }
}
function furniture(x,y,w,h,col,label,action){
 rect(m,x+6,y+7,w,h,"#0004");
 rect(m,x,y,w,h,col);
 rect(m,x,y+h-6,w,6,"#0003");
 object(x,y,w,h,label,action);
}
function monitor(x,y,w,h,col){
 rect(m,x,y,w,h,"#141923");
 rect(m,x+4,y+4,w-8,h-8,col);
 for(let i=0;i<5;i++)
 rect(m,x+9,y+10+i*6,w*.4,2,"#ffffff55");
 rect(m,x+w/2-3,y+h,6,10,"#30333b");
 rect(m,x+w/2-15,y+h+10,30,4,"#252933");
}
function trophy(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 glow(c,0,0,35,"#ffd00044");
 poly(c,[[-18,-18],[18,-18],[12,6],[0,14],[-12,6]],"#e5b82c");
 c.strokeStyle="#ffd96a";c.lineWidth=5;
 c.strokeRect(-24,-15,48,18);
 rect(c,-4,10,8,15,"#e4b536");
 rect(c,-15,24,30,7,"#e4b536");
 rect(c,-18,31,36,6,"#493b28");
 c.restore();
}
function house(){
 woodFloor();

 // Bedroom
 rug(35,65,300,210,"#52677e");
 furniture(55,70,145,180,"#65462d","Bed",()=>{
  $("hint").textContent="Rested! Ready for another adventure.";
 });
 rect(m,65,80,125,155,"#e4ded0");
 rect(m,70,86,52,40,"#fff8e8");
 rect(m,132,86,52,40,"#fff8e8");
 rect(m,65,135,125,100,"#416c9e");
 rect(m,65,135,125,12,"#79a0c6");

 furniture(225,65,100,125,"#67492e","Wardrobe",()=>customize(false));
 rect(m,230,70,43,110,"#a27b4e");
 rect(m,277,70,43,110,"#a27b4e");
 circle(m,267,125,3,"#f2ce72");
 circle(m,283,125,3,"#f2ce72");

 // Gaming room
 rug(655,65,270,205,"#292a3b");
 furniture(655,70,270,90,"#302a2b","Gaming setup",()=>room("museum"));
 rect(m,660,75,260,4,"#7d5cff");
 glow(m,790,120,120,"#7d5cff33");
 monitor(665,80,80,48,"#344a9e");
 monitor(750,75,80,53,"#743c9e");
 monitor(835,80,80,48,"#247f85");
 rect(m,755,140,75,12,"#161922");

 for(let i=0;i<12;i++)
 rect(m,758+i*6,143,4,5,pick(["#ff4a9a","#4adfff","#7dff71"]));

 furniture(770,185,45,55,"#252834","Gaming chair",()=>{
  $("hint").textContent="Maximum comfort.";
 });
 rect(m,775,185,35,20,"#a73c5d");

 // Trophy cabinet
 furniture(365,55,230,130,"#423b28","Trophy cabinet",openInventory);
 rect(m,373,63,214,105,"#20251e");
 rect(m,373,63,214,4,"#ffe68c");
 glow(m,480,105,100,"#ffd44733");
 text(m,"HALL OF ACHIEVEMENTS",480,82,11,"#ffd447");

 if(completed.includes(100))trophy(m,480,118);
 else{
  text(m,"🔑",420,130,32);
  text(m,completed.length+"/25",530,125,22,"#ffd447");
 }

 // Living room
 rug(35,310,360,175,"#9c5148");
 furniture(55,330,85,130,"#566e77","Sofa",()=>{
  $("hint").textContent="Your cozy living room.";
 });
 rect(m,60,335,22,120,"#78929a");
 rect(m,85,335,50,55,"#68818a");
 rect(m,85,395,50,60,"#68818a");

 furniture(180,365,100,55,"#704b2c","Coffee table");
 rect(m,200,377,25,20,"#d9b76b");
 circle(m,247,390,8,"#eee4d0");

 furniture(325,325,38,145,"#513b2b","TV",()=>{
  $("hint").textContent="EXPLORER TV — World 03 news.";
 });
 rect(m,330,335,28,125,"#171e2c");
 rect(m,334,340,20,115,"#47628b");

 // Kitchen
 furniture(655,320,265,65,"#d6d3c8","Kitchen");
 for(let i=0;i<5;i++){
  rect(m,660+i*51,350,47,30,"#ece6d6");
  rect(m,680+i*51,357,9,3,"#7a756b");
 }
 rect(m,670,325,60,25,"#8b969b");
 rect(m,677,330,46,15,"#bfc8ca");
 rect(m,830,325,75,25,"#24262a");
 [840,860,880,900].forEach(x=>circle(m,x,337,6,"#555"));

 furniture(845,405,75,95,"#d9e0e1","Fridge",()=>{
  $("hint").textContent="Your fridge is stocked with snacks.";
 });
 rect(m,845,435,75,3,"#939d9e");
 rect(m,853,414,5,15,"#818b8c");
 rect(m,853,445,5,30,"#818b8c");

 furniture(675,425,110,65,"#875d38","Dining table");

 [[350,55],[620,55],[40,280],[920,285]]
 .forEach(([x,y])=>{
  rect(m,x-10,y,20,18,"#ac6e46");
  circle(m,x,y-10,15,"#477b42");
  circle(m,x-8,y-17,9,"#75a65c");
 });

 rect(m,420,500,120,40,"#64482d");
 text(m,"EXIT",480,525,15);
 object(420,500,120,40,"Return to town",()=>room("town"),false);
}

// DARK'S HOUSE

function darkHouse(){
 rect(m,0,0,960,540,"#262539");
 for(let y=0;y<540;y+=35)
 for(let x=0;x<960;x+=35)
 rect(m,x+1,y+1,33,33,(x/35+y/35)%2?"#302e46":"#38354e");

 rug(310,130,340,260,"#4d346c");
 furniture(65,55,220,100,"#352942","Ancient books");

 for(let i=0;i<15;i++)
 rect(m,75+i*13,65,10,65,pick(["#6e486e","#a67c48","#465d83"]));

 furniture(700,60,190,100,"#292638","Dark's computer");
 monitor(710,70,170,65,"#663e8f");
 furniture(70,340,170,110,"#4c3b66","Sofa");

 glow(m,480,210,150,"#a66cff44");
 drawAvatar(m,480,210,1.5,{
  ...defaults,shirt:"#25202f",hair:"#14121c",outfit:"Hoodie"
 });
 text(m,"DARK",480,150,18,"#bd9aff");

 object(455,180,50,60,"Talk to Dark",()=>{
  $("hint").textContent="Dark: "+name+", the Golden Paradox awaits.";
 });

 rect(m,420,500,120,40,"#5a467a");
 text(m,"EXIT",480,525);
 object(420,500,120,40,"Return to town",()=>room("town"),false);
}

// MUSEUM

function bossReady(){
 return Array.from({length:24},(_,i)=>76+i).every(n=>completed.includes(n));
}
function museum(){
 rect(m,0,0,960,540,"#25252e");

 for(let y=0;y<540;y+=36)
 for(let x=0;x<960;x+=36)
 rect(m,x+1,y+1,34,34,(x/36+y/36)%2?"#32333e":"#393a46");

 rect(m,0,0,960,42,"#15171f");
 rect(m,0,40,960,3,"#c9a348");
 text(m,"THE GRAND ARCADE MUSEUM",480,28,21,"#ffe18b");

 for(let i=0;i<24;i++){
  const n=76+i,x=30+(i%8)*115,y=65+Math.floor(i/8)*125;
  const done=completed.includes(n);
  const col=done?"#3ecf82":"#9a67f2";

  glow(m,x+39,y+45,58,done?"#3ecf8222":"#9a67f222");
  rect(m,x+5,y+7,78,82,"#0006");
  rect(m,x,y,78,82,"#20212b");
  rect(m,x+3,y+3,72,5,col);
  rect(m,x+6,y+12,66,39,"#080e16");
  rect(m,x+9,y+15,60,33,done?"#20553e":"#392959");
  text(m,n,x+39,y+38,22,"#f4e7ff");
  rect(m,x+6,y+55,66,12,"#5b5966");
  circle(m,x+20,y+60,5,"#ffd447");
  circle(m,x+51,y+60,4,"#f46c88");
  circle(m,x+62,y+60,4,"#68d4e8");
  rect(m,x+3,y+72,72,4,col);
  object(x,y,78,82,"Game "+n,()=>loadGame(n));
 }

 glow(m,480,480,125,"#ffd44733");
 rect(m,375,440,210,85,"#4e4023");
 rect(m,380,445,200,75,"#b58c29");
 rect(m,387,451,186,63,"#252014");
 text(m,"GAME 100",480,476,23,"#ffe477");
 text(m,bossReady()?"GOLDEN PARADOX":"LOCKED",480,500,13,"#ffe477");

 object(375,440,210,85,"Golden Paradox",()=>{
  if(bossReady())startBoss();
  else $("hint").textContent="Complete games 76–99 first.";
 });

 rect(m,20,480,100,40,"#555");
 text(m,"EXIT",70,505);
 object(20,480,100,40,"Return to town",()=>room("town"),false);
}

// KAI THE TRAVELER

function drawKai(c,x,y,s=1,expression=0){
 c.save();c.translate(x,y);c.scale(s,s);
 const r=(x,y,w,h,col)=>rect(c,x,y,w,h,col);
 const p=(points,col)=>poly(c,points,col);

 ellipse(c,0,45,25,7,"#0005");
 r(-28,-8,18,38,"#483020");
 r(-26,-5,14,27,"#986b40");
 r(-25,3,12,5,"#d1a76b");
 r(-15,25,13,18,"#35291e");
 r(3,25,13,18,"#35291e");
 r(-18,40,17,6,"#171a17");
 r(3,40,17,6,"#171a17");
 r(-14,28,11,3,"#ac8256");
 r(4,28,11,3,"#ac8256");

 p([[-18,-7],[18,-7],[27,34],[8,30],[-9,35],[-27,32]],"#233c30");
 p([[-13,-6],[-2,0],[-8,31],[-24,30]],"#658063");
 p([[3,-5],[17,-4],[24,31],[9,26]],"#14291f");

 r(-10,0,20,25,"#765139");
 r(-13,15,26,5,"#35291e");
 r(-4,14,8,7,"#caa34e");

 p([[-25,-12],[-24,-31],[-12,-46],[4,-49],[21,-37],[26,-12],[13,2],[-13,2]],"#294735");
 p([[-22,-29],[-11,-42],[3,-45],[-7,-32],[-15,-12],[-22,-15]],"#658063");
 p([[-15,-29],[-6,-37],[10,-34],[17,-22],[13,-7],[-12,-7]],"#171d19");

 r(-11,-27,23,18,"#b78a62");
 r(-11,-27,23,6,"#604b38");
 r(-9,-20,7,4,"#171a17");
 r(4,-20,7,4,"#171a17");
 r(-7,-19,3,2,"#ffdb76");
 r(6,-19,3,2,"#ffdb76");
 r(-1,-16,3,5,"#8d6247");

 if(expression===2)r(-4,-11,8,6,"#34261f");
 else r(-5,-10,12,2,"#513a2b");

 r(-15,-6,30,7,"#a06b37");
 r(-15,0,8,16,"#8c552e");
 circle(c,11,-1,4,"#ffd477");

 p([[14,3],[31,0],[35,25],[17,29]],"#d9c08c");
 p([[17,6],[28,4],[31,21],[20,24]],"#ebd7a8");
 stroke(c,[[20,8],[27,12],[22,17],[29,20]],1,"#9b7545");
 r(26,17,3,3,"#b84b35");

 c.restore();
}

const shardX=730,shardY=130;
let collectedAt=0;

function crystal(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 glow(c,0,0,40,"#ffdd5599");
 poly(c,[[0,-23],[13,-6],[7,23],[-13,6],[-10,-13]],"#ffca28");
 poly(c,[[0,-23],[0,5],[-10,-13]],"#fff4ae");
 poly(c,[[0,5],[13,-6],[7,23]],"#d18a09");
 poly(c,[[0,5],[-13,6],[7,23]],"#ffdc65");
 c.restore();
}
function bush(x,y,correct=false){
 ellipse(m,x,y+15,34,13,"#10291c88");
 [[-20,2,18],[-7,-13,22],[16,-9,23],[27,5,16],[0,8,24]]
 .forEach(([a,b,r])=>{
  circle(m,x+a,y+b,r,"#153d28");
  circle(m,x+a-2,y+b-5,r*.85,"#28683b");
  circle(m,x+a-5,y+b-8,r*.58,"#478b49");
 });

 object(x-30,y-22,60,48,"Search bush",()=>{
  if(correct&&quest===1){
   quest=2;save("Quest","2");
   collectedAt=performance.now();
   updateQuest();
   $("hint").textContent="GOLDEN SHARD FOUND!";
   sound(880,.35);
  }else $("hint").textContent="Nothing here.";
 });
}

// EMERALD FOREST

function forest(){
 rect(m,0,0,960,540,"#315d36");
 const light=m.createRadialGradient(500,260,20,500,260,550);
 light.addColorStop(0,"#65854a");
 light.addColorStop(1,"#193d2b");
 rect(m,0,0,960,540,light);

 for(let i=0;i<1900;i++)
 rect(m,rand(0,960),rand(0,540),rand(2,6),rand(1,3),
 pick(["#73964a55","#1d4a3055","#98a95844"]));

 const trail=[[0,290],[100,290],[200,325],[290,340],[380,310],[450,290],[550,290],[650,330],[760,310],[960,270]];
 stroke(m,trail,82,"#685c3b");
 stroke(m,trail,68,"#b9a477");
 stroke(m,trail,48,"#c9b78b");

 const north=[[650,330],[640,240],[670,185],[730,130]];
 stroke(m,north,49,"#786b46");
 stroke(m,north,37,"#b3a071");

 m.beginPath();
 m.moveTo(450,-30);
 m.bezierCurveTo(330,140,560,220,465,350);
 m.bezierCurveTo(390,450,490,500,420,570);
 m.strokeStyle="#173f42";m.lineWidth=105;m.stroke();
 m.strokeStyle="#286d79";m.lineWidth=87;m.stroke();
 m.strokeStyle="#4895a0";m.lineWidth=55;m.stroke();

 for(let i=0;i<20;i++){
  const y=i*28,x=450+Math.sin(y/80)*35;
  rect(m,x-12,y,22,2,"#9bd1d066");
 }

 // Bridge
 rect(m,375,255,170,84,"#3c2b1d");
 for(let i=0;i<17;i++)
 rect(m,377+i*10,259,9,76,i%2?"#a87a45":"#bd9257");
 rect(m,375,255,170,6,"#5e4028");
 rect(m,375,333,170,6,"#5e4028");

 // Campsite
 ellipse(m,175,170,115,80,"#9a9460");
 poly(m,[[100,205],[160,95],[220,205]],"#725637");
 poly(m,[[100,205],[160,95],[150,205]],"#bda06c");
 poly(m,[[150,205],[170,155],[190,205]],"#30281f");
 rect(m,96,203,130,6,"#4c3928");
 rect(m,230,160,34,30,"#65452c");
 rect(m,233,163,28,4,"#b58b55");
 rect(m,242,160,4,30,"#d1a66b");
 lamp(217,240);

 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  rock(245+Math.cos(a)*20,240+Math.sin(a)*13,.45);
 }
 ellipse(m,245,240,14,8,"#422d20");

 [[35,65,1],[100,45,.9],[265,60,1],
 [320,125,.8],[60,170,.8],[30,440,1],
 [100,495,.9],[205,465,1],[300,500,1],
 [320,410,.8],[570,60,1],[630,85,.8],
 [800,45,1],[900,80,1.1],[925,190,.9],
 [850,200,.8],[900,400,1],[820,490,1],
 [690,480,.9],[590,430,.8]]
 .forEach(([x,y,s])=>tree(x,y,s));

 for(let i=0;i<70;i++)
 flower(rand(25,935),rand(50,520),pick(["#f6d77c","#e8a9c4","#ddd6ef"]));

 [[85,380],[285,210],[570,180],[790,390],[665,400],[840,100]]
 .forEach(([x,y])=>rock(x,y));

 [[65,400],[275,440],[600,120],[870,440]]
 .forEach(([x,y])=>{
  rect(m,x-2,y,4,8,"#d8c3a2");
  ellipse(m,x,y,8,5,"#b64e37");
  rect(m,x-3,y-3,2,2,"#f7d7b5");
 });

 bush(300,160);bush(100,410);
 bush(610,180);bush(shardX,shardY,true);
 bush(800,420);bush(590,470);

 circle(m,650,330,23,"#574a31");
 circle(m,650,330,19,"#d6b65a");
 text(m,"✦",650,339,27,"#fff4c4");
 text(m,"START",650,368,12,"#fff4c4");

 drawKai(m,180,260,1.15);
 text(m,"KAI",180,195,16,"#ffdf76");
 object(155,225,50,75,"Talk to Kai",talkKai);

 text(m,"← HOME TOWN",90,315,13,"#634c2d");
 object(0,250,40,80,"Return to town",()=>room("town"),false);
}

// QUEST MAP

document.querySelector(".parchment").innerHTML=`
<h2>THE LOST SHARD</h2>
<p>Find the golden compass near the bridge.</p>
<svg viewBox="0 0 960 540" style="width:100%">
<rect width="960" height="540" fill="#cbb079"/>
<path d="M450 -30 C330 140 560 220 465 350 C390 450 490 500 420 570" stroke="#638e8e" stroke-width="85" fill="none"/>
<path d="M0 290 L100 290 L200 325 L290 340 L380 310 L450 290 L550 290 L650 330 L760 310 L960 270" stroke="#927649" stroke-width="45" fill="none"/>
<rect x="375" y="255" width="170" height="84" fill="#795234"/>
<path d="M650 330 L640 240 L670 185 L730 130" stroke="#71472c" stroke-width="9" stroke-dasharray="16 10" fill="none"/>
<g fill="#567044">
<circle cx="80" cy="80" r="45"/>
<circle cx="280" cy="80" r="40"/>
<circle cx="850" cy="65" r="45"/>
<circle cx="900" cy="450" r="50"/>
<circle cx="100" cy="460" r="45"/>
</g>
<circle cx="650" cy="330" r="23" fill="#d8ad32"/>
<text x="650" y="390" text-anchor="middle" font-size="27">START</text>
<text x="730" y="143" text-anchor="middle" font-size="45" fill="#a13829">X</text>
<text x="35" y="265" font-size="24">TOWN</text>
<text x="160" y="225" font-size="24">KAI</text>
</svg>
<p>Follow the northern trail from the compass.
Search the bush at the end.</p>
<strong>REWARD: UP TO 5 ARCADE LEVELS</strong>
`;

let kaiLines=[],ki=0,kaiMode="";
function kaiPortrait(expression=0){
 const c=$("kaiPortrait").getContext("2d");
 rect(c,0,0,220,220,"#193a2a");
 glow(c,110,100,110,"#9aab6455");
 drawKai(c,110,110,2,expression);
}
function talkKai(){
 show("traveler");ki=0;

 if(quest===0){
  kaiMode="accept";
  kaiLines=[
   "oh hey... haven't seen u around here before.",
   "the name's Kai. I'm a traveler from another world.",
   "I've been searching for a golden shard for DAYS.",
   "wait... ur an explorer, right?",
   "take my map. Follow the trail and search the bushes.",
   "bring me the shard and I'll complete five arcade challenges for u. deal?"
  ];
 }else if(quest===1){
  kaiMode="remind";
  kaiLines=["Follow the trail north from the golden compass."];
 }else if(quest===2){
  kaiMode="reward";
  kaiLines=[
   "WAIT... IS THAT THE SHARD?!",
   "NAHHH, HOW DID U FIND IT SO FAST?!",
   "a deal is a deal. Five arcade challenges, on me.",
   "good luck, explorer. maybe we'll meet again someday..."
  ];
 }else{
  kaiMode="done";
  kaiLines=["Thanks again, explorer!"];
 }

 kaiPortrait(quest===2?2:0);
 $("kaiWords").textContent=kaiLines[0];
}
$("kaiNext").onclick=()=>{
 ki++;
 if(ki<kaiLines.length){
  $("kaiWords").textContent=kaiLines[ki];
  kaiPortrait(ki%3);
  return;
 }

 if(kaiMode==="accept"){
  quest=1;save("Quest","1");
  show("questMap");return;
 }

 if(kaiMode==="reward"&&quest===2){
  const reward=Array.from({length:24},(_,i)=>76+i)
  .filter(n=>!completed.includes(n)).slice(0,5);

  completed.push(...reward);
  save("Games",JSON.stringify(completed));
  quest=3;save("Quest","3");xp();
  room("forest");
  $("hint").textContent="QUEST COMPLETE! +"+reward.length*100+" XP";
  sound(1000,.4);return;
 }

 room("forest");
};
function updateQuest(){
 $("questBanner").hidden=quest===0||quest===3;
 $("openMap").hidden=quest!==1;
 $("questBanner").textContent=quest===1
 ?"THE LOST SHARD — Follow Kai's map"
 :"GOLDEN SHARD COLLECTED — Return to Kai";
}
$("openMap").onclick=()=>show("questMap");
$("closeMap").onclick=()=>{
 if(scene==="forest"){
  show("world");updateQuest();draw();
 }else room("forest");
};

// INVENTORY

function openInventory(){
 if(!["world","home"].includes(page))return;
 inventoryReturn=page;
 show("inventory");
 const items=$("inventoryItems");
 items.replaceChildren();

 function item(icon,title,description){
  const d=document.createElement("div");
  const h=document.createElement("h1");
  const t=document.createElement("strong");
  const p=document.createElement("p");
  h.textContent=icon;t.textContent=title;p.textContent=description;
  d.append(h,t,p);items.appendChild(d);
 }

 if(read("Unlocked","no")==="yes"){
  item("🔑","Golden Key","World 03 entrance");
  item("🏠","House Key","Your personal home");
 }
 if(quest===1)item("📜","Ancient Map","Kai's quest");
 if(quest===2)item("💎","Golden Shard","Return to Kai");
 if(quest===3)item("⭐","Traveler's Badge","Quest completed");
 if(completed.includes(100))item("🏆","Golden Trophy","World 03 completed");
 item("🎮","Arcade Collection",completed.length+" / 25 games");
}
$("inventoryButton").onclick=openInventory;
$("closeInventory").onclick=()=>{
 if(inventoryReturn==="world"){
  show("world");updateQuest();draw();
 }else show("home");
};

// WORLD ENGINE

function room(r){
 show("world");scene=r;objects=[];

 if(r==="town"){
  px=480;py=330;town();
  $("location").textContent="HOME TOWN";
 }
 if(r==="house"){
  px=480;py=350;house();
  $("location").textContent=name.toUpperCase()+"'S HOUSE";
 }
 if(r==="dark"){
  px=480;py=400;darkHouse();
  $("location").textContent="DARK'S HOUSE";
 }
 if(r==="museum"){
  px=180;py=445;museum();
  $("location").textContent="GRAND ARCADE MUSEUM";
 }
 if(r==="forest"){
  px=85;py=290;forest();
  $("location").textContent="THE EMERALD OUTSKIRTS";
 }

 $("exit").hidden=r==="town";
 $("controlHint").textContent=touch()
 ?"JOYSTICK — MOVE | E — INTERACT"
 :device==="Console"?"LEFT STICK — MOVE | A — INTERACT"
 :"WASD — MOVE | E — INTERACT";

 updateQuest();hint();draw();
}
function draw(){
 ctx.drawImage(bg,0,0);
 const t=performance.now()/1000;

 if(scene==="town"){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+t;
   circle(ctx,480+Math.cos(a)*32,237+Math.sin(a)*12,2,"#c7f4ff");
  }

  drawAvatar(ctx,180+Math.sin(t*.4)*90,290,.65,{
   ...defaults,shirt:"#9d5ca7",hair:"#493526"
  });
  drawAvatar(ctx,780+Math.sin(t*.3+2)*85,290,.65,{
   ...defaults,shirt:"#4594ad",hair:"#5a3925"
  });
 }

 if(scene==="forest"){
  for(let i=0;i<24;i++){
   const x=480+Math.sin(i*9.3+t*.25)*430;
   const y=270+Math.cos(i*5.7+t*.4)*220;
   ctx.globalAlpha=.25+.2*Math.sin(t*3+i);
   circle(ctx,x,y,6,"#f9e77b");
   ctx.globalAlpha=1;
   circle(ctx,x,y,1.5,"#fff3a0");
  }

  glow(ctx,245,235,45,"#ffb43b44");
  poly(ctx,[[233,242],[240,220+Math.sin(t*8)*4],[245,229],[252,214+Math.cos(t*9)*5],[258,242]],"#ef8530");
  poly(ctx,[[240,242],[247,227],[252,242]],"#ffdf70");

  if(quest===1)
  crystal(ctx,shardX,shardY-12+Math.sin(t*3)*3,.65);
 }

 if(scene==="house")
 glow(ctx,790,125,100,`hsla(${(t*40)%360},80%,65%,.16)`);

 drawAvatar(ctx,px,py-5,.8);
 text(ctx,name||"PLAYER",px,py-43,12);

 if(quest===2)crystal(ctx,px+25,py-12,.4);

 const elapsed=performance.now()-collectedAt;
 if(collectedAt&&elapsed<1800){
  crystal(ctx,px,py-60-elapsed*.025,1.2);
  text(ctx,"SHARD COLLECTED!",px,py-100,16,"#ffe477");
 }
}
function blocked(x,y){
 if(x<15||x>945||y<35||y>520)return true;
 return objects.some(o=>o.solid&&
 x>o.x-10&&x<o.x+o.w+10&&
 y>o.y-10&&y<o.y+o.h+10);
}
function nearest(){
 let best=null,distance=55;
 objects.forEach(o=>{
  if(!o.action)return;
  const x=Math.max(o.x,Math.min(px,o.x+o.w));
  const y=Math.max(o.y,Math.min(py,o.y+o.h));
  const d=Math.hypot(px-x,py-y);
  if(d<distance){best=o;distance=d}
 });
 return best;
}
function hint(){
 const o=nearest();
 $("hint").textContent=o?"E — "+o.label:"Explore your surroundings.";
}
function interact(){
 if(page==="world")nearest()?.action();
}
$("exit").onclick=()=>room("town");
$("resume").onclick=()=>room("town");

// CONTROLS

const keyMap={arrowup:"w",arrowdown:"s",arrowleft:"a",arrowright:"d"};

document.addEventListener("keydown",e=>{
 if(!["world","boss"].includes(page))return;
 const k=e.key.toLowerCase(),mapped=keyMap[k]||k;

 if(["w","a","s","d"," "].includes(mapped)){
  e.preventDefault();keys.add(mapped);
 }
 if(k==="e"&&!e.repeat)interact();
});
document.addEventListener("keyup",e=>{
 const k=e.key.toLowerCase();
 keys.delete(keyMap[k]||k);
});

const joy=$("joystick");
function moveJoy(e){
 const b=joy.getBoundingClientRect();
 let x=e.clientX-b.left-b.width/2;
 let y=e.clientY-b.top-b.height/2;
 const d=Math.hypot(x,y);
 if(d>32){x*=32/d;y*=32/d}
 jx=x/32;jy=y/32;
 $("knob").style.transform=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px))`;
}
function stopJoy(){
 jx=jy=0;
 $("knob").style.transform="translate(-50%,-50%)";
}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);moveJoy(e)};
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))moveJoy(e)};
joy.onpointerup=stopJoy;
joy.onpointercancel=stopJoy;
joy.onlostpointercapture=stopJoy;

$("actionButton").onpointerdown=e=>{
 e.preventDefault();
 $("actionButton").setPointerCapture(e.pointerId);
 if(page==="boss")fire=true;
 else interact();
};
$("actionButton").onpointerup=()=>fire=false;
$("actionButton").onpointercancel=()=>fire=false;
$("actionButton").onlostpointercapture=()=>fire=false;
window.addEventListener("blur",()=>{keys.clear();stopJoy();fire=false});

// ARCADE ENGINE

const A=$("arena"),games={};
let current=76,won=false;

function el(tag,content="",parent=A){
 const e=document.createElement(tag);
 e.textContent=content;parent.appendChild(e);
 return e;
}
function btn(label,fn,parent=A){
 const b=el("button",label,parent);
 b.onclick=()=>{if(!won&&page==="game")fn(b)};
 return b;
}
function status(t){$("status").textContent=t}
function win(){
 if(won)return;
 won=true;
 const already=completed.includes(current);
 complete(current);
 timers.forEach(clearTimeout);timers=[];
 A.replaceChildren();
 el("h2","VICTORY!");
 el("p",already?"Already completed":"+100 XP");
 status(completed.length+" / 25 completed");
 sound(900,.25);
}
function add(n,title,instructions,fn){
 games[n]={title,instructions,fn};
}
function question(q,answer){
 el("p",q);
 const input=el("input");
 input.placeholder="Your answer";
 function submit(){
  if(won||page!=="game")return;
  if(input.value.trim().toLowerCase()===String(answer).toLowerCase())win();
  else status("Try again!");
 }
 btn("SUBMIT",submit);
 input.onkeydown=e=>{if(e.key==="Enter")submit()};
}
function grid(cols){
 const g=el("div");
 g.className="tiles";
 g.style.gridTemplateColumns=`repeat(${cols},1fr)`;
 return g;
}
function loadGame(n){
 if(!games[n])return;
 show("game");current=n;won=false;
 $("number").textContent="GAME "+n+" / 100";
 $("title").textContent=games[n].title;
 $("instructions").textContent=games[n].instructions;
 A.replaceChildren();status("");games[n].fn();
}
$("restart").onclick=()=>loadGame(current);
$("leave").onclick=()=>room("museum");

// ALL 24 REGULAR GAMES

add(76,"NUMBER CASCADE","Select 1–16 in order.",()=>{
 let next=1;
 const g=grid(4);
 shuffle(Array.from({length:16},(_,i)=>i+1)).forEach(n=>btn(n,b=>{
  if(n!==next)return status("Find "+next);
  b.disabled=true;b.style.background="#27854e";
  if(++next===17)win();
 },g));
});

add(77,"SHADOW MEMORY","Memorize the code.",()=>{
 const code=rand(100000,999999);
 el("h1",code);
 later(()=>{A.replaceChildren();question("Enter the code.",code)},2500);
});

add(78,"GOLDEN SEQUENCE","Complete the sequence.",()=>{
 question("2, 6, 12, 20, 30, ?",42);
});

add(79,"COLOR CIRCUIT","Turn all lights on.",()=>{
 const lights=Array(9).fill(true);
 function toggle(i){
  [i,i-3,i+3,i%3>0?i-1:-1,i%3<2?i+1:-1]
  .forEach(j=>{if(j>=0&&j<9)lights[j]=!lights[j]});
 }
 [0,4,8].forEach(toggle);

 function render(){
  A.replaceChildren();
  const g=grid(3);
  lights.forEach((on,i)=>{
   const b=btn(on?"ON":"OFF",()=>{
    toggle(i);
    if(lights.every(Boolean))win();
    else render();
   },g);
   b.style.background=on?"#22c55e":"#555";
  });
 }
 render();
});

add(80,"REACTION GATE","Wait for green.",()=>{
 let ready=false;
 const b=btn("WAIT...",()=>ready?win():loadGame(80));
 b.style.background="#b83232";
 later(()=>{
  ready=true;b.textContent="CLICK!";
  b.style.background="#22c55e";
 },rand(1500,4000));
});

add(81,"REVERSE CODE","Reverse the word.",()=>{
 question("EXPLORER","REROLPXE");
});

add(82,"PRIME VAULT","Select four primes.",()=>{
 let count=0;
 const g=grid(4);
 shuffle([11,12,13,15,17,21,23,25]).forEach(n=>btn(n,b=>{
  if(![11,13,17,23].includes(n))return status("Not prime.");
  b.disabled=true;
  if(++count===4)win();
 },g));
});

add(83,"PAIR PORTAL","Match six pairs.",()=>{
 const cards=shuffle(["A","B","C","D","E","F","A","B","C","D","E","F"]);
 let first=null,matches=0,busy=false;
 const g=grid(4);
 cards.forEach(value=>btn("?",b=>{
  if(busy||first?.b===b)return;
  b.textContent=value;
  if(!first){first={b,value};return}
  if(first.value===value){
   first.b.disabled=true;b.disabled=true;first=null;
   if(++matches===6)win();
  }else{
   busy=true;
   const old=first.b;
   later(()=>{
    old.textContent="?";b.textContent="?";
    first=null;busy=false;
   },700);
  }
 },g));
});

add(84,"BINARY PORTAL","Convert to decimal.",()=>{
 question("101101",45);
});

add(85,"TARGET FIELD","Collect ten stars.",()=>{
 let count=0;
 function render(){
  A.replaceChildren();el("p",count+" / 10");
  const g=grid(5),target=rand(0,24);
  for(let i=0;i<25;i++)
  btn(i===target?"★":"·",()=>{
   if(i!==target)return;
   if(++count===10)win();
   else render();
  },g);
 }
 render();
});

add(86,"WORD MACHINE","Unscramble the word.",()=>{
 question("DLOENG","GOLDEN");
});

add(87,"MATH PORTAL","Find x.",()=>{
 question("5x − 9 = 36",9);
});

add(88,"PERFECT TIMING","Stop between 2.8 and 3.2 seconds.",()=>{
 let start=null;
 btn("START",b=>{
  if(start===null){
   start=performance.now();b.textContent="STOP";
  }else{
   const t=(performance.now()-start)/1000;
   if(t>=2.8&&t<=3.2)win();
   else{
    status(t.toFixed(2)+" seconds. Try again.");
    start=null;b.textContent="START";
   }
  }
 });
});

add(89,"ODD SIGNAL","Find the different diamond.",()=>{
 const g=grid(6),odd=rand(0,35);
 for(let i=0;i<36;i++)
 btn(i===odd?"◇":"◆",()=>i===odd?win():status("Look carefully."),g);
});

add(90,"FRACTION LOCK","Answer as a fraction.",()=>{
 question("3/8 + 1/4","5/8");
});

add(91,"DIRECTION TEST","Find the final direction.",()=>{
 el("p","Face north. Turn right, right, then left.");
 ["North","South","East","West"].forEach(d=>btn(d,()=>d==="East"?win():status("Try again.")));
});

add(92,"PRECISION CONTROL","Set the slider to 73.",()=>{
 const label=el("h2","0"),slider=el("input");
 slider.type="range";slider.min=0;slider.max=100;slider.value=0;
 slider.style.width="90%";
 slider.oninput=()=>label.textContent=slider.value;
 btn("LOCK",()=>Number(slider.value)===73?win():status("Not quite."));
});

add(93,"CIPHER ROOM","Move each letter back one.",()=>{
 question("IPNF","HOME");
});

add(94,"SUM BUILDER","Choose three numbers totaling 30.",()=>{
 let chosen=[],locked=false;
 const display=el("p","Total: 0"),g=grid(3);
 [4,7,9,12,14,17].forEach(n=>btn(n,b=>{
  if(locked)return;
  chosen.push(n);b.disabled=true;
  const sum=chosen.reduce((a,b)=>a+b,0);
  display.textContent="Total: "+sum;
  if(chosen.length===3){
   locked=true;
   if(sum===30)win();
   else later(()=>loadGame(94),900);
  }
 },g));
});

add(95,"TYPING PORTAL","Type the sentence.",()=>{
 question("The golden world awaits.","The golden world awaits.");
});

add(96,"NUMBER HUNTER","Guess from 1 to 50.",()=>{
 const target=rand(1,50),input=el("input");
 input.type="number";
 btn("GUESS",()=>{
  const n=Number(input.value);
  if(!input.value||n<1||n>50)return status("Enter 1–50.");
  if(n===target)win();
  else status(n<target?"Higher!":"Lower!");
 });
});

add(97,"PATTERN MEMORY","Remember the pattern.",()=>{
 const pattern=Array.from({length:5},()=>rand(1,4));
 el("h1",pattern.join(" "));
 later(()=>{
  A.replaceChildren();let i=0;
  [1,2,3,4].forEach(n=>btn(n,()=>{
   if(n!==pattern[i])loadGame(97);
   else if(++i===5)win();
   else status(i+" / 5 correct");
  }));
 },3000);
});

add(98,"PIXEL LABYRINTH","Reach the golden star.",()=>{
 const maze=["00010","11010","00000","01110","00000"];
 let x=0,y=0;
 function render(){
  A.replaceChildren();
  const g=grid(5);
  for(let r=0;r<5;r++)
  for(let c=0;c<5;c++){
   const b=el("div",x===c&&y===r?"●":r===4&&c===4?"★":"",g);
   b.style.cssText=`height:45px;display:grid;place-items:center;background:${maze[r][c]==="1"?"#111":"#665514"};color:#ffd000;border-radius:4px`;
  }
  const controls=el("div");
  [["↑",0,-1],["←",-1,0],["↓",0,1],["→",1,0]]
  .forEach(([s,dx,dy])=>btn(s,()=>{
   const nx=x+dx,ny=y+dy;
   if(nx<0||nx>4||ny<0||ny>4||maze[ny][nx]==="1")return;
   x=nx;y=ny;
   if(x===4&&y===4)win();
   else render();
  },controls));
 }
 render();
});

add(99,"THE FINAL RIDDLE","Solve the riddle.",()=>{
 question("What has many keys but cannot open a door?","piano");
});

// FINAL BOSS — GOLDEN PARADOX

const bc=$("battle").getContext("2d");
let B=null;

function startBoss(){
 if(!bossReady())return;
 show("boss");
 B={
  x:480,y:445,bx:480,by:110,
  hp:100,bhp:1000,energy:100,
  time:0,shot:0,attack:0,inv:0,
  beams:[],orbs:[],finished:false
 };
 $("battleStatus").textContent="";
 $("battleHint").textContent=touch()
 ?"JOYSTICK — MOVE | ENERGY — ACTIVATE"
 :"WASD — MOVE | SPACE — ENERGY";
 health();drawBattle();
}
function health(){
 $("playerHP").textContent="PLAYER "+Math.ceil(B.hp)+" HP";
 $("bossHP").textContent="BOSS "+Math.ceil(B.bhp)+" HP";
 $("playerHealth").style.width=B.hp+"%";
 $("bossHealth").style.width=B.bhp/10+"%";
 $("energyFill").style.width=B.energy+"%";
 $("phase").textContent=B.bhp>650?"PHASE 1 — AWAKENING"
 :B.bhp>300?"PHASE 2 — OVERLOAD":"PHASE 3 — GOLDEN FURY";
}
function drawBattle(){
 rect(bc,0,0,960,540,"#181523");
 for(let x=0;x<960;x+=40)rect(bc,x,0,1,540,"#30283c");
 for(let y=0;y<540;y+=40)rect(bc,0,y,960,1,"#30283c");

 glow(bc,B.bx,B.by,150,"#b27aff33");
 bc.save();
 bc.translate(B.bx,B.by);bc.rotate(B.time*.4);

 poly(bc,[[-50,-20],[0,-65],[50,-20],[60,25],[0,55],[-60,25]],"#3d304e");
 poly(bc,[[-35,-15],[0,-45],[35,-15],[30,25],[0,40],[-30,25]],"#17101f");
 circle(bc,0,0,20,"#b17aff");
 circle(bc,0,0,12,"#e6ccff");
 bc.restore();

 B.orbs.forEach(o=>{
  glow(bc,o.x,o.y,20,"#b17aff55");
  circle(bc,o.x,o.y,6,"#c69aff");
 });

 B.beams.forEach(p=>{
  glow(bc,p.x,p.y,18,"#ffd44755");
  ellipse(bc,p.x,p.y,4,12,"#fff0a3");
 });

 bc.save();
 if(B.inv>0&&Math.floor(B.time*12)%2===0)bc.globalAlpha=.4;
 drawAvatar(bc,B.x,B.y,.9);
 glow(bc,B.x+20,B.y-10,24,"#53e8ff55");
 circle(bc,B.x+20,B.y-10,8,"#56e5ff");
 bc.restore();
}
function updateBoss(dt,dx,dy,activate){
 if(!B||B.finished)return;

 B.time+=dt;
 B.shot=Math.max(0,B.shot-dt);
 B.attack-=dt;
 B.inv=Math.max(0,B.inv-dt);

 B.x=Math.max(25,Math.min(935,B.x+dx*260*dt));
 B.y=Math.max(240,Math.min(510,B.y+dy*260*dt));

 const phase=B.bhp>650?1:B.bhp>300?2:3;
 B.bx=480+Math.sin(B.time*(.6+phase*.2))*260;
 B.energy=Math.min(100,B.energy+18*dt);

 if(activate&&B.shot===0&&B.energy>=7){
  B.energy-=7;B.shot=.18;
  B.beams.push({x:B.x+20,y:B.y-30});
  sound(650);
 }

 if(B.attack<=0){
  B.attack=phase===1?.85:phase===2?.6:.4;
  const count=phase===1?3:phase===2?5:7;
  for(let i=0;i<count;i++){
   const angle=Math.PI/2+(i-(count-1)/2)*.24;
   B.orbs.push({
    x:B.bx,y:B.by+45,
    vx:Math.cos(angle)*(100+phase*25),
    vy:Math.sin(angle)*(100+phase*25)
   });
  }
 }

 B.beams=B.beams.filter(p=>{
  p.y-=550*dt;
  if(Math.hypot(p.x-B.bx,p.y-B.by)<55){
   B.bhp=Math.max(0,B.bhp-25);
   return false;
  }
  return p.y>-20;
 });

 B.orbs=B.orbs.filter(o=>{
  o.x+=o.vx*dt;o.y+=o.vy*dt;
  if(Math.hypot(o.x-B.x,o.y-B.y)<22){
   if(B.inv===0){
    B.hp=Math.max(0,B.hp-10);
    B.inv=.65;sound(120);
   }
   return false;
  }
  return o.y<570&&o.x>-30&&o.x<990;
 });

 if(B.bhp<=0){
  B.finished=true;complete(100);
  $("battleStatus").textContent="🏆 WORLD 03 COMPLETE! Golden trophy unlocked.";
  sound(1000,.5);
 }else if(B.hp<=0){
  B.finished=true;
  $("battleStatus").textContent="Challenge failed. Press RETRY BOSS.";
 }

 health();drawBattle();

 if(B.finished&&B.bhp<=0){
  trophy(bc,480,270,2.5);
  text(bc,"THE ULTIMATE EXPLORER",480,385,30,"#ffe477");
 }
}
$("retryBoss").onclick=startBoss;
$("leaveBoss").onclick=()=>room("museum");

// MAIN LOOP

let last=performance.now(),previousA=false;

function loop(now){
 const dt=Math.min((now-last)/1000,.05);
 last=now;

 if(page==="world"||page==="boss"){
  let dx=Number(keys.has("d"))-Number(keys.has("a"));
  let dy=Number(keys.has("s"))-Number(keys.has("w"));
  let activate=keys.has(" ")||fire;

  if(touch()){
   dx+=Math.abs(jx)>.15?jx:0;
   dy+=Math.abs(jy)>.15?jy:0;
  }

  if(device==="Console"&&navigator.getGamepads){
   const pad=Array.from(navigator.getGamepads()).find(Boolean);
   if(pad){
    dx+=Math.abs(pad.axes[0]||0)>.2?pad.axes[0]:0;
    dy+=Math.abs(pad.axes[1]||0)>.2?pad.axes[1]:0;
    const pressed=!!pad.buttons[0]?.pressed;
    if(page==="world"&&pressed&&!previousA)interact();
    if(page==="boss")activate=activate||pressed;
    previousA=pressed;
   }
  }

  const d=Math.hypot(dx,dy);
  if(d>1){dx/=d;dy/=d}

  if(page==="world"){
   if(d){
    const nx=px+dx*190*dt,ny=py+dy*190*dt;
    if(!blocked(nx,py))px=nx;
    if(!blocked(px,ny))py=ny;
    hint();
   }
   draw();
  }

  if(page==="boss")updateBoss(dt,dx,dy,activate);
 }

 requestAnimationFrame(loop);
}

xp();
show(device?"home":"device");
requestAnimationFrame(loop);
$("start").onclick=()=>{
 if(read("Unlocked","no")==="yes"){
  room("town");
 }else{
  index=0;
  show("story");
  dialogue();
 }
};
  try {
 completed = JSON.parse(
  localStorage.getItem("explorerWorld03Games") || "[]"
 );
 xp();
} catch(error) {
 console.error("Save loading error:", error);
}
  $("resetWorld").onclick = () => {
 if (!confirm("Restart the entire world?")) return;

 completed = [];
 quest = 0;
 name = "";
 index = 0;
 avatar = {...defaults};

 save("Games", "[]");
 save("Quest", "0");
 save("Name", "");
 save("Avatar", JSON.stringify(avatar));
 save("Unlocked", "no");
 save("HouseKey", "no");

 $("resume").hidden = true;
 xp();
 show("home");
};
})();
