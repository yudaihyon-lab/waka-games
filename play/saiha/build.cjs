// Regenerate controls from arena02.js. Use --lab-motion only to export a separate motion comparison.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.resolve(__dirname,'../..',file),'utf8')
const base='live-your-life/tests/saiha/',js='origami-hime/paper-girls-remake/js/'
const arena=read(js+'arena02.js')
const take=(a,b)=>{let i=arena.indexOf(a),j=arena.indexOf(b,i+1);if(i<0||j<0)throw Error(a);return arena.slice(i,j)}
function labMotion(){
let src=read(base+'motion.js').replace('chains.push([hip','if(id===1||id===2)contact(i,foot,t,id,face);chains.push([hip').split('// Approach in rig units')[0]
.replace('h.y=mix(h.y','if(seat)h.y=mix(-52,h.y,rise);h.y=mix(h.y')
.replace('const lean=mix','const lean=seat?-.18*(1-rise)+.38*S(pi*rise)+bow:mix')
.replace('const knee=joint','if(seat)Object.assign(foot,P(mix(i?-156:-257,foot.x,Math.min(1,rise*1.6)),mix(i?-43:-59,foot.y,rise)));const knee=joint')
.replace('mount(g,foot,mix','mount(g,foot,seat?(i?.22:1.03)*(1-rise):mix')
.replace('chains.push([root','if(seat){hand=P(mix(i?120:-147,hand.x,rise),mix(i?-18:-142,hand.y,rise));elbow=joint(root,hand,93,94,i?-1:1)}chains.push([root')
.replace('function scabbard(){','function scabbard(){if(seat)return;')
.replace('const nod=-lean','const nod=seat?-.12*(1-rise)+bow*.45:-lean')

// Keep the walking legs during sheathing. A free jump uses the existing
// airborne legs, but only a real attack drives the blade and its sweep.
src=src.replace('F=action(id,u,slide)', 'F=action(id<3&&returning()?14:id,id<3&&returning()?carrySword.amount():u,slide)')
 .replace('const mouth=proj(23,-77,-34)', 'const mouth=proj(23,-77,-34);if(special&&!reflect&&g===mainContext)guardPoint=g.getTransform().transformPoint(mouth)')
 .replace('const jump=S(pi*F.air)', 'const jump=S(pi*(id<3&&airborne?airborne:F.air))')
 .replace('const breath=strikes', 'if(id===10&&returning()){const draw=action(14,carrySword.amount());Object.assign(F,{draw:true,pull:draw.pull,amount:draw.amount,blade:draw.blade})}\n const breath=strikes')
const motion=read(base+'motion.js')
// Use the original preview timing and sprite cache, excluding its fixed stage and targets.
function section(start,end){
 const i=motion.indexOf(start),j=motion.indexOf(end,i+1)
 if(i<0||j<0)throw Error('Missing skill section: '+start)
 return motion.slice(i,j)
}
const sweep=section('const runThreshold=', 'const canvas=g.canvas')+section('const echoes=new Map()', 'function flashScene')+
 `function drawPass(d,t,route){
 const x0=route.x,y0=route.z,height=76,vx=route.dx*route.reach,vy=route.dz*route.reach
 const length=route.reach,dash=SkillMotion.dash(t),age=t-Sen.impact
 `+section('g.save();g.translate(x0,y0-height)',' function pose(x,z,alpha)')+
 `}
function drawIaiPose(d,t){
 `+section('const pull=ease((t-SkillMotion.launch)','  g.restore()')+'}\n'
return src+sweep
}
const common='\nfunction arenaControls(){\n'+
take('function heal(){','function footAudio()')+take('function hurt(n,fromX','function addShot(')+take('function beginAttack(){','function strikeCore(')+take('function contact(e){','function chargeOtsu(')+
'\nfunction update(dt){const floor=interior.vault;'+take('const motion=movement(),ix=p.hp','if(!floor)cam+=')+'}\n'+
take("addEventListener('keydown',e=>{if((!fieldActions.hidden","document.addEventListener('visibilitychange',")+
take("$('pad').onpointerdown=e=>","skillFan=SkillFan.bind(")+
take("for(const id of ['dodge','jump'])bindAction","$('sound').onclick")+
'return {update,beginAttack,actionRequest,heal,contact,drawContacts,hurt,movement}}'
// The shipped rig includes hand-tuned motion that the lab source cannot reproduce.
const output=path.join(__dirname,'runtime.js')
const shipped=fs.readFileSync(output,'utf8')
const boundary=shipped.indexOf('\nfunction arenaControls(){')
if(boundary<0)throw Error('Missing control boundary')
const controls=common
 .replace("'KeyJ','KeyH'","'KeyJ','KeyK','KeyH'")
 .replace(".7-profile.stats.agility","duel.dodgeDelay-profile.stats.agility")
 .replace("if(name==='slash'){cast(dir)", "if(!trial&&name==='slash')return;if(!trial&&name==='jump'){crescent.request();return}if(name==='slash'){cast(dir)")

 .replace('p.melee?speed*.20:speed;', 'p.melee?speed*.20:grounded&&motion.run?groundRunSpeed():speed;')
 .replace("beat.stop);","trial||currentSwing.counter?beat.stop:beat.stop*.46);")
 .replace('const st=style();for(let j=0;j<7;j++)', 'const st=style(),impact=contacts.at(-1);if(hits&&impact)for(let j=0;j<7;j++)')
 .replace('x:p.x+p.meleeDir*rand(38,102),z:p.z+rand(-20,20),h:rand(28,85)+p.h','x:impact.x,z:impact.z,h:impact.h')
 .replace('carrySword.ready();p.combo=next;', 'next=startSwing(next);carrySword.ready();p.combo=next;')
 // Preserve quick taps up to the end of the current combo. Holding uses
 // the original repeat window and never fills the tap queue by itself.
 .replace('if(p.melee<.17)p.comboQueued=true','if((p.tapQueue||"").length<2)p.tapQueue=(p.tapQueue||"")+key')
 .replaceAll('p.melee=0;p.comboQueued=false','p.melee=0;p.tapQueue=0;p.comboQueued=false')
 .replace('p.chain=.52','p.chain=p.melee+.32')
 .replace('const s=ashCombos[p.combo]', 'const s=currentSwing')
 .replace('p.melee=ashCombos[next].duration','p.melee=currentSwing.duration')
 .replace('if(input.jump){','if(input.jump&&p.melee)input.jump=false;if(input.jump){')
 .replace('if(input.attack||keys.has(\'KeyJ\'))beginAttack();',"if(!p.melee&&(input.attack||keys.has('KeyJ')))beginAttack();else if(p.melee<.17&&heldCut())p.comboQueued=true;")
 .replace('if(!p.melee&&p.comboQueued){','if(!p.melee&&(p.comboQueued||p.tapQueue)){')
 .replace("name==='jump'&&Math.hypot(x,z)<=.08","(name==='jump'||!trial&&name==='dodge')&&Math.hypot(x,z)<=.12")
 .replace("p.dodge?870:p.melee?speed*.20","p.dodge?(trial?870:660):p.melee?(trial?speed*.20:0)")
 .replace("if(!p.melee&&(p.comboQueued||p.tapQueue)){","if(!p.melee&&crescent.finish(s))return;if(!p.melee&&(p.comboQueued||p.tapQueue)){")
 .replace("if(hits){swordFeedback(hits)}","if(hits){swordFeedback(hits)}else duel.missed()")
 .replace("!(p.dodgeCd>0)){p.rollAt=t;","!(p.dodgeCd>0)&&duel.roll()){p.rollAt=t;")
 .replace("next=startSwing(next);","if(duel.ready())next=1;next=startSwing(next,key);duel.commit(currentSwing);")
 .replace("p.inv,.42","p.inv,trial?.42:.27")
 .replace("AshAngles.face(p,m.x,m.z);","duel.aim(m);")
 .replace("if(!p.melee&&(input.attack||keys.has('KeyJ'))","if(!p.melee&&(heldCut()||duel.buffered())")
 .replace("function beginAttack(){","function heldCut(){return !trial&&(input.rise||keys.has('KeyK'))?'B':input.attack||keys.has('KeyJ')?'A':null}\nfunction beginAttack(fresh=false,key=duel.buffered()||heldCut()||'A'){if(!duel.allow(fresh))return;if(p.dodge||input.dodge)duel.queue(key);")
 .replace("if(e.code==='KeyJ'&&!e.repeat)beginAttack()","if(e.code==='KeyJ'&&!e.repeat)beginAttack(true,'A');if(!trial&&e.code==='KeyK'&&!e.repeat)beginAttack(true,'B')")
 .replace("setPointerCapture(e.pointerId);beginAttack()","setPointerCapture(e.pointerId);beginAttack(true,'A')")
 .replace("unlock();beginAttack()","unlock();beginAttack(true,'A')")
 .replace("else if(p.melee<.17&&","else if(!currentSwing?.counter&&p.melee<.17&&")
 .replace("p.chain=p.melee+.32;","p.chain=currentSwing.counter?0:p.melee+.32;")
 .replace("const s=currentSwing,before=p.melee;","const s=currentSwing,before=p.melee;\n if(s.chain&&s.id<7&&(p.comboQueued||p.tapQueue)&&before>=s.duration*.34)s.chain.continued=true;\n ")
 .replace("p.comboQueued=false;beginAttack()", "const key=p.tapQueue?p.tapQueue[0]:heldCut()||'A';if(p.tapQueue)p.tapQueue=p.tapQueue.slice(1);p.comboQueued=false;beginAttack(false,key)")
 .replace("for(const id of ['dodge','jump'])", `if(!trial){
 const b=$('riseCut');
 bindAction('riseCut',()=>beginAttack(true,'B'));
 b.addEventListener('pointerdown',e=>{input.rise=true;b.setPointerCapture(e.pointerId)});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>input.rise=false)
}
for(const id of trial?['dodge','jump']:['dodge'])`)
 .replace('function movement(){', 'function movement(){return companion.active?companion.supportMotion():playerInput()}\nfunction playerInput(){')
 .replace('hurt,movement}}','hurt,movement,playerInput}}')
 .replace('function heldCut(){','function heldCut(){if(companion.active)return null;')
 .replace("heldCut()||'A'){if(!duel.allow", "heldCut()||'A',support=false){if(companion.active&&!support)return companion.command(key);if(!duel.allow")
 .replace('function actionRequest(name){', "function actionRequest(name){if(companion.active){if(name==='dodge')companion.evade();return}")
 .replace("Math.max(1,n-def())","(trial?Math.max(1,n):Growth.incoming(profile,'saiha',n,p,companion.present&&companion.roji.hp>0))")
 .replace("for(const mark of contacts){","for(const mark of contacts){\n  if(mark.star)continue")
 .replace("function meleeHit(){","function meleeHit(){\n const struck=[]")
 .replace("trial?.42:.27","trial?.42:Growth.combat(profile,\"saiha\").invincible")
 .replace("  damage(e,Math.round(atk()*(heavy?1.55:p.combo===2?1.08:1)),heavy)\n }\n","  struck.push(e)\n }\n if(struck.length){\n  const power=atk()*(heavy?1.55:p.combo===2?1.08:1)\n  if(trial||currentSwing?.counter)for(const e of struck)damage(e,Math.round(power),heavy)\n  else starStrike('saiha',p.combo,struck,power,heavy)\n }\n")
 +'\n'
if(process.argv.includes('--lab-motion'))fs.writeFileSync(path.join(__dirname,'runtime-lab.js'),labMotion()+controls)
else fs.writeFileSync(output,shipped.slice(0,boundary)+controls)
