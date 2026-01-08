import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Trash2, UserPlus } from 'lucide-react';

export default function Settings() {
  const [workers, setWorkers] = useState([]);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    loadWorkers();
  }, []);

  const loadWorkers = async () => {
    const { data } = await api.getWorkers();
    if (data) setWorkers(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await api.addWorker(newName);
    setNewName('');
    loadWorkers();
  };

  const handleDelete = async (id) => {
    if (!confirm('本当に削除しますか？')) return;
    await api.deleteWorker(id);
    loadWorkers();
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">各種設定</h2>

      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h3 className="text-lg font-bold mb-4 border-b pb-2">担当者管理</h3>

        <form onSubmit={handleAdd} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="新しい担当者名"
            className="flex-1 border p-2 rounded"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700">
            <UserPlus size={18} /> 追加
          </button>
        </form>

        <ul className="space-y-2">
          {workers.map(w => (
            <li key={w.id} className="flex justify-between items-center p-3 bg-slate-50 rounded border hover:bg-slate-100">
              <span className="font-medium">{w.name}</span>
              <button
                onClick={() => handleDelete(w.id)}
                className="text-red-500 hover:text-red-700 p-2"
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
          {workers.length === 0 && <li className="text-slate-400 text-center py-4">登録された担当者がいません</li>}
        </ul>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4 border-b pb-2">システム情報</h3>
        <div className="text-sm text-slate-600">
          <p>Version: 7.1.0 (Upgrade)</p>
          <p>Database: {api.getWorkers.toString().includes('USE_MOCK') ? 'Mock (Local)' : 'Supabase (Cloud)'}</p>
        </div>
      </div>
    </div>
  );
}
