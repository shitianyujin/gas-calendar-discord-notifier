/**
 * 過去10分間に更新または作成された予定をDiscordに通知する
 * この関数を10分ごとのトリガーで実行します。
 */
function notifyRecentChangesToDiscord() {
  // タイムゾーンを取得・設定
  const scriptTimeZone = getScriptTimeZone();

  if (!CAL_IDS || CAL_IDS.length === 0) {
    Logger.log("カレンダーIDが設定されていません。");
    return;
  }
  
  const now = new Date();

  const monitoringStartTime = new Date(now.getTime() - (CHANGE_NOTIFY_INTERVAL_MINUTES * 60 * 1000));
  
  // 検索期間の終点: 1年後（未来の単発予定の変更も検知するため）
  const oneYearFromNow = new Date(now.getTime());
  oneYearFromNow.setFullYear(now.getFullYear() + 1);
  
  let allChanges = [];

  CAL_IDS.forEach(id => {    
    try {
      const calendar = CalendarApp.getCalendarById(id);
      
      // カレンダーオブジェクトが取得できない場合はスキップ
      if (!calendar) {
        Logger.log(`🚨 ID無効 🚨 ID: ${id} -> カレンダーオブジェクトの取得に失敗しました (null)。スキップ。`);
        return; 
      }

      let calName = getFormattedCalendarName(calendar);
            
      // 💡 広範囲（現在から1年後）のイベントをすべて取得（手動フィルタリングの準備）
      const rawEvents = calendar.getEvents(now, oneYearFromNow, {
        timeZone: scriptTimeZone
      });
      
      Logger.log(`✅ ID: ${id} - 全取得イベント数 (未フィルタ): ${rawEvents.length} 件`);

      // 取得したイベントを手動でフィルタリングする
      rawEvents.forEach(event => {
        const lastUpdated = event.getLastUpdated();
        
        // 💡 フィルタリング 1: イベントの最終更新時刻が過去${CHANGE_NOTIFY_INTERVAL_MINUTES}分間にあるかを確認
        if (lastUpdated.getTime() > monitoringStartTime.getTime() && lastUpdated.getTime() <= now.getTime()) {
            
            // 💡 フィルタリング 2: 繰り返し予定（マスターイベント、またはインスタンス）をスキップ
            const isRecurringMaster = event.isRecurringEvent();

            if (isRecurringMaster) {
                Logger.log(`⏭️ スキップ (手動フィルタ): 繰り返し予定（マスター/インスタンス）であるため、変更速報から除外: ${event.getTitle()}`);
                return; 
            }
            
            // フィルタリングを通過したイベントのみをリストに追加
            allChanges.push({
                event: event,
                calendarName: calName 
            });
        }
      });
      
    } catch (e) {
      Logger.log(`🚨 ERROR in change notification for ID ${id}: ${e.toString()}`);
    }
  });
  
  // --------------------------------------------------
  // メッセージ生成
  // --------------------------------------------------
  
  // 最終的な通知件数をログに出力
  Logger.log(`🔔 最終通知件数: ${allChanges.length} 件`);

  if (allChanges.length === 0) {
    // 変更がなければ通知をスキップ
    return;
  }
  
  // 時刻順に並べ替え
  allChanges.sort((a, b) => a.event.getStartTime().getTime() - b.event.getStartTime().getTime());
  
  // @everyone からメッセージ本文を開始
  let scheduleText = CHANGE_MENTION; 

  allChanges.forEach(item => {
    const event = item.event;
    const calName = item.calendarName;
    const title = event.getTitle();
    
    let timeInfo;
    if (event.isAllDayEvent()) {
      const startDate = Utilities.formatDate(event.getStartTime(), scriptTimeZone, DAILY_DATE_HEADER_FORMAT);
      timeInfo = `【終日】 ${startDate}`;
    } else {
      const startDate = Utilities.formatDate(event.getStartTime(), scriptTimeZone, DAILY_DATE_HEADER_FORMAT);
      const startTime = Utilities.formatDate(event.getStartTime(), scriptTimeZone, TIME_FORMAT);
      const endTime = Utilities.formatDate(event.getEndTime(), scriptTimeZone, TIME_FORMAT);
      
      timeInfo = `\`${startDate} ${startTime} - ${endTime}\``;
    }
    
    scheduleText += `\n\n🗓️ **予定の追加/変更** [${calName}] 🗓️\n`;
    scheduleText += `**内容:** ${title}\n`;
    scheduleText += `**時間:** ${timeInfo}`;
  });

  sendDiscordMessage(scheduleText);
}