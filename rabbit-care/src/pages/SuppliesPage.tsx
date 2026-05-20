import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Plus, Trash2, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getSupplies, addSupply, deleteSupply } from '../hooks/useFirestore';
import type { SupplyRecord } from '../types';
import Layout from '../components/Layout';
import Modal from '../components/Modal';

const categories = ['食べ物', 'トイレ用品', 'おもちゃ', 'ケージ・住居', 'グルーミング', '医療', 'その他'];

const categoryEmoji: Record<string, string> = {
  '食べ物': '🥕', 'トイレ用品': '🚽', 'おもちゃ': '🎾', 'ケージ・住居': '🏠',
  'グルーミング': '✂️', '医療': '💊', 'その他': '📦',
};

const SuppliesPage: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<SupplyRecord[]>([]);
  const [filtered, setFiltered] = useState<SupplyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [saving, setSaving] = useState(false);

  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('その他');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [quantityUnit, setQuantityUnit] = useState('');
  const [note, setNote] = useState('');

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getSupplies(user.uid);
    setRecords(data);
    setFiltered(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  useEffect(() => {
    let result = records;
    if (search) result = result.filter((r) => r.itemName.includes(search) || r.note?.includes(search));
    if (selectedCategory) result = result.filter((r) => r.category === selectedCategory);
    setFiltered(result);
  }, [search, selectedCategory, records]);

  const handleSave = async () => {
    if (!user || !itemName.trim()) return;
    setSaving(true);
    try {
      await addSupply(user.uid, {
        purchaseDate: new Date(),
        itemName: itemName.trim(),
        category,
        price: price ? Number(price) : undefined,
        quantity: quantity ? Number(quantity) : undefined,
        unit: quantityUnit || undefined,
        note: note || undefined,
      });
      setShowModal(false);
      setItemName(''); setCategory('その他'); setPrice(''); setQuantity(''); setQuantityUnit(''); setNote('');
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user || !confirm('削除しますか？')) return;
    await deleteSupply(user.uid, id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const totalSpent = filtered.reduce((s, r) => s + (r.price ?? 0), 0);

  return (
    <Layout title="用品管理">
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Summary */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>表示中の合計</p>
            <p style={{ margin: '0.125rem 0 0', fontSize: '1.25rem', fontWeight: 700, color: 'rgb(var(--color-primary))' }}>
              ¥{totalSpent.toLocaleString()}
            </p>
          </div>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> 追加
          </button>
        </div>

        {/* Search + filter */}
        <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'rgb(var(--color-text-secondary))' }} />
            <input
              placeholder="用品を検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2rem' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.375rem', overflowX: 'auto', paddingBottom: '0.125rem' }}>
            <button
              onClick={() => setSelectedCategory('')}
              style={{
                flexShrink: 0, padding: '0.25rem 0.625rem', borderRadius: '9999px',
                border: '1px solid rgb(var(--color-border))',
                background: !selectedCategory ? 'rgb(var(--color-primary))' : 'rgb(var(--color-bg))',
                color: !selectedCategory ? '#fff' : 'rgb(var(--color-text))',
                cursor: 'pointer', fontSize: '0.75rem', fontWeight: 500,
              }}
            >すべて</button>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c === selectedCategory ? '' : c)}
                style={{
                  flexShrink: 0, padding: '0.25rem 0.625rem', borderRadius: '9999px',
                  border: '1px solid rgb(var(--color-border))',
                  background: selectedCategory === c ? 'rgb(var(--color-primary))' : 'rgb(var(--color-bg))',
                  color: selectedCategory === c ? '#fff' : 'rgb(var(--color-text))',
                  cursor: 'pointer', fontSize: '0.75rem', fontWeight: 500,
                }}
              >{categoryEmoji[c]} {c}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'rgb(var(--color-text-secondary))' }}>
            <p style={{ fontSize: '2rem', margin: 0 }}>🛒</p>
            <p>用品が見つかりません</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {filtered.map((r) => (
              <div key={r.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.5rem' }}>{categoryEmoji[r.category] ?? '📦'}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>{r.itemName}</p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.125rem' }}>
                    <span className="tag">{r.category}</span>
                    {r.price && <span style={{ fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>¥{r.price.toLocaleString()}</span>}
                    {r.quantity && <span style={{ fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>{r.quantity}{r.unit}</span>}
                  </div>
                  <p style={{ margin: '0.125rem 0 0', fontSize: '0.7rem', color: 'rgb(var(--color-text-secondary))' }}>
                    {format(r.purchaseDate, 'M月d日', { locale: ja })}
                    {r.note && ` · ${r.note}`}
                  </p>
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
        <Modal title="用品を追加" onClose={() => setShowModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label>品名 *</label>
              <input value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="商品名を入力" />
            </div>

            <div>
              <label>カテゴリ</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.25rem' }}>
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    style={{
                      padding: '0.25rem 0.625rem', borderRadius: '9999px', border: '1px solid rgb(var(--color-border))',
                      background: category === c ? 'rgb(var(--color-primary))' : 'rgb(var(--color-bg))',
                      color: category === c ? '#fff' : 'rgb(var(--color-text))',
                      cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500,
                    }}
                  >{c}</button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{ flex: 1 }}>
                <label>価格（円）</label>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" min={0} />
              </div>
              <div style={{ flex: 1 }}>
                <label>数量</label>
                <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1" min={0} />
              </div>
              <div style={{ flex: 1 }}>
                <label>単位</label>
                <input value={quantityUnit} onChange={(e) => setQuantityUnit(e.target.value)} placeholder="個/kg/袋" />
              </div>
            </div>

            <div>
              <label>メモ</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="メモを入力" />
            </div>

            <button className="btn-primary" onClick={handleSave} disabled={saving || !itemName.trim()} style={{ justifyContent: 'center' }}>
              {saving ? <div className="spinner" /> : '追加する'}
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  );
};

export default SuppliesPage;
