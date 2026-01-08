import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { format } from 'date-fns';
import { Download, Plus, Search } from 'lucide-react';

const MACHINES = ["マシニング", "NC", "旋盤", "研磨", "放電", "フライス", "ボール盤", "ワイヤーカット"];

export default function History() {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [components, setComponents] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [form, setForm] = useState({
    component_id: '',
    content: '',
    worker: '',
    machine: MACHINES[0],
    time: '',
    shot_count: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!search) {
      setFilteredHistory(history);
    } else {
      const lower = search.toLowerCase();
      setFilteredHistory(history.filter(h =>
        h.component_name?.toLowerCase().includes(lower) ||
        h.content?.toLowerCase().includes(lower) ||
        h.worker?.toLowerCase().includes(lower)
      ));
    }
  }, [search, history]);

  const loadData = async () => {
    const [hRes, cRes, wRes] = await Promise.all([
      api.getHistory(),
      api.getComponents(),
      api.getWorkers()
    ]);
    if (hRes.data) {
      setHistory(hRes.data);
      setFilteredHistory(hRes.data);
    }
    if (cRes.data) setComponents(cRes.data);
    if (wRes.data) setWorkers(wRes.data);
  };

  const handleExportCSV = () => {
    const headers = ["日付", "部品名", "内容", "担当者", "機械", "時間"];
    const rows = filteredHistory.map(h => [
      h.date, h.component_name, h.content, h.worker, h.machine, h.time
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "history.csv";
    link.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const comp = components.find(c => c.id === form.component_id);
    if (!comp) return;

    const newRecord = {
      date: new Date().toISOString().split('T')[0],
      component_id: comp.id,
      component_name: comp.name,
      content: form.content,
      worker: form.worker,
      machine: form.machine,
      time: form.time
    };

    await api.addHistory(newRecord);

    if (form.shot_count > 0) {
      await api.updateComponentShots(comp.id, Number(form.shot_count));
    }

    setShowModal(false);
    setForm({ ...form, content: '', time: '', shot_count: 0 });
    loadData();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-slate-800">加工実績台帳</h2>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="検索..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button onClick={handleExportCSV} className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-700">
            <Download size={18} /> CSV
          </button>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700">
            <Plus size={18} /> 実績入力
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="bg-slate-100 text-slate-700 uppercase">
            <tr>
              <th className="px-6 py-3">日付</th>
              <th className="px-6 py-3">部品名</th>
              <th className="px-6 py-3">内容</th>
              <th className="px-6 py-3">担当者</th>
              <th className="px-6 py-3">機械</th>
              <th className="px-6 py-3">時間</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((h) => (
              <tr key={h.id} className="border-b hover:bg-slate-50">
                <td className="px-6 py-4">{h.date}</td>
                <td className="px-6 py-4 font-bold">{h.component_name}</td>
                <td className="px-6 py-4">{h.content}</td>
                <td className="px-6 py-4">{h.worker}</td>
                <td className="px-6 py-4">{h.machine}</td>
                <td className="px-6 py-4">{h.time}</td>
              </tr>
            ))}
            {filteredHistory.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-slate-400">データがありません</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-[500px] shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">実績入力</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">部品選択</label>
                <select
                  className="w-full border p-2 rounded"
                  value={form.component_id}
                  onChange={e => setForm({...form, component_id: e.target.value})}
                  required
                >
                  <option value="">選択してください</option>
                  {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1">担当者</label>
                  <select
                    className="w-full border p-2 rounded"
                    value={form.worker}
                    onChange={e => setForm({...form, worker: e.target.value})}
                    required
                  >
                    <option value="">選択してください</option>
                    {workers.map(w => <option key={w.id} value={w.name}>{w.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">機械</label>
                  <select
                    className="w-full border p-2 rounded"
                    value={form.machine}
                    onChange={e => setForm({...form, machine: e.target.value})}
                    required
                  >
                    {MACHINES.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">作業内容</label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={form.content}
                  onChange={e => setForm({...form, content: e.target.value})}
                  placeholder="例: 荒加工完了"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-bold mb-1">作業時間</label>
                   <input
                    type="text"
                    className="w-full border p-2 rounded"
                    value={form.time}
                    onChange={e => setForm({...form, time: e.target.value})}
                    placeholder="2.0h"
                   />
                </div>
                <div>
                   <label className="block text-sm font-bold mb-1 text-blue-600">ショット数加算 (任意)</label>
                   <input
                    type="number"
                    className="w-full border p-2 rounded border-blue-200 bg-blue-50"
                    value={form.shot_count}
                    onChange={e => setForm({...form, shot_count: e.target.value})}
                    min="0"
                   />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">キャンセル</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">登録</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
