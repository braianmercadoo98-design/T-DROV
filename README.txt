T DROV CORPORATION — V33.0 GLOBAL COMMERCE
Version: 4.3.0

INCLUYE
- Conserva todas las funciones de la base V24.
- NUEVO: al abrir el detalle de un producto puede aparecer una campaña comercial del anunciante configurado, claramente identificada como “PUBLICIDAD · CONTENIDO PATROCINADO”.
- El contenido patrocinado usa una tarjeta visual diferenciada y un enlace propio; no suplanta el botón de la tienda ni bloquea la navegación.
- El enlace a la tienda original sigue siendo independiente y directo. No se muestra un interstitial forzado ni se simula un clic publicitario.
- Los clics de campañas patrocinadas se registran como salida separada para estadísticas.
- Conserva el motor global Google Shopping, búsqueda multi-mercado, comparación integrada, cuentas, favoritos, historial, preferencias y asistente nativo de V23.
- Espacios publicitarios visibles en inicio, resultados y pie de página.
- Preparación para Google AdSense mediante ADSENSE_CLIENT_ID y ADSENSE_SLOT_TOP / RESULTS / FOOTER.
- Si AdSense no está aprobado/configurado, se muestran espacios institucionales para anunciantes; NO generan ingresos por sí solos.
- Registro de impresiones de espacios publicitarios y clics de salida a comercios, si Neon está conectado. Esto NO equivale a un programa de afiliados ni acredita comisiones.
- Campaña directa opcional mediante SPONSORED_CAMPAIGN_JSON, administrada manualmente desde Render; solo usar con autorización y contrato del anunciante.
- Páginas iniciales de planes, publicidad, privacidad, términos y contacto.
- El plan Premium se presenta como próximamente; NO se procesa ningún pago ni se crean suscripciones reales en esta versión.
- Nuevas tablas outbound_clicks y ad_impressions se crean automáticamente en Neon.

PARA PUBLICIDAD REAL
1. Obtener aprobación de Google AdSense para el dominio definitivo.
2. Configurar en Render ADSENSE_CLIENT_ID con el publisher ID ca-pub-...
3. Configurar ADSENSE_SLOT_TOP, ADSENSE_SLOT_RESULTS y ADSENSE_SLOT_FOOTER con los IDs de bloques creados en AdSense.
4. Publicar y comprobar que los bloques se muestran; cumplir políticas de consentimiento/cookies según países y proveedores.
5. No hacer clic en los propios anuncios ni pedir a otras personas que lo hagan.
6. Para una campaña directa, configurar SPONSORED_CAMPAIGN_JSON con título, marca, descripción y URL HTTPS después de acordar la campaña.

PARA AFILIADOS
- Esta versión mide clics de salida; no agrega IDs ni enlaces de afiliado de ninguna tienda. Para cobrar comisiones, solicitar admisión a cada programa, obtener enlaces oficiales y aplicar sus reglas de divulgación. El seguimiento de clics por sí solo NO genera comisiones.

PARA PREMIUM
- La página de planes es informativa. Para cobrar se necesita elegir y configurar un proveedor de pagos, cuenta comercial, titular habilitado, precios, impuestos, renovaciones, cancelación y webhooks. No se simula una integración de pagos.

DEPLOY
1. Extraer ZIP.
2. Subir los archivos de la raíz al repositorio GitHub T-DROV, rama main, reemplazando los anteriores.
3. No subir .env. Mantener DATABASE_URL y SERPAPI_API_KEY en Render.
4. Los nuevos campos ADSENSE_* son opcionales hasta tener aprobación y bloques reales.
5. Commit changes y esperar Render.
6. Revisar https://t-drov.onrender.com/api/health (esperado 3.5.0) y /api/config.

