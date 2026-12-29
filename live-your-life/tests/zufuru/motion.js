// Clockwise from front (down) through left to back. Mirror the oblique and side poses.

const Zufuru=(()=>{
 const {point:P,at,mount,bone,joint}=PaperBones;
 const tau=Math.PI*2,stride=210/1.9,stance=.68,pace=62;
 const parts={
  head:[60,46,270,304],body:[450,20,230,359],bag:[824,9,229,361],coat:[1190,76,278,302],
  fist:[871,441,168,234],boot:[786,778,250,217],lamp:[1325,725,115,278],tin:[1191,766,98,204]
 };
 const upper=[134,410,134,252,49,48,207],lower=[475,416,172,274,56,38,232],
 thigh=[123,725,159,278,58,45,230],shin=[500,728,142,276,48,44,230];
 const rearParts={grip:[156,117,445,507],plant:[877,150,424,475],push:[1615,120,440,500]};
 const atlas={
  front:[76,29,235,269],toward:[445,29,256,270],away:[822,29,263,267],rear:[1224,29,240,260],
  tunic:[83,353,222,311],angled:[468,350,218,314],back:[845,350,226,315],
  pack:[1202,367,284,282],oblique:[76,713,248,286],
  toe:[504,751,145,219],turn:[841,751,209,223],heel:[1273,751,140,219]
 };
 const directions=['正面','左手前','左','左奥','背面','右奥','右','右手前'];
 function advance(s,dt,moving){
  const next=AshWalk.advance(dt,s.speed,s.phase,{v:pace,run:false},moving);
  s.distance+=(next.phase-s.phase)*stride;
  Object.assign(s,next);s.time+=dt;
 }
 function draw(g,img,s,x,y,scale=1,debug=false,views){
  const dir=s.dir??2,d=Math.min(dir,8-dir),mirror=dir>4?-1:1;
  const away=d===3,side=d===2,back=d>=3,diagonal=d===1||d===3;
  const lateral=side?1:diagonal?Math.SQRT1_2:0,depth=back?-1:1;
  const {time:t,phase}=s, walk=Math.min(1,s.speed/pace),u=phase*tau*2;
  const load=Math.cos(u-.96)*walk,breath=Math.sin(2.4*t),sink=4.6*load+1.4*breath;
  const hip=P(0,-160+sink),lean=(-.32-.035*load-.012*breath)*lateral+.035*(1-lateral)*walk*Math.sin(phase*tau);
  const sway=Math.sin(tau*phase-.6)*walk;
  const spine=(x,y)=>at(hip,lean,x,y),chains=[];
  function part(id,p,a,w,cx=.5,cy=.5){
   const r=parts[id]||rearParts[id]||atlas[id],h=w*r[3]/r[2];
   mount(g,p,a,()=>g.drawImage(parts[id]?img:rearParts[id]?views.away:views,...r,-cx*w,-cy*h,w,h))
  }
  function leg(far){
   const q=(phase+(far?.5:0))%1, f=Math.max(0,(q-stance)/(1-stance));
   const lift=Math.sin(Math.PI*f),offset=stride*(q-stance/2-f*f*(3-2*f));
   const sign=far?-1:1,spread=side?-6:away?-24:diagonal?29:31;
   const z=(away?sign*9-2:far&&diagonal?-11:0)-offset*depth*(side?0:diagonal?.25:.39)*walk;
   const ankle=P(sign*spread+walk*offset*lateral,-32-13*lift*walk+z);
   if(s.ride){ankle.x-=55*s.ride;ankle.y-=42*s.ride}
   const root=at(hip,0,sign*spread*.82,0);
   // Project a bent knee toward the camera without stretching the shin sideways.
   const k=joint(root,ankle,70,69,1);
   k.x=root.x+(ankle.x-root.x)*.5+(k.x-(root.x+ankle.x)*.5)*(away?.35:lateral);
   bone(g,img,thigh,root,k);bone(g,img,shin,k,ankle);
   const push=away&&walk>.35&&f>.04&&f<.62;
   const boot=['toe','turn','boot',push?'push':'plant','heel'][d];
   part(boot,ankle,.13*Math.sin(tau*f)*walk*lateral,[43,60,71,55,42][d],[.5,.62,.73,push?.55:.65,.5][d],.48);
   chains.push([root,k,ankle])
  }
  function arm(far){
   if(away){
    // Looking over the near shoulder. The hand wraps around the chest.
    const shoulder=spine(-17,-99),elbow=spine(-30,-36),wrist=spine(-57,-86);
    bone(g,img,[1273,415,92,267,18,12,250],spine(-28,-117),wrist);
    part('grip',shoulder,lean,78,.73,.21);
    chains.push([shoulder,elbow,wrist]);
    return
   }
   const sign=far?-1:1;
   const shoulder=spine(side?(far?-9:11):sign*(diagonal?41:52),-100);
   const hold=spine(side?(far?-51:-19):diagonal?sign*32-24:sign*37,far?-68:-62);
   const strap=[1273,415,92,267,18,12,250];
   const reach=side?18:sign*(diagonal?12:9);
   const wrist=at(hold,lean,reach,8);
   // Release only the near strap when gesturing along the road.
   const point=side&&!far?s.point||0:0;
   wrist.x+=(shoulder.x-100-wrist.x)*point;
   wrist.y+=(shoulder.y+6-wrist.y)*point;
   if(s.eat){
    wrist.x+=(-106+sign*14-wrist.x)*s.eat
    wrist.y+=(-276-wrist.y)*s.eat
   }
   const elbow=joint(shoulder,wrist,53,50,far&&!side?1:-1);
   if(!side){
    elbow.x=shoulder.x+sign*(diagonal?16:19);
    elbow.y=shoulder.y+69;
   }
   bone(g,img,upper,shoulder,elbow);
   if(!back){
    bone(g,img,strap,spine(side?(far?-25:0):sign*38,-118),hold);
    bone(g,img,strap,hold,spine(side?(far?-43:-12):sign*36,-15));
    bone(g,img,lower,elbow,wrist);
    if(s.eat&&!far)g.drawImage(s.roll,968,795,203,175,wrist.x-47,wrist.y-33,57,47)
    mount(g,point||s.eat?at(wrist,lean,-reach,-8):hold,lean,()=>{
     if(far&&!side)g.scale(-1,1);
     part('fist',P(0,0),0,side?42:38,.36,.49)
    })
   }else bone(g,img,lower,elbow,spine(sign*42,-74));
   chains.push([shoulder,elbow,wrist,hold])
  }
  function pack(){
   const pivot=spine(side?34:away?51:diagonal?58:0,-103),angle=lean*.74+.024*Math.sin(u-.65)*walk;
   pivot.y+=3*walk*Math.cos(u-1.85)+breath;
   if(side||d===1)part('bag',pivot,angle,125,side?.07:.27,.36);
   else if(d===3)part('oblique',pivot,angle,164,.5,.32);
   else part('pack',pivot,angle,179,.5,.31);
   const edge=side?104:diagonal?73:back?81:-81;
   const lamp=at(pivot,angle,edge,93),tin=at(pivot,angle,side?50:edge-Math.sign(edge)*15,45);
   const swing=.23*walk*Math.sin(tau*phase-1.2)+.04*Math.sin(t*2.4);
   part('tin',tin,-swing*.55,24,.5,.03);
   const light=at(lamp,swing,0,44);
   const glow=g.createRadialGradient(light.x,light.y,1,light.x,light.y,68);
   glow.addColorStop(0,'#ffba5366');glow.addColorStop(1,'#ff930000');
   g.fillStyle=glow;g.fillRect(light.x-68,light.y-68,136,136);
   part('lamp',lamp,swing,34,.5,.06);chains.push([pivot,lamp,light])
  }
  g.save();g.translate(x,y);g.scale(scale*mirror,scale);g.imageSmoothingEnabled=false;
  if(!s.ride){g.fillStyle='#100e1780';g.beginPath();g.ellipse(0,0,91,10,0,0,tau);g.fill()}
  function shaded(paint){
   g.save();g.filter='brightness(.68)';paint();g.restore()
  }
  shaded(()=>leg(true));leg(false);
  const neck=spine(-23*lateral,-109),nod=-.04*walk*Math.cos(u-1.4);
  if(side){
   shaded(()=>arm(true));
   part('coat',at(hip,0,0,-21),-.05+.09*sway,139,.47,.12);
   pack();part('body',hip,lean,111,.5,.89);
   part('head',neck,lean*.66+nod,129,.62,.83);
   arm(false)
  }else{
   if(!back)pack();
   if(back&&!diagonal)arm(true);
   const torso=back?'back':diagonal?'angled':'tunic';
   part(torso,spine(0,-10),lean*.65+.028*sway,166,.5,.48);
   if(!back)arm(true);
   arm(false);
   neck.y+=back?-7:1+walk*Math.cos(u-1.4)*3;
   part(['front','toward',null,'away','rear'][d],neck,lean*.56+nod*lateral,132,diagonal?.55:.5,.82);
   if(back)pack()
  }
  if(debug)PaperBones.debug(g,[[hip,neck],...chains]);
  g.restore()
 }
 return {draw,advance,directions}
})();
