export interface Project {
  slug: string;
  name: string;
  category: string;
  summary: string;
  cover: string;
  alt: string;
  sections: { title: string; text: string }[];
  mobile?: string;
  site?: string;
  video?: { id: string; start: number; end: number };
  repo?: string;
  demo?: string;
}

export const works: Project[] = [
  {
    slug: 'studio-barbara-t', name: 'Studio Barbara T', category: 'Sito per uno studio di cosmetologia',
    summary: 'Un sito per presentare le consulenze, orientarsi nel catalogo e prendere contatto con lo studio.',
    cover: '/assets/barbara-1440.jpg', mobile: '/assets/barbara-390.jpg',
    alt: 'Pagina iniziale del sito Studio Barbara T', site: 'https://studiobarbarat.it/',
    sections: [
      { title: 'Il progetto', text: 'Il sito raccoglie consulenze, trattamenti e prodotti. Ho lavorato alla direzione grafica, al sito pubblico e al pannello che permette allo studio di aggiornare i contenuti da sé.' },
      { title: 'Il lavoro sulla SEO', text: 'Ho dato a consulenze e trattamenti pagine con un indirizzo proprio e collegamenti dalle sezioni pertinenti. Ho preparato metadati e sitemap e, dopo il lancio, ho verificato in Search Console che la Home fosse indicizzata.' },
    ],
  },
  {
    slug: 'brainbeats', name: 'BrainBeats.ai', category: 'Applicazione web',
    summary: 'Quiz, trivia e sfide giornaliere con domande generate con il supporto dell’IA.',
    cover: '/assets/brainbeats.webp', alt: 'Home di BrainBeats.ai con il quiz del giorno',
    site: 'https://frontend-would-you-rather.vercel.app/', repo: 'https://github.com/angeloPradella-github/frontend-would-you-rather',
    sections: [{ title: 'Il progetto', text: 'La piattaforma riunisce più modalità di gioco, ciascuna con il proprio percorso. La schermata iniziale dà accesso alla sfida del giorno e alle partite.' }],
  },
  {
    slug: 'presto', name: 'Design Presto', category: 'Portale di annunci · Progetto di gruppo',
    summary: 'Un portale per consultare e pubblicare annunci, progettato e sviluppato in team.',
    cover: '/assets/presto.webp', alt: 'Home del portale di annunci Design Presto',
    video: { id: 'wJjnfwaC15Q', start: 28, end: 42 },
    sections: [{ title: 'Il progetto', text: 'Abbiamo realizzato il portale con Laravel. La registrazione mostra l’interfaccia del catalogo e il funzionamento del progetto.' }],
  },
  {
    slug: 'smart-notes', name: 'Smart Notes', category: 'Applicazione web · Progetto personale',
    summary: 'Uno spazio per scrivere, organizzare e ritrovare appunti, con categorie e supporto Markdown.',
    cover: '/assets/smart-notes.webp', alt: 'Vista delle note e dei filtri in Smart Notes',
    site: 'https://angelopradella-github.github.io/smart-notes-v1/', repo: 'https://github.com/angeloPradella-github/smart-notes-v1',
    sections: [{ title: 'Il progetto', text: 'Gli appunti sono organizzabili per categorie personalizzate. La ricerca permette di ritrovare anche le parole nel testo delle note.' }],
  },
  {
    slug: 'smartwatch', name: 'SmartWatch Store', category: 'Progetto front end',
    summary: 'Una pagina prodotto con una presentazione legata allo scorrimento.',
    cover: '/assets/smartwatch.webp', alt: 'Pagina prodotto dimostrativa SmartWatch Store',
    site: 'https://hackademy-62.gitlab.io/angelo-pradella-presto/',
    sections: [{ title: 'Il progetto', text: 'Ho sviluppato una landing page per uno smartwatch in cui lo scroll guida la presentazione del prodotto.' }],
  },
];

export const templates: Project[] = [
  {
    slug: 'nami-sushi', name: 'Nami Sushi', category: 'Template dimostrativo · Ristorazione',
    summary: 'Una proposta di sito per un ristorante di sushi, con menu e percorso verso la prenotazione.',
    cover: '/assets/sushi.jpg', alt: 'Sushi con salmone, avocado e sesamo', demo: '/demo/sushi.html', sections: [],
  },
  {
    slug: 'studio-dente', name: 'Studio Dente', category: 'Template dimostrativo · Odontoiatria',
    summary: 'Una proposta per uno studio dentistico, con prestazioni e informazioni per la prima visita.',
    cover: '/assets/dentista.jpg', alt: 'Professionista in uno studio odontoiatrico', demo: '/demo/dentista.html', sections: [],
  },
];