IMPORTANTE ANTES DEL LANZAMIENTO PÚBLICO
- Las páginas legales son BORRADORES y contienen contactos de ejemplo pendientes de activar. No publicar oficialmente hasta completar identidad legal, domicilio, correo real, política de cookies/consentimiento y revisión profesional conforme a los países objetivo.
- Verificar V23/V24 en producción, copias de seguridad Neon, límites de proveedor y alertas.
- Google Shopping y web research usan la cuota existente de SerpApi. Más mercados consumen más cuota.
- Las alertas de precios siguen comprobándose en búsquedas posteriores; no hay monitor continuo, email ni push.
- No se integra Amazon/eBay.
- No se habilita checkout ni venta directa de productos. Las compras se completan en comercios externos.
- Los pagos, cuentas comerciales, contratos y trámites sujetos a mayoría de edad deben gestionarse con un adulto responsable.

NOTA DE TRANSPARENCIA PUBLICITARIA
- No ocultar ni camuflar publicidad como si fuera navegación o contenido editorial. Los anuncios deben identificarse claramente.
- No insertar anuncios en el medio de un clic hacia la tienda, ni crear botones engañosos, redirecciones forzadas o anuncios que imiten el botón de continuar.
- La tarjeta patrocinada del detalle solo aparece cuando existe una campaña directa válida en SPONSORED_CAMPAIGN_JSON. Sin campaña, no inventa anuncios ni ingresos.
- Google AdSense requiere aprobación y configuración real; los espacios preparados no garantizan aprobación ni generan ingresos hasta que la cuenta y los bloques estén activos.
- Los enlaces de afiliados requieren acuerdos/programas activos y enlaces oficiales. Actualmente no hay programas de comisión configurados.


V26.0 — SMART CART & PRICE ALTERNATIVES
- Click a live product image to open its original retailer in a new tab.
- Add products from search cards to the persistent browser cart; quantities and totals are shown separately by currency.
- Each cart item can request a cheaper same-currency candidate search on demand. It uses the existing global-search provider/quota; no background polling.
- Alternative matching is a name-based hint only. Verify exact model, variant, condition, shipping, taxes and seller before replacing or buying.
- Demo/sample products do not pretend to have live retailer links. Sponsored content remains labeled.
- Cart is stored locally in this browser and is not synced to the account/database.


V27.0 — SIGNATURE COMMERCE / DEDICATED CART
- The cart is now a standalone page at /carrito.html, not a section embedded below the homepage.
- Header cart shortcut opens the dedicated page; cart count updates from the same browser-local cart.
- Dedicated responsive marketplace-style layout: product list, quantities, remove, per-currency totals, store links and alternatives.
- Alternative searches are user-triggered, limited to the selected country and US (maximum two markets), and use the existing SerpApi search quota.
- Candidate matches are heuristic only. Verify exact model, variant, condition, seller, shipping and taxes.
- No payment processing or checkout has been added. The cart is browser-local and not synchronized across devices.
- Homepage sections reordered for a clearer path: discover, categories, compare, approach. Existing account, assistant, search, ads and database configuration are preserved.
- Version: 3.7.0. Existing Render environment variables remain unchanged.


V28.0 — INTELLIGENCE ECOSYSTEM
Version: 3.8.0

NUEVO EN ESTA ACTUALIZACIÓN
- Centro de inteligencia de mercado en la página principal: actividad observada en 30 días, anuncios registrados, mercados y fuentes presentes en los datos reales de búsqueda.
- Historial de precios por anuncio: cada búsqueda global registra observaciones reales en Neon. La misma publicación/precio/moneda/mercado se deduplica por día. La ficha muestra fechas y rango observado; no inventa precios pasados ni promete un historial completo.
- Radar internacional con estadísticas agregadas de observaciones, no ventas ni cuotas de mercado.
- Comparador ampliado de hasta cinco productos, manteniendo comparación por moneda, análisis heurístico de identidad y advertencias de verificación.
- Listas de compras sincronizadas en Neon para cuentas: crear listas y guardar productos desde las tarjetas de resultados. Las listas pertenecen a cada cuenta.
- Tema claro/oscuro con preferencia guardada en el navegador.
- Nuevo endpoint de salud identifica disponibilidad de price-history y shopping-lists.

