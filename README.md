# Digichat 地獄スキン for Mattermost

Digichat（`mm.digicre.net`）のMattermostを、「地獄 Design System」の見た目と動きに変えるChrome拡張機能です。投稿や検索などの機能はMattermostのまま使えます。

### [ダウンロード（zip）](https://github.com/hasudaaaaa/Digichat-HELL-Skin-for-Mattermost/releases/latest/download/digichat-hell-skin.zip)

![チャンネルを開いた画面。左にピンクのチャンネル一覧、中央に青い投稿、右に緑のパネルが並ぶ](docs/images/main.jpg)

<sub>画像の名前と投稿は架空のものです。</sub>

## 入れ方

1. 上のリンクからzipをダウンロードして、展開する
2. Chromeのアドレス欄に `chrome://extensions` と入力して開く
3. 右上の「デベロッパー モード」をオンにする
4. 「パッケージ化されていない拡張機能を読み込む」を押し、展開した `digichat-hell-skin` フォルダを選ぶ（中に `manifest.json` があるフォルダです）
5. Mattermostを再読み込みする

展開したフォルダは、使っている間は消さないでください。Chromeがそこから直接読み込んでいます。

## 更新のしかた

1. 新しいzipをダウンロードして、同じフォルダに上書きする
2. `chrome://extensions` で、この拡張機能の更新ボタン（丸い矢印）を押す
3. Mattermostを再読み込みする

自動では更新されません。

## 元に戻すには

ツールバーの拡張機能アイコンを押して「スキンを使う」をオフにします。完全に消すときは `chrome://extensions` で「削除」を押します。Mattermost側の設定は変わりません。

## 変わるところ

- 傾いて揺れる左右のパネルと、動く背景
- 起動画面と、チャンネルを切り替えたときの動き
- 設定などの窓、メニュー、絵文字の一覧
- 投稿を削除するときなどの赤い警告
- 直近30日の活動をグラフで見る「MEMBER FILE」（左下の自分の名前か、プロフィールから開きます）

![投稿を削除するときに出る、赤いDANGERの警告](docs/images/danger.jpg)

## 設定

ツールバーの拡張機能アイコンから変えられます。

| 項目 | 内容 |
|---|---|
| スキンを使う | オフにすると元の見た目に戻ります |
| ひかえめ | 光と、常に続く動きを止めます |
| 走査線 | 画面全体の横線を出すかどうか |
| 起動画面 | タブで最初に開いたときの演出 |
| パネルの傾き | オフにすると左右のパネルがまっすぐになります |
| 揺れの大きさ、動きの速さ | スライダーで調整します |

**画面が点滅したり揺れたりします。** 苦手な人は「ひかえめ」をオンにしてください。OSで「視差効果を減らす」を設定している場合は、最初から動きを抑えます。

## 制限

- `mm.digicre.net` 専用です。ほかのMattermostでは動きません。
- Mattermost 10.11.9 に合わせて作っています。サーバーが更新されると、表示が崩れることがあります。そのときはスキンをオフにしてください。
- スマホくらいの幅では、色と部品だけが変わります。
- システムコンソール、Playbooks、Boardsは元の見た目のままです。

## 通信とデータ

- 拡張機能の設定は、ブラウザの中だけに保存します。
- 起動画面とMEMBER FILEは、ログイン中の自分の権限でMattermostから情報を読みます。読んだ内容を外部へは送りません。
- フォントを表示するため、Google Fontsに接続します。

## 不具合の報告

[Issues](https://github.com/hasudaaaaa/Digichat-HELL-Skin-for-Mattermost/issues) に、どの画面で何が起きたかを書いてください。だれでも見られる場所なので、スクリーンショットに名前や投稿が写らないようにしてください。

## クレジット

元になったデザインとプロトタイプの制作: [@SabakanT24](https://x.com/SabakanT24)

<details>
<summary>開発する人向け</summary>

ビルドは不要です。`extension` フォルダをそのまま読み込めます。

| ファイル | 役割 |
|---|---|
| `js/core.js` | 共通の土台（設定、アイコン、API呼び出し） |
| `js/frame.js` | 背景、左右のパネル、見出しの台、揺れ |
| `js/motion.js` | 切り替え、警告、帯、トースト、リアクションの動き |
| `js/main.js` | Mattermostの変化を見張り、飾りと動きを出し入れする |
| `js/boot.js`、`js/member.js` | 起動画面、MEMBER FILE |
| `css/theme.css`、`layout.css`、`parts.css`、`overlay.css` | 色、配置、投稿などの部品、窓とメニュー |

`css/fonts.css` には、Big Shoulders、Orbitron、Share Tech Mono の一部の文字を埋め込んでいます。いずれも SIL Open Font License 1.1 のフォントです。

</details>
