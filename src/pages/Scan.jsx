import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Search } from 'lucide-react';

export default function Scan() {
  const navigate = useNavigate();
  const [manualId, setManualId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    function onScanSuccess(decodedText, decodedResult) {
      // Handle the scanned code as you like, for example:
      console.log(`Code matched = ${decodedText}`, decodedResult);
      scanner.clear();
      navigate(`/components/${decodedText}`);
    }

    function onScanFailure(error) {
      // handle scan failure, usually better to ignore and keep scanning.
      // console.warn(`Code scan error = ${error}`);
    }

    scanner.render(onScanSuccess, onScanFailure);

    return () => {
      scanner.clear().catch(error => {
        console.error("Failed to clear html5-qrcode scanner. ", error);
      });
    };
  }, [navigate]);

  const handleManual = (e) => {
    e.preventDefault();
    if (manualId) navigate(`/components/${manualId}`);
  };

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">QRコードスキャン</h2>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div id="reader" className="w-full"></div>
        <p className="text-center text-sm text-slate-400 mt-2">カメラへのアクセスを許可してください</p>
      </div>

      <div className="text-center mb-4 text-slate-500">- または -</div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="font-bold mb-4">ID手動入力</h3>
        <form onSubmit={handleManual} className="flex gap-2">
          <input
            type="text"
            placeholder="部品IDを入力"
            className="flex-1 border p-2 rounded"
            value={manualId}
            onChange={e => setManualId(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
            <Search size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
