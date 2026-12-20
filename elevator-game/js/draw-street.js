"use strict";
/* ================= drawing: street (ごちゃごちゃ) ================= */
Object.values(DISTRICTS).map(function(d){return d.art;}).concat(Object.values(SPECIAL_ART)).forEach(function(a){var im=new Image();im.src="art/"+a+".webp";travelArt[a]=im;});
function drawSky(){
  var im=travelArt[station().art]||travelArt.city;
  if(!im.complete||!im.naturalWidth)im=travelArt.city;
  if(im && im.complete && im.naturalWidth){
    var ih=H*.97, iw=Math.max(W,ih*im.naturalWidth/im.naturalHeight), scroll=camX*.25+(station().seed%9)*58;
    var tile=Math.floor(scroll/iw), off=scroll-tile*iw;
    ctx.fillStyle="#ecedda";ctx.fillRect(0,0,W,H);
    for(var i=-1;i<=1;i++){
      ctx.save();ctx.translate(i*iw-off,0);if(Math.abs(i+tile)%2){ctx.translate(iw,0);ctx.scale(-1,1);}
      ctx.drawImage(im,0,0,iw+1,ih);ctx.restore();
    }
    ctx.fillStyle=station().theme==="tech"?"rgba(37,42,82,.07)":station().theme==="park"?"rgba(242,247,198,.055)":"rgba(255,248,222,.06)";ctx.fillRect(0,0,W,H);return;
  }
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#7ecdf2"); g.addColorStop(0.55,"#c4ecfb"); g.addColorStop(1,"#eaf9ff");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.arc(W-84, 66, 34, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(255,217,77,.35)";
  ctx.beginPath(); ctx.arc(W-84, 66, 50, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.92)";
  for(var i=0;i<8;i++){
    var cx = ((i*560 + 120 - camX*0.16) % (W+420) + W+420) % (W+420) - 210;
    cloud(cx, 40 + (i%3)*36, 0.75 + (i%3)*0.2);
  }
  // distant towers
  for(var j=0;j<12;j++){
    var bx = ((j*390 + station().seed*97 - camX*0.38) % (W+480) + W+480) % (W+480) - 240;
    var bh = 130 + ((j*67 + station().seed*31) % 170);
    ctx.fillStyle = j%2 ? "rgba(150,195,220,.5)" : "rgba(170,210,232,.5)";
    ctx.fillRect(bx, groundY()-bh, 140, bh);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    for(var wy=groundY()-bh+16; wy<groundY()-18; wy+=30)
      for(var wx=bx+14; wx<bx+122; wx+=34) ctx.fillRect(wx, wy, 18, 16);
  }
}
function drawElevatedTrain(){
  // Yamanote line on a viaduct behind the shops; a train passes now and then
  var gy = groundY(), ty = gy - 268;
  if(ty < 30) return;
  ctx.fillStyle = "rgba(120,140,155,.85)";
  ctx.fillRect(0, ty+44, W, 10);
  for(var px = -(camX*0.7 % 260); px < W; px += 260) ctx.fillRect(px, ty+54, 16, gy-ty-54);
  ctx.strokeStyle = "rgba(90,110,125,.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, ty-16); ctx.lineTo(W, ty-16); ctx.stroke();
  var cycle = (timeNow*160 + station().seed*700) % (W + 2600);
  var tx = cycle - 1300;
  if(tx > -700 && tx < W + 100)
    drawTrainCar(tx, ty, 0.62, 0, false,
      line === "seibu" ? "#0072bc" : "#80c241",
      line === "seibu" ? "西武池袋線" : "山手線");
}
function drawTrainCar(x, y, s, doorOpenAmt, front, stripe, label){
  stripe = stripe || "#80c241"; label = label || "山手線";
  // silver body, Yamanote green stripe (E235 style), y = rail level
  var w = 520*s, h = 118*s, top = y - h;
  ctx.fillStyle = "#e8ecee"; rr(x, top, w, h, 16*s); ctx.fill();
  ctx.strokeStyle = "rgba(90,110,125,.5)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = stripe; ctx.fillRect(x, top + h*0.52, w, h*0.20);
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, top + h*0.52, w, 4*s);
  // windows
  ctx.fillStyle = "#bfe0f2";
  for(var wx = x + 26*s; wx < x + w - 60*s; wx += 62*s){
    rr(wx, top + h*0.16, 46*s, h*0.28, 6*s); ctx.fill();
  }
  // doors (4 per car)
  for(var d=0; d<4; d++){
    var dx = x + (52 + d*122)*s, dw = 56*s, dy = top + h*0.14, dh = h*0.78;
    ctx.fillStyle = "#39434b"; rr(dx-3, dy-3, dw+6, dh+3, 6*s); ctx.fill();
    ctx.fillStyle = "#fff6dd"; ctx.fillRect(dx, dy, dw, dh);
    var op = dw/2 * doorOpenAmt;
    ctx.fillStyle = "#cfd8dd";
    ctx.fillRect(dx - op, dy, dw/2, dh);
    ctx.fillRect(dx + dw/2 + op, dy, dw/2, dh);
    ctx.fillStyle = stripe;
    ctx.fillRect(dx - op, dy + dh*0.49, dw/2, dh*0.20);
    ctx.fillRect(dx + dw/2 + op, dy + dh*0.49, dw/2, dh*0.20);
    ctx.fillStyle = "#9fc6dd";
    rr(dx+7*s-op, dy+8*s, dw/2-14*s, dh*0.3, 4*s); ctx.fill();
    rr(dx+dw/2+7*s+op, dy+8*s, dw/2-14*s, dh*0.3, 4*s); ctx.fill();
  }
  // destination display
  ctx.fillStyle = "#14181c"; rr(x + w*0.42, top + 6*s, w*0.16, 16*s, 4*s); ctx.fill();
  ctx.fillStyle = "#ffb020"; ctx.font = "800 " + Math.round(12*s) + "px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, x + w*0.5, top + 15*s);
  // wheels / skirt
  ctx.fillStyle = "#39434b"; ctx.fillRect(x + 10*s, y - 8*s, w - 20*s, 10*s);
  ctx.beginPath();
  ctx.arc(x+70*s, y+2, 13*s, 0, Math.PI*2); ctx.arc(x+150*s, y+2, 13*s, 0, Math.PI*2);
  ctx.arc(x+w-150*s, y+2, 13*s, 0, Math.PI*2); ctx.arc(x+w-70*s, y+2, 13*s, 0, Math.PI*2);
  ctx.fill();
  if(front){
    ctx.fillStyle = stripe; rr(x + w - 26*s, top + 8*s, 24*s, h - 16*s, 10*s); ctx.fill();
    ctx.fillStyle = "#fff6c9";
    ctx.beginPath(); ctx.arc(x+w-14*s, top+h*0.34, 7*s, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w-14*s, top+h*0.66, 7*s, 0, Math.PI*2); ctx.fill();
  }
}
function drawGroundStreet(){
  var gy = groundY();
  ctx.fillStyle = "#cfd8dd"; ctx.fillRect(0, gy-8, W, 12);            // sidewalk
  ctx.fillStyle = "#aebfc7";
  var off = -(camX % 72);
  for(var x=off; x<W; x+=72) ctx.fillRect(x, gy-8, 3, 12);
  var asphalt=ctx.createLinearGradient(0,gy+4,0,H);asphalt.addColorStop(0,station().district.road);asphalt.addColorStop(1,"#4b5755");
  ctx.fillStyle=asphalt;ctx.fillRect(0,gy+4,W,H-gy);
  ctx.fillStyle="rgba(35,49,44,.20)";ctx.fillRect(0,gy+4,W,5);          // road
  ctx.fillStyle = "#ffd94d";
  var off2 = -(camX % 120);
  for(var x2=off2; x2<W; x2+=120) ctx.fillRect(x2, gy + (H-gy)*0.55, 56, 6);
  // tactile paving strip
  ctx.fillStyle = "#f2c94c"; ctx.fillRect(0, gy+16, W, 7);
  ctx.fillStyle = "rgba(160,110,0,.5)";
  var off3 = -(camX % 26);
  for(var x3=off3; x3<W; x3+=26){ ctx.beginPath(); ctx.arc(x3, gy+19.5, 2.6, 0, Math.PI*2); ctx.fill(); }
}
function drawShop(shop){
  var gy = groundY(), x = shop.x - camX;
  if(x + shop.w < -60 || x > W + 60) return;
  var bh = Math.min(shop.h, gy - 40), by = gy - bh;
  var kind = shop.kind;
  if((shop.theme==="suburb"||shop.theme==="heritage"||shop.theme==="park")&&travelFacade("shop",x,by,shop.w,bh,Math.round(shop.x)%2===0)){
    var sy=gy-bh*.51;
    ctx.save();ctx.fillStyle="#4c3726";ctx.font="800 "+Math.min(19,Math.max(12,shop.w/(kind[0].length+1)*.75))+"px sans-serif";ctx.textBaseline="middle";ctx.textAlign="center";
    ctx.fillText(kind[0],x+shop.w*.5,sy,shop.w*.48);
    ctx.restore();
    // Color-coded shop flag, retaining useful storefront identification.
    ctx.save();ctx.fillStyle=kind[1];rr(x+shop.w-12,by+bh*.26,22,64,5);ctx.fill();
    ctx.fillStyle="#fff8e8";ctx.font="700 12px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    for(var k=0;k<Math.min(4,kind[0].length);k++)ctx.fillText(kind[0][k],x+shop.w-1,by+bh*.26+12+k*13);
    ctx.restore();return;
  }
  ctx.fillStyle = station().theme==="tech"?"#bbc9dc":station().theme==="downtown"?"#ead8d5":["#fdf3e0","#fdeef3","#eef7f4","#fff6dd","#eef3fb"][(shop.x/10|0) % 5];
  rr(x, by, shop.w, bh, 8); ctx.fill();
  ctx.strokeStyle = "rgba(90,120,140,.3)"; ctx.lineWidth = 2.5; ctx.stroke();
  // upper windows
  for(var wy=by+16; wy<gy-128; wy+=46)
    for(var wx=x+14; wx<x+shop.w-40; wx+=48){
      ctx.fillStyle = "#bfe6f7"; rr(wx, wy, 34, 28, 5); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(wx+4, wy+4, 10, 20);
    }
  // sign band
  ctx.fillStyle = kind[1]; rr(x-4, gy-122, shop.w+8, 40, 9); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 24px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(kind[0], x + shop.w/2, gy-101);
  // vertical sign (ごちゃごちゃ)
  ctx.fillStyle = kind[1]; rr(x + shop.w - 8, by + 26, 30, 96, 8); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "800 19px 'M PLUS Rounded 1c',sans-serif";
  var label = kind[0];
  for(var i=0;i<Math.min(4,label.length);i++) ctx.fillText(label[i], x + shop.w + 7, by + 48 + i*23);
  // awning
  if(shop.awn){
    for(var a=0;a<6;a++){
      ctx.fillStyle = a%2 ? "#ffffff" : kind[1];
      ctx.beginPath();
      var ax = x + 6 + a*(shop.w-12)/6;
      ctx.moveTo(ax, gy-82); ctx.lineTo(ax+(shop.w-12)/6, gy-82);
      ctx.lineTo(ax+(shop.w-12)/6-4, gy-62); ctx.lineTo(ax+4, gy-62);
      ctx.closePath(); ctx.fill();
    }
  }
  // storefront glass + door + noren
  ctx.fillStyle = "#cdeffb"; rr(x+12, gy-78, shop.w-76, 70, 6); ctx.fill();
  ctx.strokeStyle = "rgba(90,120,140,.45)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath(); ctx.moveTo(x+26, gy-8); ctx.lineTo(x+58, gy-78); ctx.lineTo(x+78, gy-78); ctx.lineTo(x+46, gy-8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = kind[1];
  for(var n=0;n<3;n++) ctx.fillRect(x + shop.w - 58 + n*17, gy-78, 15, 34);
  ctx.fillStyle = "#8a5a33"; rr(x + shop.w - 60, gy-44, 48, 36, 4); ctx.fill();
  // crates / menu board
  ctx.fillStyle = "#c98a54"; ctx.fillRect(x+8, gy-24, 26, 24); ctx.fillRect(x+14, gy-44, 22, 20);
  ctx.fillStyle = "#fff"; rr(x + shop.w - 96, gy-40, 30, 40, 4); ctx.fill();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = kind[1]; ctx.font = "800 13px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText("おすすめ", x + shop.w - 81, gy-28);
  ctx.fillStyle = "#173a4d"; ctx.fillText("★", x + shop.w - 81, gy-12);
}
function drawStationBuilding(){
  var st = station(), gy = groundY();
  var x = 380 - camX;
  var lineColor = line === "seibu" ? "#0072bc" : "#80c241";
  if(x < -420 || x > W + 420) return;
  var d=st.district,bw=st.theme==="suburb"?360:st.theme==="park"?384:430,bx=x-bw/2,bh=Math.min(300*d.height,gy-45),by=gy-bh;
  var brick = st.theme==="heritage";
  if(st.theme==="suburb"&&travelFacade("station",bx,by-12,bw,bh+12,st.seed%2===1)){
    // The blank entrance plaque receives the current real station name dynamically.
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#503b2c";
    ctx.font="800 18px sans-serif";ctx.fillText(st.name+"駅",x,gy-(bh+12)*.435,98);
    ctx.restore();
    signPlate(x,by-27,st.jy+"  "+st.name+"駅",lineColor,20);
    signPlate(x,gy-65, line==="seibu"?(seibuIdx<25?"飯能方面":"池袋方面"):"かいさつ・でんしゃ",line==="seibu"?"#33749d":"#54835a",16);
    return;
  }
  ctx.fillStyle = d.wall;
  rr(bx, by, bw, bh, 14); ctx.fill();
  ctx.strokeStyle = "rgba(90,120,140,.35)"; ctx.lineWidth = 3; ctx.stroke();
  if(brick){
    ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 2;
    for(var ly=by+18; ly<gy-10; ly+=18){ ctx.beginPath(); ctx.moveTo(bx+6,ly); ctx.lineTo(bx+bw-6,ly); ctx.stroke(); }
    ctx.fillStyle = d.roof;
    ctx.beginPath(); ctx.moveTo(bx-14, by+6); ctx.lineTo(x, by-58); ctx.lineTo(bx+bw+14, by+6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, by+34, 24, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#333"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, by+34); ctx.lineTo(x, by+18);
    ctx.moveTo(x, by+34); ctx.lineTo(x+12, by+40); ctx.stroke();
  } else {
    ctx.fillStyle=d.roof;rr(bx-9,by-9,bw+18,42,9);ctx.fill();
    if(st.theme==="park"){ctx.beginPath();ctx.moveTo(bx-20,by+18);ctx.lineTo(x,by-61);ctx.lineTo(bx+bw+20,by+18);ctx.closePath();ctx.fill();}
    else if(st.theme==="tech"||st.theme==="downtown"){
      for(var tower=0;tower<3;tower++){var xx=bx+15+tower*(bw/3),hh=30+(st.seed+tower*19)%55;ctx.fillStyle=tower%2?"#a0b9c5":"#7d9cb3";rr(xx,by-hh,bw/3-14,hh+28,4);ctx.fill();ctx.strokeStyle="#e2ebee";ctx.lineWidth=3;for(var ll=xx+12;ll<xx+bw/3-17;ll+=21)ctx.strokeRect(ll,by-hh+8,11,hh-5);}
    }else{ctx.fillStyle="#bed4d9";rr(bx+10,by-22,bw-20,30,8);ctx.fill();}
    ctx.fillStyle=lineColor;ctx.fillRect(bx,by+20,bw,13);
    for(var wy=by+58; wy<gy-120; wy+=50)
      for(var wx=bx+24; wx<bx+bw-56; wx+=62){
        if(Math.abs(wx+20-x) < 96) continue;
        ctx.fillStyle = "#bfe6f7"; rr(wx, wy, 42, 32, 6); ctx.fill();
      }
  }
  // station name sign (JR style)
  ctx.fillStyle = "#ffffff"; rr(x-150, gy-212, 300, 58, 10); ctx.fill();
  ctx.strokeStyle = "#333"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = lineColor; ctx.fillRect(x-150, gy-212, 300, 12);
  ctx.fillStyle = "#173a4d"; ctx.font = "800 34px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(st.name + "駅", x + 18, gy-178);
  ctx.fillStyle = lineColor; rr(x-140, gy-202, 52, 38, 8); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 19px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText(st.jy, x-114, gy-182);
  // entrance + ticket gates
  ctx.fillStyle = "#2c3942"; rr(x-108, gy-132, 216, 132, 10); ctx.fill();
  ctx.fillStyle = "#fff3da"; rr(x-98, gy-122, 196, 122, 8); ctx.fill();
  for(var gI=0; gI<3; gI++){
    var gx = x - 78 + gI*62;
    ctx.fillStyle = "#d7dee2"; rr(gx, gy-58, 34, 58, 7); ctx.fill();
    ctx.strokeStyle = "#8d9aa2"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lineColor; ctx.beginPath(); ctx.arc(gx+17, gy-46, 8, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 11px sans-serif"; ctx.fillText("IC", gx+17, gy-45);
    ctx.fillStyle = "#39434b"; ctx.fillRect(gx+30, gy-40, 5, 26);
  }
  signPlate(x, gy-146,
    line === "seibu" ? (seibuIdx < 25 ? "かいさつ ・ 飯能方面" : "かいさつ ・ 池袋方面")
                     : "かいさつ ・ でんしゃ",
    line === "seibu" ? "#0072bc" : "#12a150", 18);
  // landmark sign
  signPlate(x, by + (brick ? 84 : 62), st.sign, st.color, 19);
}

function drawTransferGate(){
  var gy = groundY(), x = 215 - camX;
  if(x < -200 || x > W + 200) return;
  if(line === "seibu" && seibuIdx === 11){
    // はなバス乗り場 (保谷駅北口)
    ctx.fillStyle = "#8a6a7a"; ctx.fillRect(x-4, gy-190, 8, 190);
    ctx.fillStyle = "#fff"; rr(x-58, gy-252, 116, 66, 14); ctx.fill();
    ctx.strokeStyle = "#e65c9e"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#e65c9e"; ctx.font = "800 24px 'M PLUS Rounded 1c',sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("はなバス", x, gy-230);
    ctx.fillStyle = "#7a4a63"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
    ctx.fillText("保谷駅北口", x, gy-204);
    // little flower on the sign
    for(var fi=0; fi<5; fi++){
      var fa = fi/5*Math.PI*2;
      ctx.fillStyle = "#ffb3d1";
      ctx.beginPath(); ctx.arc(x-44+Math.cos(fa)*7, gy-242+Math.sin(fa)*7, 6, 0, Math.PI*2); ctx.fill();
    }
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x-44, gy-242, 5, 0, Math.PI*2); ctx.fill();
    signPlate(x, gy-272, "バスのりば", "#e65c9e", 18);
    return;
  }
  var isIkebukuro = line === "yamanote" && stationIdx === 12;
  if(!isIkebukuro && line !== "seibu") return;
  // blue Seibu entrance arch in the station facade
  ctx.fillStyle = "#0a4a7a"; rr(x-62, gy-168, 124, 168, 12); ctx.fill();
  ctx.fillStyle = "#eaf6ff"; rr(x-50, gy-128, 100, 128, 8); ctx.fill();
  ctx.fillStyle = "#bfe0f2";
  for(var stp=0; stp<4; stp++) ctx.fillRect(x-50, gy-24-stp*22, 100, 9);
  signPlate(x, gy-188, isIkebukuro ? "西武池袋線" : "池袋方面", "#0072bc", 21);
  ctx.fillStyle = "#fff"; ctx.font = "800 14px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(isIkebukuro ? "のりかえ" : "西武池袋線", x, gy-150);
  ctx.fillStyle = "#0072bc"; rr(x-24, gy-146, 48, 26, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText("SI01", x, gy-132);
}

function drawAlleyEntrance(){
  var gy = groundY(), x = 1740 - camX;
  if(x < -260 || x > W + 260) return;
  ctx.fillStyle = "#6a4a3a"; rr(x-118, gy-252, 236, 252, 10); ctx.fill();
  ctx.fillStyle = "#3a2c26"; rr(x-84, gy-216, 168, 216, 60); ctx.fill();
  var g = ctx.createLinearGradient(0, gy-216, 0, gy);
  g.addColorStop(0,"rgba(255,190,90,.0)"); g.addColorStop(1,"rgba(255,190,90,.55)");
  ctx.fillStyle = g; rr(x-84, gy-216, 168, 216, 60); ctx.fill();
  // lanterns
  [-58, 0, 58].forEach(function(off, i){
    var ly = gy - 196 + Math.sin(timeNow*2 + i)*3;
    ctx.strokeStyle = "#2c2018"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x+off, gy-216); ctx.lineTo(x+off, ly-16); ctx.stroke();
    ctx.fillStyle = ["#ff8a5c","#ffd94d","#ff8fb2"][i];
    ctx.beginPath(); ctx.ellipse(x+off, ly, 17, 21, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(120,50,0,.8)"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("裏", x+off, ly+1);
  });
  signPlate(x, gy-268, "うらみち", "#c94f38", 22);
  ctx.fillStyle = "#fff"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("あられと ぽんずが いるかも", x, gy-236);
}
function drawVending(x, gy, color){
  ctx.fillStyle = color; rr(x-34, gy-118, 68, 118, 9); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#eaf7ff"; rr(x-26, gy-108, 40, 66, 5); ctx.fill();
  var cols = ["#ff5252","#ffb020","#2e9be6","#39b86a","#e65c9e","#7a5ce0"];
  for(var r=0;r<3;r++) for(var c=0;c<3;c++){
    ctx.fillStyle = cols[(r*3+c)%6];
    rr(x-21+c*13, gy-102+r*21, 9, 15, 3); ctx.fill();
  }
  ctx.fillStyle = "#39434b"; rr(x+18, gy-100, 10, 26, 3); ctx.fill();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x+23, gy-64, 6, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#2c3942"; rr(x-26, gy-34, 52, 24, 5); ctx.fill();
}
function drawDistrictFeature(){
  var st=station(), x=1580-camX, y=groundY(), d=st.district;
  if(x<-180||x>W+180)return;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#594a3c38";ctx.beginPath();ctx.ellipse(0,1,100,10,0,0,Math.PI*2);ctx.fill();
  if(st.theme==="park"){
    drawTree(-45,0,.80);drawTree(52,0,.62);
    ctx.fillStyle="#aacdd1";rr(-68,-22,136,24,12);ctx.fill();
    ctx.fillStyle="#e8ebe1";rr(-7,-78,14,65,4);ctx.fill();ctx.fillStyle="#74bbc2";ctx.fillRect(-3,-92,6,34);
  }else if(st.theme==="waterfront"){
    ctx.fillStyle="#d6e2db";rr(-76,-106,152,105,6);ctx.fill();
    ctx.fillStyle="#428496";rr(-68,-92,136,53,6);ctx.fill();
    ctx.strokeStyle="#fff7e5";ctx.lineWidth=5;for(var i=-55;i<65;i+=36){ctx.beginPath();ctx.moveTo(i,-87);ctx.lineTo(i,-42);ctx.stroke();}
    ctx.fillStyle="#d9ac63";rr(-65,-34,130,32,4);ctx.fill();
  }else if(st.theme==="tech"){
    ctx.fillStyle="#586281";rr(-62,-153,124,153,8);ctx.fill();
    for(var j=0;j<5;j++){ctx.fillStyle=["#e8a7aa","#78cad3","#f6d78b","#a8a3e4","#b0daa1"][j];rr(-52,-143+j*25,104,18,4);ctx.fill();}
  }else if(st.theme==="downtown"){
    ctx.fillStyle="#7c687e";rr(-61,-132,122,132,7);ctx.fill();
    ctx.fillStyle="#dcb5b3";rr(-52,-124,104,54,5);ctx.fill();
    ctx.fillStyle="#ecdba5";for(var k=0;k<4;k++)rr(-48+k*25,-65,20,48,4),ctx.fill();
    ctx.fillStyle="#d6dce4";ctx.fillRect(-62,-12,124,11);
  }else{
    ctx.fillStyle=d.wall;rr(-64,-108,128,108,6);ctx.fill();
    ctx.fillStyle=d.roof;ctx.beginPath();ctx.moveTo(-78,-105);ctx.lineTo(0,-158);ctx.lineTo(78,-105);ctx.closePath();ctx.fill();
    ctx.fillStyle="#d4e6d6";rr(-46,-93,29,39,4);ctx.fill();rr(18,-93,29,39,4);ctx.fill();ctx.fillStyle="#917055";rr(-13,-58,26,58,5);ctx.fill();
  }
  ctx.restore();
  signPlate(x,y-165,st.sign,st.color,Math.min(19,Math.max(12,180/(st.sign.length||1))));
  if(discovered[st.elev.station])star(x+76,y-151,14,"#ffd36b");
}
function drawStreetProps(){
  var gy = groundY(), st = station();
  var count=st.district.trees;
  for(var tr=0;tr<count;tr++){var treeX=80+tr*470+st.seed%4*22-camX;if(treeX>-110&&treeX<W+110)drawTree(treeX,gy,.69+tr*.07);}
  // utility poles + wires (ごちゃごちゃ)
  ctx.strokeStyle = "rgba(70,85,95,.75)"; ctx.lineWidth = 2;
  for(var wI=0; wI<3; wI++){
    ctx.beginPath();
    for(var px=-40; px<=W+40; px+=40){
      var wy = 58 + wI*17 + Math.sin((px + camX)*0.012 + wI)*7;
      if(px === -40) ctx.moveTo(px, wy); else ctx.lineTo(px, wy);
    }
    ctx.stroke();
  }
  for(var p=140; p<STREET_W; p+=520){
    var x = p - camX;
    if(x < -60 || x > W+60) continue;
    ctx.fillStyle = "#7a8a94"; ctx.fillRect(x-5, gy-300, 10, 300);
    ctx.fillRect(x-44, gy-292, 88, 7); ctx.fillRect(x-34, gy-262, 68, 6);
    ctx.fillStyle = "#5a6a75"; rr(x+16, gy-250, 30, 42, 5); ctx.fill();
  }
  // traffic light
  var tx = 985 - camX;
  if(tx > -80 && tx < W+80){
    ctx.fillStyle = "#5a6a75"; ctx.fillRect(tx-4, gy-210, 8, 210);
    ctx.fillRect(tx, gy-210, 76, 8);
    ctx.fillStyle = "#2c3942"; rr(tx+44, gy-204, 62, 26, 8); ctx.fill();
    var cyc = Math.floor(timeNow/2.4) % 3;
    ["#ff5252","#ffd94d","#39e07a"].forEach(function(c, i){
      ctx.fillStyle = i === cyc ? c : "rgba(255,255,255,.18)";
      ctx.beginPath(); ctx.arc(tx+58+i*18, gy-191, 7.5, 0, Math.PI*2); ctx.fill();
    });
  }
  // vending machines, bench, bike, post box, sign boards
  drawVending(640 - camX, gy, "#e65c5c");
  var bx = 1900 - camX;
  if(bx > -120 && bx < W+120){
    ctx.fillStyle = "#8a5a33";
    ctx.fillRect(bx-52, gy-38, 104, 10); ctx.fillRect(bx-52, gy-64, 104, 9);
    ctx.fillRect(bx-44, gy-28, 9, 28); ctx.fillRect(bx+35, gy-28, 9, 28);
    drawTree(bx+96, gy, 1.0);
  }
  var px2 = 105 - camX;
  if(px2 > -80 && px2 < W+80){
    ctx.fillStyle = "#d8382e"; rr(px2-24, gy-86, 48, 86, 10); ctx.fill();
    ctx.fillStyle = "#2c2018"; rr(px2-15, gy-74, 30, 7, 3); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
    ctx.textAlign = "center"; ctx.fillText("〒", px2, gy-44);
  }
  // pedestrians
  var shirts = ["#2e9be6","#e65c9e","#39b86a","#ffb020"];
  for(var i=0;i<(st.theme==="downtown"||st.theme==="tech"?7:st.theme==="park"?2:4);i++){
    var speed = i%2 ? -46 : 52;
    var wx2 = ((i*760 + 300 + timeNow*speed) % (STREET_W+200) + STREET_W+200) % (STREET_W+200) - 100;
    var sxp = wx2 - camX;
    if(sxp > -60 && sxp < W+60)
      drawPerson(sxp, gy+8, 0.92, shirts[i], speed > 0 ? 1 : -1, i*2.1);
  }
  // occasional car on the road
  var carCycle = (timeNow*330 + station().seed*900) % (W + 3400);
  var carX = carCycle - 1700;
  if(carX > -240 && carX < W+60){
    var cy = H - 26;
    ctx.fillStyle = ["#2e9be6","#ffb020","#e65c9e"][station().seed%3];
    rr(carX, cy-44, 150, 40, 14); ctx.fill();
    rr(carX+28, cy-70, 88, 34, 14); ctx.fill();
    ctx.fillStyle = "#cdeffb"; rr(carX+38, cy-64, 30, 22, 6); ctx.fill(); rr(carX+74, cy-64, 30, 22, 6); ctx.fill();
    ctx.fillStyle = "#2c3942";
    ctx.beginPath(); ctx.arc(carX+34, cy-4, 15, 0, Math.PI*2); ctx.arc(carX+116, cy-4, 15, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#d7dee2";
    ctx.beginPath(); ctx.arc(carX+34, cy-4, 7, 0, Math.PI*2); ctx.arc(carX+116, cy-4, 7, 0, Math.PI*2); ctx.fill();
  }
  if(visited[station().elev.station]) star(820 - camX + 92, groundY() - 292, 17, "#ffb020");
}

