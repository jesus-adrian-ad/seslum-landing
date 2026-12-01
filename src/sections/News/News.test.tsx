import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { news, site } from "@/lib/content";
import { News } from "./News";

const markup = renderToStaticMarkup(<News content={news} linkedin={site.social.linkedin} />);

describe("News", () => {
  it("no carga nada de LinkedIn hasta que el visitante lo pide", () => {
    expect(markup).not.toContain("<iframe");
    expect(markup).not.toContain("linkedin.com/embed");
  });

  it("publica el texto de cada publicación con su fecha y su botón", () => {
    for (const post of news.posts) {
      expect(markup).toContain(post.title);
      expect(markup).toContain(`dateTime="${post.date}"`);
      expect(markup).toContain(`href="${post.postUrl}"`);
    }
    expect(markup.match(/<button type="button"/g)).toHaveLength(news.posts.length);
  });

  it("abre LinkedIn en otra pestaña sin acceso a la página de origen", () => {
    expect(markup).toContain(`href="${site.social.linkedin}"`);
    expect(markup).not.toMatch(/target="_blank"(?![^>]*rel="noopener noreferrer")/);
    expect(markup).toContain(news.newTabHint);
  });

  it("omite el botón de seguir sin URL de LinkedIn", () => {
    const withoutProfile = renderToStaticMarkup(<News content={news} linkedin={null} />);
    expect(withoutProfile).not.toContain(news.followLabel);
  });
});
