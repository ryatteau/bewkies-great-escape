// Local coordinates. Front elevation faces +Z. Units match the course grid.
const cream=0xfff1d2,white=0xfff9ec,slate=0x3e4b50,glass=0x36566a,wood=0x905130,fern=0x1a5953;
function pane(b,x,y,z,w,h,shutters=false){
 b.box(white,x,y,z,w,h,.113).box(glass,x,y,z+.06,w-.097,h-.105,.02);
 for(let i=0;i<4;i++)b.box(0x5c7885,x,y+h*(.394-i*.069),z+.072,w-.107,.016,.012);
 b.box(cream,x,y,z+.079,w,.04,.04).box(cream,x,y,z+.079,.053,h,.04);
 for(let i of [-1,1]){
  b.box(0xe6cfaa,x,y+i*h*.5,z+.024,w+.092,.065,.19);
  if(shutters){
    const u=x+i*(w*.5+.153);
    b.box(shutters===true?fern:shutters,u,y,z,.257,h,.065);
    for(let n=0;n<12;n++)b.box(shutters===true?0x356554:0xb3b5a8,u,y+(n-5.5)*h/13,z+.046,.22,.029,.03,.25);
  }
 }
}
function roof(b,x,y,z,w,d,rise,c=slate){
 const pitch=Math.atan2(rise,d*.5);
 for(let side of [-1,1]){
   b.box(c,x,y+rise*.5,z+side*d*.25,w,.153,Math.hypot(d*.5,rise),side*pitch);
   b.box(cream,x,y-.074,z+side*d*.5,w,.15,.076);
   for(let j=1;j<10;j++){
    b.box(c===slate?0x313d46:0x706b68,x,y+rise*(1-j/10)+.076,z+side*d*j/20,w,.022,.033,side*pitch);
   }
 }
 for(let i=0;i<12;i++)b.box(cream,x,y+rise*i/12,z,w-.46,rise/12+.005,(1-i/12)*d*.91);
}
function entry(b,c=fern){
 b.box(cream,0,1.231,.02,1.36,2.527,.16).box(c,0,1.196,.114,1.185,2.39,.1);
 pane(b,0,1.684,.2,.766,.899);
 b.orb(0xf1be50,.401,1.03,.203,.116);
 for(let i of [-1,1]){
  b.pole(slate,.966*i,2.113,.139,.237,.086);
  b.orb(0xffc058,.966*i,1.905,.139,.171,.361,.183);
 }
}
export function ranch(b){
 const shingle=0x877b76,trim=0xdcd8c7,post=0x693d30;
 const reds=[0x844237,0x794538,0x934c3f,0xa46650,0x814234,0x67392f,0x99543e];
 // Staggered bonds, with the outer courses cut to the outline of the front gable.
 function brick(x,z,w,h,depth,rise=0){
   b.box(0xb09c88,x,h/2,z-depth/2,w,h,depth);
   const rows=Math.round(h/.129),dy=h/rows,dx=.314;
   for(let j=0;j<rows+Math.floor(rise/dy);j++){
     const width=j<rows?w:w*(1-(j-rows+.5)*dy/rise);
     for(let i=0;i<=Math.ceil(width/dx);i++){
       let left=dx*i-dx*(j%2)*.5,right=Math.min(left+dx,width);
       left=Math.max(0,left);if(right-left<=.012)continue;
       b.box(reds[(17*i+j*j+i*j+j*2)%7],x+(left+right-width)/2,dy*(j+.5),z+.007,right-left-.006,dy-.008,.033);
     }
   }
 }
 function panePair(x,z,w=1.04,high=1.368){
   pane(b,x,1.59,z+.084,w,high,trim);
   for(let side of [-1,1])b.box(0x52423b,x+w*.443*side,1.59,z+.168,.047,high-.066,.026);
   b.box(0x343237,x,1.538,z+.174,w-.064,.053,.022)
 }
 function gutter(x,z){
   b.pole(trim,x,1.404,z+.067,.064,2.81);
   b.bar(trim,[x,2.677,z+.069],[x,2.932,z+.393],.076)
 }
 // Kitchen and sitting room behind a sheltered porch. The walk meets the door.
 brick(-.118,0,10.524,2.931,4.22);
 roof(b,-.118,3,-1.13,11.07,6.578,1.207,shingle);
 b.box(0xaf8166,-1.501,.02,.986,7.532,.16,2.16);
 b.box(0x694836,-1.586,2.819,2.095,7.552,.133,.128);
 for(let x of [-5.13,-3.24,1.904]){
    b.box(post,x,1.443,1.9,.103,2.797,.121);
    b.box(0x764234,x,.142,1.9,.159,.188,.151)
 }
 panePair(-4.279,0,.886,1.275);panePair(-1.817,0,1.34,1.566);entry(b,0x31423d);
 gutter(-5.302,.013);
 // Projecting brick wing. The ridgeline is perpendicular to the main roof.
 const g=3.796,z=2.235,half=2.11,rise=.98,pitch=Math.atan2(rise,half);
 brick(g,z,3.79,2.932,6.432,rise);
 for(let j=0;j<23;j++)for(let i=0;i<8;i++){
   b.box(reds[(i+j*j)%7],1.894,j*.127+.066,.15+i*.275,.033,.118,.27);
 }
 for(let side of [-1,1]){
   b.box(shingle,g+side*half*.5,3.019+rise*.5,.928,Math.hypot(half,rise),.173,3.378,0,0,-side*pitch);
   b.box(trim,g+side*half*.5,2.954+rise*.5,2.622,Math.hypot(half,rise),.163,.121,0,0,-side*pitch);
 }
 panePair(g,z,1.115,1.233);gutter(5.625,z);
 b.pole(slate,5.358,3.861,-1.648,.034,2.247);
 b.bar(slate,[4.69,4.916,-1.648],[5.849,4.916,-1.648],.025);
 for(let i=0;i<6;i++)b.box(slate,4.811+.18*i,4.942,-1.648,.018,.021,.901-.096*i);
 // White-sided link, garage on the left, workshop behind, door on the outer wall.
 b.box(0xe4e2d8,-6.162,1.387,-1.787,1.65,2.774,3.66);
 for(let j=0;j<7;j++)b.box(0xb1afa3,-6.162,.132*j,.062,1.606,.021,.022);
 pane(b,-6.167,1.768,.089,1.279,1.812);
 brick(-9.351,.237,4.822,2.692,4.46);
 roof(b,-8.61,2.82,-1.991,6.9,5.232,1.171,shingle);
 panePair(-9.525,.237,1.037,1.301);gutter(-11.674,.237);
 b.box(cream,-11.789,1.131,-1.43,.154,2.262,2.745);
 for(let j=0;j<7;j++)b.box(0xbaac96,-11.876,.315*j,-1.43,.029,.021,2.54);
 b.box(0x904f37,-9.973,1.149,-5.14,3.451,2.298,1.886);
 roof(b,-9.973,2.367,-5.14,3.792,2.29,.47,shingle);
 for(let j=0;j<2;j++)pane(b,-10.731+j*1.551,1.391,-6.124,1.098,1.223);
 // Corner flag, shaded shrubs and an open central walk.
 b.bar(trim,[-11.69,1.707,.28],[-12.58,2.622,.344],.043);
 for(let i=0;i<13;i++)b.box(i%2?white:0xa6343c,-12.553+i*.037,2.23-i*.049,.372,.066,.751,.041,0,0,.047);
 b.box(0x284266,-12.431,2.25,.412,.24,.38,.036,0,0,.041);
 for(let j=0;j<12;j++)b.orb(white,-12.512+(j%3)*.071,2.121+Math.floor(j/3)*.087,.438,.023);
 for(let j=0;j<10;j++)b.shape('leaf',j%2?0x344d38:0x4b663d,-11.19+.388*j,.347,.681,.89,.777+.12*Math.cos(j),.711)
}
export function neighbor(b,type){
 if(type==='ranch')return ranch(b);
 const blue=type==='blue',split=type==='green',barn=type==='red',shop=type==='bakery';
 const c=({yellow:0xebaf37,green:0x518664,blue:0x508ac1,red:0xaf3830,bakery:0xc57040})[type];
 const w=blue?5.18:6.41,h=shop?3.83:barn?3.51:2.872;
 b.box(c,0,h/2,-1.72,w,h,3.44);
 if(!shop)for(let j=0;j<19;j++){
   if(barn)b.box(0x87231b,(j-9)*.332,h/2,.01,.033,h,.038);
   else b.box(0xfff1db,0,.15*j,.013,w,.013,.02);
 }
 if(shop){
   b.box(cream,0,h,-1.696,6.66,.197,3.88);
   for(let j=0;j<24;j++)b.box(j%2?white:0xda393b,(j-11.5)*.27,2.728,.859,.274,.103,1.91,.327)
     .orb(j%2?white:0xda393b,(j-11.5)*.27,2.349,1.723,.271,.274,.085);
 }else roof(b,0,h+.07,-1.732,w+.46,4.369,barn?1.912:blue?1.21:.821,barn?0x5f6561:slate);
 for(let i of [-1,1]){
   if(!split||i===-1)pane(b,i*(blue?1.684:2),1.437,.044,shop?1.86:1.165,1.269,!shop);
   if(!shop)b.box(white,i*(w/2-.045),h/2,.04,.122,h,.079);
 }
 if(split){
   b.box(c,2.737,1.993,-1.275,3.669,3.986,4.14);
   roof(b,2.737,4.107,-1.36,4.188,4.972,.757);
   pane(b,2.737,2.638,.844,2.672,1.346);
   b.box(0xe6d5b1,2.737,.54,.836,3.648,1.08,.08);
 }else if(!shop){
   for(let a of [-1,1])b.box(cream,2.11*a,1.294,1.113,.15,2.588,.15);
   b.box(barn?0x554544:0x415657,0,2.65,.602,4.763,.135,1.765,.174);
   b.box(wood,0,.126,.743,4.66,.241,1.52);
 }
 entry(b,barn?white:blue?0xfaab34:fern);
}
export function tire(b){
 b.pole(wood,-.302,1.202,0,.172,2.403);
 b.bar(wood,[-.39,1.616,0],[.514,1.778,0],.119);
 b.pole(0xb29366,.167,1.321,0,.043,.909);
 b.shape('ring',0x252e35,.161,.653,0,.576,.576,.75,0,.21);
 b.shape('ring',0x35414c,.161,.653,0,.503,.503,1.49,0,.21);
 for(let j=0;j<8;j++)b.shape('leaf',j%2?0x507641:0x83a837,.41*Math.cos(2.4*j)-.238,2.04+.09*(j%4),.41*Math.sin(2.4*j),.83,.61,.731);
}
export function table(b,bench=false){
 const h=bench?.705:.517;
 b.box(wood,0,h,0,.929,.111,.478);
 for(let i of [-1,1]){
   b.box(wood,i*.28,h*.49,0,.083,h,.491);
   if(!bench)b.box(0xd39a58,0,.268,i*.356,.937,.072,.144);
   else b.pole(0xcc683b,i*.31,.861,0,.204,.232).orb(0x508346,i*.31,1.04,0,.237);
 }
}
