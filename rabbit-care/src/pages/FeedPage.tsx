import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { getFeeds, addFeed, deleteFeed } from '../hooks/useFirestore';
import type { FeedRecord } from '../types';
import Layout from '../components/Layout';
import Modal from '../components/Modal';

const feedTypes = ['ペレット', '牧草', '野菜', '果物', 'おやつ', 'その他'];

const FeedPage: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [records, setRecords] = useState<FeedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState(settings.defaultFeedAmount);
  const [unit, setUnit] = useState<'g' | 'ml' | 'handful'>(settings.defaultFeedUnit);
  const [feedType, setFeedType] = useState(settings.defaultFeedType);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getFeeds(user.uid);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const openModal = () => {
    setAmount(settings.defaultFeedAmount);
    setUnit(settings.defaultFeedUnit);
    setFeedType(settings.defaultFeedType);
    setNote('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await addFeed(user.uid, { timestamp: new Date(), amount, unit, feedType, note: note || undefined });
      setShowModal(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user || !confirm('削除しますか？')) return;
    await deleteFeed(user.uid, id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayRecords = records.filter((r) => r.timestamp >= today);

  const unitLabel = (u: string) => ({ g: 'g', ml: 'ml', handful: '掴み' }[u] ?? u);

  return (
    <Layout title="えさ記録">
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Today summary */}
        <div className="card" style={{ display: 'flex', gap: '0.75rem' }}>
          {['ペレット', '牧草', '野菜'].map((type) => {
            const filtered = todayRecords.filter((r) => r.feedType === type);
            const total = filtered.reduce((s, r) => s + r.amount, 0);
            return (
              <div key={type} style={{ flex: 1, textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '0.7rem', color: 'rgb(var(--color-text-secondary))' }}>{type}</p>
                <p style={{ margin: '0.125rem 0 0', fontSize: '1.1rem', fontWeight: 700, color: 'rgb(var(--color-primary))' }}>
                  {total > 0 ? `${total}g` : '-'}
                </p>
              </div>
            );
          })}
        </div>

        <button className="btn-primary" onClick={openModal} style={{ justifyContent: 'center' }}>
          <Plus size={16} /> えさを記録
        </button>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : records.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'rgb(var(--color-text-secondary))' }}>
            <p style={{ fontSize: '2rem', margin: 0 }}>🥕</p>
            <p>まだ記録がありません</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {records.map((r) => (
              <div key={r.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ fontSize: '1.5rem' }}>
                  {r.feedType === 'ペレット' ? '🟤' : r.feedType === '牧草' ? '🌿' : r.feedType === '野菜' ? '🥦' : r.feedType === '果物' ? '🍎' : '🍪'}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>{r.feedType} {r.amount}{unitLabel(r.unit)}</p>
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

      {showModal && (
        <Modal title="えさを記録" onClose={() => setShowModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label>種類</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.25rem' }}>
                {feedTypes.map((t) => (
                  <button
                    key={t}
                    onClick={() => setFeedType(t)}
                    style={{
                      padding: '0.375rem 0.75rem', borderRadius: '9999px', border: '1px solid rgb(var(--color-border))',
                      background: feedType === t ? 'rgb(var(--color-primary))' : 'rgb(var(--color-bg))',
                      color: feedType === t ? '#fff' : 'rgb(var(--color-text))',
                      cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500,
                    }}
                  >{t}</button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{ flex: 2 }}>
                <label>量</label>
                <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} min={0} />
              </div>
              <div style={{ flex: 1 }}>
                <label>単位</label>
                <select value={unit} onChange={(e) => setUnit(e.target.value as 'g' | 'ml' | 'handful')}>
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                  <option value="handful">掴み</option>
                </select>
              </div>
            </div>

            <div>
              <label>メモ（任意）</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="気になったことなど" />
            </div>

            <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ justifyContent: 'center' }}>
              {saving ? <div className="spinner" /> : '記録する'}
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  );
};

export default FeedPage;