BASE DE DATOS
- Neon crea automáticamente las tablas price_observations y shopping_lists al iniciar el servidor; no hay que ejecutar SQL manual.
- El historial comienza a recopilarse desde las búsquedas realizadas después de desplegar V28. No reconstruye el pasado.
- Para ver estadísticas y guardar listas, DATABASE_URL debe seguir configurado en Render.
- Las observaciones se guardan para publicaciones reales encontradas en búsquedas globales; la disponibilidad de historial depende de que vuelva a aparecer el mismo ID de anuncio.

LÍMITES IMPORTANTES
- Las alertas de precio siguen verificándose durante búsquedas posteriores, no hay vigilancia continua, correo ni notificaciones push.
- El radar muestra actividad de observación de T DROV, no tendencias de ventas ni popularidad universal.
- La comparación de cinco productos puede requerir desplazamiento horizontal en pantallas pequeñas.
- Las listas sincronizan su contenido entre dispositivos al iniciar sesión. El carrito V27 sigue siendo local al navegador.
- La búsqueda y la investigación web siguen usando la cuota existente de SerpApi; seleccionar más mercados consume más cuota.
- No se añadió una API de IA paga, un proveedor de pagos, checkout, ni servicios externos nuevos.
- Publicidad patrocinada y anuncios continúan identificados claramente. No se garantiza aprobación ni ingresos publicitarios.

INSTALACIÓN
1. Extraer el ZIP.
2. Subir todos los archivos y carpetas de la raíz al repositorio GitHub T-DROV, rama main, reemplazando los anteriores.
3. NO subir .env. Mantener en Render los valores existentes DATABASE_URL y SERPAPI_API_KEY; MELI_ACCESS_TOKEN continúa siendo opcional.
4. No hace falta crear variables nuevas ni cambiar el servicio de Render.
5. Hacer Commit changes y esperar el despliegue automático.
6. Abrir https://t-drov.onrender.com/api/health y confirmar version 3.8.0, database connected y price-history / shopping-lists en observations_enabled / enabled.
7. Hacer una búsqueda real. Las observaciones empiezan a registrarse desde ese momento; repetí búsquedas en distintos días para acumular puntos de historial.


V29 — GLOBAL STORE EXPERIENCE (3.9.0)
------------------------------------
- Live product cards open a T DROV product-detail modal instead of sending the visitor away immediately.
- Google Shopping product details are fetched on demand from SerpApi Google Product using the product_id returned by the shopping search. Available images, product information, features, attributes, variants and store offers are shown when the provider supplies them.
- Mercado Libre item detail uses the public item and description endpoints; pictures, description, attributes and available variation data are displayed when accessible.
- Product gallery supports thumbnails; the primary purchase action opens the original retailer listing through /api/outbound. T DROV does not process payment or claim to be the seller.
- Product detail responses are cached in memory for 30 minutes to reduce repeated provider requests. A detail lookup may consume SerpApi quota on the first uncached request.
- International market selector expanded. Up to four markets per search remain enforced to control latency and shared SerpApi quota.
- Deal labels and previous-price display appear only when the source returns a numeric previous price higher than the current listing price. No synthetic discount percentages are generated.
- Search results remain on-demand. There is no background crawler or continuous all-world inventory feed; listings and prices refresh when users run a search.
- Missing specifications, sizes, colors, ratings or shipping information are not fabricated. Final stock, price, delivery, taxes and terms must be confirmed with the retailer.

Required existing Render environment variables remain unchanged: DATABASE_URL and SERPAPI_API_KEY. MELI_ACCESS_TOKEN remains optional. Never upload .env to GitHub.


