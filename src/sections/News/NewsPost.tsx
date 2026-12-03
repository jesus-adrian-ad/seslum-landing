"use client";

/**
 * Tarjeta de una publicación de LinkedIn que no carga nada de LinkedIn hasta que
 * el visitante lo pide.
 *
 * Al inicio muestra autor, fecha, título y extracto (texto propio del sitio, que
 * Google sí indexa) con el botón "Ver publicación". El iframe oficial de
 * LinkedIn manda datos de seguimiento y guarda cookies en cuanto carga, así que
 * solo se inserta con ese clic: es el visitante quien decide, sin depender del
 * banner de cookies. Al cargarse, el foco pasa al iframe para quien navega con
 * teclado, el título queda solo para lectores de pantalla y se publica
 * news_post_open. El iframe va en sandbox con lo mínimo que necesita la
 * publicación (scripts propios y abrir enlaces de LinkedIn en otra pestaña).
 */

import { useEffect, useRef, useState } from "react";
import { LineIcon } from "@/components/LineIcon/LineIcon";
import { LINKEDIN_SHAPES } from "@/components/LineIcon/linkedin";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import type { NewsLabels, NewsPost as NewsPostContent } from "@/types/content";
import styles from "./News.module.css";

const FRAME_SANDBOX = "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-storage-access-by-user-activation";
const EXTERNAL_LINK = { target: "_blank", rel: "noopener noreferrer" } as const;

export interface NewsPostProps {
  readonly idPrefix: string;
  readonly post: NewsPostContent;
  readonly labels: NewsLabels;
}

export function NewsPost({ idPrefix, post, labels }: NewsPostProps) {
  const [loaded, setLoaded] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const titleId = `${idPrefix}-post-${post.id}`;

  useEffect(() => {
    if (loaded) {
      frameRef.current?.focus();
    }
  }, [loaded]);

  const load = (): void => {
    setLoaded(true);
    trackEvent(ANALYTICS_EVENTS.newsPostOpen, { post_id: post.id, post_date: post.date });
  };

  return (
    <article className={`chamfer-lg ${styles.card}`} aria-labelledby={titleId} data-loaded={loaded ? "" : undefined} data-reveal="">
      {loaded ? (
        <>
          <h3 id={titleId} className="visually-hidden">
            {post.title}
          </h3>
          <iframe
            ref={frameRef}
            className={styles.frame}
            src={post.embedSrc}
            title={post.frameTitle}
            height={post.height}
            sandbox={FRAME_SANDBOX}
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </>
      ) : (
        <div className={styles.facade}>
          <p className={styles.byline}>
            <span className={`chamfer-sm ${styles.badge}`} aria-hidden="true">
              <LineIcon shapes={LINKEDIN_SHAPES} className={styles.badgeIcon} strokeWidth={2.5} />
            </span>
            <span className={styles.bylineText}>
              <span className={styles.author}>{labels.author}</span>
              <time className={styles.date} dateTime={post.date}>
                {post.dateLabel}
              </time>
            </span>
          </p>
          <h3 id={titleId} className={styles.title}>
            {post.title}
          </h3>
          <p className={styles.excerpt}>{post.excerpt}</p>
          <div className={styles.load}>
            <button type="button" className={`chamfer-md ${styles.loadButton}`} onClick={load}>
              {labels.loadLabel}
            </button>
            <p className={styles.note}>{labels.loadNote}</p>
          </div>
        </div>
      )}
      <p className={styles.footer}>
        <a className={styles.open} href={post.postUrl} {...EXTERNAL_LINK}>
          {labels.openLabel}
          <span className="visually-hidden"> {labels.newTabHint}</span>
          <svg className={styles.openIcon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
      </p>
    </article>
  );
}
