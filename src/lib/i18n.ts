/**
 * Languages and interface texts. English (US) is the default and Spanish the
 * second language most US restaurants offer; Czech and German stay available
 * for European sites. Content comes translated from the CMS (Drupal content
 * translation, Polylang or WPML).
 */

export const KNOWN = ['en', 'es', 'cs', 'de'] as const;
export type Lang = (typeof KNOWN)[number];

export const LANG_NAMES: Record<Lang, string> = { en: 'English', es: 'Español', cs: 'Česky', de: 'Deutsch' };
export const LOCALES: Record<Lang, string> = { en: 'en-US', es: 'es-US', cs: 'cs-CZ', de: 'de-DE' };

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (KNOWN as readonly string[]).includes(v);
}

/** Languages the site offers, from REST_LANGUAGES ("en,es"); the first is the default. */
export function languages(env: Record<string, string | undefined> = process.env): Lang[] {
  const list = (env.REST_LANGUAGES ?? 'en').split(',').map((s) => s.trim()).filter(isLang);
  return list.length ? [...new Set(list)] : ['en'];
}

/** Splits "/en/menu" into the language and the path the app routes. */
export function stripLang(pathname: string, langs: Lang[]): { lang: Lang; path: string; redirect: boolean } {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)(.*)$/);
  if (m && isLang(m[1]) && langs.includes(m[1])) {
    const path = m[2] || '/';
    // The default language has no prefix: /en/menu goes to /menu.
    return { lang: m[1], path, redirect: m[1] === langs[0] };
  }
  return { lang: langs[0], path: pathname, redirect: false };
}

