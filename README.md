# 8th Wall 6DOF Cubes

8th Wall の **無料商用利用可になった Engine Binary** を使い、6DOF(位置 + 回転)ワールドトラッキングで複数のキューブを空間に表示する WebAR サンプルです。ビルド不要・APIキー不要の静的Webアプリです。

## デモ内容

- カメラ起動後、足元(起動時のカメラ位置)を原点として、円周上に6個の色違いキューブが空間固定で表示されます
- 端末を持って歩く・かがむ・回り込むと、6DOFで視点が追従します(SLAM)
- 画面タップで原点をリセット(リセンタリング)します

## 使用ライブラリと利用条件

| ライブラリ | 入手元 | ライセンス |
| --- | --- | --- |
| 8th Wall Engine Binary (`@8thwall/engine-binary`) | [github.com/8thwall/engine](https://github.com/8thwall/engine) / jsdelivr CDN | バイナリ限定ライセンス。**商用・非商用とも無償利用可**(SLAM同梱) |
| 8th Wall フレームワーク(参考) | [github.com/8thwall/8thwall](https://github.com/8thwall/8thwall) | MIT(ただしSLAMは含まれない) |
| three.js 0.152.2 | jsdelivr CDN | MIT |

経緯: 8th Wall は 2025年4月に商用利用が無料化され、2025年12月にオープンソース化([発表](https://8thwall.org/blog/8th-wall-open-source))。旧ホスティング(apps.8thwall.com)は2026年2月末で終了したため、本サンプルのように **セルフホスト + CDN読み込み(appKey不要)** が現行の利用方法です。Engine Binary のライセンス条文は同リポジトリの LICENSE / Permitted Use FAQ を確認してください。

## 動かし方

カメラを使うため **HTTPS または localhost(secure context)** が必須です。

### PCで起動確認(localhost)

```bash
npm start          # = python3 -m http.server 8080
# http://localhost:8080 を開く
```

※ 6DOFトラッキングはモーションセンサーを使うため、実際の体験はスマートフォン実機で確認してください。

### スマホ実機で確認(HTTPSが必要)

いずれかの方法でHTTPS公開してスマホのブラウザ(iOS Safari / Android Chrome)で開きます。

```bash
# 例1: cloudflared でトンネル
npm start
cloudflared tunnel --url http://localhost:8080

# 例2: ngrok でトンネル
npm start
ngrok http 8080
```

静的ホスティング(GitHub Pages / Cloudflare Pages / Netlify など)にそのまま置いても動作します。

iOSでは初回にカメラとモーションセンサーの許可ダイアログが出るので、両方許可してください。

## テスト

キューブ配置ロジック(`js/cubes.js`)は three.js / XR8 非依存の純粋関数で、Node標準のテストランナーで検証します。

```bash
npm test           # = node --test test/
```

## 構成

```
index.html        エントリーポイント(three.js → 8th Wall Engine Binary の順にCDN読み込み)
js/cubes.js       キューブ配置・色・サイズのドメインロジック(純粋関数・テスト対象)
js/app.js         XR8パイプライン構築と three.js シーンへの接続(アダプタ層)
css/style.css     フルスクリーンキャンバスとオーバーレイUI
test/cubes.test.js  node:test によるユニットテスト
```
