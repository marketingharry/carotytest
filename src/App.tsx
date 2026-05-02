import { FormEvent, useMemo, useState } from 'react';
import { Card } from './components/Card';
import { ProgressBar } from './components/ProgressBar';
import { Difficulty, Task } from './types';

const STORAGE_KEY = 'caroty-state-v1';
const difficultyWeight: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };
const defaultActivities = ['Gaming', 'Reddit', 'Audiobooks', 'YouTube', 'Social media'];

function distributeUnlockedTime(unlocked: number, activities: string[]) {
  if (!activities.length || unlocked <= 0) return [] as Array<{ name: string; minutes: number }>;
  const base = Math.floor(unlocked / activities.length);
  let remainder = unlocked % activities.length;
  return activities.map((name) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder = Math.max(0, remainder - 1);
    return { name, minutes: base + extra };
  });
}

const defaultTasks: Task[] = [
  { id: crypto.randomUUID(), name: 'Going to the gym', difficulty: 'hard', unlockedMinutes: 15, completed: false },
  {
    id: crypto.randomUUID(),
    name: 'Finish 30 minutes of Finnish study',
    difficulty: 'medium',
    unlockedMinutes: 10,
    completed: false,
  },
  { id: crypto.randomUUID(), name: '1 hour of focused work', difficulty: 'easy', unlockedMinutes: 5, completed: false },
];

type AppState = {
  dailyLimit: number;
  activities: string[];
  tasks: Task[];
};

function readInitialState(): AppState {
  const fallback: AppState = { dailyLimit: 60, activities: defaultActivities, tasks: defaultTasks };
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.dailyLimit || !Array.isArray(parsed.activities) || !Array.isArray(parsed.tasks)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(() => readInitialState());
  const [taskName, setTaskName] = useState('');
  const [taskDifficulty, setTaskDifficulty] = useState<Difficulty>('easy');
  const [newActivity, setNewActivity] = useState('');

  const unlockedTotal = useMemo(() => {
    const total = state.tasks.filter((t) => t.completed).reduce((sum, task) => sum + task.unlockedMinutes, 0);
    return Math.min(total, state.dailyLimit);
  }, [state.tasks, state.dailyLimit]);

  const lockedLeft = Math.max(0, state.dailyLimit - unlockedTotal);
  const progress = state.dailyLimit === 0 ? 0 : Math.round((unlockedTotal / state.dailyLimit) * 100);
  const completedCount = state.tasks.filter((t) => t.completed).length;
  const activityBreakdown = distributeUnlockedTime(unlockedTotal, state.activities);

  const updateState = (next: AppState) => {
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;
    const totalWeight = Object.values(difficultyWeight).reduce((a, b) => a + b, 0);
    const unlockValue = Math.max(1, Math.round((state.dailyLimit * difficultyWeight[taskDifficulty]) / (totalWeight * 4)));
    updateState({
      ...state,
      tasks: [...state.tasks, { id: crypto.randomUUID(), name: taskName.trim(), difficulty: taskDifficulty, unlockedMinutes: unlockValue, completed: false }],
    });
    setTaskName('');
    setTaskDifficulty('easy');
  };

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 md:p-6">
      <header className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold">Caroty</h1>
        <p className="mt-2 text-slate-600">Complete productive tasks to unlock time for your distracting activities.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="1) Daily distraction limit">
          <label className="text-sm font-medium text-slate-700">Minutes per day</label>
          <input
            type="number"
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            min={0}
            value={state.dailyLimit}
            onChange={(e) => updateState({ ...state, dailyLimit: Number(e.target.value) || 0 })}
          />
        </Card>

        <Card title="2) Blocked activities">
          <div className="mb-3 flex flex-wrap gap-2">
            {state.activities.map((activity) => (
              <span key={activity} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{activity}</span>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const val = newActivity.trim();
              if (!val || state.activities.includes(val)) return;
              updateState({ ...state, activities: [...state.activities, val] });
              setNewActivity('');
            }}
          >
            <input className="flex-1 rounded-lg border border-slate-300 px-3 py-2" placeholder="Custom activity" value={newActivity} onChange={(e) => setNewActivity(e.target.value)} />
            <button className="rounded-lg bg-slate-900 px-3 py-2 text-white">Add</button>
          </form>
        </Card>
      </div>

      <Card title="3) Productive tasks">
        <div className="space-y-3">
          {state.tasks.map((task) => (
            <label key={task.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
              <div>
                <p className="font-medium">{task.name}</p>
                <p className="text-sm text-slate-600">{task.difficulty} • unlocks {task.unlockedMinutes} min</p>
              </div>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => updateState({ ...state, tasks: state.tasks.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)) })}
                className="h-5 w-5"
              />
            </label>
          ))}
        </div>

        <form onSubmit={addTask} className="mt-4 grid gap-2 md:grid-cols-4">
          <input value={taskName} onChange={(e) => setTaskName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 md:col-span-2" placeholder="Task name" />
          <select value={taskDifficulty} onChange={(e) => setTaskDifficulty(e.target.value as Difficulty)} className="rounded-lg border border-slate-300 px-3 py-2">
            <option value="easy">easy</option>
            <option value="medium">medium</option>
            <option value="hard">hard</option>
          </select>
          <button className="rounded-lg bg-emerald-600 px-3 py-2 text-white">Add task</button>
        </form>
      </Card>

      <Card title="5) Dashboard">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total blocked daily time" value={`${state.dailyLimit} min`} />
          <Stat label="Total unlocked time" value={`${unlockedTotal} min`} />
          <Stat label="Remaining locked time" value={`${lockedLeft} min`} />
          <Stat label="Completed tasks" value={`${completedCount}/${state.tasks.length}`} />
        </div>
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-slate-700">Progress: {progress}%</p>
          <ProgressBar value={progress} />
        </div>
        <div className="mt-4">
          <h3 className="font-semibold">Time unlocked per activity</h3>
          <ul className="mt-2 space-y-1 text-slate-700">
            {activityBreakdown.map((item) => (
              <li key={item.name} className="flex justify-between rounded bg-slate-50 px-3 py-2">
                <span>{item.name}</span>
                <span>{item.minutes} min</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}
