# プロフィールメーカー

名前・アイコン・色・好きなもの・一言を選んで、自分のプロフィールカードを作れるミニゲームです。
「みんなに見せる」ボタンで保存すると、下の「みんなのプロフィール」一覧に表示されます。

- スマホ優先、外部ライブラリなし（HTML / CSS / JavaScript のみ）
- Supabase を設定すると、みんなのプロフィールを共有できます
- 未設定の場合は、この端末の localStorage にだけ保存される「お試しモード」で動きます

## ファイル

| ファイル | 内容 |
|---|---|
| `index.html` | 画面 |
| `style.css` | 紙細工風の見た目 |
| `app.js` | 選択・プレビュー・保存・一覧表示の処理 |
| `config.js` | Supabase の接続設定（ここを編集します） |
| `../supabase/schema.sql` | Supabase に作るテーブルの SQL |

## ローカルで試す

リポジトリのルート（またはこのフォルダの1つ上）で静的サーバーを立てます。

```bash
python3 -m http.server 8000
# → http://localhost:8000/profile-maker/
```

`index.html` を直接開いてもお試しモードでは動きますが、サーバー経由がおすすめです。

## Supabase の設定（みんなで共有するために必要）

### 1. アカウントとプロジェクトを作る

1. [supabase.com](https://supabase.com) でアカウントを作る（GitHub アカウントで登録できます）
2. 「New project」でプロジェクトを作成する
   - Name: 好きな名前（例：`waka-games`）
   - Database Password: 強いパスワードを設定して、どこかに控えておく
   - Region: `Northeast Asia (Tokyo)` がおすすめ
3. プロジェクトの準備が終わるまで1〜2分待つ

### 2. テーブルを作る

1. 左メニューの **SQL Editor** を開く
2. `../supabase/schema.sql` の中身を全部貼って **Run** を押す
3. 左メニューの **Table Editor** に `profiles` テーブルができていればOK

この SQL では、ログインしていない訪問者（anon）に **読む（select）と追加（insert）だけ** を許可し、
書き換え・削除はできないようにしています（Row Level Security）。

### 3. 接続情報を config.js に書く

1. 左メニューの **Project Settings → API** を開く
2. 次の2つをコピーする
   - **Project URL**（`https://xxxx.supabase.co` の形）
   - **anon public** キー（`eyJ...` で始まる長い文字列）
3. `config.js` に貼る

```js
window.PROFILE_MAKER_CONFIG = {
  supabaseUrl: "https://xxxx.supabase.co",
  supabaseAnonKey: "eyJ...."
};
```

> ⚠️ **service_role** キーは秘密のキーなので、絶対に `config.js` や GitHub に書かないでください。
> anon キーは公開してよいキーで、アクセス制御は上の RLS ポリシーで行います。

### 4. 動作確認

ページを開いてプロフィールを保存し、一覧に表示されること、
Supabase の Table Editor の `profiles` に行が増えることを確認してください。

## waka-games へ公開する手順

1. この `profile-maker/` フォルダを、`yudaihyon-lab/waka-games` リポジトリのルートにコピーする
   （`supabase/schema.sql` は公開に不要なので、リポジトリに入れなくて大丈夫です）
2. 上の Supabase 設定をして、`profile-maker/config.js` に値を入れる
3. トップページ `index.html` のゲーム一覧にカードを追加する（例）：

```html
<a class="game" href="profile-maker/index.html">
  <div class="image"><img src="profile-maker-preview.webp" alt="プロフィールカードを作る画面"></div>
  <div class="details">
    <h2>プロフィールメーカー</h2>
    <p>名前・アイコン・色を選んで、自分のプロフィールカードを作ってみんなに見せよう。</p>
    <span class="play">プレイする</span>
  </div>
</a>
```

4. コミットして `main` ブランチに push すると、GitHub Pages に反映されます
   - 公開URL: `https://yudaihyon-lab.github.io/waka-games/profile-maker/`

## 注意点

- 誰でも投稿できるので、いたずら投稿の可能性があります。文字数制限と RLS で被害は抑えていますが、
  変な投稿があったら Supabase の Table Editor から手動で削除してください。
- 名前・一言などの入力は、表示時に HTML として解釈されないよう対策済みです（XSS対策）。
- 無料プランの Supabase プロジェクトは、しばらく使わないと一時停止することがあります。
  その場合はダッシュボードから再開（Restore）してください。
