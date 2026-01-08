import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { checkAndNotify } from '../services/notifications';
import { Link } from 'react-router-dom';
import { Plus, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newComp, setNewComp] = useState({ name: '', max_shots: 10000 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const { data } = await api.getComponents();
    if (data) {
      setComponents(data);
      // Check notifications
      data.forEach(checkAndNotify);
    }
    setLoading(false);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newComp.name) return;
    await api.addComponent(newComp);
    setShowModal(false);
    setNewComp({ name: '', max_shots: 10000 });
    loadData();
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">構成マップ (稼働状況)</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <Plus size={18} /> 新規登録
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {components.map((comp) => {
          const ratio = comp.current_shots / comp.max_shots;
          const isDanger = ratio >= 0.9;
          const isWarning = ratio >= 0.7;

          return (
            <Link
              key={comp.id}
              to={`/components/${comp.id}`}
              className={`
                relative p-4 border-2 rounded-lg bg-white shadow-sm hover:shadow-md transition-all cursor-pointer
                ${isDanger ? 'border-red-500 animate-pulse bg-red-50' : 'border-slate-200'}
              `}
            >
              {isDanger && (
                <div className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1 shadow">
                  <AlertTriangle size={16} />
                </div>
              )}
              <h3 className="font-bold text-lg mb-2 text-center">{comp.name}</h3>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Shots</span>
                  <span>{comp.current_shots} / {comp.max_shots}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${isDanger ? 'bg-red-500' : isWarning ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{ width: `${Math.min(ratio * 100, 100)}%` }}
                  ></div>
                </div>
                <div className="text-center text-xs font-mono mt-1">
                  {(ratio * 100).toFixed(1)}%
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-xl">
            <h3 className="text-lg font-bold mb-4">新規金型登録</h3>
            <form onSubmit={handleAdd}>
              <div className="mb-4">
                <label className="block text-sm font-bold mb-1">部品名</label>
                <input
                  type="text"
                  value={newComp.name}
                  onChange={e => setNewComp({...newComp, name: e.target.value})}
                  className="w-full border p-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-bold mb-1">限界ショット数</label>
                <input
                  type="number"
                  value={newComp.max_shots}
                  onChange={e => setNewComp({...newComp, max_shots: Number(e.target.value)})}
                  className="w-full border p-2 rounded"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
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
