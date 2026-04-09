import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { db } from './firebase/config';
import Header from './components/Header';
import LobbyTaskCard from './components/LobbyTaskCard';

// Change this to match the block you want to display on the lobby screen
const LOBBY_BLOCK = 'Block 412';

interface Task {
  taskId: string;
  title: string;
  imageUrl: string | null;
  block: string;
  scheduledDate: { seconds: number } | null;
  paymentAmount: number;
  status: 'open' | 'committed' | 'completed';
  creatorName: string;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'tasks'),
      where('status', 'in', ['open', 'committed'])
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          taskId: doc.id,
          ...doc.data(),
        })) as Task[];

        const sorted = [...data].sort((a, b) => {
          const aMs = a.scheduledDate?.seconds ?? 0;
          const bMs = b.scheduledDate?.seconds ?? 0;
          return bMs - aMs;
        });

        setTasks(sorted);
        setConnected(true);
      },
      (error) => {
        console.error('Firestore error:', error);
        setConnected(false);
      }
    );

    return unsubscribe;
  }, []);

  const openCount = tasks.filter((t) => t.status === 'open').length;

  return (
    <div style={styles.root}>
      <Header blockName={LOBBY_BLOCK} taskCount={openCount} />

      {!connected ? (
        <div style={styles.loading}>
          <div style={styles.loadingText}>Connecting to NeighbourTask...</div>
        </div>
      ) : tasks.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>🏘️</div>
          <div style={styles.emptyTitle}>No tasks right now</div>
          <div style={styles.emptySubtitle}>
            Open the NeighbourTask app to post a task for your neighbours
          </div>
        </div>
      ) : (
        <div style={styles.grid}>
          {tasks.map((task) => (
            <div key={task.taskId} style={styles.gridItem}>
              <LobbyTaskCard task={task} />
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={styles.footer}>
        <span>📱 Download NeighbourTask to post or pick up a task</span>
        <span style={{ marginLeft: 32, opacity: 0.6 }}>
          ● Live
        </span>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    background: '#1a1a2e',
    color: '#fff',
    fontFamily: "'Segoe UI', Arial, sans-serif",
    overflow: 'hidden',
  },
  loading: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 24,
    color: '#888',
  },
  empty: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  emptyIcon: { fontSize: 80 },
  emptyTitle: { fontSize: 32, fontWeight: 700, color: '#fff' },
  emptySubtitle: { fontSize: 20, color: '#888', textAlign: 'center', maxWidth: 480 },
  grid: {
    flex: 1,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: 20,
    padding: '20px 28px',
    overflowY: 'auto',
    alignContent: 'start',
  },
  gridItem: {
    minHeight: 420,
  },
  footer: {
    padding: '12px 36px',
    background: 'rgba(255,255,255,0.05)',
    fontSize: 15,
    color: '#aaa',
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    borderTop: '1px solid rgba(255,255,255,0.08)',
  },
};
