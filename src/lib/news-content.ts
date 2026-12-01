/**
 * Validación y armado del contenido de Noticias durante el build estático.
 *
 * Cada publicación viene de LinkedIn como un URN (el identificador que trae el
 * código de "Insertar esta publicación") más el título y el extracto que se
 * muestran antes de cargarla. De aquí salen la dirección del iframe, el enlace a
 * la publicación y la fecha legible. El URN se valida contra un patrón estricto
 * porque termina dentro de un src: un valor mal formado rompería el build y no la
 * página. La sección exige al menos tres publicaciones (lo acordado para
 * activarla) y las ordena de la más reciente a la más antigua.
 */

import type { NewsContent, NewsPost, NewsPostSource, NewsSource } from "@/types/content";

export const NEWS_MIN_POSTS = 3;

const URN_PATTERN = /^urn:li:(?:share|ugcPost|activity):(\d{15,20})$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MIN_FRAME_HEIGHT = 300;
const MAX_FRAME_HEIGHT = 1200;
const LINKEDIN_ORIGIN = "https://www.linkedin.com";
const DATE_PLACEHOLDER = "{date}";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatNewsDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`)).replace(".", "");
}

export function linkedInEmbedSrc(urn: string): string {
  return `${LINKEDIN_ORIGIN}/embed/feed/update/${urn}?collapsed=1`;
}

export function linkedInPostUrl(urn: string): string {
  return `${LINKEDIN_ORIGIN}/feed/update/${urn}/`;
}

function isValidDate(isoDate: string): boolean {
  return DATE_PATTERN.test(isoDate) && !Number.isNaN(Date.parse(`${isoDate}T00:00:00Z`));
}

function toPost(source: NewsPostSource, index: number, frameTitle: string): NewsPost {
  const match = URN_PATTERN.exec(source.urn);
  if (!match?.[1]) {
    throw new Error(`news.posts[${index}]: URN de LinkedIn inválido: ${JSON.stringify(source.urn)}`);
  }
  if (!isValidDate(source.date)) {
    throw new Error(`news.posts[${index}]: fecha inválida (AAAA-MM-DD): ${JSON.stringify(source.date)}`);
  }
  if (!Number.isInteger(source.height) || source.height < MIN_FRAME_HEIGHT || source.height > MAX_FRAME_HEIGHT) {
    throw new Error(`news.posts[${index}]: la altura debe ser un entero entre ${MIN_FRAME_HEIGHT} y ${MAX_FRAME_HEIGHT}.`);
  }
  if (source.title.trim() === "" || source.excerpt.trim() === "") {
    throw new Error(`news.posts[${index}]: el título y el extracto no pueden ir vacíos.`);
  }
  const dateLabel = formatNewsDate(source.date);
  return {
    id: match[1],
    date: source.date,
    dateLabel,
    height: source.height,
    title: source.title,
    excerpt: source.excerpt,
    embedSrc: linkedInEmbedSrc(source.urn),
    postUrl: linkedInPostUrl(source.urn),
    frameTitle: frameTitle.replace(DATE_PLACEHOLDER, dateLabel),
  };
}

export function parseNewsContent(raw: NewsSource): NewsContent {
  if (raw.posts.length < NEWS_MIN_POSTS) {
    throw new Error(`Noticias necesita al menos ${NEWS_MIN_POSTS} publicaciones; hay ${raw.posts.length}.`);
  }
  if (!raw.frameTitle.includes(DATE_PLACEHOLDER)) {
    throw new Error(`news.frameTitle debe incluir ${DATE_PLACEHOLDER}.`);
  }
  const posts = raw.posts.map((post, index) => toPost(post, index, raw.frameTitle));
  const ids = new Set(posts.map((post) => post.id));
  if (ids.size !== posts.length) {
    throw new Error("Noticias tiene publicaciones repetidas.");
  }
  return {
    id: raw.id,
    eyebrow: raw.eyebrow,
    title: raw.title,
    lead: raw.lead,
    author: raw.author,
    followLabel: raw.followLabel,
    loadLabel: raw.loadLabel,
    loadNote: raw.loadNote,
    openLabel: raw.openLabel,
    newTabHint: raw.newTabHint,
    posts: [...posts].sort((a, b) => b.date.localeCompare(a.date)),
  };
}
