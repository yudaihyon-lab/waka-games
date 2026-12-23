'use strict';
// Each blocking cue waits for input, elapsed time, or successful gameplay.
const swordLesson=[
 {say:'兵士長',text:'こんな夜更けに、どこへ行くんですか？'},
 {say:'アッシュ',text:'……ちょっと、月まで。'},
 {say:'兵士長',text:'月、ですか。'},
 {pose:'smile',seconds:.9},
 {pose:'stand',seconds:.58},
 {say:'兵士長',text:'では、ずいぶん長い旅になりますね。'},
 {say:'アッシュ',text:'……連れ戻さないの？'},
 {say:'兵士長',text:'城の外には、魔物がたくさんいます。\n私がそばにいられない時も、身を守れるように。'},
 {say:'兵士長',text:'これを。私が初めて握った剣です。'},
 {give:'木の剣'},
 {say:'アッシュ',text:'木の剣……。ここ、指の形にへこんでる。'},
 {say:'兵士長',text:'何度も素振りをしましたからね。\nさあ、あの人形を相手に、ひとつだけ稽古を。'},
 {practice:1,task:'人形に近づいて、剣を当てよう'},
 {say:'兵士長',text:'いい踏み込みです。もう一度。\n今度は、当てたらすぐに離れて。'},
 {practice:2,task:'もう一度斬って、左へ離れよう'},
 {say:'兵士長',text:'上出来です。……どうか、ご無事で。'},
 {say:'アッシュ',text:'うん。帰ったら、月の話をするね！'},
 {finish:true}
];
class SceneScript{
 constructor(lines,enter){this.lines=lines;this.enter=enter;this.index=-1;this.next()}
 next(){this.age=0;this.cue=this.lines[++this.index];this.enter(this.cue)}
 update(dt){this.age+=dt;if(this.cue.seconds&&this.age>=this.cue.seconds)this.next()}
}
