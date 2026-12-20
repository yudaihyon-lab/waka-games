# WAKA ゲーム工房

ブラウザで遊べる紙細工風ゲーム 3 作品。サーバー処理なしの静的サイトです。

| 作品 | 入口 | 備考 |
|---|---|---|
| 折り紙の街 | `origami-town.html` | 単一HTML(画像埋め込み・約7MB) |
| 山手線エレベーターめぐり | `elevator-game.html` | 単一HTML(約1MB) |
| 紙の魔法少女たち | `paper-girls/index.html` | JS/CSS/画像に分割済み。練習場 `training.html`、モーション試作 `motion.html` |

トップページは `index.html`。画像素材は `art/` と `paper-girls/assets/`。

## 公開
GitHub Pages(Settings → Pages → Branch: `main` / `/ (root)`)。
公開URL: https://yudaihyon-lab.github.io/waka-games/

## ローカルで動かす
```
python -m http.server 8000
# → http://localhost:8000
```

## 今後の整理メモ
- [ ] 折り紙の街・エレベーターを HTML / JS / 画像に分割
- [x] 第3作のタイトル画面が幅1000px前後で「ち」だけ改行される(修正済み)
- [ ] 作品ごとのフォルダ構成の統一

バックアップ時のメモは `docs/backup-note-2026-12-20.txt`。