/** A site path in a language: /menu, /es/menu. */
export function localPath(lang: Lang, path: string, langs: Lang[] = languages()): string {
  if (!/^\//.test(path) || lang === langs[0]) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

type Entry = readonly [string, string, string, string];

const T = {
  home: ['Home', 'Inicio', 'Úvod', 'Start'],
  skip: ['Skip to content', 'Saltar al contenido', 'Přeskočit na obsah', 'Zum Inhalt springen'],
  mainNav: ['Main menu', 'Menú principal', 'Hlavní menu', 'Hauptmenü'],
  quickLinks: ['Quick links', 'Accesos rápidos', 'Rychlé odkazy', 'Schnellzugriff'],
  language: ['Language', 'Idioma', 'Jazyk', 'Sprache'],
  booking: ['Reservations', 'Reservaciones', 'Rezervace', 'Tisch reservieren'],
  bookTable: ['Book a table', 'Reservar mesa', 'Rezervovat stůl', 'Tisch reservieren'],
  bookOnline: ['Book online', 'Reservar en línea', 'Rezervovat online', 'Online reservieren'],
  vouchers: ['Gift cards', 'Tarjetas de regalo', 'Dárkové poukazy', 'Gutscheine'],
  venues: ['Our locations', 'Nuestros restaurantes', 'Naše podniky', 'Unsere Lokale'],
  venuesShort: ['Locations', 'Ubicaciones', 'Podniky', 'Lokale'],
  whereToFind: ['Find us', 'Cómo llegar', 'Kde nás najdete', 'So finden Sie uns'],
  todayMenu: ["Today's specials", 'Especiales de hoy', 'Dnešní menu', 'Tagesmenü'],
  todayMenuSoon: ["Today's specials will be here soon.", 'Los especiales de hoy estarán aquí pronto.', 'Dnešní menu tu bude brzy.', 'Das Tagesmenü folgt in Kürze.'],
  menu: ['Menu', 'Menú', 'Menu', 'Speisekarte'],
  rental: ['Private dining & events', 'Eventos privados', 'Pronájem prostor', 'Räume mieten'],
  stay: ['Stay with us', 'Hospédese con nosotros', 'Ubytování', 'Übernachten'],
  otherVenues: ['Discover our other locations', 'Conozca nuestros otros restaurantes', 'Objevte i naše další podniky', 'Entdecken Sie unsere anderen Lokale'],
  holidayHours: ['Holiday hours', 'Horario de días festivos', 'Mimořádná otevírací doba', 'Geänderte Öffnungszeiten'],
  closed: ['closed', 'cerrado', 'zavřeno', 'geschlossen'],
  delivery: ['Order pickup and delivery', 'Pedidos para recoger y a domicilio', 'Rozvoz a s sebou', 'Lieferung und Abholung'],
  orderOn: ['Delivery with {x}', 'A domicilio con {x}', 'Objednat přes {x}', 'Bestellen über {x}'],
  orderOnline: ['Order online for pickup', 'Pida en línea para recoger', 'Objednat online', 'Online bestellen'],
  pickup: ['Pickup', 'Para recoger', 'Výdej s sebou', 'Abholung'],
  comingUp: ['Coming up', 'Próximos eventos', 'Připravujeme', 'Demnächst'],
  events: ['Events', 'Eventos', 'Akce', 'Veranstaltungen'],
  tickets: ['Tickets and booking', 'Boletos y reservaciones', 'Vstupenky a rezervace', 'Tickets und Reservierung'],
  jobs: ['Careers', 'Empleos', 'Práce u nás', 'Jobs bei uns'],
  apply: ['Apply', 'Postularse', 'Poslat životopis', 'Bewerben'],
  address: ['Address', 'Dirección', 'Adresa', 'Adresse'],
  hours: ['Hours', 'Horario', 'Otevírací doba', 'Öffnungszeiten'],
  phone: ['Phone', 'Teléfono', 'Telefon', 'Telefon'],
  email: ['Email', 'Correo electrónico', 'E-mail', 'E-Mail'],
  map: ['Map', 'Mapa', 'Mapa', 'Karte'],
  showMap: ['Get directions', 'Cómo llegar', 'Zobrazit na mapě', 'Auf der Karte zeigen'],
  video: ['Video', 'Video', 'Video', 'Video'],
  playVideo: ['Play video', 'Ver video', 'Pustit video', 'Video abspielen'],
  pdf: ['Download PDF', 'Descargar PDF', 'Stáhnout PDF', 'PDF herunterladen'],
  allergens: ['Allergens', 'Alérgenos', 'Alergeny', 'Allergene'],
  allergenNote: ['Numbers next to dishes are allergens under EU regulation 1169/2011.', 'Los números junto a los platos son alérgenos según el reglamento UE 1169/2011.', 'Čísla u jídel označují alergeny podle nařízení EU 1169/2011.', 'Die Zahlen bei den Gerichten bezeichnen Allergene nach EU-Verordnung 1169/2011.'],
  valid: ['Valid', 'Válido', 'Platí', 'Gültig'],
  from: ['from', 'desde', 'od', 'ab'],
  to: ['until', 'hasta', 'do', 'bis'],
  amenities: ['Amenities', 'Servicios', 'Vybavení', 'Ausstattung'],
  nothingYet: ['Nothing here yet.', 'Todavía no hay nada aquí.', 'Zatím tu nic není.', 'Hier ist noch nichts.'],
  buyVoucher: ['Buy a gift card', 'Comprar tarjeta de regalo', 'Koupit poukaz', 'Gutschein kaufen'],
  orderVoucher: ['Order a gift card', 'Pedir tarjeta de regalo', 'Objednat poukaz', 'Gutschein bestellen'],
  askDate: ['Ask about a date', 'Consultar una fecha', 'Zeptat se na termín', 'Termin anfragen'],
  book: ['Book', 'Reservar', 'Rezervovat', 'Buchen'],
  checkDate: ['Check availability', 'Ver disponibilidad', 'Ověřit volný termín', 'Verfügbarkeit prüfen'],
  seated: ['seated', 'sentados', 'míst k sezení', 'Sitzplätze'],
  standing: ['standing', 'de pie', 'míst ve stoje', 'Stehplätze'],
  upToGuests: ['up to {x} guests', 'hasta {x} personas', 'až {x} hostů', 'bis {x} Gäste'],
  perNight: ['{x} per night', '{x} por noche', '{x} za noc', '{x} pro Nacht'],
  designs: ['Designs', 'Diseños', 'Designy', 'Designs'],
  newsletter: ['News by email', 'Noticias por correo', 'Novinky e-mailem', 'Neuigkeiten per E-Mail'],
  newsletterIntro: ['Specials, events and offers. Unsubscribe with one click.', 'Especiales, eventos y ofertas. Cancele con un clic.', 'Denní menu, akce a nabídky. Odhlásit se můžete jedním kliknutím.', 'Tagesmenü, Veranstaltungen und Angebote. Abmelden mit einem Klick.'],
  newsletterConsent: ['I agree to receive news at this email.', 'Acepto recibir noticias en este correo.', 'Souhlasím se zasíláním novinek na tento e-mail.', 'Ich möchte Neuigkeiten an diese E-Mail erhalten.'],
  subscribe: ['Subscribe', 'Suscribirse', 'Přihlásit', 'Anmelden'],
  subscribed: ['Thank you. We sent you an email; please confirm there.', 'Gracias. Le enviamos un correo; confírmelo allí.', 'Děkujeme. Poslali jsme vám e-mail, potvrďte v něm přihlášení.', 'Danke. Wir haben Ihnen eine E-Mail geschickt, bitte bestätigen Sie dort.'],
  notFound: ['Page not found', 'Página no encontrada', 'Stránka nenalezena', 'Seite nicht gefunden'],
  notFoundText: ['We do not have this page. Try the home page or the menu.', 'No tenemos esta página. Pruebe la página de inicio o el menú.', 'Tuhle stránku tu nemáme. Zkuste úvod nebo menu.', 'Diese Seite gibt es nicht. Versuchen Sie die Startseite oder die Speisekarte.'],
  requestsTitle: ['Reservations and inquiries', 'Reservaciones y consultas', 'Rezervace a poptávky', 'Reservierungen und Anfragen'],
  requestsLead: ['A table, a gift card, a private event or catering: one form for all. We will reply as soon as we can.', 'Una mesa, una tarjeta de regalo, un evento privado o catering: un solo formulario. Le responderemos lo antes posible.', 'Stůl, dárkový poukaz, pronájem prostor nebo ubytování: vše jedním formulářem. Ozveme se co nejdřív.', 'Tisch, Gutschein, Raummiete oder Übernachtung: alles mit einem Formular. Wir melden uns so bald wie möglich.'],
  yourRequest: ['Your request', 'Su solicitud', 'Vaše žádost', 'Ihre Anfrage'],
  breadcrumb: ['Breadcrumb', 'Ruta de navegación', 'Drobečková navigace', 'Brotkrumen'],
  bookingTitle: ['Book a table', 'Reservar mesa', 'Rezervace stolu', 'Tisch reservieren'],
  interest: ['I am interested in', 'Me interesa', 'Mám zájem o', 'Ich interessiere mich für'],
  chosen: ['Selected', 'Seleccionado', 'Vybráno', 'Ausgewählt'],
  venue: ['Location', 'Restaurante', 'Podnik', 'Lokal'],
  date: ['Date', 'Fecha', 'Datum', 'Datum'],
  time: ['Time', 'Hora', 'Čas', 'Uhrzeit'],
  people: ['Party size', 'Número de personas', 'Počet osob', 'Personen'],
  name: ['Name', 'Nombre', 'Jméno', 'Name'],
  message: ['Message (optional)', 'Mensaje (opcional)', 'Zpráva (nepovinné)', 'Nachricht (optional)'],
  consent: ['I agree that my details are stored to handle this request.', 'Acepto que se guarden mis datos para atender esta solicitud.', 'Souhlasím s uložením údajů kvůli vyřízení této žádosti.', 'Ich bin einverstanden, dass meine Angaben zur Bearbeitung dieser Anfrage gespeichert werden.'],
  send: ['Send', 'Enviar', 'Odeslat', 'Senden'],
  sending: ['Sending…', 'Enviando…', 'Odesílám…', 'Wird gesendet…'],
  check: ['Please check:', 'Revise lo siguiente:', 'Zkontrolujte prosím:', 'Bitte prüfen Sie:'],
  thanks: ['Thank you, we have your request. We will confirm it by email or phone; it is final once we confirm.', 'Gracias, recibimos su solicitud. La confirmaremos por correo o teléfono; es definitiva cuando la confirmemos.', 'Děkujeme, žádost máme. Potvrdíme ji e-mailem nebo telefonem. Platí až po našem potvrzení.', 'Danke, Ihre Anfrage ist da. Wir bestätigen sie per E-Mail oder Telefon; sie gilt erst nach unserer Bestätigung.'],
  'type.table': ['Table reservation', 'Reservación de mesa', 'Rezervace stolu', 'Tischreservierung'],
  'type.voucher': ['Gift card', 'Tarjeta de regalo', 'Dárkový poukaz', 'Gutschein'],
  'type.rental': ['Private event', 'Evento privado', 'Pronájem prostor', 'Raummiete'],
  'type.catering': ['Catering', 'Catering', '', ''],
  'type.apartment': ['Accommodation', 'Alojamiento', 'Ubytování', 'Übernachtung'],
  'type.other': ['Other question', 'Otra pregunta', 'Jiný dotaz', 'Andere Frage'],
  'err.name_required': ['Please enter your name.', 'Escriba su nombre.', 'Vyplňte jméno.', 'Bitte geben Sie Ihren Namen ein.'],
  'err.email_invalid': ['Please enter an email like name@example.com.', 'Escriba un correo como nombre@ejemplo.com.', 'Zadejte e-mail ve tvaru jmeno@example.cz.', 'Bitte geben Sie eine E-Mail wie name@example.de ein.'],
  'err.phone_invalid': ['Please enter the phone in digits, e.g. (555) 123-4567.', 'Escriba el teléfono con números, p. ej. (555) 123-4567.', 'Zadejte telefon jen číslicemi, např. +420 777 123 456.', 'Bitte Telefonnummer nur in Ziffern, z. B. +420 777 123 456.'],
  'err.date_invalid': ['Please choose a date.', 'Elija una fecha.', 'Vyberte datum.', 'Bitte wählen Sie ein Datum.'],
  'err.date_past': ['Please choose today or a later date.', 'Elija hoy o una fecha posterior.', 'Vyberte dnešek nebo pozdější datum.', 'Bitte wählen Sie heute oder ein späteres Datum.'],
  'err.time_invalid': ['Please choose a time.', 'Elija una hora.', 'Vyberte čas.', 'Bitte wählen Sie eine Uhrzeit.'],
  'err.people_invalid': ['Please enter the party size.', 'Escriba el número de personas.', 'Zadejte počet osob.', 'Bitte geben Sie die Personenzahl ein.'],
  'err.consent_required': ['Please tick the consent so we can reply.', 'Marque el consentimiento para que podamos responder.', 'Potvrďte prosím souhlas, abychom vám mohli odpovědět.', 'Bitte bestätigen Sie die Einwilligung, damit wir antworten können.'],
  'err.too_many': ['Too many requests. Please try again in an hour or call us.', 'Demasiadas solicitudes. Inténtelo en una hora o llámenos.', 'Odeslali jste příliš mnoho žádostí. Zkuste to prosím za hodinu nebo zavolejte.', 'Zu viele Anfragen. Bitte versuchen Sie es in einer Stunde erneut oder rufen Sie an.'],
  'err.failed': ['The request could not be sent. Please try again or call us.', 'No se pudo enviar. Inténtelo de nuevo o llámenos.', 'Žádost se nepodařilo odeslat. Zkuste to znovu nebo nám zavolejte.', 'Die Anfrage konnte nicht gesendet werden. Bitte erneut versuchen oder anrufen.'],
  'err.email': ['Please enter a valid email.', 'Escriba un correo válido.', 'Zadejte platný e-mail.', 'Bitte geben Sie eine gültige E-Mail ein.'],
  'err.lists': ['Please choose what you want to receive.', 'Elija qué desea recibir.', 'Vyberte, co chcete dostávat.', 'Bitte wählen Sie, was Sie erhalten möchten.'],
  'section.locations': ['Our locations', 'Nuestros restaurantes', 'Naše podniky', 'Unsere Lokale'],
  'section.menu': ['Menu', 'Menú', 'Menu', 'Speisekarte'],
  'section.gift-cards': ['Gift cards', 'Tarjetas de regalo', 'Dárkové poukazy', 'Gutscheine'],
  'section.private-events': ['Private dining & events', 'Eventos privados', 'Pronájem prostor', 'Räume mieten'],
  'section.stay': ['Stay with us', 'Hospédese con nosotros', 'Ubytování', 'Übernachten'],
  'section.events': ['Events', 'Eventos', 'Akce', 'Veranstaltungen'],
  'section.jobs': ['Careers', 'Empleos', 'Práce u nás', 'Jobs bei uns'],
  'section.catering': ['Catering', 'Catering', '', ''],
  'section.team': ['Our team', 'Nuestro equipo', 'Náš tým', 'Unser Team'],
  'section.faq': ['FAQ', 'Preguntas frecuentes', 'Časté dotazy', 'Häufige Fragen'],
  'section.press': ['Press & awards', 'Prensa y premios', 'Média a ocenění', 'Presse & Auszeichnungen'],
  'intro.team': ['The chefs and people behind the food.', 'Los chefs y las personas detrás de la comida.', 'Kuchaři a lidé, kteří za jídlem stojí.', 'Die Köche und Menschen hinter dem Essen.'],
  'intro.faq': ['Parking, dress code, kids, dogs and other things guests ask.', 'Estacionamiento, código de vestimenta, niños, perros y más.', 'Parkování, oblečení, děti, psi a další dotazy hostů.', 'Parken, Kleidung, Kinder, Hunde und mehr.'],
  'intro.press': ['What critics and guides say about us.', 'Lo que dicen de nosotros críticos y guías.', 'Co o nás píší kritici a průvodci.', 'Was Kritiker und Führer über uns sagen.'],
  openNow: ['Open now · closes {x}', 'Abierto ahora · cierra a las {x}', 'Otevřeno · zavíráme v {x}', 'Jetzt geöffnet · bis {x}'],
  closedOpens: ['Closed · opens {x}', 'Cerrado · abre a las {x}', 'Zavřeno · otevíráme v {x}', 'Geschlossen · öffnet um {x}'],
  closedOpensTomorrow: ['Closed · opens {x} tomorrow', 'Cerrado · abre mañana a las {x}', 'Zavřeno · otevíráme zítra v {x}', 'Geschlossen · öffnet morgen um {x}'],
  closedNow: ['Closed', 'Cerrado', 'Zavřeno', 'Geschlossen'],
  filterAvoid: ['Leave out dishes with', 'Ocultar platos con', 'Skrýt jídla s', 'Gerichte ausblenden mit'],
  filterOnly: ['Show only', 'Mostrar solo', 'Zobrazit jen', 'Nur zeigen'],
  filterNone: ['No dishes match. Ask your server: the kitchen may be able to adapt a dish.', 'Ningún plato coincide. Pregunte a su mesero: la cocina puede adaptar un plato.', 'Žádné jídlo neodpovídá. Zeptejte se obsluhy, kuchyně může jídlo upravit.', 'Kein Gericht passt. Fragen Sie das Personal, die Küche kann Gerichte anpassen.'],
  filterNote: ['Dishes without allergen information are left out. Kitchens share equipment: always tell your server about a food allergy.', 'Se ocultan los platos sin información de alérgenos. La cocina comparte equipo: siempre informe a su mesero sobre alergias.', 'Jídla bez údajů o alergenech jsou skrytá. Kuchyně sdílí vybavení, o alergii vždy řekněte obsluze.', 'Gerichte ohne Allergenangaben sind ausgeblendet. Sagen Sie dem Personal immer Bescheid.'],
  filterShown: ['{x} dishes shown', '{x} platos', 'Zobrazeno jídel: {x}', '{x} Gerichte'],
  nutrition: ['Nutrition', 'Información nutricional', 'Výživové hodnoty', 'Nährwerte'],
  'nutrition.sodium': ['Sodium', 'Sodio', 'Sodík', 'Natrium'],
  'nutrition.fat': ['Total fat', 'Grasa total', 'Tuky', 'Fett'],
  'nutrition.sat_fat': ['Saturated fat', 'Grasa saturada', 'Nasycené tuky', 'Gesättigte Fettsäuren'],
  'nutrition.carbs': ['Carbohydrates', 'Carbohidratos', 'Sacharidy', 'Kohlenhydrate'],
  'nutrition.sugars': ['Sugars', 'Azúcares', 'Cukry', 'Zucker'],
  'nutrition.protein': ['Protein', 'Proteína', 'Bílkoviny', 'Eiweiß'],
  openIn: ['Open in {x}', 'Abrir en {x}', 'Otevřít v {x}', 'In {x} öffnen'],
  meetTeam: ['Meet the team', 'Conozca al equipo', 'Náš tým', 'Unser Team'],
  goodToKnow: ['Good to know', 'Bueno saber', 'Dobré vědět', 'Gut zu wissen'],
  award: ['Award', 'Premio', 'Ocenění', 'Auszeichnung'],
  'intro.locations': ['Our restaurants, bars and cafés.', 'Nuestros restaurantes, bares y cafés.', 'Restaurace, bary a kavárny naší skupiny.', 'Die Restaurants, Bars und Cafés unserer Gruppe.'],
  'intro.menu': ['Current food and drink menus.', 'Menús de comida y bebida actuales.', 'Aktuální jídelní a nápojové lístky.', 'Aktuelle Speise- und Getränkekarten.'],
  'intro.gift-cards': ['Give a night out with us. eGift cards arrive by email.', 'Regale una noche con nosotros. Las tarjetas electrónicas llegan por correo.', 'Darujte večer u nás.', 'Schenken Sie einen Abend bei uns.'],
  'intro.private-events': ['Private dining, buyouts and parties for up to 200 guests.', 'Cenas privadas, eventos exclusivos y fiestas para hasta 200 personas.', 'Firemní akce, oslavy a svatby až pro 200 hostů.', 'Firmenfeiern, Feste und Hochzeiten für bis zu 200 Gäste.'],
  'intro.stay': ['Spend the night with us.', 'Pase la noche con nosotros.', 'Přespěte u nás.', 'Übernachten Sie bei uns.'],
  'intro.events': ['Live music, wine dinners and trivia nights.', 'Música en vivo, cenas con vino y noches de trivia.', 'Degustace, živá hudba a speciální večeře.', 'Verkostungen, Live-Musik und besondere Abendessen.'],
  'intro.jobs': ['We are hiring cooks, servers and more.', 'Buscamos cocineros, meseros y más.', 'Hledáme kuchaře, číšníky a další kolegy.', 'Wir suchen Köche, Kellner und weitere Kollegen.'],
  'intro.catering': ['Trays and packages for offices, parties and events.', 'Charolas y paquetes para oficinas, fiestas y eventos.', '', ''],
  contains: ['Contains: {x}', 'Contiene: {x}', '', ''],
  cal: ['{x} cal', '{x} cal', '', ''],
  allergyNotice: ['Before placing your order, please inform your server if a person in your party has a food allergy.', 'Antes de ordenar, informe a su mesero si alguien de su grupo tiene alergia a algún alimento.', '', ''],
  rawAdvisory: ['* Consuming raw or undercooked meats, poultry, seafood, shellfish or eggs may increase your risk of foodborne illness.', '* Consumir carnes, aves, mariscos o huevos crudos o poco cocidos puede aumentar el riesgo de enfermedades transmitidas por alimentos.', '', ''],
  calorieNote: ['2,000 calories a day is used for general nutrition advice, but calorie needs vary. Additional nutrition information available upon request.', 'Se usan 2,000 calorías al día como recomendación general de nutrición, pero las necesidades varían. Hay más información nutricional disponible a petición.', '', ''],
  curbside: ['Curbside pickup available.', 'Se puede recoger en la acera.', '', ''],
  waitlist: ['Join the waitlist', 'Unirse a la lista de espera', '', ''],
  orderCatering: ['Order catering', 'Pedir catering', '', ''],
  askCatering: ['Ask about catering', 'Consultar catering', '', ''],
  serves: ['Serves {x}', 'Para {x}', '', ''],
  minimum: ['Minimum {x}', 'Mínimo {x}', '', ''],
  leadTime: ['Order {x} ahead', 'Pida con {x} de anticipación', '', ''],
  reviews: ['What guests say', 'Lo que dicen nuestros clientes', '', ''],
  reviewOn: ['Review us on {x}', 'Déjenos una reseña en {x}', '', ''],
  rewards: ['Rewards', 'Recompensas', '', ''],
  joinRewards: ['Join and start earning', 'Únase y empiece a ganar', '', ''],
  rewardsTerms: ['Program terms', 'Términos del programa', '', ''],
  checkBalance: ['Check balance', 'Consultar saldo', '', ''],
  servedAt: ['Served {x}', 'Se sirve {x}', '', ''],
  accessibility: ['Accessibility', 'Accesibilidad', '', ''],
  cuisine: ['Cuisine', 'Cocina', '', ''],
  priceRange: ['Price range', 'Rango de precios', '', ''],
  'k.signature': ['Signature dishes', 'Platos de la casa', 'Naše speciality', 'Unsere Spezialitäten'],
  'k.signatureText': ['A few plates guests order again and again. The full menu changes with the season.', 'Algunos platos que nuestros clientes piden una y otra vez. La carta cambia con la temporada.', 'Pár jídel, která si hosté objednávají znovu a znovu. Celé menu se mění podle sezóny.', 'Ein paar Gerichte, die Gäste immer wieder bestellen. Die Karte wechselt mit der Saison.'],
  'k.fullMenu': ['See the full menu', 'Ver la carta completa', 'Celé menu', 'Ganze Karte ansehen'],
  'k.order': ['Order online', 'Pedir en línea', 'Objednat online', 'Online bestellen'],
  'k.privateTitle': ['Celebrate with us', 'Celebre con nosotros', 'Oslavte to s námi', 'Feiern Sie bei uns'],
  'k.privateText': ['Private dining, catering and full buyouts for birthdays, teams and weddings. Tell us the date and we will plan the rest.', 'Comedor privado, catering y eventos exclusivos para cumpleaños, equipos y bodas. Díganos la fecha y nosotros planeamos el resto.', 'Soukromé salonky, catering i celý podnik pro narozeniny, firmy a svatby. Řekněte nám datum, zbytek naplánujeme.', 'Private Räume, Catering und Exklusivbuchungen für Geburtstage, Teams und Hochzeiten. Nennen Sie uns das Datum, wir planen den Rest.'],
  'k.plan': ['Plan an event', 'Planear un evento', 'Naplánovat akci', 'Event planen'],
  'k.visit': ['Visit us', 'Visítenos', 'Navštivte nás', 'Besuchen Sie uns'],
  'k.allEvents': ['All events', 'Todos los eventos', 'Všechny akce', 'Alle Events'],
} satisfies Record<string, Entry>;

export type TextKey = keyof typeof T;

/** An interface text in a language; {x} is replaced by the value. */
export function t(lang: Lang, key: TextKey | string, x?: string | number): string {
  const entry = (T as Record<string, Entry>)[key];
  const text = entry ? entry[KNOWN.indexOf(lang)] || entry[0] : key;
  return x === undefined ? text : text.replace('{x}', String(x));
}

export function hasText(key: string): boolean {
  return key in T;
}