V30.0 — COMMERCIAL MARKETPLACE & AD INVENTORY (4.0.0)
------------------------------------------------------
- FIX CRÍTICO: la ficha de producto ahora crea y muestra el botón principal de compra para cada publicación real, incluso cuando el resultado no incluye un enlace directo.
- Si la fuente entrega el enlace del anuncio, el botón dice COMPRAR EN LA TIENDA y dirige al vendedor original.
- Si no hay URL directa, el botón ofrece una búsqueda exacta del producto en Google Shopping o Mercado Libre; se identifica como VER OFERTAS DEL PRODUCTO y no finge ser un checkout.
- Cuando Google Product devuelve una tienda con URL, el botón principal se actualiza a esa tienda.
- El CTA queda inmediatamente debajo del precio, visible y destacado también en móvil.
- Rediseño comercial de la ficha: jerarquía de precio, galería, CTA, ofertas, especificaciones y campaña patrocinada.
- Pulido visual de tarjetas, cabecera y espacios publicitarios.
- Publicidad: conserva los espacios top, results y footer; AdSense se carga únicamente cuando el publisher ID y los IDs de bloques están configurados. Si no hay aprobación/configuración, se muestran espacios propios o campañas directas claramente identificadas.
- La ruta /ads.txt publica el registro del editor cuando ADSENSE_CLIENT_ID es válido.
- Los anuncios no se camuflan como botones de compra, no se fuerza ningún clic y no se insertan redirecciones engañosas.
- Version 4.0.0.

PUBLICIDAD REAL — REQUISITOS
1. AdSense debe aprobar el sitio y el dominio correspondiente antes de mostrar anuncios pagados.
2. Configurar en Render ADSENSE_CLIENT_ID=ca-pub-... y ADSENSE_SLOT_TOP, ADSENSE_SLOT_RESULTS, ADSENSE_SLOT_FOOTER con IDs reales creados en la cuenta.
3. No inventar IDs, no hacer clic en anuncios propios ni pedir clics.
4. Cumplir requisitos de privacidad, consentimiento y divulgación aplicables a cada país.
5. La cuenta publicitaria, titularidad, contratos y cobros sujetos a mayoría de edad deben ser gestionados por un adulto responsable.
6. Sin aprobación y bloques válidos, el sitio solo muestra espacios de reserva/campañas propias; no genera ingresos de AdSense.

INSTALACIÓN V30
- Subir el contenido de la raíz del ZIP al repositorio GitHub T-DROV, rama main.
- No subir .env y no cambiar DATABASE_URL ni SERPAPI_API_KEY.
- No hace falta instalar servicios adicionales.
- Tras el deploy comprobar /api/health (version 4.0.0), abrir un resultado real y verificar que el botón COMPRAR EN LA TIENDA / VER OFERTAS DEL PRODUCTO aparece inmediatamente debajo del precio.
- Comprobar /api/config para ver el proveedor publicitario detectado.


V31.0 — AdSense verification + selected-offer purchase CTA
- AdSense verification script is included in the HEAD of every HTML page using publisher ca-pub-3731110355258757.
- Configure ADSENSE_CLIENT_ID=ca-pub-3731110355258757 in Render environment.
- Create AdSense ad units and configure ADSENSE_SLOT_TOP, ADSENSE_SLOT_RESULTS and ADSENSE_SLOT_FOOTER with their real slot IDs after approval. Do not invent slot IDs.
- Selecting a Google Shopping store offer inside the product detail updates the displayed price and the main purchase button to that selected store.
- Health/config version: 4.1.0.


V31.1 — ADS.TXT FIX
- /ads.txt uses the configured ADSENSE_CLIENT_ID when present.
- If that variable is absent, it falls back to the public AdSense publisher ID already supplied for this site.
- No Render environment variables or database credentials need to be changed for this fix.


