/* 宵祭りの里を本体に組み込む。arena02.js の読み込み後に置く。 */
(function(){
'use strict';
const F=globalThis.PaperFestival;if(!F)return;
const P=globalThis.PaperPatch;if(!P){console.warn('祭り: 本体のパッチ口がありません');return}
const d=F.data;
P.addZone(d.field);
P.addMissions(d.missions);
P.addGates(d.gates,d.trail);
P.addMaterials(d.materials);
P.addEnemyHp(d.enemyHp);
P.setBoss(2,d.boss);
P.enableFieldGates();
console.log('宵祭りの里を組み込みました');
})();
