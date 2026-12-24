'use strict';
// Each blocking cue waits for input, elapsed time, or successful gameplay.
function swordLesson(hasCrane){return [
 {say:'兵士長',text:'こんな夜更けに、どこへ行くんですか？'},
 {say:'アッシュ',text:'……ちょっと、月まで。'},
 {say:'兵士長',text:'……その耳、袋からはみ出していますよ。'},
 {say:'アッシュ',text:'あっ、折れちゃう！　……月のうさぎにね、\n友だちを届けるって、あの子と約束したの。'},
 ...(hasCrane?[
  {say:'兵士長',text:'胸の鶴も、お供ですか。\nあのとき、広間で私の靴まで滑ってきた。'},
  {say:'アッシュ',text:'……あれ、拾ってくれたの、兵士長だったの？'},
  {say:'兵士長',text:'ええ。片方の羽を踏んでしまって。\nずっと、謝りそびれておりました。'},
  {say:'アッシュ',text:'ふふっ。そこ、最初からくしゃくしゃだよ。'}
 ]:[]),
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
 {say:'兵士長',text:'上出来です。……姫さま、もう一つだけ。'},
 {say:'アッシュ',text:'まだ斬るの？'},
 {say:'兵士長',text:'いえ。怖くなったら、途中で帰ってきていい。\nここの灯りは、朝までつけておきます。'},
 {say:'アッシュ',text:'うん。帰ったら、月の話をするね！'},
 {finish:true}
]}
class SceneScript{
 constructor(lines,enter){this.lines=lines;this.enter=enter;this.index=-1;this.next()}
 next(){this.age=0;this.cue=this.lines[++this.index];this.enter(this.cue)}
 update(dt){this.age+=dt;if(this.cue.seconds&&this.age>=this.cue.seconds)this.next()}
}
