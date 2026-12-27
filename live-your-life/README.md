# LIVE YOUR LIFE Ⅰ ― 始まりの詩 ―

第1作の制作資料と動作試作。物語はリポジトリ直下の [FORCE決定稿](../LIVE_YOUR_LIFE_I_始まりの詩_FORCE決定稿.docx) を参照。『RE:CORD』は第2作。

## 再開地点

[サイハの横向き試作](tests/saiha/index.html) で待機、歩行、走行、左右反転、ボーン表示、一時停止を切り替えられる。ZIP版は展開後に preview/Saiha.html を単体で開ける。preview/Saiha-walk-run.mp4 は調整前の比較用。

- 今のボーン方式を継続。次は頭身、腕の振り、腰の高さ、膝と足裏の接地を調整する。装備の見た目で変更するのは剣のみ。剣の取り付けと8方向は未実装。
- 移動速度と歩行周期は [AshWalk](../origami-hime/paper-girls/ash-walk.js)、関節計算とパーツ描画は [PaperBones](../origami-hime/paper-girls/bones.js) を直接参照する。試作固有のポーズと描画は tests/saiha/ に置く。ZIPには動作に必要な両ファイルを同じ階層構成で収録。
- [受領メモ](design/characters/受領メモ.md) に全8点の特徴を記録。透過資料はサイハ v02、ロジ、ズフル。サイハ v01 は旧案。立ち絵とドットのパーツは再生成版で、チャットの原画は未収録。