V33.0 — GLOBAL COMMERCE VISUAL EXPERIENCE
- Nueva sección Global Commerce integrada en la página principal.
- Tres piezas visuales originales optimizadas en WebP para inteligencia de mercado, comparación global y analítica comercial.
- Diseño responsive, animaciones moderadas y adaptación al tema claro/oscuro.
- Nueva navegación hacia Global Commerce.
- Sección de transparencia para el programa de afiliados de Mercado Libre.
- La integración de enlaces afiliados queda pendiente de incorporar los enlaces oficiales generados desde la cuenta del titular. No se inventan links ni se atribuyen ventas/comisiones sin confirmación del programa.
- Conserva búsqueda, cuentas, carrito, comparador, historial, listas, AdSense y ads.txt de V31.1.

NOTA DE AFILIADOS MERCADO LIBRE
Para activar enlaces monetizables, proporcionar un ejemplo de enlace de afiliado público generado desde el panel oficial (sin contraseñas, tokens ni datos privados). La titularidad, aceptación de términos y cobros del programa deben ser gestionados por un adulto responsable. Los clics registrados no equivalen a ventas ni garantizan comisiones.

VERIFICACIÓN V33.0
- Sintaxis Node.js verificada.
- HTML parseado y comprobada la existencia de la nueva sección y sus tres imágenes.
- CSS con llaves balanceadas.
- Conservado ads.txt y script de AdSense de V31.1.
- No se ha probado el despliegue real de Render, la cuenta de afiliados ni la revisión de AdSense.


T DROV V34.0 — DISCOVERY ENGINE FIRST
- Repositioned the complete 01 / THE DISCOVERY ENGINE directly below the home search module.
- Compact opening hero so product cards appear much earlier on desktop and mobile.
- Added three optimized, original visual assets for global discovery, product showcase and market intelligence.
- Added editorial image cards and refined responsive product-card presentation.
- Existing search, filters, comparison, accounts, cart, server routes and AdSense setup retained from V33.
- Curated landing-page product prices remain illustrative; live product results appear after a real search.
- Added a fourth premium editorial visual for the shopping experience overview.


V35.0 — PREMIUM COMMERCIAL REDESIGN
- Full visual redesign: graphite, deep forest, warm ivory and restrained copper accents.
- New cinematic intro with orbital depth, animated light sweeps and refined brand lockup.
- Editorial typography, premium surfaces, redesigned cards, navigation and commerce sections.
- Scroll reveal fades, subtle FOV hover depth and reduced-motion accessibility support.
- Added platform principles section focused on source transparency, honest observations and user control.
- Preserves existing server integrations, database schema, search logic, AdSense loader, ads.txt and prior features.
- No performance, revenue, investment-return or market-share claims are fabricated.


V35.2 — PRODUCT VISIBILITY & DETAIL FIX
- Discovery catalogue moved outside the clipped hero container to restore normal page flow and scrolling.
- Product cards expanded into a responsive 3/2-column catalogue with larger imagery and clearer actions.
- Entire product cards open the product detail dialog; keyboard activation is supported.
- Product detail dialog has a clearer buy CTA and offer selection updates the selected retailer, displayed price and outbound destination.
- Added an add-selected-offer-to-cart action.
- Centered the typographic T DROV mark and corrected logo glyph alignment.
- Added explicit modal stacking, independent scrolling and mobile layout fixes.


V35.2 STABILITY PATCH
- Explicitly loads the V35 presentation layer.
- Enforces correct hidden-state behavior and product-grid visibility.
- Rebuilds product-detail modal viewport layering and independent scrolling.
- Sorts Google Shopping store offers by numeric price before rendering; offer selection updates the purchase destination and displayed price.
- Resets stale offer data between product detail sessions.
- Re-centers the typographic T DROV mark and improves responsive product layout.
- Price sorting uses exchange-rate normalization only when currency data is available; otherwise it preserves provider order rather than making a false cross-currency cheapest claim.
- Dynamic product cards receive motion enhancements after live search rerenders.


V35.3 / package 4.5.3 — Optical alignment correction for the T DROV mark across the header, hero emblem and cinematic intro. Expanded product discovery taxonomy to 12 searchable categories. Category selections launch live provider searches; no sample products are presented as live offers.


