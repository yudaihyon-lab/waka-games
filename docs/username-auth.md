# ORIGAMI Games メールなし登録の導入メモ

作業ブランチは username-login。認証サーバーを準備してから画面を公開する。

1. Supabase の検証環境で supabase/migrations/202608140001_origami_accounts.sql を適用する。既存のメール確認は有効のままにする。
2. origami-account を Edge Functions にデプロイする。登録・ログイン前の処理なのでこの関数だけ verify_jwt を false にする。管理キーは関数の環境変数でのみ使用する。サーバー側で転送元IPの取り扱いとレート制限を確認する。
3. Auth の許可リダイレクト先に https://yudaihyon-lab.github.io/waka-games/ と https://yudaihyon-lab.github.io/waka-games/recover.html を設定する。確認メール、復旧メールの配信も検証する。
4. テスト用のアカウントでメールなし登録、名前重複、任意メールの確認、旧メールログイン、使い捨てコードでの復旧と再利用拒否、メール復旧を確認する。未認証・一般ユーザーからテーブルと制限関数に直接アクセスできないことも確認する。
5. 本番のサーバー設定を反映し、画面を main に統合する。既存の端末セーブは自動で紐づけない。移行手順は [クラウドセーブ引き継ぎ](cloud-save-handoff.md) を参照。

メールなしの場合は Supabase Auth 内部でランダムな予約ドメインの識別子を使う。復旧コードは本人が保管する。メールもコードもない場合は本人確認による復旧ができない。登録や復旧の応答が届かなかった場合の再発行手順は本番前に検討する。
