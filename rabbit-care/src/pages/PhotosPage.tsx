import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Camera, Star, Trash2, Sparkles } from 'lucide-react';
import OpenAI from 'openai';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { getPhotos, addPhoto, deletePhoto, updatePhoto } from '../hooks/useFirestore';
import { uploadBase64Image } from '../hooks/useStorage';
import type { RabbitPhoto } from '../types';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import CameraCapture from '../components/CameraCapture';

const PhotosPage: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [photos, setPhotos] = useState<RabbitPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [showDetail, setShowDetail] = useState<RabbitPhoto | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingImage, setPendingImage] = useState<{ dataUrl: string; file: File } | null>(null);
  const [note, setNote] = useState('');

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getPhotos(user.uid);
    setPhotos(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const analyzeExpression = async (dataUrl: string): Promise<{ expression: string; detail: string }> => {
    const apiKey = settings.openaiApiKey || localStorage.getItem('openai_api_key');
    if (!apiKey) return { expression: '分析不可', detail: 'OpenAI APIキーが設定されていません' };

    const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: 'この画像に写っているうさぎの表情・感情・状態を日本語で分析してください。まず一言で表情を表すキーワード（例：リラックス、好奇心旺盛、眠そう、警戒中、元気いっぱい など）を答え、次に改行して詳細な説明を2-3文で書いてください。うさぎが写っていない場合は「うさぎが見つかりません」と答えてください。' },
          { type: 'image_url', image_url: { url: dataUrl, detail: 'low' } },
        ],
      }],
      max_tokens: 200,
    });

    const text = response.choices[0]?.message?.content ?? '';
    const lines = text.split('\n').filter((l) => l.trim());
    return {
      expression: lines[0]?.trim() ?? '不明',
      detail: lines.slice(1).join(' ').trim() || text,
    };
  };

  const handleCapture = async (dataUrl: string, file: File) => {
    setShowCamera(false);
    setPendingImage({ dataUrl, file });
    setNote('');
  };

  const handleSave = async (withAnalysis = false) => {
    if (!user || !pendingImage) return;
    setSaving(true);
    try {
      let expression: string | undefined;
      let expressionDetail: string | undefined;

      if (withAnalysis) {
        setAnalyzing(true);
        try {
          const result = await analyzeExpression(pendingImage.dataUrl);
          expression = result.expression;
          expressionDetail = result.detail;
        } catch {
          expression = '分析失敗';
        } finally {
          setAnalyzing(false);
        }
      }

      const imageUrl = await uploadBase64Image(user.uid, 'photos', pendingImage.dataUrl);
      await addPhoto(user.uid, {
        timestamp: new Date(),
        imageUrl,
        expression,
        expressionDetail,
        isBestShot: false,
        note: note || undefined,
      });
      setPendingImage(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBestShot = async (photo: RabbitPhoto) => {
    if (!user) return;
    const newVal = !photo.isBestShot;
    await updatePhoto(user.uid, photo.id, { isBestShot: newVal });
    setPhotos((prev) => prev.map((p) => p.id === photo.id ? { ...p, isBestShot: newVal } : p));
    if (showDetail?.id === photo.id) setShowDetail({ ...showDetail, isBestShot: newVal });
  };

  const handleDelete = async (id: string) => {
    if (!user || !confirm('削除しますか？')) return;
    await deletePhoto(user.uid, id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setShowDetail(null);
  };

  const handleAnalyzeExisting = async (photo: RabbitPhoto) => {
    if (!user) return;
    setAnalyzing(true);
    try {
      const result = await analyzeExpression(photo.imageUrl);
      await updatePhoto(user.uid, photo.id, { expression: result.expression, expressionDetail: result.detail });
      const updated = { ...photo, expression: result.expression, expressionDetail: result.detail };
      setPhotos((prev) => prev.map((p) => p.id === photo.id ? updated : p));
      setShowDetail(updated);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Layout title="写真">
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <button className="btn-primary" onClick={() => setShowCamera(true)} style={{ justifyContent: 'center' }}>
          <Camera size={16} /> 写真を撮る・追加する
        </button>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner" /></div>
        ) : photos.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'rgb(var(--color-text-secondary))' }}>
            <p style={{ fontSize: '2rem', margin: 0 }}>📷</p>
            <p>まだ写真がありません</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.375rem' }}>
            {photos.map((p) => (
              <div
                key={p.id}
                onClick={() => setShowDetail(p)}
                style={{ position: 'relative', paddingBottom: '100%', cursor: 'pointer', borderRadius: '0.5rem', overflow: 'hidden', background: 'rgb(var(--color-border))' }}
              >
                <img src={p.imageUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                {p.isBestShot && (
                  <div style={{ position: 'absolute', top: 4, right: 4 }}>
                    <Star size={14} fill="gold" color="gold" />
                  </div>
                )}
                {p.expression && (
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.55)', padding: '0.125rem 0.25rem' }}>
                    <p style={{ margin: 0, fontSize: '0.6rem', color: '#fff' }}>{p.expression}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showCamera && (
        <CameraCapture onCapture={handleCapture} onClose={() => setShowCamera(false)} />
      )}

      {/* Pending photo preview */}
      {pendingImage && (
        <Modal title="写真を保存" onClose={() => setPendingImage(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <img src={pendingImage.dataUrl} alt="撮影画像" style={{ width: '100%', borderRadius: '0.75rem', maxHeight: 280, objectFit: 'cover' }} />
            <div>
              <label>メモ（任意）</label>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="コメントを追加" />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="btn-secondary"
                onClick={() => handleSave(false)}
                disabled={saving}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {saving && !analyzing ? <div className="spinner" /> : '保存'}
              </button>
              <button
                className="btn-primary"
                onClick={() => handleSave(true)}
                disabled={saving}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {analyzing ? <div className="spinner" /> : <><Sparkles size={15} /> AI分析して保存</>}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Photo detail */}
      {showDetail && (
        <Modal title="写真詳細" onClose={() => setShowDetail(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <img src={showDetail.imageUrl} alt="" style={{ width: '100%', borderRadius: '0.75rem', maxHeight: 320, objectFit: 'cover' }} />
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgb(var(--color-text-secondary))' }}>
              {format(showDetail.timestamp, 'yyyy年M月d日 H:mm', { locale: ja })}
            </p>

            {showDetail.expression ? (
              <div style={{ background: 'rgb(var(--color-accent) / 0.2)', borderRadius: '0.75rem', padding: '0.75rem' }}>
                <p style={{ margin: 0, fontWeight: 700 }}>🐰 {showDetail.expression}</p>
                {showDetail.expressionDetail && (
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'rgb(var(--color-text-secondary))' }}>
                    {showDetail.expressionDetail}
                  </p>
                )}
              </div>
            ) : (
              <button
                className="btn-secondary"
                onClick={() => handleAnalyzeExisting(showDetail)}
                disabled={analyzing}
                style={{ justifyContent: 'center' }}
              >
                {analyzing ? <div className="spinner" /> : <><Sparkles size={15} /> AI表情分析</>}
              </button>
            )}

            {showDetail.note && <p style={{ margin: 0, fontSize: '0.85rem' }}>{showDetail.note}</p>}

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="btn-secondary"
                onClick={() => handleToggleBestShot(showDetail)}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Star size={15} fill={showDetail.isBestShot ? 'gold' : 'none'} color={showDetail.isBestShot ? 'gold' : 'currentColor'} />
                {showDetail.isBestShot ? 'ベスト解除' : 'ベストショット'}
              </button>
              <button className="btn-danger" onClick={() => handleDelete(showDetail.id)} style={{ flex: 1, justifyContent: 'center' }}>
                <Trash2 size={15} /> 削除
              </button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
};

export default PhotosPage;
