import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Plus, Minus, Trash2, Camera } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getPoops, addPoop, deletePoop } from '../hooks/useFirestore';
import { uploadBase64Image } from '../hooks/useStorage';
import type { PoopRecord } from '../types';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import CameraCapture from '../components/CameraCapture';

const PoopPage: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<PoopRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [count, setCount] = useState(1);
  const [note, setNote] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getPoops(user.uid);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const handleCapture = (dataUrl: string, file: File) => {
    setCapturedImage(dataUrl);
    setCapturedFile(file);
    setShowCamera(false);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      let imageUrl: string | undefined;
      if (capturedFile) {
        imageUrl = await uploadBase64Image(user.uid, 'poops', capturedImage!);
      }
      await addPoop(user.uid, {
        timestamp: new Date(),
        count,
        imageUrl,
        note: note || undefined,
      });
      setShowModal(false);
      setCount(1);
      setNote('');
      setCapturedImage(null);
      setCapturedFile(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user || !confirm('削除しますか？')) return;
    await deletePoop(user.uid, id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayRecords = records.filter((r) => r.timestamp >= today);
  const todayCount = todayRecords.reduce((s, r) => s + r.count, 0);

  return (
    <Layout title="うんち記録">
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Today summary */}
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgb(var(--color-text-secondary))' }}>今日のうんち合計</p>
          <p style={{ margin: '0.25rem 0', fontSize: '3rem', fontWeight: 900, color: 'rgb(var(--color-primary))' }}>
            {todayCount}<span style={{ fontSize: '1rem', fontWeight: 400 }}>個</span>
          </p>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>{todayRecords.length}回の記録</p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { setShowModal(true); }}>
            <Plus size={16} /> 記録する
          </button>
          <button className="btn-secondary" onClick={() => setShowCamera(true)}>
            <Camera size={16} /> カメラ
          </button>
        </div>

        {/* Records */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : records.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'rgb(var(--color-text-secondary))' }}>
            <p style={{ fontSize: '2rem', margin: 0 }}>💩</p>
            <p>まだ記録がありません</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {records.map((r) => (
              <div key={r.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {r.imageUrl && (
                  <img src={r.imageUrl} alt="うんち" style={{ width: 52, height: 52, borderRadius: '0.5rem', objectFit: 'cover' }} />
                )}
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>💩 × {r.count}個</p>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>
                    {format(r.timestamp, 'M月d日 H:mm', { locale: ja })}
                  </p>
                  {r.note && <p style={{ margin: '0.125rem 0 0', fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>{r.note}</p>}
                </div>
                <button onClick={() => handleDelete(r.id)} className="btn-danger" style={{ padding: '0.375rem' }}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCamera && (
        <CameraCapture onCapture={handleCapture} onClose={() => setShowCamera(false)} />
      )}

      {showModal && (
        <Modal title="うんちを記録" onClose={() => setShowModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {capturedImage && (
              <img src={capturedImage} alt="撮影画像" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: '0.75rem' }} />
            )}

            <div>
              <label>うんちの数</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem' }}>
                <button className="btn-secondary" style={{ padding: '0.5rem' }} onClick={() => setCount(Math.max(1, count - 1))}>
                  <Minus size={16} />
                </button>
                <span style={{ fontSize: '2rem', fontWeight: 800, flex: 1, textAlign: 'center', color: 'rgb(var(--color-primary))' }}>{count}</span>
                <button className="btn-secondary" style={{ padding: '0.5rem' }} onClick={() => setCount(count + 1)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div>
              <label>メモ（任意）</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="色、形など気になったことを記録" />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {!capturedImage && (
                <button className="btn-secondary" onClick={() => { setShowModal(false); setShowCamera(true); }}>
                  <Camera size={16} /> 撮影
                </button>
              )}
              <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                {saving ? <div className="spinner" /> : '記録する'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
};

export default PoopPage;
