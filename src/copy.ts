/**
 * All on-screen text lives here: edit this file, then re-render.
 * The sample explainer is in Greek; replace it with your own copy.
 */

export type CodeTone = 'ink' | 'muted' | 'mint' | 'amber' | 'lilac';

export type CodeToken = {
  text: string;
  tone: CodeTone;
};

export type CodeLine = {
  tokens: CodeToken[];
  indent?: number;
};

export const copy = {
  brand: 'Remotion · Explainer',
  title: {
    kicker: 'Εξήγηση σε 24 δευτερόλεπτα',
    headlineTop: 'Τι είναι το',
    headlineAccent: 'βίντεο με κώδικα;',
    subline:
      'Ένα βίντεο που φτιάχνεται — και αλλάζει — γράφοντας κώδικα.',
    badges: ['5 σκηνές', '24 δευτερόλεπτα', 'Μόνο κώδικας'],
  },
  problem: {
    kicker: '01 · Το πρόβλημα',
    headline: 'Το βίντεο είναι δύσκολο να αλλάξει.',
    body:
      'Ένα ψηφίο αλλάζει. Μια πρόταση διορθώνεται. Κι όμως πρέπει να ξανανοίξει το μοντάζ, να ξαναγίνει η εξαγωγή και να ξανασταλεί το αρχείο.',
    steps: [
      {label: 'Αλλαγή', detail: '«Άλλαξε μόνο μία λέξη»'},
      {label: 'Μοντάζ', detail: 'Άνοιγμα, εύρεση, επεξεργασία'},
      {label: 'Εξαγωγή', detail: 'Ακόμη μία αναμονή'},
    ],
    footer: 'Κάθε μικρή αλλαγή ανοίγει ξανά τον ίδιο κύκλο.',
  },
  idea: {
    kicker: '02 · Η ιδέα',
    headline: 'Το βίντεο γίνεται κώδικας.',
    body:
      'Κάθε σκηνή είναι ένα component. Κάθε κίνηση μια συνάρτηση. Αλλάζεις το κείμενο και πατάς render.',
    points: [
      'Σκηνές = components',
      'Κίνηση = interpolate / spring',
      'Έξοδος = MP4 ή WebM',
    ],
    codeFile: 'explainer.tsx',
    code: [
      {
        tokens: [
          {text: 'const ', tone: 'lilac'},
          {text: 'explainer', tone: 'mint'},
          {text: ' = {', tone: 'muted'},
        ],
      },
      {
        indent: 1,
        tokens: [
          {text: 'τίτλος', tone: 'mint'},
          {text: ': ', tone: 'muted'},
          {text: '"Το βίντεο ως κώδικας"', tone: 'amber'},
          {text: ',', tone: 'muted'},
        ],
      },
      {
        indent: 1,
        tokens: [
          {text: 'σκηνές', tone: 'mint'},
          {text: ': ', tone: 'muted'},
          {text: '5', tone: 'amber'},
          {text: ',', tone: 'muted'},
        ],
      },
      {
        indent: 1,
        tokens: [
          {text: 'fps', tone: 'mint'},
          {text: ': ', tone: 'muted'},
          {text: '30', tone: 'amber'},
          {text: ',', tone: 'muted'},
        ],
      },
      {tokens: [{text: '};', tone: 'muted'}]},
      {tokens: []},
      {
        tokens: [{text: '// Άλλαξε το κείμενο και τρέξε:', tone: 'muted'}],
      },
      {tokens: [{text: 'npm run render', tone: 'mint'}]},
    ] satisfies CodeLine[],
    statusLeft: 'TypeScript · Remotion',
    statusRight: '✓ out/explainer.mp4',
  },
  chart: {
    kicker: '03 · Γιατί αξίζει',
    headline: 'Λιγότερα εργαλεία. Περισσότερη ταχύτητα.',
    body:
      'Μία αλλαγή στο κείμενο, ένα νέο render. Χωρίς χρονολόγιο, χωρίς εξαγωγές στο χέρι.',
    chartTitle: 'Ενδεικτικά βήματα μέχρι την τελική έκδοση',
    chartNote: 'Ενδεικτική σύγκριση βημάτων — όχι μέτρηση χρόνου.',
    legend: {
      classic: 'Κλασική ροή',
      coded: 'Με κώδικα',
    },
    bars: [
      {label: 'Διόρθωση κειμένου', classic: 4, coded: 1},
      {label: 'Αλλαγή διάταξης', classic: 4, coded: 2},
      {label: 'Νέα έκδοση', classic: 3, coded: 1},
    ],
  },
  closing: {
    kicker: '04 · Ξεκίνα',
    headlineLead: 'Γράψε το επόμενο ',
    headlineAccent: 'βίντεο.',
    body: 'Άλλαξε το κείμενο, τρέξε μία εντολή και δες το αποτέλεσμα.',
    command: 'npm run render',
    output: 'out/explainer.mp4',
    steps: [
      {label: 'Άλλαξε το κείμενο', detail: 'src/copy.ts'},
      {label: 'Δες το ζωντανά', detail: 'npm run studio'},
      {label: 'Πρόσθεσε σκηνή', detail: 'src/scenes/'},
    ],
  },
};
