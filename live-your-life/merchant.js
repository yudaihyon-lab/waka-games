// SCENE 07. The greeting above the merchant replaces the first half-line.
function merchantDialogue(merchant, player) {
  const lines=[
    [merchant,'どこから来た？'],
    [player,'……洞窟'],
    [merchant,'洞窟？'],
    [merchant,'どこの？'],
    [player,'分からない'],
    [merchant,'名前は？'],
    [player,'…………'],
    [player,'それも、分からない'],
    [merchant,'……大丈夫か？'],
    [player,'たぶん']
  ]
  let index=-1
  return {
    get active(){return index>=0},
    get current(){return lines[index]},
    next(){if(++index===lines.length)index=-1}
  }
}
