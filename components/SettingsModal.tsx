import React, { useState, useEffect } from 'react';
import { getScriptUrl, setScriptUrl } from '../services/sheetService';

interface SettingsModalProps {
  onClose: () => void;
  onSave: (url: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onSave }) => {
  const [url, setUrl] = useState('');

  useEffect(() => {
    const existingUrl = getScriptUrl();
    if (existingUrl) {
      setUrl(existingUrl);
    }
  }, []);

  const handleSave = () => {
    setScriptUrl(url);
    onSave(url);
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div 
        className="bg-white rounded-xl shadow-2xl p-6 md:p-8 w-full max-w-lg"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b-2 border-slate-200 pb-4 mb-6">
          <h2 id="settings-modal-title" className="text-2xl font-bold text-slate-800">連携設定</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 transition-colors" aria-label="閉じる">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="script-url" className="block text-sm font-medium text-slate-700 mb-1">
                Google Apps Script ウェブアプリURL
              </label>
              <input
                type="url"
                id="script-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="https://script.google.com/macros/s/..."
                required
              />
            </div>
            <div className="text-xs text-slate-500 p-3 bg-slate-50 rounded-md border border-slate-200">
                <p className="font-semibold mb-1">設定方法:</p>
                <ol className="list-decimal list-inside space-y-1">
                    <li>打刻データを記録したいGoogleスプレッドシートを開きます。</li>
                    <li>メニューの「拡張機能」から「Apps Script」を選択します。</li>
                    <li>提供されたスクリプトコードを貼り付け、スプレッドシートIDを更新します。</li>
                    <li>スクリプトを「ウェブアプリ」としてデプロイし、「アクセスできるユーザー」を「全員」に設定します。</li>
                    <li>デプロイ後に表示されるウェブアプリURLをコピーし、上の欄に貼り付けて保存してください。</li>
                </ol>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 transition"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
