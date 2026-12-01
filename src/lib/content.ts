/**
 * Punto único de acceso tipado al contenido del cliente.
 *
 * Las secciones y el layout leen de aquí, nunca del JSON directo, para que el
 * compilador verifique que el contenido cumple su contrato.
 */

import comingSoonJson from "@/content/pages/coming-soon.json";
import brandsJson from "@/content/sections/brands.json";
import consentJson from "@/content/sections/consent.json";
import contactFormJson from "@/content/sections/contact-form.json";
import contactJson from "@/content/sections/contact.json";
import faqJson from "@/content/sections/faq.json";
import footerJson from "@/content/sections/footer.json";
import heroJson from "@/content/sections/hero.json";
import projectsJson from "@/content/sections/projects.json";
import privacyJson from "@/content/pages/privacy.json";
import navbarJson from "@/content/sections/navbar.json";
import newsJson from "@/content/sections/news.json";
import sectorsJson from "@/content/sections/sectors.json";
import servicesJson from "@/content/sections/services.json";
import whySeslumJson from "@/content/sections/why-seslum.json";
import siteJson from "@/content/site.json";
import { parseBrandsContent } from "@/lib/brands-content";
import { parseContactContent } from "@/lib/contact-links";
import { parseFaqContent } from "@/lib/faq-content";
import { parseNewsContent } from "@/lib/news-content";
import { parseHeroContent } from "@/lib/hero-content";
import { parseProjectsContent } from "@/lib/projects-content";
import { parseSectorsContent } from "@/lib/sectors-content";
import { parseServicesContent } from "@/lib/services-content";
import { parseSiteContent } from "@/lib/site-content";
import type {
  BrandsContent,
  ComingSoonContent,
  ConsentContent,
  ContactContent,
  ContactFormContent,
  FaqContent,
  NewsContent,
  FooterContent,
  HeroContent,
  NavbarContent,
  PrivacyContent,
  ProjectsContent,
  SectorsContent,
  ServicesContent,
  SiteContent,
  WhySeslumContent,
} from "@/types/content";

export const site: SiteContent = parseSiteContent(siteJson);

export const navbar: NavbarContent = navbarJson;

export const hero: HeroContent = parseHeroContent(heroJson);

export const services: ServicesContent = parseServicesContent(servicesJson);

export const sectors: SectorsContent = parseSectorsContent(sectorsJson);

export const projects: ProjectsContent = parseProjectsContent(projectsJson, services);

export const whySeslum: WhySeslumContent = whySeslumJson;

export const faq: FaqContent = parseFaqContent(faqJson);

export const contact: ContactContent = parseContactContent(contactJson);

export const contactForm: ContactFormContent = contactFormJson;

export const footer: FooterContent = footerJson;

export const consent: ConsentContent = consentJson;

export const privacy: PrivacyContent = privacyJson;

export const news: NewsContent = parseNewsContent(newsJson);

export const brands: BrandsContent = parseBrandsContent(brandsJson);

export const comingSoon: ComingSoonContent = comingSoonJson;
