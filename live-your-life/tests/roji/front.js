// Static fitting board, 1 unit per reference pixel. Sole line y=402.
function rojiFront(g,img){
 const {point:P,bone,mount}=PaperBones
 function part(rect,x,y,w,h,angle=0,mirror=1,u=.5,v=0){
  mount(g,P(x,y),angle,()=>{
   g.scale(mirror,1)
   g.drawImage(img,...rect,-w*u,-h*v,w,h)
  })
 }
 const flap=[996,634,207,354],lining=[1270,634,206,366]
 const pants=[566,644,144,299],boot=[761,660,196,334]
 g.save()
 g.imageSmoothingEnabled=true
 g.imageSmoothingQuality='high'
 part(lining,139,217,51,127,.14,-1)
 part(lining,156,217,51,127,-.09)
 part(pants,146,220,57,56)
 for(const i of [-1,1]){
  const root=P(147+16*i,239),knee=P(150+29*i,329)
  bone(g,img,[...pants,47,38,256],root,knee)
  part(boot,151+i*34,324,i<0?51:43,82,-i*.09,-i,.68)
 }
 part(flap,115,210,54,166,.045,1,.67)
 part(lining,176,210,56,166,-.12,1,.33)
 for(const i of [-1,1]){
  const shoulder=P(148+i*44,171),elbow=P(149+i*53,218),hand=P(148+i*60,261)
  bone(g,img,i<0?[386,728,111,233,29,46,181]:[217,728,116,233,30,46,181],elbow,hand)
  bone(g,img,[59,710,111,183,34,48,139],shoulder,elbow)
 }
 part([1098,756,26,118],158,231,9,68,-.08)
 part([95,326,237,247],148,129,118,112)
 part([74,14,263,256],149,17,128,130)
 g.restore()
}
