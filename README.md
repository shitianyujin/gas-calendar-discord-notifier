# 🔔 GAS Google Calendar to Discord Notifier

Google Apps Script (GAS) を利用して、Googleカレンダーの予定の追加・変更・日次スケジュールをDiscordチャンネルに自動で通知するツールです。  
家族でGoogleカレンダーを共有しているときなんかにとても便利なのでぜひ使ってみてください。

---

## 💡 機能概要

本スクリプトは、以下の2種類の通知を行います。

1.  **日次スケジュール通知**  
毎日決まった時刻に、今日一日の全カレンダーの予定をまとめて通知します。  
<img src="docs/images/notify-image-daily.png" alt="日次スケジュール通知" width="800">

2.  **変更速報通知**  
10分ごとなど、短い間隔でカレンダーをチェックし、**直近で追加・変更された予定**を即座に通知します。  
・直近1年間の予定の更新を対象に通知します。過去の予定の更新や1年以上先の予定の更新は通知されません。  
・削除された予定の通知には対応していません。  
<img src="docs/images/notify-image-change.png" alt="変更速報通知" width="800">

---

## 🛠️ 導入前の準備

本ツールを動かすために、以下の3つの環境が必要です。

### 1. Discord Webhook URLの取得

Discordサーバーの通知を受け取りたいチャンネルに、以下の手順で**Webhook URL**を取得してください。

* サーバー設定 > 連携 > Webhook > [新しいWebhook] を作成
* 作成後表示される**「Webhook URL」**をコピーしてください。  
<img src="docs/images/Discord-WEBHOOK.png" alt="Discord Webhook" width="500">

### 2. Google Calendar IDの確認と取得
1. Googleカレンダー（Web版）を開きます。
2. 左側のメニューから対象のカレンダー名の [設定と共有] を開きます。
3. [カレンダーの統合] を選択し、**「カレンダー ID」**の欄に記載されている文字列をコピーしてください。  
💡 ヒント: > * 複数のカレンダーを監視する場合は、すべてのIDを控えてください。

### 3. Google Apps Script プロジェクトの作成

1.  Google Drive で新しい Google Apps Script プロジェクトを作成します。
2.  本リポジトリ内の `.gs` ファイルの内容を、対応するファイル名でGASエディタにコピー＆ペーストします。
    * `Config.gs`, `Utils.gs`, `notifyDaily.gs`, `notifyChange.gs` の4ファイルを作成してください。

### 4. Google Calendar APIの有効化

GASエディタで、**Google Calendar API**の利用を有効にする必要があります。

* GASエディタの左側メニューから [サービス] を選択
* **「Calendar API」**を探して追加します。

---

## ⚙️ 3. 必要な設定値と取得方法

GASプロジェクトの「**スクリプトプロパティ**」に以下の環境変数を設定します。

### 3-1. スクリプトプロパティの設定

GASエディタの左側メニュー **[プロジェクトの設定] ⚙️** > **[スクリプトプロパティ]** にて、以下のキーと値を設定してください。

| キー名 | 役割 | 取得方法 |
| :--- | :--- | :--- |
| `DISCORD_WEBHOOK_URL` | Discordへの通知先URL | **[Discord Webhook URLの取得]** でコピーした値をそのままペースト |
| `CALENDAR_IDS` | 監視対象のカレンダーID | 監視したいカレンダーIDを**カンマ区切り**で入力 (例: `user@gmail.com, family_cal@group.calendar.google.com`) |

### 3-2. `Config.gs` のカスタム設定

通知の文言や間隔を変更する場合は、`Config.gs` ファイル内の定数を直接編集してください。

| 定数名 | 役割 | 変更推奨値 (例) |
| :--- | :--- | :--- |
| `CHANGE_NOTIFY_INTERVAL_MINUTES` | 変更速報をチェックする間隔（分） | GASトリガー設定と必ず同じ値にしてください。 |
| `DAILY_MENTION` / `CHANGE_MENTION` | 通知時のメンション (`@everyone`など) | `@here` や 空白 (`""`) など |
| `DAILY_DATE_HEADER_FORMAT` | 日付の表示形式 | `'MM/dd(E)'` |

---

## ⏳ 4. トリガーの設定

通知を自動実行させるため、以下の2つのトリガーを設定します。

GASエディタの左側メニューから **[トリガー] ⏰** を選択し、**[トリガーを追加]** します。

### 1. 日次通知トリガー

| 項目 | 設定値 |
| :--- | :--- |
| 実行する関数 | `notifyDailyScheduleToDiscord` |
| イベントのソースを選択 | **時間主導型** |
| 時間ベースのトリガーのタイプを選択 | **日付ベースのタイマー** |
| 時刻を選択 | **任意の時刻**（例：午前7時〜8時） |

<img src="docs/images/triger-image-1.png" alt="日次通知トリガー" width="500">



### 2. 変更通知トリガー

| 項目 | 設定値 |
| :--- | :--- |
| 実行する関数 | `notifyRecentChangesToDiscord` |
| イベントのソースを選択 | **時間主導型** |
| 時間ベースのトリガーのタイプを選択 | **分ベースのタイマー** |
| 時間の間隔を選択 (分) | **`Config.gs`の定数と同じ値**（例：10分おき） |

<img src="docs/images/triger-image-2.png" alt="日次通知トリガー" width="500">




---
