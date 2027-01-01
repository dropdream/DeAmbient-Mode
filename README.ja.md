# DeAmbient Mode

**Samsungが提供を終了したアンビエントモードに代わる、The Frameをはじめとする Tizen TV 向けのオープンソースアプリです。**

[English](README.md#english) · [Español](README.md#español) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md)

*この翻訳はClaudeによるもので、ネイティブスピーカーによる確認を待っています。修正はプルリクエストまたはIssueでお寄せください。*

![Version](https://img.shields.io/badge/version-1.12.0-blue) ![Tizen](https://img.shields.io/badge/Tizen-5.5%20%7C%206.5-1428a0) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

![Samsung The Frame で動作する DeAmbient Mode](docs/screenshots/home.jpg)

| | |
|---|---|
| ![壁面ギャラリー：自分の写真を白いマットで額装](docs/screenshots/frames-gallery.jpg) | ![クリーム色のマットで額装した作品1点](docs/screenshots/frames-single.jpg) |
| ![漆喰の壁の額装モード：片側に時計と天気、反対側にマイチーム](docs/screenshots/frames-wall.jpg) | ![◀パネル：ライブプレビューで壁を選択](docs/screenshots/panel-wall.jpg) |
| ![自分の動画を黒いマットで額装](docs/screenshots/frames-video.jpg) | ![アートギャラリー：National Gallery of Art](docs/screenshots/gallery-art.jpg) |
| ![宇宙ギャラリー：NASA](docs/screenshots/gallery-space.jpg) | ![白磁の時計](docs/screenshots/clock-porcelain.jpg) |
| ![予報の時計](docs/screenshots/clock-forecast.jpg) | ![リングの時計](docs/screenshots/clock-ring.jpg) |
| ![ソフト（暗）の時計](docs/screenshots/clock-soft-dark.jpg) | ![クロノグラフの時計](docs/screenshots/clock-chronograph.jpg) |
| ![サイドメニュー](docs/screenshots/menu.jpg) | ![グループ分けされたシーン：風景、動く背景、アート、宇宙、マイシーン](docs/screenshots/menu-ambiences.jpg) |
| ![3日間の予報つき天気カード](docs/screenshots/weather-card.jpg) | ![5日間の予報つき天気バー](docs/screenshots/weather-bar.jpg) |
| ![5日間の予報つき天気（縦並び）](docs/screenshots/weather-column.jpg) | ![ライブプレビューつきの天気レイアウトメニュー](docs/screenshots/menu-weather-layout.jpg) |
| ![アートのグループ](docs/screenshots/menu-art.jpg) | ![シーンの作成：USBメモリから写真と動画を選択](docs/screenshots/menu-create.jpg) |
| ![シーンの作成：全画面、額装、壁面ギャラリー](docs/screenshots/menu-frame-style.jpg) | ![ライブプレビューつきの時計スタイルメニュー](docs/screenshots/menu-clock-styles.jpg) |
| ![音楽メニュー：ラジオ局の検索](docs/screenshots/menu-music.jpg) | ![減光メニュー：夜間の時間帯と明るさ、リモコン無操作時の減光](docs/screenshots/menu-dimming.jpg) |
| ![言語メニュー：8つの言語をそれぞれの言語で表示](docs/screenshots/menu-language.jpg) | ![サムネイルつきのシーン一覧。カーソルを動かすと背景をプレビュー](docs/screenshots/menu-ambience-thumbs.jpg) |
| ![アートギャラリー用の◀パネル：額装、マット、壁、フレーム、間隔、作品情報](docs/screenshots/panel-art.jpg) | ![◀パネル：ライブプレビューでフレームを選択](docs/screenshots/panel-frame.jpg) |
| ![自分の写真用の◀パネル：マット、壁、フレーム、順序、間隔](docs/screenshots/panel-photos.jpg) | ![このアプリについて：バージョン、クレジット、新バージョンのお知らせ](docs/screenshots/menu-about.jpg) |
| ![マイチームのメニュー：最大3チーム](docs/screenshots/menu-teams.jpg) | ![コンテンツをダウンロード：インデックスのコレクション一覧](docs/screenshots/menu-download.jpg) |

---

DeAmbient Mode は、テレビの通常のアプリ（アートモードは使いません）で、画面を落ち着いたアンビエントディスプレイに変えます。ループ再生される自然の動画に、時計、日付、天気、そしてお好みでBGMを表示できます。操作はすべてテレビのリモコンで行います。

**現在のバージョン：1.12.0** · Samsung The Frame 43インチ（QN43LS03TA、2020年モデル、Tizen 5.5）で動作を確認しています。

### 1.12.0の新機能

- **The Frameのような額装モード**：作品が背景になり、位置が動かなくなりました。時計、天気、マイチーム、作品クレジットは手前に表示され、作品の形に応じて左右または下の帯に並びます。文字色はマットに合わせて変わります。非表示にしてもメニューを開いても、作品は動きません。これまでの額装シーンもこのスタイルになります。
- **壁**：◀パネルの*壁*で、額を漆喰、コンクリート、塗装レンガ、木目、リネン、壁紙、無地ダークの壁に掛けられます（*なし*ではマットが画面全体になります）。壁面ギャラリーでも使えます。
- **OKですべて非表示**：どのモードでもウィジェットとクレジットを隠します。リモコンを10分間操作しないと自動でも隠れます（*時計と天気 → 操作がないときに隠す*：5〜60分またはオフ）。どのキーでも元に戻ります。
- **写真や動画の上でも読みやすく**：ウィジェットは半透明の暗いカードの上に表示されます。
- **新しいサイドメニュー**：浮かぶカード、選択中の行は明るいハイライト、◀パネルの上部には作品名と作者を表示します。

### 1.11.0の新機能

- **コレクションのインデックス**：多くのコレクションを持つサイトは*インデックス*を公開できます（形式は [docs/coleccion.md](docs/coleccion.md)）。**シーン → コンテンツをダウンロード**でそのアドレスを入力すると、TVにコレクションの一覧（名前、作品数、横向き／縦向き）が表示され、選ぶと読み込まれます。現在、Wallsideのインデックス（パブリックドメインの美術館作品28コレクション）で動作します。
- **オンラインコレクション用のローテーションキャッシュ**：コレクション全体（約24 MB）を保存する代わりに、毎日入れ替わる12点（6・12・24点から選択）だけを保存します。新しい作品が古い作品と入れ替わり、お気に入り、アルバムの作品、表示中の作品は削除されません。12点で約8 MB、TVが空けておく50 MBには手を付けず、ネットワークがなくても目に見える変化はありません（保存済みの作品は残ります）。アドレスのオプション：*今すぐ更新*、*保存する作品数*、*ローテーションを止める*。◀パネルでは、作品が入れ替わることが表示され、残す（★）こともできます。コレクション全体を保存済みの場合、ローテーションキャッシュを選ぶと確認が表示され、削除される作品数が示されます。
- **長いタイトル**：タイトルは120文字まで（以前は80文字で切れていました）。画面では「…」で省略されます。*マイフォト*は、全画面のスライドショーを再起動せずに更新を受け取ります（額装とギャラリーは更新後に1回だけ組み直されます）。

### 1.10.0の新機能

- **コンテンツをダウンロード**：**シーン → コンテンツをダウンロード**でWebアドレスを入力すると（画面のキーボード、またはUSB/Bluetoothキーボードを使用）、テレビが写真（JPG、PNG、WebP）、アニメーション（アニメーションWebPまたは[Lottie](https://lottiefiles.com)）、MP4動画（H.264）、または**コレクション**一式（小さなJSONファイル。[docs/coleccion.md](docs/coleccion.md)を参照）をダウンロードします。おすすめの入手先はGitHub/jsDelivr、Internet Archive、Cloudflare R2ですが、直接の`https`リンクであればどれでも使えます。Google DriveとDropboxの共有リンクはアプリが変換します（Driveは大きなファイルでは失敗します）。
- **安全で、いつでもキャンセルできます**：ファイルごとと全体の進行バー、*キャンセル*。保存する前にファイルの実際の中身を確認します。HTMLやコードは保存せず、サイズ、テレビの空き容量（足りない場合は開始しません）、そしてテレビで動画を再生できるかを調べます。入力したアドレスは記憶され、ダウンロードしたものはすべてメニューから削除できます。
- **それぞれ適切な場所へ**：写真は*アート → マイ写真*、アニメーションは*動く背景*、動画は*シーン → マイ動画*に入り、作者とライセンスが画面に表示されます。
- **お気に入りの写真とアルバム**：*マイシーン → 写真の管理*でお気に入りを選び、USBメモリの写真とダウンロードした写真をまとめた**アルバム**を作成できます（USBメモリの写真は、メモリを挿している間だけ表示されます）。アルバムはほかのシーンと同じように使えます。全画面、額装、壁面ギャラリー、ランダム表示、切り替え間隔、そして◀パネルに対応しています。
- **マイチーム**：*メニュー → マイチーム*で最大3チーム（サッカー、NBA、NFL、MLB、NHL）を選ぶと、次の試合（エンブレム、対戦相手、大会、テレビのタイムゾーンでの日時）、試合中のライブスコア、試合後の最終結果を表示するカードが画面に出ます。データはESPNから取得します（非公式の公開API、APIキー不要。予告なく変わることがあり、取得に失敗するとカードは非表示になります）。
- **ダウンロードした写真が軽くなりました**：ダウンロードした写真は画面サイズに縮小して保存されます（数MBの美術館の作品が数百KBほどになり、見た目の劣化はありません）。コレクションの作品は、クレジットに所蔵先が表示されます（*作者 · 所蔵 · 出典 経由*、例：*Rembrandt · Rijksmuseum · Wallside 経由*）。
- **◀パネルを開いても、一部のテレビで画像が縮小されなくなりました**（@rabyさん、[#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)、ありがとうございます）。`tools/check-width.js` で確認できます（[#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)）。

### 1.9.0の新機能

- **◀で右側にパネルを開きます**。表示中の内容に合わせて、マットの色と幅、フレーム、表示方法、写真の順序と切り替え間隔、作品情報を、ライブプレビューを見ながら設定できます（戻るで取り消し、OKで保存）。アートギャラリーも、ギャラリーごとにマット付きの**額装**で表示できるようになりました。
- **8言語に対応**（es、enに加えて it、fr、de、ja、ko、zh）。アプリはテレビの言語で起動します。
- **より落ち着いたメニュー**：シーンにサムネイルと背景プレビューを追加し、表示が途切れないようにして、セーフマージンを確保しました。*このアプリについて*ではクレジットも確認できます。
- **自分の写真**：ランダム表示と切り替え間隔（15秒〜30分）。**お気に入りのラジオ局**。夜間の明るさのメッセージをわかりやすくしました。
- **新バージョンのお知らせ**（1日1回。何もダウンロードしません）。1.8.2からの変更として、音楽を再生しても動画の背景が止まらなくなり、Samsungのスクリーンセーバーも表示されなくなりました。

### 機能

- **8言語**：Español、English、Italiano、Français、Deutsch、日本語、한국어、简体中文。アプリはテレビの言語で起動し（これ以外の言語の場合は英語）、メニューから変更できます。日本語・韓国語・中国語はテレビ内蔵のフォントを使用します。テレビに該当フォントがない場合は、その言語は一覧に表示されません。
  イタリア語の翻訳は [konqueror81](https://github.com/konqueror81) によるものです。フランス語、ドイツ語、日本語、韓国語、中国語はClaudeが翻訳したもので、**ネイティブスピーカーによる校正が必要です**。いずれかの言語を話せて不自然な点に気づいた場合は、`ambiente/js/i18n.js` についてIssueまたはプルリクエストをお寄せください。
- **シーン**：ループ再生される16本の動画（自然：ジャングルの滝、霧の滝、アイスランド、雲霧の森、霞む木々、穏やかな海、曇り空、禅の夕暮れ、銀河、星屑。動く背景：六角形のボケ、ボケの光、金色のボケ、粒子の波、彩りの流れ。そしてクリスマス）。それぞれ画面にクレジットを表示します。ほかに、アニメーションの背景*オーロラ*と、黒い画面の*ミニマル*があります。
  動画はアプリには含まれていません。テレビが初めてオンラインになったときにダウンロードし（それまではストリーミングで再生します）、パッケージは約1 MBと小さく、古いテレビにも収まります。シーンの一覧はこのリポジトリから更新されるため、再インストールしなくても新しいシーンが追加されます。
  空き容量の少ないテレビでは、メニューの**シーン → 動画をテレビに保存**をオフにしてください。動画は常にストリーミングで再生され、保存済みのコピー（約170 MB）は削除されます。
- **アートと宇宙のギャラリー**（APIキー不要、パブリックドメイン）：作品全体をぼかした背景の上に表示し、タイトル、作者、制作年、出典を画面に表示します。
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html)（ワシントン）：風景画、印象派、海と川、静物と花、都市と建築。
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access)：北斎の木版画、注目の絵画。
  - [NASA Image Library](https://images.nasa.gov)：星雲、銀河、宇宙から見た地球。
  - ◀を押すと、各作品を**全体**（ぼかした背景の上）または、マット付きの**額装**（マットの色・幅とフレームは好みで選べます）で表示でき、タイトル、作者、制作年、出典、ライセンスも大きな文字で確認できます。
- **自分の写真と動画**：USBメモリ内の任意のフォルダからシーンを作成できます。表示する写真と動画、表示方法を選べます。
  - *全画面*：スライドショー（写真はゆっくりズームして1分ごとに切り替え、動画は最後まで再生）。
  - *額装*：作品を1点ずつ中央に固定して背景として表示します。マットは6色、壁とフレームも選べます。ウィジェットは手前に表示されます。
  - *壁面ギャラリー*：額装した作品を最大3点並べ、1点ずつ切り替え（動画は同時に最大1本しか再生しないので、処理の遅いテレビでも滑らかに動きます）。
  *壁面ギャラリー*の額は画面の空いている場所に配置され、時計とは重なりません。表示方法、マット、**順序**（順番どおりまたはランダム：アプリの起動時と、一巡するたびにシャッフルします）、**切り替え間隔**（15秒、30秒、1、2、5、10、30分。動画は最後まで再生）は、あとから*シーン → マイシーン → シーンを作成 → 作成したシーン*で変更できます。
- **コンテンツをダウンロード**（**シーン → コンテンツをダウンロード**）：写真（JPG、PNG、WebP）、アニメーションWebP、[Lottie](https://lottiefiles.com)アニメーション（Canvasレンダラー。外部画像は不要）、MP4動画（H.264、最大1920×1080）、コレクション（`docs/coleccion.md`）を、直接の`https`リンクから取得します。進行バーと*キャンセル*つき。Google DriveとDropboxの共有リンクを変換し、入力したアドレスを記憶し、実際のファイル形式、サイズ、空き容量、テレビで動画を再生できるかを確認して、コードは決して保存しません。写真は*アート → マイ写真*、アニメーションは*動く背景*、動画は*マイ動画*に入り、作者とライセンスが画面に表示されます。削除は*コンテンツをダウンロード → ダウンロード済み*から行います。
- **お気に入りの写真とアルバム**：*マイシーン → 写真の管理*には、ダウンロードした写真とUSBメモリの写真が一覧表示されます。OKでお気に入りを切り替え、▶でオプションを開きます。*アルバムを作成*は両方をまとめ（お気に入りのみ、またはすべて）、ほかのシーンと同じように表示します。
- **マイチーム**（*メニュー → マイチーム*）：最大3チーム（サッカー、NBA、NFL、MLB、NHL）の次の試合を表示するカード。エンブレム、対戦相手、大会、テレビのタイムゾーンでの日時、試合中のライブスコアと試合後の最終結果が出ます。時計の反対側の隅に置かれ、天気、フレーム、作品のクレジットを避け、減光に合わせて暗くなり、時計と同じようにゆっくり位置が動きます。データはESPNから取得します（非公式の公開API、APIキー不要。失敗するとカードは非表示）。
- **12種類の時計スタイル**：デジタル24時間、デジタル12時間と、10種類のアナログデザイン（白磁、予報（12時間の天気リング）、リング、クロノグラフ、セクター、オービタル、数字、アウトライン、ソフト（明）、ソフト（暗））。
- **時計のカスタマイズ**：フォント7種、サイズ3種、表示位置5か所、日付の形式3種（長い形式、短い形式、週番号つき）。日付、天気、再生中の曲の表示と非表示も切り替えられます。メニューを移動すると、スタイルがライブでプレビューされます。
- **天気**は [Open-Meteo](https://open-meteo.com) から取得します（APIキー不要）。レイアウトは4種類です。
  - *時計の下*：現在の天気を1行で表示。
  - *カード · 3日間*：時計の横に半透明のカードを表示。
  - *バー · 5日間*と*縦並び · 5日間*：今日（日の出と日の入りつき）と、その後5日間の天気アイコン、最高/最低気温、降水確率。常に時計の反対側に表示されます。
  都市はスクリーンキーボードで自由に検索できます。予報は保存されるので、テレビの電源を入れるとすぐに表示されます。
- **音楽**：
  - インターネットラジオ：内蔵の12局（SomaFM、Radio Paradise、Radio Swiss Jazz/Classic、lo-fi など）に加え、[Radio Browser](https://www.radio-browser.info) による世界中のラジオ局の検索に対応しています。
  - **お気に入りのラジオ局**：再生中の局のほか、一覧や検索結果にある局も登録できます（局の上で▶を押すとオプションが開きます）。登録した局は*お気に入り*の先頭に、好きな順序で表示されます。テレビ内に保存されるので、アカウントは不要です。
  - 手持ちのMP3：USBメモリ内の任意のフォルダを再生できます（MP3、M4A、AAC、OGG、WAV、FLAC）。
  - アプリを開くと、前回選んだ音楽が再び流れます。
  - 音楽を再生しても動画の背景が止まらなくなりました。ラジオとUSBの音楽はWeb Audio経由で再生し、通常のプレーヤーが必要なラジオ局では、再生中は動画の静止フレーム（ゆっくりズーム）を表示します。また、Samsungのスクリーンセーバーが表示されないようにもしています。
- **明るさと減光**：▲/▼で調整できます。夜間の自動減光（初期設定は23:00〜07:00）と、リモコンを30分間操作しないときの減光にも対応しています。どちらもメニューの**減光**で設定できます（時間帯、レベル、待機までの時間、待機時のレベル。0 % = 黒い画面）。100 %なのに画面が暗く見える場合は、夜間の減光が働いています。メッセージにも「明るさ 100% · 夜間 35%」のように表示され、100 %でもう一度▲を押すと、その夜の間は減光が解除されます。
- **より落ち着いたメニュー**：シーンにはサムネイルがつき、各項目で止まると背景がプレビューされます（戻るで取り消し）。どの言語でもラベルが収まり、長い一覧では上下に続きがあることが示されます。
- **新バージョンのお知らせ**：1日1回、このリポジトリで公開されているバージョンを確認し、新しいバージョンがあれば*このアプリについて*と控えめなメッセージ（バージョンごとに1回だけ）でお知らせします。ダウンロードも実行も一切行いません。更新はApps2Samsungまたはパソコンから行います。
- **焼き付き対策**：時計は1分ごとに数ピクセルずつ位置がずれます。

### リモコン操作

| キー | 動作 |
|---|---|
| ▶（右） | サイドメニューを開く |
| ◀（左） | 右側のパネルを開く（表示中の内容の設定と情報） |
| ▲ / ▼ | 明るさ（夜間に100 %でもう一度▲：今夜の夜間減光を解除） |
| OK | ウィジェットと作品クレジットの表示/非表示 |
| 再生/一時停止 | 音楽の一時停止/再開 |
| CH+ / CH-（または ⏭ / ⏮） | 次/前のラジオ局または曲 |
| 停止 | 音楽をオフにする |
| 戻る | アプリを終了 |

メニューでの操作：▲/▼で移動、OKまたは▶で決定または次の階層へ、◀または戻るで前の階層へ戻ります（ラジオ局の上で▶を押すとオプションが開きます）。メニューは30秒後に自動で閉じます。

### テレビにインストールする

必要なものは、パソコンと同じネットワークにある Samsung の Tizen TV、[Node.js](https://nodejs.org) 18以降、[Tizen Studio](https://developer.tizen.org/development/tizen-studio/download) の CLI です。通常の Tizen の作成者証明書があれば十分で、Samsung の証明書は不要です。[ffmpeg](https://ffmpeg.org) は必須ではありません。

1. **コードを取得する**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   動画はテレビが自動でダウンロードします。`node tools/download-videos.js` が必要なのは、パソコンでプレビューするときだけです。
2. **テレビで開発者モードをオンにする**：*Apps*を開き、リモコンで `1 2 3 4 5` と入力します（機種によっては、Appsの⚙設定アイコンから行います）。*開発者モード*を**オン**にし、パソコンのIPアドレスを入力して、テレビを再起動します。
3. **証明書とセキュリティプロファイルを作成する**（初回のみ）：
   ```bash
   tizen certificate -a ambiente -p <password> -n DeAmbient -f ambiente -- <folder>
   tizen security-profiles add -n ambiente -a <folder>/ambiente.p12 -p <password>
   ```
   `.p12` ファイルとそのパスワードは大切に保管してください。のちにアプリを更新するときも、同じ証明書が必要です。
4. **インストールする**（Windows）：
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   IPアドレスは `tools/.tv-ip` に保存しておくこともできます。macOS/Linuxでは、同じ手順を手動で実行してください：`sdb connect <ip>`、`tizen package -t wgt -s ambiente -- <copy of ambiente/>`、`tizen install -n DeAmbient.wgt -s <ip>:26101`、`tizen run -p AmbFrame01.Ambiente -s <ip>:26101`。

インストールすると、テレビのアプリ一覧に **Ambiente** という名前で表示されます。

### カスタマイズ

- `ambiente/data/catalogo.js`：動画シーンの定義（Pixabayのリンク、クレジット、名前）。テレビはGitHubから最新版を取得します。
- `ambiente/js/settings.js`：初期設定の都市、夜間の時間帯の初期値、無操作タイムアウト（いずれもメニューから変更可能）、ギャラリー（NASAやClevelandの独自の検索を追加できます）、クイック選択用の都市、ラジオ局。
- メニューで選んだ内容はすべてテレビに保存されます。
- パソコンでのプレビュー：`node tools/serve.js` → http://localhost:5180（矢印キー、Enter、Escがリモコンの代わりになります）。

### プロジェクト構成

| パス | 内容 |
|---|---|
| `ambiente/` | テレビアプリ本体（素のHTML、CSS、JavaScript。ビルド不要） |
| `ambiente/js/relojes.js` | アナログ時計のデザイン（SVG） |
| `ambiente/js/musica.js` | ラジオとUSB音楽のプレーヤー |
| `ambiente/js/audio-web.js` | ラジオとUSBのMP3/AACをWeb Audioで再生し、`<audio>` を再生すると動画が止まってしまうテレビでも背景動画が動き続けるようにします |
| `ambiente/js/fondo-quieto.js` | ラジオ局が通常の `<audio>` を必要とする場合のフォールバック。再生中は動画の代わりに静止フレーム（ゆっくりズーム）を表示します |
| `ambiente/js/pantalla.js` | アプリが表示されている間、Samsungのスクリーンセーバーをオフにします（`webapis.appcommon.setScreenSaver`） |
| `ambiente/js/cuadros.js` | マット付きの額装表示（額装モードと壁面ギャラリーモード） |
| `ambiente/js/capa.js` | 額装作品の手前に表示するウィジェット層（左右または下の帯） |
| `ambiente/js/clima.js` | 天気のカード、バー、縦並び |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | テレビでの動画ダウンロード · 動画シーンの一覧 |
| `ambiente/js/descargas.js` · `ambiente/lib/` | コンテンツのダウンロード：アドレスの変換、実際の形式の確認、ダウンロード、ダウンロード済み一覧 · [lottie-web](https://github.com/airbnb/lottie-web) の *light canvas* ビルド（MIT） |
| `ambiente/js/menu.js` | サイドメニュー |
| `ambiente/js/i18n.js` | 8言語のテキスト |
| `ambiente/js/novedades.js` | 新バージョンのお知らせ（公開されているバージョン番号を読み取ります） |
| `ambiente/thumbs/` | メニューのサムネイル（`tools/make-thumbs.js`） |
| `tools/deploy.ps1` | パッケージ化、インストール、テレビでの起動 |
| `tools/download-videos.js` | パソコンでのプレビュー用に背景動画をダウンロード |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | アートと宇宙のギャラリー · National Gallery of Art の厳選リスト |
| `tools/build-galleries.js` | National Gallery of Art のオープンデータから `nga.js` を再生成 |
| `tools/serve.js` | ローカルのプレビュー用サーバー |
| `tools/screenshots.js` | READMEのスクリーンショットを再生成 |
| `tools/make-thumbs.js` | メニューのサムネイルを再生成 |
| `tools/check-menu.js` | すべての言語でメニューが収まるかを確認 |
| `tools/probar-descargas/` | PCのブラウザ（Chromium 69）での*コンテンツをダウンロード*のテスト：実際のファイル、模擬テレビ、メニュー |
| `docs/coleccion.md` · `docs/ejemplos/` | コレクションファイルの形式 · 小さなサンプルコレクション |
| `tools/check-width.js` | ◀パネルとメニューを開閉してもページの幅が1920pxのままかを確認 |

### 既知の制限

- アートモードに保存した写真（「マイフォト」）にはアプリからアクセスできません。USBメモリを使用してください。
- Spotify、YouTube Music などのストリーミングサービスは、アプリ内では再生できません。
- テレビのブラウザはChromium 85（Tizen 6.5）、69（Tizen 5.5）、または56（Tizen 4.0）です。新しいCSS/JSの機能は動作しない場合があります（[CONTRIBUTING](CONTRIBUTING.md)を参照）。
- ダウンロードする動画は、H.264のMP4で最大1920×1080である必要があります。Google Driveのリンクは大きなファイルでは失敗することがよくあります。Lottieアニメーションはcanvasに描画されるため、とても複雑なものは30 fps未満になることがあります。
- 日本語・韓国語・中国語はテレビにインストールされているフォントを使用します。テレビにフォントがない場合、その言語は言語一覧に表示されません。

### コントリビュート

フォークやプルリクエストを歓迎します。新しい時計スタイル、シーン、翻訳（とその修正）、ほかのテレビモデルでの動作報告などをお待ちしています。詳しくは [CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。

### スペシャルサンクス

- [PatrickSt1991](https://github.com/PatrickSt1991)：DeAmbient ModeをApps2Samsungのコミュニティカタログに追加してくれました。
- [konqueror81](https://github.com/konqueror81)：イタリア語の翻訳。
- [raby](https://github.com/raby)：コードへの貢献。

---

## クレジット

- 制作：**ECEDO** · 2026
- 背景動画：[Pixabay](https://pixabay.com/videos/)（Pixabay コンテンツライセンス。別途ダウンロードします）。制作者：[favorisxp](https://pixabay.com/users/favorisxp-7789641/)、[tommyvideo](https://pixabay.com/users/tommyvideo-3092371/)、[mario_krimer](https://pixabay.com/users/mario_krimer-34815979/)、[amit_artios](https://pixabay.com/users/amit_artios-34265881/)、[olenchic](https://pixabay.com/users/olenchic-16658974/)、[motionvision](https://pixabay.com/users/motionvision-8194567/)。各動画のページは `ambiente/data/catalogo.js` に記載しています。
- アート：[National Gallery of Art](https://www.nga.gov/open-access-images.html) と [Cleveland Museum of Art](https://www.clevelandart.org/open-access) のオープンアクセス（CC0） · 宇宙：[NASA Image and Video Library](https://images.nasa.gov)（NASAは本プロジェクトを承認・支持していません）
- アートコレクション：[Wallside](https://github.com/wallsideapp)（コレクションのインデックスとパブリックドメインの美術館作品）
- 天気：[Open-Meteo](https://open-meteo.com) · ラジオディレクトリ：[Radio Browser](https://www.radio-browser.info) · スポーツ：[ESPN](https://www.espn.com)（非公式API）
- フォント：Josefin Sans、Cormorant Garamond、Playfair Display、Quicksand、Bebas Neue、Space Mono — SIL Open Font License（[OFL.txt](ambiente/fonts/OFL.txt)）

DeAmbient Mode は独立したプロジェクトであり、Samsung とは提携しておらず、Samsung から承認も受けていません。「Samsung」「The Frame」「Tizen」は、それぞれの所有者の商標です。

コードのライセンス：[MIT](LICENSE)。
