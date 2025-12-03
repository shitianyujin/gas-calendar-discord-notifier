/**
 * すべてのカレンダーから今日の予定を取得し、Discordに通知する関数
 */
function notifyDailyScheduleToDiscord() {
  // タイムゾーンを取得・設定
  const scriptTimeZone = getScriptTimeZone();

  if (!CAL_IDS || CAL_IDS.length === 0) {
    // 予定がない場合でも通知が必要な場合を考慮し、ここではメンションを付与しない
    sendDiscordMessage("エラー: GoogleカレンダーIDが設定されていません。");
    return;
  }
  
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  
  let allEvents = [];

  // 設定されたすべてのカレンダーIDをループ処理する
  CAL_IDS.forEach(id => {    
    try {
      const calendar = CalendarApp.getCalendarById(id);
      if (!calendar) {
        Logger.log(`⚠️ WARNING: カレンダーID ${id} の取得に失敗しました。このIDはスキップされます。`);
        return; 
      }

      // カレンダー名からgmail.comを除去
      let calName = getFormattedCalendarName(calendar);
      
      const events = calendar.getEvents(today, tomorrow, {
        timeZone: scriptTimeZone
      });
      
      // 取得したイベントにカレンダー名を追加し、統合配列に格納
      events.forEach(event => {
        allEvents.push({
          event: event,
          calendarName: calName 
        });
      });
      
    } catch (e) {
      Logger.log(`🚨 ERROR: カレンダーID ${id} の処理中に予期せぬエラーが発生しました: ${e.toString()}`);
    }
  });

  // --------------------------------------------------
  // メッセージ生成
  // --------------------------------------------------

  // 予定がない場合は、予定なしメッセージとメンションを送信
  if (allEvents.length === 0) {
    sendDiscordMessage(DAILY_MENTION + "\n🗓️ 今日の予定はありません😊");
    return;
  }
  
  // 予定を時間順にソートする
  allEvents.sort((a, b) => a.event.getStartTime().getTime() - b.event.getStartTime().getTime());
  
  // 変更：メッセージの最初に@everyoneを付与
  let scheduleText = DAILY_MENTION + "\n"; 
  
  // 予定のヘッダー
  scheduleText += `### 🗓️ 今日の予定 (${Utilities.formatDate(today, scriptTimeZone, DAILY_DATE_HEADER_FORMAT)}) 🗓️\n\n`;

  allEvents.forEach(item => {
    const event = item.event;
    const calName = item.calendarName;
    const title = event.getTitle();
    
    // 終日予定かどうかで表示を変える
    if (event.isAllDayEvent()) {
      scheduleText += `**【終日】** [${calName}] ${title}\n`; 
    } else {
      const startTime = Utilities.formatDate(event.getStartTime(), scriptTimeZone, TIME_FORMAT);
      const endTime = Utilities.formatDate(event.getEndTime(), scriptTimeZone, TIME_FORMAT);
      scheduleText += `\`${startTime} - ${endTime}\`：[${calName}] ${title}\n`; 
    }
  });

  sendDiscordMessage(scheduleText);
}