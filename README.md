# ORIGAMI Games

[PCで再開する作業チェックリスト｜クラウドセーブとデータ移行](docs/cloud-save-handoff.md)

ブラウザで遊べる紙細工風ゲーム 3 作品。サーバー処理なしの静的サイトです。

| 作品 | 入口 | 備考 |
|---|---|---|
| 折り紙の街 | `origami-town/index.html` | HTML / CSS / 18個のJS(`js/`)/ 画像(`assets/`, `art/`)に分割済み |
| 山手線エレベーターめぐり | `elevator-game/index.html` | HTML / CSS / 13個のJS(`js/`)/ 画像(`assets/`, `art/`)に分割済み |
| 紙の魔法少女たち | `paper-girls/index.html` | JS/CSS/画像に分割済み。練習場 `training.html`、モーション試作 `motion.html` |

トップページは `index.html`。画像は各ゲームのフォルダ内(`assets/`、`art/`)にあります。

## 公開
GitHub Pages(Settings → Pages → Branch: `main` / `/ (root)`)。
公開URL: https://yudaihyon-lab.github.io/waka-games/

## ローカルで動かす
```
python -m http.server 8000
# → http://localhost:8000
```

## 今後の整理メモ
- [x] 折り紙の街・エレベーターを HTML / CSS / JS / 画像に分割(第1段階: コードは無変更)
- [x] `game.js` を機能ごとのファイルに分割(第2段階: コードは無変更)
- [x] 第3作のタイトル画面が幅1000px前後で「ち」だけ改行される(修正済み)
- [ ] 作品ごとのフォルダ構成の統一

バックアップ時のメモは `docs/backup-note-2026-12-20.txt`。

## 開発メモ(第1作・第2作のJS)
- `js/*.js` は **普通のスクリプトを順に読み込む形**です。変数・関数は全ファイルで共有されます(グローバル)。
- **読み込み順が大事**です。`index.html` の `<script>` の並び順を変えないでください。
- ファイルの中身は、元の1ファイルを機能の区切りで切っただけです(`// ====== 〇〇 ======` の見出し単位)。
- 新しい変数や関数を足すときは、既存の名前と重ならないように注意します。
