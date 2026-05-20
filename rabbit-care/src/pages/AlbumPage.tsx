import React, { useEffect, useRef, useState } from 'react';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Star, Film, Download } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { getPhotos, updatePhoto } from '../hooks/useFirestore';
import type { RabbitPhoto } from '../types';
import Layout from '../components/Layout';

type Tab = 'bestshots' | 'timelapse';

const AlbumPage: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [tab, setTab] = useState<Tab>('bestshots');
  const [photos, setPhotos] = useState<RabbitPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [timelapseUrl, setTimelapseUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getPhotos(user.uid, 300);
    setPhotos(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const weekStart = startOfWeek(new Date(), { locale: ja });
  const weekEnd = endOfWeek(new Date(), { locale: ja });
  const weekPhotos = photos.filter((p) => p.timestamp >= weekStart && p.timestamp <= weekEnd);
  const bestShots = photos.filter((p) => p.isBestShot);

  const toggleBestShot = async (photo: RabbitPhoto) => {
    if (!user) return;
    const newVal = !photo.isBestShot;
    await updatePhoto(user.uid, photo.id, { isBestShot: newVal });
    setPhotos((prev) => prev.map((p) => p.id === photo.id ? { ...p, isBestShot: newVal } : p));
  };

  const generateTimelapse = async () => {
    const sortedPhotos = [...photos].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    if (sortedPhotos.length < 2) {
      alert('タイムラプス作成には2枚以上の写真が必要です');
      return;
    }

    setGenerating(true);
    setTimelapseUrl(null);
    setProgress(0);

    try {
      const canvas = canvasRef.current!;
      const W = settings.timelapseQuality === 'high' ? 1280 : settings.timelapseQuality === 'medium' ? 854 : 480;
      const H = Math.round(W * 0.75);
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d')!;

      const fps = settings.timelapseFps;
      const stream = canvas.captureStream(fps);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 2_000_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

      recorder.start();

      for (let i = 0; i < sortedPhotos.length; i++) {
        setProgress(Math.round((i / sortedPhotos.length) * 100));
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            ctx.clearRect(0, 0, W, H);
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, W, H);

            const scale = Math.min(W / img.width, H / img.height);
            const sw = img.width * scale;
            const sh = img.height * scale;
            ctx.drawImage(img, (W - sw) / 2, (H - sh) / 2, sw, sh);

            // Date overlay
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(0, H - 32, W, 32);
            ctx.fillStyle = '#fff';
            ctx.font = `${Math.round(W * 0.022)}px sans-serif`;
            ctx.fillText(format(sortedPhotos[i].timestamp, 'yyyy/M/d H:mm'), 12, H - 10);

            setTimeout(resolve, 1000 / fps);
          };
          img.onerror = () => setTimeout(resolve, 1000 / fps);
          img.src = sortedPhotos[i].imageUrl;
        });
      }

      setProgress(100);
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
      recorder.stop();

      await new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
      const blob = new Blob(chunks, { type: 'video/webm' });
      setTimelapseUrl(URL.createObjectURL(blob));
    } finally {
      setGenerating(false);
    }
  };

  const downloadTimelapse = () => {
    if (!timelapseUrl) return;
    const a = document.createElement('a');
    a.href = timelapseUrl;
    a.download = `rabbit_timelapse_${format(new Date(), 'yyyyMMdd')}.webm`;
    a.click();
  };

  return (
    <Layout title="アルバム">
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', background: 'rgb(var(--color-bg))', borderRadius: '0.5rem', padding: '0.25rem' }}>
          {([['bestshots', '⭐ ベストショット'], ['timelapse', '🎬 タイムラプス']] as [Tab, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1, padding: '0.5rem', border: 'none', borderRadius: '0.375rem', cursor: 'pointer',
                background: tab === t ? 'rgb(var(--color-primary))' : 'transparent',
                color: tab === t ? '#fff' : 'rgb(var(--color-text-secondary))',
                fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
              }}
            >{label}</button>
          ))}
        </div>

        {tab === 'bestshots' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* This week */}
            <div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: 'rgb(var(--color-text-secondary))' }}>
                今週のベストショット候補
                <span style={{ fontSize: '0.75rem', marginLeft: '0.5rem' }}>
                  {format(weekStart, 'M/d', { locale: ja })} – {format(weekEnd, 'M/d', { locale: ja })}
                </span>
              </h3>
              {loading ? <div className="spinner" /> : weekPhotos.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'rgb(var(--color-text-secondary))' }}>今週の写真はありません</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.375rem' }}>
                  {weekPhotos.map((p) => (
                    <div key={p.id} style={{ position: 'relative', paddingBottom: '100%', borderRadius: '0.5rem', overflow: 'hidden', background: 'rgb(var(--color-border))' }}>
                      <img src={p.imageUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        onClick={() => toggleBestShot(p)}
                        style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Star size={14} fill={p.isBestShot ? 'gold' : 'none'} color={p.isBestShot ? 'gold' : '#fff'} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* All best shots */}
            <div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: 'rgb(var(--color-text-secondary))' }}>
                ⭐ ベストショット ({bestShots.length}枚)
              </h3>
              {loading ? <div className="spinner" /> : bestShots.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', color: 'rgb(var(--color-text-secondary))' }}>
                  <p>写真ページで⭐ を付けてください</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {bestShots.map((p) => (
                    <div key={p.id} className="card" style={{ padding: '0.5rem' }}>
                      <img src={p.imageUrl} alt="" style={{ width: '100%', borderRadius: '0.625rem', maxHeight: 220, objectFit: 'cover' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.375rem' }}>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgb(var(--color-text-secondary))' }}>
                          {format(p.timestamp, 'yyyy/M/d H:mm', { locale: ja })}
                          {p.expression && ` · ${p.expression}`}
                        </p>
                        <button onClick={() => toggleBestShot(p)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                          <Star size={16} fill="gold" color="gold" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'timelapse' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card">
              <p style={{ margin: '0 0 0.375rem', fontWeight: 600 }}>毎日の成長タイムラプス</p>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: 'rgb(var(--color-text-secondary))' }}>
                {photos.length}枚の写真から動画を生成します
              </p>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn-primary"
                  onClick={generateTimelapse}
                  disabled={generating || photos.length < 2}
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  {generating ? (
                    <>{<div className="spinner" />} 生成中 {progress}%</>
                  ) : (
                    <><Film size={15} /> タイムラプス生成</>
                  )}
                </button>
                {timelapseUrl && (
                  <button className="btn-secondary" onClick={downloadTimelapse} style={{ justifyContent: 'center' }}>
                    <Download size={15} /> 保存
                  </button>
                )}
              </div>

              {generating && (
                <div style={{ marginTop: '0.75rem' }}>
                  <div style={{ background: 'rgb(var(--color-border))', borderRadius: '9999px', height: 6 }}>
                    <div style={{ background: 'rgb(var(--color-primary))', height: 6, borderRadius: '9999px', width: `${progress}%`, transition: 'width 0.3s' }} />
                  </div>
                </div>
              )}
            </div>

            {timelapseUrl && (
              <div className="card" style={{ padding: '0.5rem' }}>
                <video
                  src={timelapseUrl}
                  controls
                  style={{ width: '100%', borderRadius: '0.75rem', maxHeight: 300 }}
                  playsInline
                />
              </div>
            )}

            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AlbumPage;
