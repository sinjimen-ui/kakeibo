import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import QRCode from 'react-qr-code';
import { ArrowLeft, Printer } from 'lucide-react';

export default function ComponentDetail() {
  const { id } = useParams();
  const [comp, setComp] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    const [cRes, hRes] = await Promise.all([
      api.getComponent(id),
      api.getComponentHistory(id)
    ]);
    if (cRes.data) setComp(cRes.data);
    if (hRes.data) setHistory(hRes.data);
    setLoading(false);
  };

  const printQR = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head><title>QR Code - ${comp.name}</title></head>
        <body style="text-align:center; padding-top: 50px;">
          <h1>${comp.name}</h1>
          <div id="qr"></div>
          <script>
            // Simple way to print is just ask user to print the page context
            // But we can't easily transfer the React component rendered SVG to new window without serialization.
            // Simplified:
            window.print();
          </script>
        </body>
      </html>
    `);
    // For a real app, we'd render the QR as image data URL and put it there.
    // Here we just trigger browser print on this page or show a modal.
    window.print();
  };

  if (loading) return <div>Loading...</div>;
  if (!comp) return <div>Not Found</div>;

  const ratio = comp.current_shots / comp.max_shots;

  return (
    <div>
      <Link to="/" className="text-slate-500 flex items-center gap-1 mb-4 hover:underline">
        <ArrowLeft size={16} /> マップへ戻る
      </Link>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Left: Info & QR */}
        <div className="w-full md:w-1/3 bg-white p-6 rounded-lg shadow h-fit">
          <h1 className="text-2xl font-bold mb-2">{comp.name}</h1>
          <div className={`text-sm px-2 py-1 rounded inline-block mb-6 ${ratio > 0.9 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {ratio > 0.9 ? 'メンテナンス推奨' : '稼働中'}
          </div>

          <div className="mb-6">
            <label className="text-xs font-bold text-slate-400 uppercase">Shots</label>
            <div className="text-3xl font-mono">{comp.current_shots.toLocaleString()} <span className="text-sm text-slate-400">/ {comp.max_shots.toLocaleString()}</span></div>
            <div className="w-full bg-slate-200 rounded-full h-3 mt-2">
              <div
                className={`h-3 rounded-full ${ratio > 0.9 ? 'bg-red-500' : 'bg-blue-500'}`}
                style={{ width: `${Math.min(ratio * 100, 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="flex flex-col items-center p-4 border rounded bg-slate-50">
            <div className="bg-white p-2 mb-2">
              <QRCode value={comp.id} size={150} />
            </div>
            <p className="text-xs text-slate-400 mb-2">ID: {comp.id}</p>
            <button onClick={printQR} className="text-sm flex items-center gap-2 text-blue-600 border border-blue-600 px-3 py-1 rounded hover:bg-blue-50">
              <Printer size={14} /> QRを印刷
            </button>
          </div>
        </div>

        {/* Right: History */}
        <div className="flex-1 bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-bold mb-4">この金型の履歴</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase">
                <tr>
                  <th className="px-4 py-2">日付</th>
                  <th className="px-4 py-2">内容</th>
                  <th className="px-4 py-2">担当</th>
                  <th className="px-4 py-2">機械</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id} className="border-b">
                    <td className="px-4 py-3">{h.date}</td>
                    <td className="px-4 py-3">{h.content}</td>
                    <td className="px-4 py-3">{h.worker}</td>
                    <td className="px-4 py-3">{h.machine}</td>
                  </tr>
                ))}
                {history.length === 0 && <tr><td colSpan="4" className="text-center py-4">履歴がありません</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
