/**
 * スクリプトプロジェクトのタイムゾーンを取得する
 * @returns {string} スクリプトのタイムゾーン (例: 'Asia/Tokyo')
 */
function getScriptTimeZone() {
    return Session.getScriptTimeZone();
}

/**
 * カレンダーオブジェクトを取得し、カレンダー名からメールサフィックスを除去する
 * @param {GoogleAppsScript.Calendar.Calendar} calendar - カレンダーオブジェクト
 * @returns {string} 整形されたカレンダー名
 */
function getFormattedCalendarName(calendar) {
    let calName = calendar.getName();
    // 末尾の「@gmail.com」を除去する
    if (calName.endsWith('@gmail.com')) {
        calName = calName.replace('@gmail.com', '');
    }
    return calName;
}

/**
 * Discordにメッセージを送信する関数
 * @param {string} message - 送信するメッセージ本文
 */
function sendDiscordMessage(message) {
  if (!WEBHOOK_URL || !message) {
    Logger.log("Webhook URLまたはメッセージが設定されていません。");
    return;
  }
  
  const payload = {
    content: message, 
    username: DISCORD_USERNAME, 
  };
  
  const options = {
    'method': 'post',
    'contentType': 'application/json',
    'payload': JSON.stringify(payload),
    'muteHttpExceptions': true 
  };
  
  try {
    UrlFetchApp.fetch(WEBHOOK_URL, options);
    Logger.log("Discordへの通知が完了しました。");
  } catch (e) {
    Logger.log("Discordへの通知エラー: " + e.toString());
  }
}