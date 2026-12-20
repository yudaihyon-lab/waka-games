"use strict";
  // ================= COMPANION SHOP =================
  function companionArt(id) {
    if(petSpritePaths[id])return '<img alt="" src="'+petSpritePaths[id]+'" />';
    if (id === "arare" || id === "ponzu") {
      var ears = id === "arare"
        ? '<polygon points="30,34 24,6 46,24" fill="#fffaf0" stroke="#d8bfa4" stroke-width="2"/>' +
          '<polygon points="32,28 29,14 42,24" fill="#ffb8c8"/>' +
          '<polygon points="74,34 80,6 58,24" fill="#fffaf0" stroke="#d8bfa4" stroke-width="2"/>' +
          '<polygon points="72,28 75,14 62,24" fill="#ffb8c8"/>'
        : '<ellipse cx="22" cy="52" rx="11" ry="26" fill="#f5e2c8" transform="rotate(14 22 52)"/>' +
          '<ellipse cx="82" cy="52" rx="11" ry="26" fill="#f5e2c8" transform="rotate(-14 82 52)"/>' +
          '<ellipse cx="24" cy="60" rx="6" ry="16" fill="#ffb8c8" transform="rotate(14 24 60)"/>' +
          '<ellipse cx="80" cy="60" rx="6" ry="16" fill="#ffb8c8" transform="rotate(-14 80 60)"/>' +
          '<polygon points="18,58 -6,38 2,66" fill="rgba(205,235,250,.95)" stroke="#8fc4e0" stroke-width="2"/>' +
          '<polygon points="86,58 110,38 102,66" fill="rgba(205,235,250,.95)" stroke="#8fc4e0" stroke-width="2"/>';
      var collar = id === "arare" ? "#4a9ad6" : "#e8407a";
      return '<svg viewBox="0 0 104 104" aria-hidden="true">' + ears +
        '<circle cx="52" cy="82" r="20" fill="#f0ddc4"/>' +
        '<circle cx="34" cy="78" r="16" fill="#fffaf0"/><circle cx="70" cy="78" r="16" fill="#fffaf0"/>' +
        '<circle cx="52" cy="76" r="19" fill="#fffaf0"/>' +
        '<polygon points="38,72 66,72 52,90" fill="' + collar + '"/>' +
        '<circle cx="52" cy="80" r="4.5" fill="#ffd94d"/>' +
        '<circle cx="52" cy="46" r="27" fill="#fffaf0"/>' +
        '<circle cx="38" cy="30" r="12" fill="#fffaf0"/><circle cx="66" cy="30" r="12" fill="#fffaf0"/>' +
        '<ellipse cx="52" cy="56" rx="14" ry="10" fill="#fff2e2"/>' +
        '<ellipse cx="52" cy="51" rx="6" ry="4.5" fill="#4a3421"/>' +
        '<ellipse cx="52" cy="63" rx="6" ry="8" fill="#ff8fab"/>' +
        '<ellipse cx="40" cy="44" rx="4.6" ry="6.4" fill="#33241a"/>' +
        '<ellipse cx="64" cy="44" rx="4.6" ry="6.4" fill="#33241a"/>' +
        '<circle cx="41.6" cy="41.6" r="1.8" fill="#fff"/><circle cx="65.6" cy="41.6" r="1.8" fill="#fff"/>' +
        '<ellipse cx="31" cy="54" rx="7" ry="4.6" fill="#ffb8c8" opacity=".65"/>' +
        '<ellipse cx="73" cy="54" rx="7" ry="4.6" fill="#ffb8c8" opacity=".65"/></svg>';
    }
    var isK = id === "koharu";
    var hair = isK ? "#7a4a2e" : "#33303e";
    var dress = isK ? "#ff8fab" : "#4fc4a8";
    var accent = isK ? "#ffd94d" : "#ff8a5c";
    var hairBack = isK
      ? '<ellipse cx="18" cy="58" rx="12" ry="30" fill="' + hair + '" transform="rotate(10 18 58)"/>' +
        '<ellipse cx="86" cy="58" rx="12" ry="30" fill="' + hair + '" transform="rotate(-10 86 58)"/>' +
        '<circle cx="24" cy="30" r="8" fill="#ff5a7a"/><circle cx="80" cy="30" r="8" fill="#ff5a7a"/>'
      : '<ellipse cx="24" cy="52" rx="11" ry="34" fill="' + hair + '" transform="rotate(16 24 52)"/>' +
        '<circle cx="38" cy="16" r="8" fill="#ff8a5c"/>';
    return '<svg viewBox="0 0 104 104" aria-hidden="true">' + hairBack +
      '<polygon points="38,58 66,58 80,96 24,96" fill="' + dress + '"/>' +
      '<polygon points="52,58 66,58 80,96 52,96" fill="rgba(0,0,0,.12)"/>' +
      '<circle cx="34" cy="96" r="6" fill="#fff"/><circle cx="48" cy="98" r="6" fill="' + accent + '"/>' +
      '<circle cx="62" cy="98" r="6" fill="#fff"/><circle cx="74" cy="96" r="6" fill="' + accent + '"/>' +
      '<polygon points="42,56 52,66 62,56 58,50 46,50" fill="#fff"/>' +
      '<polygon points="52,60 40,54 42,66" fill="' + accent + '"/>' +
      '<polygon points="52,60 64,54 62,66" fill="' + accent + '"/>' +
      '<circle cx="52" cy="60" r="4" fill="' + accent + '"/>' +
      '<circle cx="52" cy="36" r="24" fill="#ffe3c8"/>' +
      '<path d="M28,34 A24,24 0 0 1 76,34 L66,24 L58,32 L52,23 L46,32 L38,24 Z" fill="' + hair + '"/>' +
      '<ellipse cx="43" cy="40" rx="4" ry="6" fill="#33241a"/>' +
      '<ellipse cx="61" cy="40" rx="4" ry="6" fill="#33241a"/>' +
      '<circle cx="44.4" cy="37.6" r="1.6" fill="#fff"/><circle cx="62.4" cy="37.6" r="1.6" fill="#fff"/>' +
      '<ellipse cx="52" cy="50" rx="5.4" ry="6.4" fill="#a04a5a"/>' +
      '<ellipse cx="52" cy="53.4" rx="3.6" ry="3" fill="#ff8fab"/>' +
      '<ellipse cx="35" cy="48" rx="6.4" ry="4.2" fill="#ffb8c8" opacity=".7"/>' +
      '<ellipse cx="69" cy="48" rx="6.4" ry="4.2" fill="#ffb8c8" opacity=".7"/></svg>';
  }
  function updateWalletUI(){
    ["walletCount","shopWalletCount"].forEach(function(id){var el=document.getElementById(id);if(el)el.textContent=walletCoins;});
    var pet=petSpec(companionId),label="武器："+weaponSpec(selectedWeapon).name+" ／ 仲間："+(pet?pet.name:"なし");
    document.getElementById("companionNote").textContent=label;
    document.getElementById("loadoutSummary").textContent=label;
  }
  function buildShop(){
    function cards(items,rowId,ownedMap,isPet){
      var row=document.getElementById(rowId);row.innerHTML="";
      items.forEach(function(c){
        var owned=!!ownedMap[c.id],selected=(isPet?companionId:selectedWeapon)===c.id, card=document.createElement("div");
        card.className="comp-card"+(owned?"":" locked")+(selected?" selected":"");
        var art=isPet?companionArt(c.id):'<span class="gear-icon" style="color:'+c.color+'">'+c.icon+'</span>';
        var btnLabel=selected?"選択中":owned?"選ぶ":"★ "+c.price+" で購入";
        var disabled=!owned&&walletCoins<c.price;
        if(disabled)btnLabel+="（あと"+(c.price-walletCoins)+"）";
        card.innerHTML='<div class="comp-art">'+art+'</div><div class="comp-name">'+c.name+'</div><div class="comp-role">'+c.role+'</div><p class="comp-desc">'+c.desc+'</p><button type="button" class="comp-btn '+(selected?"selected-btn":owned?"select":"")+'"'+(disabled?" disabled":"")+'>'+btnLabel+'</button>';
        card.querySelector("button").addEventListener("click",function(){
          ensureAudio();
          if(!ownedMap[c.id]){if(walletCoins<c.price)return;walletCoins-=c.price;ownedMap[c.id]=true;sfx("pickup");}
          else sfx("switch");
          if(isPet)companionId=c.id;else selectedWeapon=c.id;
          saveProgress();buildShop();
        });
        row.appendChild(card);
      });
    }
    cards(WEAPONS,"weaponRow",ownedWeapons,false);cards(COMPANIONS,"compRow",ownedCompanions,true);
    document.getElementById("weaponRow").hidden=shopTab!=="weapon";
    document.getElementById("compRow").hidden=shopTab!=="pet";
    document.getElementById("weaponTab").setAttribute("aria-pressed",String(shopTab==="weapon"));
    document.getElementById("petTab").setAttribute("aria-pressed",String(shopTab==="pet"));
    document.getElementById("compNoneBtn").hidden=shopTab!=="pet";
    document.getElementById("departBtn").hidden=pendingStage===null;
    updateWalletUI();
  }
  function showLoadout(){ensureAudio();shopTab="weapon";buildShop();document.getElementById("loadoutTitle").textContent=pendingStage===null?"武器・ペット工房":"出発準備："+STAGES[pendingStage].name;var el=document.getElementById("shopScreen");el.classList.add("open");el.scrollTop=0;}
  function openShop(){pendingStage=null;showLoadout();}
  function openStagePrep(i){if(!STAGES[i])return;pendingStage=i;showLoadout();}
  function closeShop(){pendingStage=null;document.getElementById("shopScreen").classList.remove("open");saveProgress();updateWalletUI();}
  function depart(){if(pendingStage===null)return;var i=pendingStage;closeShop();ensureAudio();startStage(i,true);}

