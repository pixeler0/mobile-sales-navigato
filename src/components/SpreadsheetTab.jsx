import React, { useMemo } from 'react';
import {
  Table,
  Search,
  Plus,
  Copy,
  Download,
  Upload,
  RotateCcw,
  RefreshCw,
  Trash2,
  Files
} from 'lucide-react';
import { ALL_CARRIER_KEYS, CARRIER_STYLES } from '../data/carriers.js';
import { INITIAL_SPREADSHEET_ROWS, SPREADSHEET_COLUMNS } from '../data/plans.js';
import {
  rowsToCSV,
  normalizeGoogleSheetCsvUrl,
  checkIsSingleFriendly
} from '../utils/planEngine.js';

export function SpreadsheetTab({
  spreadsheetRows,
  setSpreadsheetRows,
  sheetSearch,
  setSheetSearch,
  sheetCarrierFilter,
  setSheetCarrierFilter,
  sheetUrl,
  setSheetUrl,
  onSyncGoogleSheet,
  syncStatus,
  isSyncing,
  onOpenImportCsv,
  onResetSpreadsheet,
  showToast
}) {
  const filteredRows = useMemo(() => {
    const kw = sheetSearch.trim().toLowerCase();
    return spreadsheetRows.filter((row) => {
      if (sheetCarrierFilter !== 'all' && row.carrierKey !== sheetCarrierFilter) return false;
      if (kw) {
        const hay = `${row.name} ${row.carrierKey} ${row.category} ${row.dataLabel} ${row.limitedName || ''}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [spreadsheetRows, sheetCarrierFilter, sheetSearch]);

  const updateCell = (rowId, key, value, colType) => {
    setSpreadsheetRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const parsedVal =
          colType === 'number'
            ? Number(value) || 0
            : colType === 'boolean'
            ? Boolean(value)
            : value;
        const updated = { ...row, [key]: parsedVal };
        if (['bbTarget', 'bbDiscount', 'denkiTarget', 'denkiDiscount', 'famTarget', 'famDiscount3', 'ageCondition'].includes(key)) {
          delete updated.isSingleFriendly;
          updated.isSingleFriendly = checkIsSingleFriendly(updated);
        }
        return updated;
      })
    );
  };

  const addNewRow = () => {
    const template = INITIAL_SPREADSHEET_ROWS[0];
    const newRow = {
      ...template,
      id: `custom_plan_${Date.now()}`,
      name: '新規カスタムプラン',
      dataLabel: '20GB',
      minData: 0,
      maxData: 20,
      basePrice: 2970,
      bbTarget: 'none',
      bbDiscount: 0,
      famTarget: 'none',
      famDiscount2: 0,
      famDiscount3: 0,
      denkiTarget: 'none',
      denkiDiscount: 0,
      cardTarget: 'none',
      cardDiscountNormal: 0,
      cardDiscountGold: 0,
      limitedName: '',
      limitedAmount: 0,
      isSingleFriendly: true,
      reasonsText: 'カスタマイズ追加プラン',
      warningText: ''
    };
    setSpreadsheetRows((prev) => [newRow, ...prev]);
    showToast('先頭に新しいプラン行を追加しました');
  };

  const duplicateRow = (row) => {
    const copy = {
      ...row,
      id: `${row.id}_copy_${Date.now()}`,
      name: `${row.name} (複製)`
    };
    setSpreadsheetRows((prev) => [copy, ...prev]);
    showToast(`「${row.name}」を複製しました`);
  };

  const deleteRow = (rowId, name) => {
    setSpreadsheetRows((prev) => prev.filter((r) => r.id !== rowId));
    showToast(`「${name}」を削除しました`);
  };

  const handleCopyCSV = async () => {
    const csv = rowsToCSV(spreadsheetRows);
    try {
      await navigator.clipboard.writeText(csv);
      showToast('全プランのCSVデータをコピーしました');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = csv;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('全プランのCSVデータをコピーしました');
    }
  };

  const handleDownloadCSV = () => {
    const csv = '\uFEFF' + rowsToCSV(spreadsheetRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'carrier_plans_master.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('CSVファイルをダウンロードしました');
  };

  return (
    <div className="space-y-4">
      {/* ツールバー＆Googleスプレッドシート連携 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Table className="w-4 h-4 text-indigo-600" />
              通信プランマスター表（登録 {spreadsheetRows.length}件・自動ブラウザ保存）
            </h2>
            <p className="text-slate-500 mt-0.5">
              セルを書き換えると即座に窓口見積・プランランキングへ反映されます（店舗独自のキャンペーン改定に即応可能）
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={addNewRow}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              新規行追加
            </button>
            <button
              onClick={onOpenImportCsv}
              className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              CSV/TSV貼付取込
            </button>
            <button
              onClick={handleCopyCSV}
              className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              CSVコピー
            </button>
            <button
              onClick={handleDownloadCSV}
              className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              CSV出力
            </button>
            <button
              onClick={onResetSpreadsheet}
              className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 font-bold text-rose-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              初期38プランに戻す
            </button>
          </div>
        </div>

        {/* 検索・フィルタ & GoogleスプレッドシートURL読込 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
          <div className="lg:col-span-3 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="プラン名・割引名で絞込..."
              value={sheetSearch}
              onChange={(e) => setSheetSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300"
            />
          </div>
          <div className="lg:col-span-2">
            <select
              value={sheetCarrierFilter}
              onChange={(e) => setSheetCarrierFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="all">全キャリア ({spreadsheetRows.length})</option>
              {ALL_CARRIER_KEYS.map((c) => (
                <option key={c} value={c}>
                  {CARRIER_STYLES[c]?.name || c}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-7 flex flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              type="text"
              placeholder="公開GoogleスプレッドシートURL または CSV URL..."
              value={sheetUrl}
              onChange={(e) => setSheetUrl(e.target.value)}
              onBlur={() => setSheetUrl(normalizeGoogleSheetCsvUrl(sheetUrl))}
              className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300"
            />
            <button
              onClick={onSyncGoogleSheet}
              disabled={isSyncing}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              同期読込
            </button>
          </div>
        </div>
        {syncStatus && (
          <div className="text-[11px] font-bold text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-200">
            {syncStatus}
          </div>
        )}
      </section>

      {/* テーブル本体 */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[68vh]">
          <table className="w-full text-[11px] text-left border-collapse">
            <thead className="sticky top-0 z-20 bg-slate-100 border-b border-slate-300">
              <tr>
                <th className="sticky left-0 z-30 bg-slate-100 px-2.5 py-2 font-extrabold text-slate-700 border-r border-slate-300">
                  操作
                </th>
                {SPREADSHEET_COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    style={{ minWidth: col.width }}
                    className="px-2 py-2 font-extrabold text-slate-700 border-r border-slate-200 whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 tabular-nums">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-indigo-50/40 transition-colors">
                  <td className="sticky left-0 z-10 bg-white px-2 py-1.5 border-r border-slate-200 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => duplicateRow(row)}
                        title="行を複製"
                        className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-indigo-600 cursor-pointer"
                      >
                        <Files className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteRow(row.id, row.name)}
                        title="行を削除"
                        className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>

                  {SPREADSHEET_COLUMNS.map((col) => {
                    const val = row[col.key];
                    return (
                      <td key={col.key} className="px-1.5 py-1 border-r border-slate-100">
                        {col.type === 'boolean' ? (
                          <div className="flex justify-center">
                            <input
                              type="checkbox"
                              checked={Boolean(val)}
                              onChange={(e) =>
                                updateCell(row.id, col.key, e.target.checked, 'boolean')
                              }
                              className="rounded text-indigo-600 cursor-pointer"
                            />
                          </div>
                        ) : col.type === 'select' ? (
                          <select
                            value={val ?? col.options[0]}
                            onChange={(e) => updateCell(row.id, col.key, e.target.value, 'select')}
                            className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[11px] font-semibold"
                          >
                            {col.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : col.type === 'number' ? (
                          <input
                            type="number"
                            value={val ?? 0}
                            onChange={(e) => updateCell(row.id, col.key, e.target.value, 'number')}
                            className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-right font-semibold tabular-nums"
                          />
                        ) : (
                          <input
                            type="text"
                            value={val ?? ''}
                            onChange={(e) => updateCell(row.id, col.key, e.target.value, 'text')}
                            className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white"
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
