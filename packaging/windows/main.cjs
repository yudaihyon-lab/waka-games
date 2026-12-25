const {app,BrowserWindow,protocol,net,Menu,session}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const base='origami://game/';
protocol.registerSchemesAsPrivileged([{scheme:'origami',privileges:{
 standard:true,secure:true,supportFetchAPI:true,stream:true,corsEnabled:true
}}]);
app.setName('OrigamiHimeTest');
let win;
app.whenReady().then(()=>{
 const root=path.join(__dirname,'web');
 protocol.handle('origami',req=>{
  if(!req.url.startsWith(base))return new Response(null,{status:403});
  let name=decodeURIComponent(new URL(req.url).pathname);
  if(name.endsWith('/'))name+='index.html';
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep))return new Response(null,{status:403});
  return net.fetch(pathToFileURL(file).href,{headers:req.headers});
 });
 session.defaultSession.setPermissionRequestHandler((wc,perm,cb)=>cb(perm==='fullscreen'));
 Menu.setApplicationMenu(null);
 win=new BrowserWindow({width:1280,height:760,minWidth:640,minHeight:400,
  title:'おりがみ姫',backgroundColor:'#100e1b',icon:path.join(root,'icon-192.png'),
  webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(base))e.preventDefault()});
 win.webContents.on('before-input-event',(e,input)=>{
  if(input.type==='keyDown'&&input.key==='F11'&&!input.isAutoRepeat){
   e.preventDefault();win.setFullScreen(!win.isFullScreen());
  }
 });
 win.loadURL(base+'origami-room/');
});
app.on('window-all-closed',()=>app.quit());
