import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import Layout from '../components/Layout';

interface FAQItem { q: string; a: string; }
interface Section { title: string; emoji: string; faqs: FAQItem[]; }

const helpData: Section[] = [
  {
    title: 'うんち記録',
    emoji: '💩',
    faqs: [
      { q: 'うんちはどうやって記録しますか？', a: 'うんちページの「記録する」ボタンをタップします。カウンターでうんちの数を入力し、オプションで写真やメモを追加できます。「カメラ」ボタンから直接撮影もできます。' },
      { q: 'うんちの写真を撮るには？', a: '「カメラ」ボタンをタップするか、記録モーダル内の「撮影」ボタンを使います。カメラへのアクセス許可が必要です。' },
      { q: 'うんちが少ない・多い場合は？', a: '健康なうさぎは1日に100〜300個程度のうんちをします。急激な減少や停止は腸閉塞の可能性があるので獣医師に相談してください。' },
    ],
  },
  {
    title: 'えさ記録',
    emoji: '🥕',
    faqs: [
      { q: 'えさの記録方法は？', a: 'えさページの「えさを記録」をタップし、種類・量・単位を選択して保存します。種類はペレット・牧草・野菜・果物・おやつから選べます。' },
      { q: 'デフォルトの量を変えたい', a: '設定ページの「えさのデフォルト設定」から量・単位・種類のデフォルト値を変更できます。' },
    ],
  },
  {
    title: '写真・AI分析',
    emoji: '📷',
    faqs: [
      { q: 'AI表情分析はどう使いますか？', a: '写真撮影後に「AI分析して保存」をタップすると、OpenAI GPT-4oがうさぎの表情を分析します。事前に設定ページでOpenAI APIキーの入力が必要です。' },
      { q: 'OpenAI APIキーはどこで取得できますか？', a: 'OpenAIの公式サイト（platform.openai.com）でアカウントを作成し、APIキーを発行してください。キーは設定ページに入力します。ローカルストレージのみに保存され、サーバーには送信されません。' },
      { q: 'ベストショットとは？', a: '写真詳細画面で⭐ボタンをタップするとベストショットに設定されます。アルバムページで一覧表示できます。' },
    ],
  },
  {
    title: 'アルバム・タイムラプス',
    emoji: '🎬',
    faqs: [
      { q: 'タイムラプスを作るには？', a: 'アルバムページの「タイムラプス」タブを開き、「タイムラプス生成」ボタンをタップします。2枚以上の写真が必要です。生成後は再生・ダウンロードができます。' },
      { q: 'タイムラプスの画質を変更したい', a: '設定ページの「タイムラプス設定」からフレームレート（FPS）と画質（480p/854p/1280p）を変更できます。' },
      { q: '今週のベストショットとは？', a: 'アルバムページの「ベストショット」タブに今週撮影した写真が表示されます。⭐ボタンでベストショットに設定できます。' },
    ],
  },
  {
    title: '設定・テーマ',
    emoji: '🎨',
    faqs: [
      { q: 'カラーテーマを変えたい', a: '設定ページの「カラーテーマ」からウォーム・スカイ・フォレスト・ラベンダー・ダークの5種類から選べます。選択後「設定を保存」をタップしてください。' },
      { q: 'うさぎの名前を設定したい', a: '設定ページの「うさぎの情報」から名前・品種・誕生日を入力できます。名前はホーム画面のご挨拶に表示されます。' },
    ],
  },
  {
    title: 'アカウント・データ',
    emoji: '🔐',
    faqs: [
      { q: 'データはどこに保存されますか？', a: 'すべてのデータはFirebase（Googleのクラウドサービス）に安全に保存されます。ログインすれば複数デバイスで同じデータを参照できます。' },
      { q: 'Googleアカウントでログインできますか？', a: 'はい。ログインページの「Googleでログイン」ボタンからGoogleアカウントでサインインできます。' },
      { q: 'データを削除するには？', a: '各レコードの削除ボタン（ゴミ箱アイコン）から個別に削除できます。アカウント全体のデータ削除については管理者にお問い合わせください。' },
    ],
  },
];

const FAQItem: React.FC<{ item: FAQItem }> = ({ item }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid rgb(var(--color-border))', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.25rem 0', textAlign: 'left' }}
      >
        {open ? <ChevronDown size={16} style={{ flexShrink: 0, marginTop: 2, color: 'rgb(var(--color-primary))' }} /> : <ChevronRight size={16} style={{ flexShrink: 0, marginTop: 2 }} />}
        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'rgb(var(--color-text))' }}>{item.q}</span>
      </button>
      {open && (
        <p style={{ margin: '0.25rem 0 0 1.5rem', fontSize: '0.82rem', color: 'rgb(var(--color-text-secondary))', lineHeight: 1.7 }}>
          {item.a}
        </p>
      )}
    </div>
  );
};

const HelpPage: React.FC = () => {
  return (
    <Layout title="ヘルプ">
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '2.5rem', margin: 0 }}>🐰</p>
          <p style={{ margin: '0.25rem 0 0', fontWeight: 700, fontSize: '1rem', color: 'rgb(var(--color-primary))' }}>うさぎケア ヘルプ</p>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'rgb(var(--color-text-secondary))' }}>よくある質問</p>
        </div>

        {helpData.map((section) => (
          <div key={section.title} className="card">
            <p style={{ margin: '0 0 0.75rem', fontWeight: 700, fontSize: '0.9rem' }}>
              {section.emoji} {section.title}
            </p>
            {section.faqs.map((faq, i) => <FAQItem key={i} item={faq} />)}
          </div>
        ))}

        <div className="card" style={{ textAlign: 'center', padding: '1.25rem' }}>
          <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>うさぎの健康について</p>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.78rem', color: 'rgb(var(--color-text-secondary))' }}>
            体調の変化が気になる場合は、迷わずかかりつけの獣医師に相談してください。<br />
            このアプリは記録補助ツールであり、医療アドバイスを提供するものではありません。
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default HelpPage;
