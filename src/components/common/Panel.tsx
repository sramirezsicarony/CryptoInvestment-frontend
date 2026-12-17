import type { ReactNode } from 'react';
import styles from './Panel.module.css';

interface PanelProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** Sin relleno interno (tablas que llegan al borde). */
  flush?: boolean;
  id?: string;
}

/** Tarjeta contenedora de cada sección de la página. */
export function Panel({ title, subtitle, actions, children, flush = false, id }: PanelProps) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section className={styles.panel} aria-labelledby={headingId} id={id}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id={headingId} className={styles.title}>
            {title}
          </h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      <div className={flush ? undefined : styles.body}>{children}</div>
    </section>
  );
}
