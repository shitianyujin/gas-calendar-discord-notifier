// スクリプトプロパティから設定値を取得

// DiscordのWEBHOOK
const WEBHOOK_URL = PropertiesService.getScriptProperties().getProperty('DISCORD_WEBHOOK_URL');
// 複数のカレンダーIDを取得し、コンマで分割して配列にする
const CAL_IDS = PropertiesService.getScriptProperties().getProperty('CALENDAR_IDS').split(',').map(id => id.trim()).filter(id => id.length > 0);

// 🚨 変更通知トリガーの実行間隔 (分) 🚨
// GASトリガーの設定（例：10分おき）に合わせて手動で設定してください。
const CHANGE_NOTIFY_INTERVAL_MINUTES = 10;

// 日付ヘッダーの表記設定
// 例: 'M/d(E)' -> 12/3(水)
//    'yyyy/MM/dd' -> 2025/12/03
const DAILY_DATE_HEADER_FORMAT = 'M/d(E)'

// 時刻表記設定 (終日以外)
// 例: 'HH:mm' -> 11:17 (24時間表記)
//    'h:mm a' -> 11:17 AM (12時間表記、午前/午後付き)
const TIME_FORMAT = 'HH:mm'

// Discordで通知する際のユーザー名
const DISCORD_USERNAME = "Googleカレンダー通知"

// 日次通知のメンション
const DAILY_MENTION = "@everyone"

// 更新通知のメンション
const CHANGE_MENTION = "@everyone"