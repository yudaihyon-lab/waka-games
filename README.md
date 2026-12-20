# WAKA ゲーム工房

ブラウザで遊べる紙細工風ゲーム 3 作品。サーバー処理なしの静的サイトです。

| 作品 | 入口 | 備考 |
|---|---|---|
| 折り紙の街 | `origami-town/index.html` | HTML / CSS / JS / 画像に分割済み(`style.css`, `game.js`, `assets/`, `art/`) |
| 山手線エレベーターめぐり | `elevator-game/index.html` | HTML / CSS / JS / 画像に分割済み(`style.css`, `game.js`, `assets/`, `art/`) |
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
- [ ] `game.js`(第1作 約5,700行・第2作 約3,800行)を機能ごとのファイルに分ける(第2段階)
- [x] 第3作のタイトル画面が幅1000px前後で「ち」だけ改行される(修正済み)
- [ ] 作品ごとのフォルダ構成の統一

バックアップ時のメモは `docs/backup-note-2026-12-20.txt`。
