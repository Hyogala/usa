import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import type { Theme } from '../types';
import Layout from '../components/Layout';
import { Eye, EyeOff, Save } from 'lucide-react';

const themes: { id: Theme; label: string; preview: string }[] = [
  { id: 'warm', label: 'ウォーム', preview: '#8B5A2B' },
  { id: 'sky', label: 'スカイ', preview: '#388EA7' },
  { id: 'forest', label: 'フォレスト', preview: '#347849' },
  { id: 'lavender', label: 'ラベンダー', preview: '#805AA8' },
  { id: 'dark', label: 'ダーク', preview: '#C89650' },
];

const SettingsPage: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const { user, logout } = useAuth();
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [local, setLocal] = useState({ ...settings });

  const handleSave = async () => {
    await updateSettings(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const update = (key: keyof typeof local, value: unknown) => {
    setLocal((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Layout title="設定">
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

        {/* Account */}
        <div className="card">
          <p style={{ margin: '0 0 0.75rem', fontWeight: 700, fontSize: '0.9rem' }}>👤 アカウント</p>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgb(var(--color-text-secondary))' }}>{user?.email}</p>
          <button className="btn-secondary" onClick={logout} style={{ marginTop: '0.75rem', width: '100%', justifyContent: 'center' }}>
            ログアウト
          </button>
        </div>

        {/* Rabbit info */}
        <div className="card">
          <p style={{ margin: '0 0 0.75rem', fontWeight: 700, fontSize: '0.9rem' }}>🐰 うさぎの情報</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            <div>
              <label>名前</label>
              <input value={local.rabbitName} onChange={(e) => update('rabbitName', e.target.value)} placeholder="うさぎの名前" />
            </div>
            <div>
              <label>品種</label>
              <input value={local.rabbitBreed} onChange={(e) => update('rabbitBreed', e.target.value)} placeholder="ホーランドロップ、ライオン など" />
            </div>
            <div>
              <label>誕生日</label>
              <input type="date" value={local.rabbitBirthdate ?? ''} onChange={(e) => update('rabbitBirthdate', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Theme */}
        <div className="card">
          <p style={{ margin: '0 0 0.75rem', fontWeight: 700, fontSize: '0.9rem' }}>🎨 カラーテーマ</p>
          <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
            {themes.map(({ id, label, preview }) => (
              <button
                key={id}
                onClick={() => update('theme', id)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.375rem',
                  padding: '0.625rem', borderRadius: '0.75rem',
                  border: `2px solid ${local.theme === id ? preview : 'rgb(var(--color-border))'}`,
                  background: local.theme === id ? `${preview}15` : 'transparent',
                  cursor: 'pointer',
                  minWidth: 60,
                }}
              >
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: preview }} />
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'rgb(var(--color-text))' }}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Feed defaults */}
        <div className="card">
          <p style={{ margin: '0 0 0.75rem', fontWeight: 700, fontSize: '0.9rem' }}>🥕 えさのデフォルト設定</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{ flex: 2 }}>
                <label>デフォルト量</label>
                <input type="number" value={local.defaultFeedAmount} onChange={(e) => update('defaultFeedAmount', Number(e.target.value))} min={0} />
              </div>
              <div style={{ flex: 1 }}>
                <label>単位</label>
                <select value={local.defaultFeedUnit} onChange={(e) => update('defaultFeedUnit', e.target.value)}>
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                  <option value="handful">掴み</option>
                </select>
              </div>
            </div>
            <div>
              <label>デフォルトのえさ種類</label>
              <select value={local.defaultFeedType} onChange={(e) => update('defaultFeedType', e.target.value)}>
                {['ペレット', '牧草', '野菜', '果物', 'おやつ', 'その他'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Timelapse settings */}
        <div className="card">
          <p style={{ margin: '0 0 0.75rem', fontWeight: 700, fontSize: '0.9rem' }}>🎬 タイムラプス設定</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            <div>
              <label>フレームレート（FPS）</label>
              <select value={local.timelapseFps} onChange={(e) => update('timelapseFps', Number(e.target.value))}>
                {[1, 2, 3, 5, 10].map((v) => <option key={v} value={v}>{v} FPS</option>)}
              </select>
            </div>
            <div>
              <label>画質</label>
              <select value={local.timelapseQuality} onChange={(e) => update('timelapseQuality', e.target.value)}>
                <option value="low">低画質（480p）</option>
                <option value="medium">中画質（854p）</option>
                <option value="high">高画質（1280p）</option>
              </select>
            </div>
          </div>
        </div>

        {/* OpenAI API */}
        <div className="card">
          <p style={{ margin: '0 0 0.375rem', fontWeight: 700, fontSize: '0.9rem' }}>🤖 OpenAI API設定</p>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>
            AI表情分析機能に使用します。キーはローカルストレージに保存され、サーバーには送信されません。
          </p>
          <div style={{ position: 'relative' }}>
            <input
              type={showApiKey ? 'text' : 'password'}
              value={local.openaiApiKey}
              onChange={(e) => update('openaiApiKey', e.target.value)}
              placeholder="sk-..."
              style={{ paddingRight: '2.5rem' }}
            />
            <button
              onClick={() => setShowApiKey(!showApiKey)}
              style={{ position: 'absolute', right: '0.625rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgb(var(--color-text-secondary))' }}
            >
              {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p style={{ margin: '0.375rem 0 0', fontSize: '0.7rem', color: 'rgb(var(--color-text-secondary))' }}>
            ⚠️ APIキーはローカルストレージのみに保存されます
          </p>
        </div>

        {/* Save button */}
        <button
          className="btn-primary"
          onClick={handleSave}
          style={{ justifyContent: 'center', padding: '0.75rem' }}
        >
          <Save size={16} />
          {saved ? '保存しました！' : '設定を保存'}
        </button>
      </div>
    </Layout>
  );
};

export default SettingsPage;
