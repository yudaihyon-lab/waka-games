'use strict';
// Each blocking cue waits for input, elapsed time, or successful gameplay.
function swordLesson(hasCrane){return [
 {say:'兵士長',text:'姫さま。こんな夜更けに、どちらへ？'},
 {say:'アッシュ',text:'……月まで。'},
 {say:'兵士長',text:'月へ……。\nまずはお部屋へ。夜が明けたら、私が――'},
 {say:'アッシュ',text:'朝まで、待ってくれるかな。'},
 {say:'兵士長',text:'……何がです？'},
 {say:'アッシュ',text:'お月さま。\nさっきより、また細くなってる。'},
 {say:'アッシュ',text:'お父さまも、姉さまたちも、\n何度呼んでも、返事してくれないの。'},
 {say:'アッシュ',text:'月が全部消えちゃったら、みんな……。'},
 {say:'兵士長',text:'……姫さま。'},
 {say:'アッシュ',text:'私、いつも誰かの言葉を届けてるでしょ。\n今度は、私の言葉を届けに行く。'},
 {say:'アッシュ',text:'お月さまに、お父さまと姉さまたちを\n助けてくださいって。'},
 ...(hasCrane?[
  {say:'兵士長',text:'胸の鶴も、お供ですか。\n陛下が、いつも机に飾っておられた。'},
  {say:'アッシュ',text:'……あの手紙、読んでくれたのかな。'},
  {say:'兵士長',text:'何度も。折り直すたびに、片方の羽が\nくしゃくしゃになるほどに。'},
  {say:'アッシュ',text:'……そっか。何度も。'}
 ]:[]),
 {say:'兵士長',text:'……では、私もお供を。'},
 {say:'アッシュ',text:'兵士長には、ここにいてほしいの。\nお父さまたちを、お願い。'},
 {say:'兵士長',text:'……承知しました。\n陛下も、姫さま方も、私がお守りします。'},
 {say:'兵士長',text:'ところで……そちらのお供は、\n袋の中で苦しくありませんか？'},
 {say:'アッシュ',text:'えっ。……耳、出てる？'},
 {say:'兵士長',text:'ええ。片方だけ。'},
 {say:'アッシュ',text:'紙のうさぎ。城下の子と約束したんだ。\n月のうさぎに、友だちを届けるって。'},
 {pose:'smile',seconds:.9},
 {pose:'stand',seconds:.58},
 {say:'兵士長',text:'では、お二人にひとつ、お願いが。'},
 {say:'アッシュ',text:'なあに？'},
 {say:'兵士長',text:'そろって、無事にお帰りください。'},
 {say:'兵士長',text:'城の外には魔物がいます。\n私の代わりに、これを。'},
 {say:'兵士長',text:'私が初めて握った剣です。'},
 {give:'木の剣'},
 {say:'アッシュ',text:'木の剣……。ここ、指の形にへこんでる。'},
 {say:'兵士長',text:'何度も素振りをしましたからね。\nさあ、あの人形を相手に、ひとつだけ稽古を。'},
 {practice:1,task:'人形に近づいて、剣を当てよう'},
 {say:'兵士長',text:'いい踏み込みです。\n姫さま、今の剣先で、字は書けますか？'},
 {say:'アッシュ',text:'字？　……書くのは、得意だよ。'},
 {say:'兵士長',text:'では、私の真似をしてください。'},
 {say:'兵士長',text:'横へ、返して、最後にはねる。\n一筆で「乙」と。'},
 {demo:true},
 {say:'兵士長',text:'これが、乙斬りです。'},
 {say:'アッシュ',text:'これは……'},
 {say:'兵士長',text:'あなたのような、心の強い乙女に\nぴったりの剣技です。'},
 {say:'兵士長',text:'書くのは、覚えるときだけです。\nさあ、姫さまも「乙」を。'},
 {say:'兵士長',text:'左上の金の点から、一筆で。\n最後のはねまで、指を離さずに。'},
 {practice:2,task:'「乙」を一筆で書く'},
 {say:'アッシュ',text:'……書いたとおりに、斬れた！'},
 {say:'兵士長',text:'お見事！　覚えた技は、手帳で三つまで\n選んでおけますよ。'},
 {say:'兵士長',text:'乙斬りはインクを１０使います。\n普通に斬って当てれば、１０戻りますよ。'},
 {say:'兵士長',text:'……姫さま、もう一つだけ。'},
 {say:'アッシュ',text:'まだ斬るの？'},
 {say:'兵士長',text:'いえ。……ここの灯りは、\nお帰りになるまで、つけておきます。'},
 {say:'アッシュ',text:'……うん。\n行ってきます、兵士長。'},
 {say:'兵士長',text:'行ってらっしゃいませ。\nアッシュ姫。'},
 {finish:true}
]}
class SceneScript{
 constructor(lines,enter){this.lines=lines;this.enter=enter;this.index=-1;this.next()}
 next(){this.age=0;this.cue=this.lines[++this.index];this.enter(this.cue)}
 update(dt){this.age+=dt;if(this.cue.seconds&&this.age>=this.cue.seconds)this.next()}
}
