# おりがみ姫 テスト版

通常の城から始まります。セーブは各アプリ・ブラウザの保存領域に残ります。Web版や別端末からの自動移行はありません。削除やデータ消去で進行が失われることがあります。通信機能の利用にはネット接続が必要です。

## 起動

- Android 8以降。WebViewを更新してから OrigamiHime-test.apk を開きます。配布元を確認できる場合のみ、必要に応じて開いたアプリにインストールを許可し、完了後に許可を戻します。横画面で起動します。
- Windows 10/11 x64。OrigamiHime-Windows-x64.zip をすべて展開し、OrigamiHime フォルダの OrigamiHime.exe を起動します。F11で全画面を切り替えます。未署名のため警告が出る場合があります。
- iPhone。OrigamiHime-PWA.zip を展開し、フォルダ構成を維持して専用のHTTPSディレクトリに配置します。ディレクトリの既定ページは index.html に設定し、sw.js をJavaScriptとして配信します。Safariで開き、共有からホーム画面に追加。追加したアイコンから初回はオンラインで起動し、「オフラインで遊べます」の表示を待ちます。端末の空き容量等でキャッシュが消えた場合は再接続してください。ZIP単体のインストールはできません。

## 再ビルド

LinuxでPython 3、ImageMagick（convert）、curl、zip、unzip、JDK 17、Android SDK（platforms;android-35 と build-tools;35.0.0、ANDROID_HOME 設定済み）を用意。リポジトリ直下で実行します。

```sh
python3 packaging/prepare.py
bash packaging/android/build.sh
bash packaging/windows/build.sh
```

出力は packaging/out/。元のゲームは変更しません。Windows向けのElectronは固定版を取得しSHA-256を照合します。オフライン再ビルド時は ELECTRON_ZIP に取得済みZIPの絶対パスを指定します。PWAの確認は Chromium（/usr/bin/chromium）と Python Playwright を用意して python3 packaging/smoke.py を実行します。

Androidはテスト署名です。既定では毎回一時鍵を作ります。継続テストでは初回から DEBUG_KEYSTORE にリポジトリ外の同一ファイルの絶対パスを指定してください。署名が違うと上書き更新できず、アンインストールするとセーブも消えます。テスト鍵は本番に使わず、配布物にも含めません。

GitHub Actions は手動起動のみです。将来ワークフローを既定ブランチに反映して実行すると、公開リポジトリではログインした利用者が成果物を取得できます。保持期間は7日間で、サイトやストアへの公開処理はありません。
