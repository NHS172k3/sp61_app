import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { encodeTaskQR } from '../utils/qr';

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

interface Props {
  task: Task;
}

export default function LobbyTaskCard({ task }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (task.status === 'open' && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, encodeTaskQR(task.taskId), {
        width: 140,
        margin: 1,
        color: { dark: '#000', light: '#fff' },
      });
    }
  }, [task.taskId, task.status]);

  const dateStr = task.scheduledDate
    ? new Date(task.scheduledDate.seconds * 1000).toLocaleDateString('en-SG', {
        day: 'numeric',
        month: 'short',
      })
    : '';

  const isCommitted = task.status === 'committed';

  return (
    <div style={styles.card}>
      {/* Task image */}
      <div style={styles.imageWrapper}>
        {task.imageUrl ? (
          <img src={task.imageUrl} alt={task.title} style={styles.image} />
        ) : (
          <div style={styles.imagePlaceholder}>
            <span style={{ fontSize: 56 }}>📦</span>
          </div>
        )}
        {/* Payment badge */}
        <div style={styles.paymentBadge}>${task.paymentAmount}</div>
      </div>

      {/* Content */}
      <div style={styles.content}>
        <div style={styles.title}>{task.title}</div>
        <div style={styles.meta}>
          📍 {task.block}
        </div>
        <div style={styles.meta}>
          📅 {dateStr}
        </div>
        <div style={styles.creator}>
          Posted by {task.creatorName || 'Neighbour'}
        </div>

        {/* QR code or committed banner */}
        {isCommitted ? (
          <div style={styles.committedBanner}>
            🤝 Someone is helping!
          </div>
        ) : (
          <div style={styles.qrWrapper}>
            <div style={styles.qrLabel}>Scan to help</div>
            <canvas ref={canvasRef} style={styles.qrCanvas} />
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
    height: '100%',
  },
  imageWrapper: {
    position: 'relative',
    height: 180,
    flexShrink: 0,
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    background: '#E8F5E9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    background: '#4CAF50',
    color: '#fff',
    fontWeight: 800,
    fontSize: 22,
    padding: '4px 12px',
    borderRadius: 20,
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  },
  content: {
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    color: '#1a1a1a',
    lineHeight: 1.2,
  },
  meta: {
    fontSize: 16,
    color: '#555',
  },
  creator: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  qrWrapper: {
    marginTop: 'auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: 12,
  },
  qrLabel: {
    fontSize: 14,
    color: '#555',
    fontWeight: 600,
    marginBottom: 6,
  },
  qrCanvas: {
    borderRadius: 8,
    border: '3px solid #4CAF50',
  },
  committedBanner: {
    marginTop: 'auto',
    background: '#FFF3E0',
    border: '2px solid #FF9800',
    borderRadius: 12,
    padding: '12px 16px',
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 700,
    color: '#E65100',
  },
};
