import { PassCard } from '../components/illustrations';
import React, { useState } from 'react';
import { ParticipantNotice, ParticipantScheduleItem, QueuedOfflineScan } from './types';
import { OfflineScanQueueManager } from './OfflineScanQueue';

export const ParticipantApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'schedule' | 'notices' | 'pass'>('schedule');
  const [offlineQueueManager] = useState(() => new OfflineScanQueueManager());
  const [queuedCount, setQueuedCount] = useState(() => offlineQueueManager.getQueue().length);
  const [checkedInSessions, setCheckedInSessions] = useState<Record<string, boolean>>({});

  const schedule: ParticipantScheduleItem[] = [
    {
      sessionId: 'ses_opening',
      title: 'Opening Ceremony & Keynote',
      venueName: 'Open Air Theatre (Campus 6)',
      building: 'Campus 6',
      timeWindow: '09:00 AM - 11:00 AM',
      isRelocated: true,
      checkedIn: !!checkedInSessions['ses_opening'],
    },
    {
      sessionId: 'ses_keynote_ai',
      title: 'AI in Event Operations',
      venueName: 'Auditorium (Campus 7)',
      building: 'Campus 7',
      timeWindow: '11:30 AM - 01:00 PM',
      isRelocated: true,
      checkedIn: !!checkedInSessions['ses_keynote_ai'],
    },
    {
      sessionId: 'ses_panel_tech',
      title: 'Future of Tech Panel',
      venueName: 'Conference Hall (Campus 13)',
      building: 'Campus 13',
      timeWindow: '02:00 PM - 03:30 PM',
      isRelocated: true,
      checkedIn: !!checkedInSessions['ses_panel_tech'],
    },
  ];

  const notices: ParticipantNotice[] = [
    {
      noticeId: 'notif_01',
      sessionTitle: 'Opening Ceremony & Keynote',
      oldVenue: 'Main Auditorium (Campus 6)',
      newVenue: 'Open Air Theatre (Campus 6)',
      effectiveTime: '09:00 AM',
      actionRequired: 'Please proceed directly to Open Air Theatre (Gate 1 entry).',
      timestamp: '08:05 AM',
    },
    {
      noticeId: 'notif_02',
      sessionTitle: 'AI in Event Operations',
      oldVenue: 'Main Auditorium (Campus 6)',
      newVenue: 'Auditorium (Campus 7)',
      effectiveTime: '11:30 AM',
      actionRequired: 'Take Campus Shuttle 1 or 5-minute walkway to Campus 7 Auditorium.',
      timestamp: '08:10 AM',
    },
  ];

  const handleSimulateCheckIn = (sessionId: string) => {
    setCheckedInSessions(prev => ({ ...prev, [sessionId]: true }));
    const scan: QueuedOfflineScan = {
      scanId: `scn_${Date.now()}`,
      token: `token_part_op_001_${sessionId}`,
      sessionId,
      venueId: 'ven_oat',
      timestamp: new Date().toISOString(),
      idempotencyKey: `idem_pwa_part_001_${sessionId}`,
    };
    offlineQueueManager.enqueueScan(scan);
    setQueuedCount(offlineQueueManager.getQueue().length);
  };

  const tabs: Array<{ id: typeof activeTab; label: string; count?: number }> = [
    { id: 'schedule', label: 'Schedule' },
    { id: 'notices', label: 'Changes', count: notices.length },
    { id: 'pass', label: 'My pass' },
  ];

  return (
    <div className="max-w-xl mx-auto p-4 text-ink-50 font-sans">
      <header className="mb-4 pb-3 border-b border-white/10 flex items-center gap-3">
        <img src="/logo.png" alt="KoreX" className="w-10 h-10 object-contain rounded-md border border-white/10 bg-ink-950 p-0.5" />
        <div>
          <h1 className="font-display text-xl font-semibold leading-tight">Your KBC 2026 pass</h1>
          <p className="text-sm text-ink-400">KIIT Business Conclave, 15 October</p>
        </div>
      </header>

      <nav aria-label="Pass sections" className="grid grid-cols-3 gap-1 p-0.5 mb-4 rounded-md border border-white/10 bg-ink-950">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            aria-pressed={activeTab === t.id}
            className={`h-9 rounded text-sm font-medium transition-colors duration-100 ${
              activeTab === t.id ? 'bg-white/[0.08] text-ink-50' : 'text-ink-400 hover:text-ink-100'}`}
          >
            {t.label}
            {t.count ? <span className="ml-1.5 inline-grid place-items-center min-w-5 h-5 px-1 rounded-full bg-alarm-500 text-white text-xs">{t.count}</span> : null}
          </button>
        ))}
      </nav>

      {activeTab === 'schedule' && (
        <section>
          <h2 className="text-sm font-semibold text-ink-100 mb-3">Your sessions</h2>
          <ul className="space-y-2.5">
            {schedule.map((item) => (
              <li
                key={item.sessionId}
                className={`panel p-4 ${item.isRelocated ? 'border-l-2 border-l-caution-400' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <strong className="font-display text-base font-semibold">{item.title}</strong>
                  {item.isRelocated && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-caution-500/15 text-caution-200 border border-caution-400/35">Moved</span>
                  )}
                </div>
                <div className="text-sm text-ink-300 mt-1">
                  {item.venueName}, {item.timeWindow}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className={`text-sm ${item.checkedIn ? 'text-ok-300' : 'text-ink-400'}`}>
                    {item.checkedIn ? 'Checked in' : 'Not checked in'}
                  </span>
                  {!item.checkedIn && (
                    <button
                      onClick={() => handleSimulateCheckIn(item.sessionId)}
                      className="h-8 px-3 rounded-md bg-ink-100 text-ink-950 hover:bg-white text-sm font-semibold transition-colors duration-100"
                    >
                      Check in
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activeTab === 'notices' && (
        <section>
          <h2 className="text-sm font-semibold text-ink-100 mb-3">Changes to your sessions</h2>
          <ul className="space-y-3">
            {notices.map((notice) => (
              <li key={notice.noticeId} className="panel p-4 border-l-2 border-l-caution-400">
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-caution-200">{notice.sessionTitle}</span>
                  <span className="text-xs text-ink-500">{notice.timestamp}</span>
                </div>
                <dl className="mt-2 text-sm space-y-0.5">
                  <div><dt className="inline text-ink-400">Was at </dt><dd className="inline line-through text-ink-400">{notice.oldVenue}</dd></div>
                  <div><dt className="inline text-ink-400">Now at </dt><dd className="inline text-ink-50">{notice.newVenue}</dd></div>
                  <div><dt className="inline text-ink-400">From </dt><dd className="inline text-ink-200">{notice.effectiveTime}</dd></div>
                </dl>
                <p className="mt-2 text-sm text-ink-100">{notice.actionRequired}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activeTab === 'pass' && (
        <section className="panel p-6 text-center">
          <h2 className="sr-only">My pass</h2>
          <PassCard className="w-full max-w-xs h-auto mx-auto" />
          <div className="mt-4 text-sm text-ink-400">
            Pass ID <code className="font-mono text-ink-200">part_op_001</code>
          </div>
          <div className="mt-1 text-sm text-ink-400">
            Check-ins waiting to upload: <strong className="text-ink-100">{queuedCount}</strong>
          </div>
        </section>
      )}
    </div>
  );
};
