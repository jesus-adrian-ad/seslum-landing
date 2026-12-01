import { describe, expect, it } from "vitest";
import type { NewsPostSource, NewsSource } from "@/types/content";
import {
  formatNewsDate,
  linkedInEmbedSrc,
  linkedInPostUrl,
  parseNewsContent,
} from "./news-content";

const post = (urn: string, date: string, height = 620): NewsPostSource => ({
  urn,
  date,
  height,
  title: "Título",
  excerpt: "Extracto.",
});

const base: NewsSource = {
  id: "noticias",
  eyebrow: "Desde LinkedIn",
  title: "Noticias",
  lead: "Entrada",
  author: "Grupo SESLUM",
  followLabel: "Síguenos",
  loadLabel: "Ver publicación",
  loadNote: "Nota",
  openLabel: "Abrir en LinkedIn",
  newTabHint: "(se abre en otra pestaña)",
  frameTitle: "Publicación del {date}",
  posts: [
    post("urn:li:share:7526410502604840960", "2026-11-11"),
    post("urn:li:ugcPost:7531798637824081922", "2026-11-26"),
    post("urn:li:ugcPost:7526408219020374016", "2026-11-11"),
  ],
};

describe("parseNewsContent", () => {
  it("ordena de la publicación más reciente a la más antigua", () => {
    expect(parseNewsContent(base).posts.map((item) => item.id)).toEqual([
      "7531798637824081922",
      "7526410502604840960",
      "7526408219020374016",
    ]);
  });

  it("arma el iframe, el enlace y el título accesible con la fecha", () => {
    const [first] = parseNewsContent(base).posts;
    expect(first?.embedSrc).toBe("https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7531798637824081922?collapsed=1");
    expect(first?.postUrl).toBe("https://www.linkedin.com/feed/update/urn:li:ugcPost:7531798637824081922/");
    expect(first?.frameTitle).toBe("Publicación del 26 nov 2026");
  });

  it("exige al menos tres publicaciones", () => {
    expect(() => parseNewsContent({ ...base, posts: base.posts.slice(0, 2) })).toThrow(/al menos 3/);
  });

  it.each(["urn:li:share:123", "urn:li:share:7526410502604840960\"><script>", "https://www.linkedin.com/posts/x"])(
    "rechaza el URN %j",
    (urn) => {
      expect(() => parseNewsContent({ ...base, posts: [post(urn, "2026-11-11"), ...base.posts.slice(1)] })).toThrow(/URN/);
    },
  );

  it("rechaza fechas, alturas y textos inválidos", () => {
    const [, second, third] = base.posts;
    const rest = [second, third] as NewsPostSource[];
    expect(() => parseNewsContent({ ...base, posts: [post("urn:li:share:7526410502604840961", "11/11/2026"), ...rest] })).toThrow(/fecha/);
    expect(() => parseNewsContent({ ...base, posts: [post("urn:li:share:7526410502604840961", "2026-11-11", 80), ...rest] })).toThrow(/altura/);
    expect(() =>
      parseNewsContent({ ...base, posts: [{ ...post("urn:li:share:7526410502604840961", "2026-11-11"), title: " " }, ...rest] }),
    ).toThrow(/vacíos/);
  });

  it("rechaza publicaciones repetidas", () => {
    const repeated = post("urn:li:share:7526410502604840960", "2026-11-12");
    expect(() => parseNewsContent({ ...base, posts: [...base.posts, repeated] })).toThrow(/repetidas/);
  });

  it("exige el marcador de fecha en el título del iframe", () => {
    expect(() => parseNewsContent({ ...base, frameTitle: "Publicación" })).toThrow(/\{date\}/);
  });
});

describe("helpers de LinkedIn", () => {
  it("formatea la fecha en español de México sin punto en el mes", () => {
    expect(formatNewsDate("2026-11-26")).toBe("26 nov 2026");
  });

  it("construye las direcciones a partir del URN", () => {
    expect(linkedInEmbedSrc("urn:li:share:1")).toBe("https://www.linkedin.com/embed/feed/update/urn:li:share:1?collapsed=1");
    expect(linkedInPostUrl("urn:li:share:1")).toBe("https://www.linkedin.com/feed/update/urn:li:share:1/");
  });
});
