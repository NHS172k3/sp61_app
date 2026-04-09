import { useEffect, useState } from 'react';

interface Props {
  blockName: string;
  taskCount: number;
}

export default function Header({ blockName, taskCount }: Props) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = time.toLocaleTimeString('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateStr = time.toLocaleDateString('en-SG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <header style={styles.header}>
      <div style={styles.left}>
        <span style={styles.icon}>🏠</span>
        <div>
          <div style={styles.blockName}>{blockName}</div>
          <div style={styles.subtitle}>
            {taskCount} task{taskCount !== 1 ? 's' : ''} available for neighbours
          </div>
        </div>
      </div>
      <div style={styles.right}>
        <div style={styles.time}>{timeStr}</div>
        <div style={styles.date}>{dateStr}</div>
      </div>
    </header>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 36px',
    background: 'linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)',
    color: '#fff',
    flexShrink: 0,
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  icon: { fontSize: 42 },
  blockName: {
    fontSize: 32,
    fontWeight: 800,
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.85,
    marginTop: 2,
  },
  right: {
    textAlign: 'right',
  },
  time: {
    fontSize: 44,
    fontWeight: 700,
    letterSpacing: '-1px',
    fontVariantNumeric: 'tabular-nums',
  },
  date: {
    fontSize: 16,
    opacity: 0.85,
    marginTop: 2,
  },
};
