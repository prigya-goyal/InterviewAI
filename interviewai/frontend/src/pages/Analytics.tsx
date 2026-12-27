import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { aiService } from '@/services/aiService';
import { dashboardService } from '@/services/dashboardService';
import { Card, DifficultyBadge, Skeleton } from '@/components/ui';
import type { AnalyticsData } from '@/types';

const WEEKS = 12;

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState('');
  const [recommendations, setRecommendations] = useState<{ topic: string; difficulty: string; reason: string }[]>([]);
  const [loadingAi, setLoadingAi] = useState(true);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    dashboardService
      .analytics()
      .then(setAnalytics)
      .catch((err) => setError(err.message));
    aiService
      .getRecommendations()
      .then((res) => setRecommendations(res.recommendations))
      .catch((err) => setAiError(err.message))
      .finally(() => setLoadingAi(false));
  }, []);

  // Twelve columns of seven days, ending today (UTC, like the server's dates).
  const heat = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const day = new Date(Date.now() - (WEEKS * 7 - 1 - i) * 86400000).toISOString().slice(0, 10);
    return { day, count: analytics?.activity[day] || 0 };
  });

  if (error) return <p className="text-ink-muted">Couldn't load your analytics: {error}</p>;
  if (!analytics) return <Skeleton className="h-96 w-full" />;
  const { weakTopics, byDifficulty } = analytics;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-signal" />
        <h1 className="font-display text-2xl text-ink">Analytics</h1>
      </div>

      <Card>
        <h2 className="font-display text-sm text-ink mb-4">Coding Activity</h2>
        <div className="grid grid-flow-col auto-cols-max grid-rows-7 gap-1 overflow-x-auto pb-2">
          {heat.map(({ day, count }) => (
            <div
              key={day}
              title={`${day}: ${count} submission${count === 1 ? '' : 's'}`}
              className="h-3 w-3 rounded-sm"
              style={{
                backgroundColor: count === 0 ? '#161C27' : count === 1 ? '#075E43' : count <= 3 ? '#0A8F63' : '#00E6A0',
              }}
            />
          ))}
        </div>
        <p className="text-xs text-ink-faint mt-2">Last {WEEKS} weeks · less → more active</p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h2 className="font-display text-sm text-ink mb-4">Weakest Topics</h2>
          {weakTopics.length ? (
            <div className="flex gap-2 flex-wrap">
              {weakTopics.map((t) => (
                <span key={t} className="tag !text-difficulty-hard !border-difficulty-hard/30">
                  {t}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">Not enough submission history yet to detect weak spots.</p>
          )}
        </Card>

        <Card>
          <h2 className="font-display text-sm text-ink mb-4">Problems Solved by Difficulty</h2>
          <div className="space-y-3">
            {byDifficulty.map(({ difficulty, solved, total }) => (
              <div key={difficulty} className="flex items-center gap-3">
                <DifficultyBadge difficulty={difficulty} />
                <div className="flex-1 h-1.5 rounded-full bg-surface-raised overflow-hidden">
                  <div className="h-full bg-mint rounded-full" style={{ width: `${total ? (solved / total) * 100 : 0}%` }} />
                </div>
                <span className="text-xs font-mono text-ink-muted">
                  {solved}/{total}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="font-display text-sm text-ink mb-4">AI-Recommended Topics</h2>
        {loadingAi ? (
          <Skeleton className="h-32 w-full" />
        ) : recommendations.length ? (
          <div className="space-y-2">
            {recommendations.map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-surface-raised">
                <div>
                  <p className="text-sm text-ink">{r.topic}</p>
                  <p className="text-xs text-ink-faint mt-0.5">{r.reason}</p>
                </div>
                <DifficultyBadge difficulty={r.difficulty as 'Easy' | 'Medium' | 'Hard'} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-muted">{aiError || 'No recommendations yet.'}</p>
        )}
      </Card>
    </div>
  );
}
