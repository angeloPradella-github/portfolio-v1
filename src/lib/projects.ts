export interface ProjectView {
  label: string;
  desktop: string;
  mobile: string;
  note: string;
}

export interface Project {
  slug: string;
  name: string;
  category: string;
  card: { title: string; tags: string[] };
  summary: string;
  cover: string;
  alt: string;
  sections: { title: string; text: string }[];
  mobile?: string;
  site?: string;
  video?: { id: string; start: number; end: number };
  repo?: string;
  demo?: string;
  embedSite?: boolean;
  views?: ProjectView[];
}

export const works: Project[] = [
  {
    slug: 'studio-barbara-t', name: 'Studio Barbara T', category: 'Sito per uno studio di cosmetologia',
    card: { title: 'Studio Barbara T, dalle consulenze al catalogo', tags: ['Cosmetologia', 'Catalogo', 'SEO locale'] },
    summary: 'Un sito per presentare le consulenze, orientarsi nel catalogo e prendere contatto con lo studio.',
    cover: '/assets/barbara-1440.jpg', mobile: '/assets/barbara-390.jpg',
    alt: 'Pagina iniziale del sito Studio Barbara T', site: 'https://studiobarbarat.it/',
    views: [
      { label: 'Home', desktop: '/assets/barbara-1440.jpg', mobile: '/assets/barbara-display-mobile.webp', note: 'La presentazione dello studio e l’accesso diretto alle consulenze.' },
      { label: 'Consulenze', desktop: '/assets/barbara-consulenze-1440.webp', mobile: '/assets/barbara-consulenze-390.webp', note: 'Una pagina per capire come si svolge la consulenza e quale percorso scegliere.' },
      { label: 'Catalogo', desktop: '/assets/barbara-catalogo-1440.webp', mobile: '/assets/barbara-catalogo-390.webp', note: 'Prodotti e schede consultabili anche da telefono.' },
    ],
    sections: [
      { title: 'Il progetto', text: 'Chi arriva sul sito può capire quale consulenza fa per sé, orientarsi nel catalogo e contattare lo studio. Ho curato la direzione grafica e sviluppato sia il sito pubblico sia il pannello che permette allo studio di aggiornare servizi e prodotti.' },
      { title: 'Il lavoro sulla SEO', text: 'Ho dato alle consulenze e ai trattamenti URL dedicati e li ho collegati dalle sezioni pertinenti. Prima del lancio ho controllato metadati, indirizzi canonici e sitemap. Sul dominio definitivo ho poi verificato con Search Console che Google avesse indicizzato la Home.' },
    ],
  },
  {
    slug: 'brainbeats', name: 'BrainBeats.ai', category: 'Applicazione web',
    card: { title: 'BrainBeats.ai, quiz e sfide di ogni giorno', tags: ['App web', 'Quiz', 'Sfide giornaliere'] },
    summary: 'Quiz, trivia e sfide giornaliere con domande generate con il supporto dell’IA.',
    cover: '/assets/brainbeats.webp', mobile: '/assets/brainbeats-mobile.webp', alt: 'Home di BrainBeats.ai con il quiz del giorno',
    site: 'https://frontend-would-you-rather.vercel.app/', embedSite: true,
    repo: 'https://github.com/angeloPradella-github/frontend-would-you-rather',
    sections: [{ title: 'Il progetto', text: 'La piattaforma riunisce più modalità di gioco, ciascuna con il proprio percorso. La schermata iniziale dà accesso alla sfida del giorno e alle partite.' }],
  },
  {
    slug: 'presto', name: 'Design Presto', category: 'Portale di annunci · Progetto di gruppo',
    card: { title: 'Design Presto, un portale di annunci per la casa', tags: ['Arredamento', 'Annunci', 'Progetto di gruppo'] },
    summary: 'Un portale per consultare e pubblicare annunci, progettato e sviluppato in team.',
    cover: '/assets/presto.webp', alt: 'Home del portale di annunci Design Presto',
    video: { id: 'wJjnfwaC15Q', start: 28, end: 42 },
    sections: [{ title: 'Il progetto', text: 'Abbiamo realizzato il portale con Laravel. La registrazione mostra l’interfaccia del catalogo e il funzionamento del progetto.' }],
  },
  {
    slug: 'smart-notes', name: 'Smart Notes', category: 'Applicazione web · Progetto personale',
    card: { title: 'Smart Notes, uno spazio per organizzare gli appunti', tags: ['Produttività', 'Ricerca', 'App web'] },
    summary: 'Uno spazio per scrivere, organizzare e ritrovare appunti, con categorie e supporto Markdown.',
    cover: '/assets/smart-notes.webp', alt: 'Vista delle note e dei filtri in Smart Notes',
    site: 'https://angelopradella-github.github.io/smart-notes-v1/', repo: 'https://github.com/angeloPradella-github/smart-notes-v1',
    sections: [{ title: 'Il progetto', text: 'Gli appunti sono organizzabili per categorie personalizzate. La ricerca permette di ritrovare anche le parole nel testo delle note.' }],
  },
  {
    slug: 'smartwatch', name: 'SmartWatch Store', category: 'Progetto front end',
    card: { title: 'SmartWatch Store, un prodotto raccontato con lo scroll', tags: ['Landing page', 'Presentazione prodotto', 'Animazione'] },
    summary: 'Una pagina prodotto con una presentazione legata allo scorrimento.',
    cover: '/assets/smartwatch.webp', alt: 'Pagina prodotto dimostrativa SmartWatch Store',
    site: 'https://hackademy-62.gitlab.io/angelo-pradella-presto/',
    sections: [{ title: 'Il progetto', text: 'Ho sviluppato una landing page per uno smartwatch in cui lo scroll guida la presentazione del prodotto.' }],
  },
];

export const templates: Project[] = [
  {
    slug: 'nami-sushi', name: 'Nami Sushi', category: 'Template dimostrativo · Ristorazione',
    card: { title: 'Nami Sushi, dal menu alla prenotazione', tags: ['Ristorazione', 'Menu', 'Template'] },
    summary: 'Una proposta di sito per un ristorante di sushi, con menu e percorso verso la prenotazione.',
    cover: '/assets/sushi.jpg', alt: 'Sushi con salmone, avocado e sesamo', demo: '/demo/sushi.html', sections: [],
  },
  {
    slug: 'studio-dente', name: 'Studio Dente', category: 'Template dimostrativo · Odontoiatria',
    card: { title: 'Studio Dente, i servizi e la prima visita', tags: ['Odontoiatria', 'Servizi', 'Template'] },
    summary: 'Una proposta per uno studio dentistico, con prestazioni e informazioni per la prima visita.',
    cover: '/assets/dentista.jpg', alt: 'Professionista in uno studio odontoiatrico', demo: '/demo/dentista.html', sections: [],
  },
];
