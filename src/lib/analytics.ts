/**
 * Eventos de medición del sitio, publicados en el dataLayer de Google Tag Manager.
 *
 * El código no sabe qué herramienta escucha: solo publica eventos con nombre y
 * parámetros. GA4, Google Ads o cualquier otra etiqueta se conectan desde GTM.
 * Los enlaces medidos se marcan con trackingAttributes() y los lee ClickTracker
 * con un solo listener, así siguen siendo HTML estático.
 *
 * virtual_page_view es una página vista que no cambia la URL: el formulario la
 * publica con la ruta /gracias junto con generate_lead, para que marketing pueda
 * medir el agradecimiento como si fuera una página. Esa ruta no existe en el
 * sitio, así que no se puede abrir, recargar ni contar dos veces.
 */

export const ANALYTICS_EVENTS = {
  lead: "generate_lead",
  virtualPageView: "virtual_page_view",
  videoStart: "video_start",
  newsPostOpen: "news_post_open",
  whatsappClick: "click_whatsapp",
  phoneClick: "click_phone",
  emailClick: "click_email",
  consentUpdate: "consent_update",
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

export const EVENT_SOURCES = ["header", "hero", "contact", "footer", "floating", "form"] as const;

export type EventSource = (typeof EVENT_SOURCES)[number];

export const THANK_YOU_VIRTUAL_PATH = "/gracias";

export const TRACK_EVENT_ATTRIBUTE = "data-track-event";
export const TRACK_SOURCE_ATTRIBUTE = "data-track-source";

export interface TrackedClick {
  readonly event: AnalyticsEventName;
  readonly source: EventSource;
}

const EVENT_NAMES: readonly string[] = Object.values(ANALYTICS_EVENTS);
const SOURCE_NAMES: readonly string[] = EVENT_SOURCES;

export type EventParams = Readonly<Record<string, string | number | boolean>>;

export interface DataLayerEvent {
  readonly event: AnalyticsEventName;
  readonly [param: string]: string | number | boolean;
}

export type DataLayer = unknown[];

declare global {
  interface Window {
    dataLayer?: DataLayer;
  }
}

export function trackingAttributes(event: AnalyticsEventName, source: EventSource): Readonly<Record<string, string>> {
  return { [TRACK_EVENT_ATTRIBUTE]: event, [TRACK_SOURCE_ATTRIBUTE]: source };
}

export function parseTrackedClick(event: string | null, source: string | null): TrackedClick | null {
  if (event === null || source === null || !EVENT_NAMES.includes(event) || !SOURCE_NAMES.includes(source)) {
    return null;
  }
  return { event: event as AnalyticsEventName, source: source as EventSource };
}

export function buildEvent(name: AnalyticsEventName, params: EventParams = {}): DataLayerEvent {
  return { ...params, event: name };
}

export function virtualPageViewParams(path: string, title: string, origin: string): EventParams {
  return { page_path: path, page_title: title, page_location: `${origin}${path}` };
}

export function ensureDataLayer(target: Window): DataLayer {
  target.dataLayer ??= [];
  return target.dataLayer;
}

export function trackEvent(name: AnalyticsEventName, params: EventParams = {}): void {
  if (typeof window === "undefined") {
    return;
  }
  ensureDataLayer(window).push(buildEvent(name, params));
}