V35.4 — GLOBAL MARKETPLACE NETWORK & DISCOVERY UPGRADE
Version: 4.5.4

NUEVO EN ESTA ENTREGA
- Panel visual de estado para Google Shopping, Mercado Libre, eBay, Amazon y AliExpress. El panel distingue fuentes conectadas, APIs públicas intentables y plataformas que requieren autorización.
- Mercado Libre se intenta también sin MELI_ACCESS_TOKEN para búsquedas públicas del sitio argentino; algunas operaciones o límites pueden exigir token y permisos. La búsqueda sigue siendo tolerante a fallos.
- Integración inicial real de eBay Browse API mediante OAuth Client Credentials cuando se configuran EBAY_CLIENT_ID y EBAY_CLIENT_SECRET en el entorno privado de Render. Se ejecuta en paralelo con las fuentes ya existentes y solo en mercados eBay soportados.
- Normalización de resultados eBay al formato interno de T DROV, conservando vendedor, moneda, país, precio, imagen y enlace original.
- Endpoint /api/marketplaces para mostrar estado de conectores sin exponer secretos.
- Cuatro nuevas composiciones visuales locales para accesos rápidos de categorías; no son imágenes de ofertas ni productos reales.
- Corrección óptica adicional del desplazamiento horizontal de la T en el logo de cabecera, emblema e intro.
- Mantiene la base V35.3, las cuentas, historial, favoritos, alertas, listas, comparador, carrito, AdSense, páginas informativas y conexión Neon/SerpApi.
- Mejora de caché del buscador global y estados parciales cuando una fuente no responde.

ESTADO REAL DE LOS CUATRO MERCADOS
- Mercado Libre: se intenta búsqueda pública; MELI_ACCESS_TOKEN sigue siendo opcional y puede ser necesario para permisos/operaciones adicionales.
- eBay: Browse API implementada; requiere credenciales de desarrollador aprobadas. Sin ellas, el panel informa que está pendiente y no inventa resultados.
- Amazon: no se declara conectada. Su Product Advertising / Creators API depende de elegibilidad, aprobación y requisitos del programa. No se agrega un scraper ni un falso conector.
- AliExpress: no se declara conectado. Open Platform / Affiliate API requiere aplicación aprobada y credenciales oficiales. No se agrega un scraper ni un falso conector.
- Google Shopping sigue siendo la fuente global principal mediante la variable SerpApi ya existente.

VARIABLES OPCIONALES PARA RENDER (NO SON NECESARIAS PARA EL DEPLOY)
- EBAY_CLIENT_ID y EBAY_CLIENT_SECRET: solo después de crear y autorizar una aplicación de desarrollador eBay. Nunca ponerlas en GitHub ni en el navegador.
- Amazon y AliExpress no tienen todavía un adaptador de búsqueda activo en esta versión. No agregar variables inventadas: primero se debe confirmar elegibilidad, acceso y documentación vigente de sus APIs oficiales.
- No compartir secretos ni subirlos a GitHub. No reemplazar DATABASE_URL ni SERPAPI_API_KEY.

DEPLOY
1. Extraer el ZIP.
2. Abrir la carpeta tdrov35 y subir todos sus archivos y carpetas a la raíz del repositorio GitHub, reemplazando los anteriores.
3. No subir .env. Mantener las variables actuales de Render sin cambios.
4. Commit changes y esperar el despliegue automático.
5. Verificar /api/health y /api/marketplaces. El estado real de cada fuente se informa allí y en la nueva sección del inicio.

VALIDACIÓN DE ESTA ENTREGA
- Node syntax checks: server.js, script.js, v35.js y marketplaces.js.
- HTML parse check en las páginas principales.
- ZIP integrity check.
- No se ha probado todavía contra Render, SerpApi, Neon, eBay, Amazon ni AliExpress en producción. La disponibilidad real depende de los permisos y las variables que ya estén configuradas.
