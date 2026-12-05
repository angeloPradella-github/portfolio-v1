# Portfolio di Angelo G. Pradella

La V3 è un portfolio statico in Astro. Il ramo `portfolio-v3` parte dal ramo `main` di `portfolio-v1`. La migrazione conserva l'archivio Git della versione pubblicata in `main`.

## Sviluppo locale

Usare Node 22.23.4 o successivo. Netlify usa Node 24.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Il server di sviluppo apre su `http://localhost:4321/`. La build statica finisce in `dist/`. Netlify legge il comando e la cartella di pubblicazione da `netlify.toml`.

## Come aggiungere un lavoro

I dati delle schede sono in `src/lib/projects.ts`. Ogni lavoro in `works` genera una pagina in `/progetti/` ed entra nella sitemap. Le voci in `templates` generano pagine dimostrative con `noindex`. I relativi HTML sono in `public/demo/`. Descrizioni, contatti e collegamenti principali sono già nell'HTML della build.

Le card usano un render WebP trasparente per progetto, in `public/assets/card-<slug>.webp`. Sono immagini dei modelli 3D con le schermate dei progetti e si animano tramite CSS.

La Home carica la scena Three.js quando la hero è visibile, con schermo da almeno 1024 px, puntatore preciso e preferenza di movimento standard. Il primo fotogramma WebP viene dal render della stessa scena. Rimane visibile in assenza di WebGL 2, con risparmio dati o su touch. Le due sagome restano in volumi separati per tutta l'animazione. I crediti per modelli e decoder sono in [credits-3d.txt](public/assets/credits-3d.txt).

La scheda Studio Barbara T usa tre coppie di schermate reali, selezionabili per pagina e dispositivo. Il sito pubblico limita l'incorporamento con `frame-ancestors`. I lavori che consentono l'uso in iframe, come BrainBeats.ai, possono impostare `embedSite` per usare l'indirizzo pubblico anche nel visualizzatore. Il visualizzatore usa l'API di schermo intero quando disponibile e un dialogo esteso al viewport come alternativa. Per i lavori con un estratto, `video` definisce l'ID YouTube e l'intervallo in secondi. Il player si carica al passaggio del mouse, mentre la pagina del progetto contiene il link al video completo.

## Pubblicazione

L'indirizzo di contatto confermato è angelogpradella@gmail.com. Prima di collegare la V3 al dominio verificare il diritto d'uso web di Calibre, caricato dalla stessa fonte esterna della V2. Geist e Noto Sans Mono includono la licenza nei rispettivi file in `public/assets/`.

I contesti Netlify di anteprima impostano `noindex`. In produzione la sitemap contiene Home, Servizi, le pagine del Profilo, Contatti, l'indice Progetti e i lavori. Le demo HTML e le relative schede sono escluse. Verificare canonical, sitemap e URL in Search Console dopo il passaggio a produzione.

Le immagini dei lavori provengono dal portfolio precedente e da catture del sito Studio Barbara T. Le due foto dei template provvisori provengono da Unsplash. [Foto sushi](https://images.unsplash.com/photo-1579871494447-9811cf80d66c) · [Foto odontoiatria](https://images.unsplash.com/photo-1606811971618-4486d14f3f99) · [Licenza](https://unsplash.com/license)
