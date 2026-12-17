import type { ReactNode } from 'react';
import styles from './Alert.module.css';

export type AlertTone = 'info' | 'warning' | 'error';

const ICONS: Record<AlertTone, string> = { info: 'i', warning: '!', error: '×' };

/** Aviso en línea, visible y explicado (F7). */
export function Alert({
  tone,
  title,
  children,
}: {
  tone: AlertTone;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className={styles.icon} aria-hidden>
        {ICONS[tone]}
      </span>
      <div>
        <p className={styles.title}>{title}</p>
        {children && <p className={styles.text}>{children}</p>}
      </div>
    </div>
  );
}
