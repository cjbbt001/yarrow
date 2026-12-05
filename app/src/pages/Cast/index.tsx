import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { track } from '../../analytics';
import { buildHexagram } from '../../engine';
import { useAppStore } from '../../store/useAppStore';
import type { DivinationRecord, LineCast, Scenario } from '../../types';
import { AskStep } from './AskStep';
import { RevealStep } from './RevealStep';
import { RitualStep } from './RitualStep';

export function CastPage() {
  const navigate = useNavigate();
  const castMethod = useAppStore((s) => s.settings.castMethod);
  const activeCast = useAppStore((s) => s.activeCast);
  const startCast = useAppStore((s) => s.startCast);
  const pushCastLine = useAppStore((s) => s.pushCastLine);
  const clearActiveCast = useAppStore((s) => s.clearActiveCast);
  const putTempReading = useAppStore((s) => s.putTempReading);

  const [step, setStep] = useState<'ask' | 'ritual' | 'reveal'>(() =>
    activeCast && activeCast.lines.length > 0 && activeCast.lines.length < 6
      ? 'ritual'
      : 'ask',
  );
  const [completedRecord, setCompletedRecord] = useState<DivinationRecord | null>(null);

  const handleBegin = (payload: {
    question: string;
    category?: Scenario['category'];
    scenarioId?: string;
  }) => {
    startCast(payload);
    track('cast_start', { method: castMethod, hasCategory: Boolean(payload.category) });
    setStep('ritual');
  };

  const handleLineCast = (line: LineCast) => {
    pushCastLine(line);
  };

  const handleComplete = useCallback(
    (allLines: LineCast[]) => {
      if (!activeCast) return;
      const built = buildHexagram(allLines);
      const record: DivinationRecord = {
        id: `cast-${Date.now()}`,
        createdAt: new Date().toISOString(),
        method: castMethod,
        category: activeCast.category,
        question: activeCast.question,
        lines: allLines,
        primaryHexagramId: built.primaryId,
        changingLines: built.changingLines,
        relatingHexagramId: built.relatingId,
      };
      putTempReading(record);
      track('cast_complete', {
        method: castMethod,
        primaryHexagramId: built.primaryId,
        changingCount: built.changingLines.length,
      });
      setCompletedRecord(record);
      setStep('reveal');
    },
    [activeCast, castMethod, putTempReading],
  );

  const handleRevealFinish = useCallback(() => {
    if (!completedRecord) return;
    clearActiveCast();
    navigate(`/reading/${completedRecord.id}`);
  }, [clearActiveCast, completedRecord, navigate]);

  const handleStartOver = () => {
    clearActiveCast();
    setCompletedRecord(null);
    setStep('ask');
  };

  if (step === 'reveal' && completedRecord) {
    return (
      <RevealStep
        lines={completedRecord.lines.map((l) => l.value)}
        hexagramId={completedRecord.primaryHexagramId}
        onFinish={handleRevealFinish}
      />
    );
  }

  if (step === 'ritual' && activeCast) {
    return (
      <RitualStep
        question={activeCast.question}
        lines={activeCast.lines}
        onLineCast={handleLineCast}
        onComplete={handleComplete}
        onStartOver={handleStartOver}
      />
    );
  }

  return (
    <AskStep
      onBegin={handleBegin}
      onResume={
        activeCast && activeCast.lines.length > 0 && activeCast.lines.length < 6
          ? () => setStep('ritual')
          : undefined
      }
    />
  );
}
