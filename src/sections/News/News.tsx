/**
 * Noticias: las publicaciones de Grupo SESLUM en LinkedIn, de la más reciente a
 * la más antigua, con el enlace para seguir la página.
 *
 * Cada tarjeta muestra el texto de la publicación y solo carga el iframe de
 * LinkedIn cuando el visitante lo pide (ver NewsPost). El encabezado y el botón
 * de seguir son HTML estático; sin URL de LinkedIn en site.json el botón no se
 * muestra.
 */

import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { LineIcon } from "@/components/LineIcon/LineIcon";
import { LINKEDIN_SHAPES } from "@/components/LineIcon/linkedin";
import { SectionHeading } from "@/components/SectionHeading/SectionHeading";
import type { NewsContent } from "@/types/content";
import styles from "./News.module.css";
import { NewsPost } from "./NewsPost";

export interface NewsProps {
  readonly content: NewsContent;
  readonly linkedin: string | null;
}

export function News({ content, linkedin }: NewsProps) {
  const titleId = `${content.id}-title`;

  return (
    <section id={content.id} className={styles.news} aria-labelledby={titleId}>
      <div className="container">
        <div className={styles.head}>
          <SectionHeading titleId={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} />
          {linkedin ? (
            <div className={styles.follow} data-reveal="">
              <ButtonLink href={linkedin} variant="outline" external>
                <LineIcon shapes={LINKEDIN_SHAPES} className={styles.followIcon} strokeWidth={2.5} />
                {content.followLabel}
                <span className="visually-hidden"> {content.newTabHint}</span>
              </ButtonLink>
            </div>
          ) : null}
        </div>
        <div className={styles.grid}>
          {content.posts.map((post) => (
            <NewsPost key={post.id} idPrefix={content.id} post={post} labels={content} />
          ))}
        </div>
      </div>
    </section>
  );
}
