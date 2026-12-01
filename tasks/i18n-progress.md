# i18n + English routes + Stripe readiness (branch feat/i18n-english-routes)

User request (2026-11-30): "debemos ajustarlo todo, ademas en las routes debemos cambiarlas a ingles todas y tambien
debemos agregar los botones de las politicas en donde salen los precios". Decisions: full site ES + EN with auto-detect;
all routes/slugs in English (public, /app, /admin) with 301s from old Spanish URLs; user will send legal data
(razonSocial, direccionFisica, identificacionLegal) in chat -> put in src/content/contacto.ts.

## Architecture (done)
- Spanish at root, English under /en; same English slugs in both. src/i18n/locale.ts (localeOf, basePath, localize,
  LOCALE_KEY='softrent-lang'), src/i18n/useLocale.ts (useLocale, useT({es,en}), useLocalize, useIntlLocale),
  src/i18n/Link.tsx (Link/NavLink/Navigate auto-prefix). Public components already import Link from i18n.
- routes.tsx: publicChildren() mounted at '/en' and '/'.
- index.html: inline auto-detect script (saved pref both ways; else non-es browser -> /en; bots skipped).
- Ids renamed: categories (scheduling, chat-and-web, payments-and-cash, inventory-and-pricing, day-to-day,
  new-customers, repeat-customers), 22 solution ids, industries slug (appointments/orders/services) + new `demo` field,
  blog slugs. Mapping lives in ../tmp-scripts/rename.mjs (needed for redirects).
- English content pattern: src/content/en/<module>.ts mirrors exports; text-only overrides mapped by id from Spanish.
  Done: faq, proceso, demos, planes(+reglas), contacto(+titularidadLegal), industrias, solucionesCategorias, soluciones.

## Pending
1. en content: [blog done] reservasGallery (text by id), knowledge/*.
2. [DONE] seo/site.ts: build PUBLIC_PAGES for both locales (en paths /en/...), hreflang alternates (es, en, x-default),
   og:locale per page, inLanguage, <html lang> (prerender replace + applyHead sets documentElement.lang).
   LEGACY redirects (old Spanish URLs -> new) in vercel.json + prerender check (replace SOLUTION_REDIRECTS).
3. [DONE] prerender.mjs + vercel.json (56 redirects): html lang per page, sitemap with xhtml:link alternates, llms.txt groups by basePath.
4. Language switcher (NavBar + Footer) that sets localStorage LOCALE_KEY.
5. Translate UI text in every public page/component with useT (NavBar, Footer, Home sections, pages, legal pages,
   chatbot UI + engine, demos). /app & /admin: only routes renamed (UI stays Spanish) — tell user.
6. Pricing: policy buttons (Terms, Refunds, Privacy) next to prices in Precios.tsx billing-terms + PlanesGrid.
7. Text references to old paths inside strings (e.g. faq '/reembolsos' -> '/refunds').
8. Currency: en defaults; prerender mixed currency note.
9. Build (npm run build), check preview, commit, report. Ask user for legal data.

## Status update
- DONE: NavBar (+LanguageSwitch desktop/mobile), Footer (+switch), nav menus, Precios.tsx (policy links under every
  plan CTA + policy-buttons row in billing terms + custom plan), precios.css. useT now returns A | B.
- Unused (not reachable from routes; skip): PlanesGrid, Faq, ComoTrabajamos, Problemas, Producto, ExecutiveBento,
  ParaQuien, Industrias(section), PorQue, Seguridad, Resultados, ProblemaDatos, MarqueeCards, InteractiveStudio,
  ChatMockup, DemoHoverCard, BookingSimulator, GalleryLightbox, reservasGallery, StaffAgendaBoard.
- TODO UI (reachable): chatbot (Chat.tsx, lib/chat/engine.ts, useChat.ts, knowledge/*), sections Hero, HeroAsk,
  HeroLiveDemo, HomeBusiness, HomePreviews, RubrosCarousel, DemoEnVivo, MarqueeRow; soluciones/ArtefactoSolucion,
  FlechaSolucion, SolucionFila; NavMegaMenu/ThemeToggle/PageTransition strings; pages NotFound, Blog, BlogArticulo,
  Casos, Comenzar, Contacto, Demos, Home, Industria, Industrias, Nosotros, Privacidad, Reembolsos, SolucionCategoria,
  Soluciones, Terminos, shared.tsx; lib/format es-CR.

## Status 2026-11-30 (end of session)
- ALL reachable public UI translated; build + prerender pass (52 pages, 46 OG cards, 56 legacy redirects).
- Verified in browser: switcher, /en routes, policy links per plan, saved-preference redirect; detect script unit-tested.
- Pending: legal data from user (contacto.ts razonSocial/direccionFisica/identificacionLegal); /app & /admin UI still Spanish.
