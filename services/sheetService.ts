import type { TimeLogType } from '../types';

const SCRIPT_URL_KEY = 'googleAppsScriptUrl';

/**
 * localStorageからGoogle Apps ScriptのURLを取得します。
 * @returns 保存されているURL、またはnull
 */
export const getScriptUrl = (): string | null => {
  return localStorage.getItem(SCRIPT_URL_KEY);
};

/**
 * Google Apps ScriptのURLをlocalStorageに保存します。
 * @param url 保存するURL
 */
export const setScriptUrl = (url: string): void => {
  localStorage.setItem(SCRIPT_URL_KEY, url);
};

interface TimeLogData {
  employeeId: number;
  employeeName: string;
  logType: TimeLogType;
  timestamp: string; // ISO 8601形式
}

export const postTimeLog = (data: TimeLogData) => {
  const scriptUrl = getScriptUrl();
  
  // URLが設定されていない、またはプレースホルダーのままの場合は何もしない
  if (!scriptUrl || scriptUrl.includes('YOUR_DEPLOYMENT_ID') || scriptUrl.trim() === '') {
    console.warn('Google Apps ScriptのURLが設定されていません。打刻データはGoogleスプレッドシートに保存されません。');
    return;
  }

  const formData = new URLSearchParams();
  formData.append('timestamp', data.timestamp);
  formData.append('employeeId', data.employeeId.toString());
  formData.append('employeeName', data.employeeName);
  formData.append('logType', data.logType);

  // リクエストを送信するだけで、レスポンスは処理しません（Fire and forget）。
  fetch(scriptUrl, {
    method: 'POST',
    body: formData,
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
    },
    mode: 'no-cors', // Apps ScriptへのPOSTでは 'no-cors' が必要な場合があります
  }).then(() => {
    console.log('打刻データをGoogleスプレッドシートへ送信するリクエストを行いました。');
  }).catch(error => {
    console.error('Googleスプレッドシートへのデータ送信に失敗しました:', error);
    // ここで再試行メカニズムを実装したり、後で同期するためにデータをローカルに保存したりできます。
  });
};
