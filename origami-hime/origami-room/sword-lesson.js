'use strict';
// Each blocking cue waits for input, elapsed time, or successful gameplay.
function swordLesson(hasCrane){return [
 {say:'兵士長',text:'こんな夜更けに、どこへ行くんですか？'},
 {say:'アッシュ',text:'……ちょっと、月まで。'},
 {say:'兵士長',text:'……陛下と、姫さま方のためですか。'},
 {say:'アッシュ',text:'うん。月が欠けるたびに、みんな倒れた。\n私だけ、まだ動けるの。'},
 {say:'兵士長',text:'……袋から、耳がのぞいていますよ。'},
 {say:'アッシュ',text:'紙のうさぎ。城下の子と約束したんだ。\n月のうさぎに、友だちを届けるって。'},
 ...(hasCrane?[
  {say:'兵士長',text:'胸の鶴も、お供ですか。\n陛下が、いつも机に飾っておられた。'},
  {say:'アッシュ',text:'……あの手紙、読んでくれたのかな。'},
  {say:'兵士長',text:'何度も。折り直すたびに、片方の羽が\nくしゃくしゃになるほどに。'},
  {say:'アッシュ',text:'……そっか。何度も。'}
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
