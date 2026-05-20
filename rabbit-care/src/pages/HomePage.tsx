import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { getPoops, getFeeds, getPhotos } from '../hooks/useFirestore';
import type { FeedRecord, RabbitPhoto } from '../types';
import Layout from '../components/Layout';

const HomePage: React.FC = () => {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [todayPoops, setTodayPoops] = useState(0);
  const [todayPoopCount, setTodayPoopCount] = useState(0);
  const [latestFeed, setLatestFeed] = useState<FeedRecord | null>(null);
  const [latestPhoto, setLatestPhoto] = useState<RabbitPhoto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    Promise.all([getPoops(user.uid, 50), getFeeds(user.uid, 5), getPhotos(user.uid, 5)])
      .then(([poops, feeds, photos]) => {
        const todayP = poops.filter((p) => p.timestamp >= today);
        setTodayPoops(todayP.length);
        setTodayPoopCount(todayP.reduce((s, p) => s + p.count, 0));
        setLatestFeed(feeds[0] ?? null);
        setLatestPhoto(photos[0] ?? null);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const now = new Date();

  return (
    <Layout>
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Greeting */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {latestPhoto ? (
            <img src={latestPhoto.imageUrl} alt="うさぎ" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgb(var(--color-primary))' }} />
          ) : (
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgb(var(--color-accent) / 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>🐰</div>
          )}
          <div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgb(var(--color-text-secondary))' }}>
              {format(now, 'M月d日（E）', { locale: ja })}
            </p>
            <p style={{ margin: '0.125rem 0 0', fontWeight: 700, color: 'rgb(var(--color-text))' }}>
              {settings.rabbitName ? `${settings.rabbitName}、今日も元気かな？` : 'おはようございます！'}
            </p>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>
              {user?.email}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="card" onClick={() => navigate('/poop')} style={{ cursor: 'pointer' }}>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>今日のうんち</p>
            {loading ? <div className="spinner" style={{ marginTop: 4 }} /> : (
              <>
                <p style={{ margin: '0.25rem 0 0', fontSize: '1.75rem', fontWeight: 800, color: 'rgb(var(--color-primary))' }}>
                  {todayPoopCount}<span style={{ fontSize: '0.875rem', fontWeight: 400 }}>個</span>
                </p>
                <p style={{ margin: 0, fontSize: '0.7rem', color: 'rgb(var(--color-text-secondary))' }}>{todayPoops}回記録</p>
              </>
            )}
          </div>

          <div className="card" onClick={() => navigate('/feed')} style={{ cursor: 'pointer' }}>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>最後のごはん</p>
            {loading ? <div className="spinner" style={{ marginTop: 4 }} /> : latestFeed ? (
              <>
                <p style={{ margin: '0.25rem 0 0', fontSize: '1.1rem', fontWeight: 700, color: 'rgb(var(--color-primary))' }}>
                  {latestFeed.amount}{latestFeed.unit}
                </p>
                <p style={{ margin: 0, fontSize: '0.7rem', color: 'rgb(var(--color-text-secondary))' }}>
                  {format(latestFeed.timestamp, 'H:mm')} · {latestFeed.feedType}
                </p>
              </>
            ) : (
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'rgb(var(--color-text-secondary))' }}>記録なし</p>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="card">
          <p style={{ margin: '0 0 0.75rem', fontWeight: 700, fontSize: '0.9rem' }}>クイックアクション</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
            {[
              { label: 'うんち記録', emoji: '💩', path: '/poop' },
              { label: 'えさ記録', emoji: '🥕', path: '/feed' },
              { label: '写真撮影', emoji: '📷', path: '/photos' },
              { label: '用品追加', emoji: '🛒', path: '/supplies' },
            ].map(({ label, emoji, path }) => (
              <button
                key={path}
                onClick={() => navigate(path)}
                style={{
                  background: 'rgb(var(--color-accent) / 0.15)',
                  border: '1px solid rgb(var(--color-border))',
                  borderRadius: '0.75rem',
                  padding: '0.75rem 0.25rem',
                  cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
                }}
              >
                <span style={{ fontSize: '1.5rem' }}>{emoji}</span>
                <span style={{ fontSize: '0.65rem', color: 'rgb(var(--color-text-secondary))', textAlign: 'center' }}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Latest photo */}
        {latestPhoto && (
          <div className="card" onClick={() => navigate('/photos')} style={{ cursor: 'pointer' }}>
            <p style={{ margin: '0 0 0.5rem', fontWeight: 700, fontSize: '0.9rem' }}>最新の写真</p>
            <img
              src={latestPhoto.imageUrl}
              alt="最新のうさぎ"
              style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: '0.75rem' }}
            />
            {latestPhoto.expression && (
              <div style={{ marginTop: '0.5rem' }}>
                <span className="tag">😊 {latestPhoto.expression}</span>
              </div>
            )}
          </div>
        )}

        {/* Logout */}
        <button className="btn-secondary" onClick={logout} style={{ width: '100%', justifyContent: 'center' }}>
          ログアウト
        </button>
      </div>
    </Layout>
  );
};

export default HomePage;
