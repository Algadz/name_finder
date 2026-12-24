// Anglais. Mêmes clés que fr.js.
import { compteur } from './commun.js';
const pl = compteur('en-GB');

export default {
  commencer: 'Start',
  chargementImpossible: 'Couldn’t load',
  enCours: n => (n ? `You have ${pl(n, 'favourite', 'favourites')}. A new game would erase them.` : 'A new game would erase this one.'),

  // Questions
  duel: 'Which one do you prefer?', trio: 'And out of these three?', reaction: 'How about this one?', coince: 'What’s not quite right?',
  lesDeux: 'Both', aucunDeux: 'Neither', aucunTrois: 'None of them',
  oui: 'Love it', presque: 'Almost', non: 'No', jeNeSaisPas: 'I’m not sure',
  plusieurs: 'You can pick more than one.', valider: 'Confirm',
  enJeu: n => `Your answers reorder the ${pl(n, 'name', 'names')}, without ruling any out.`,
  auDepart: n => `Starting with ${pl(n, 'name', 'names')}`,
  plusDeQuestions: 'Fine-tune with more questions',
  avanceQuestions: (n, total) => `Question ${n} of ${total}`,

  // Prénoms
  avanceListe: (n, total) => `Name ${n} of ${total} before the next adjustment`,
  decale: 'A step away from your answers',
  niveaux: ['Rare in the US', 'Uncommon in the US', 'Common in the US', 'Very common in the US'],
  ailleurs: lieu => `more common ${lieu}`,
  graphies: l => `also spelled ${l.join(', ')}`,
  origine: (langue, sens, probable) => `${probable ? 'Likely origin: ' : 'Origin: '}${langue}${sens && `, ${sens}`}`,
  source: 'Wiktionary',
  origines: {
    he: 'Hebrew', arc: 'Aramaic', akk: 'Akkadian', ar: 'Arabic', fa: 'Persian', tr: 'Turkish', grc: 'Greek',
    la: 'Latin', gem: 'Germanic', ang: 'Old English', non: 'Old Norse', en: 'English', fr: 'French', es: 'Spanish',
    it: 'Italian', oc: 'Occitan', nl: 'Dutch', sv: 'Swedish', sla: 'Slavic', sq: 'Albanian', cel: 'Celtic',
    ga: 'Irish', gd: 'Scottish Gaelic', br: 'Breton', cy: 'Welsh', kw: 'Cornish', eu: 'Basque', tpn: 'Tupi',
  },
  ajuste: 'The next names take your reactions into account.',
  premiers: 'Let’s find your style first: some names close to your answers, others very different.',
  toutVu: 'You’ve seen them all', toutVuTexte: 'Every name that fits your criteria has been shown.',
  voirFavoris: 'See my favourites',

  cigogne: {
    titre: 'A white paper-cut stork', bonjour: 'Hello! Shall we look together?', reflechit: 'Let me think…',
    oui: ['Oh, that’s a lovely one.', 'I’ll keep it nice and warm.', 'Let’s hold on to that one.', 'What a find!', 'It suits you.', 'I had a feeling about it.'],
    non: ['Noted.', 'That helps me aim better.', 'I can see more clearly what you want.', 'That style moves down a little.', 'Your taste is getting clearer.', 'I have another lead.'],
    presque: ['We’re getting closer.', 'I’ll keep the idea and change the detail.', 'I know what to adjust.'],
    serieOui: 'Three in a row! We understand each other.', serieNon: 'Very clear. I’m changing direction.',
    propose: ['How about this one?', 'Look what I found.', 'Try saying it out loud.', 'This one deserves a look.'],
    aime: nom => `You liked ${nom}. How about this one?`,
    surprise: 'A surprise, to look a little further.', contraste: 'Different on purpose: it helps me find your style.',
    touche: ['Hee hee, that tickles!', 'You have gentle hands.', 'I like you too.'],
    attente: ['Take your time.', 'Try it with your surname.', 'Imagine it ten years from now.'],
    pense: {
      tri: n => `Sorting ${pl(n, 'name', 'names')} by your answers…`, contraste: 'Trying a different style…', surprise: 'Off the beaten track, perhaps…',
      moins: nom => `Far from ${nom} this time…`, presque: nom => `Like ${nom}, minus one detail…`, aime: nom => `In the same spirit as ${nom}…`, compare: 'Comparing with your taste…',
    },
  },

  // Miroir : suivi d'adjectifs de « mots »
  miroir: {
    titre: 'Your favourites say a lot about you', dit: 'You told us:', mais: 'But the names you love are mostly:',
    aime: 'You didn’t mention it, but the names you love are mostly:',
    explorer: 'Explore this style', garder: 'Carry on as before',
  },

  // Étape finale
  conseil: (n, panne) => (panne ? 'The last few names didn’t win you over. Shall we narrow down your favourites?' : `${pl(n, 'favourite', 'favourites')} already. Shall we narrow them down?`),
  conseilTexte: 'A few head-to-heads, and five at most will be left. The others stay on your list.',
  departager: 'Narrow down my favourites', continuer: 'Keep looking', garderDeux: 'Keep both',
  finale: 'Which one are you keeping?',
  avanceFinale: (n, total) => `Head-to-head ${n} of about ${total}`,
  finalistes: 'Your finalists', autres: 'Other favourites', refaire: 'Redo the head-to-heads',
  utile: { question: 'Did you find a name you’d seriously consider?', oui: 'Yes', peutEtre: 'Maybe', non: 'No', merci: 'Thanks, noted.' },

  // Carnet
  carnet: 'My favourites',
  carnetBouton: n => pl(n, 'favourite', 'favourites'),
  vide: 'The names you love will be kept here.',
  presqueTitre: 'Almost', presqueTexte: 'Tap a name to give it another chance.',
  retirer: 'Remove', remettre: 'Add to my favourites',
  fermer: 'Close',
  envoyer: 'Share the list', envoi: noms => `Our favourite names: ${noms.join(', ')}`,
  listeCopiee: 'List copied.',
  image: { partager: 'Share as an image', titre: 'Our favourite names', envoyer: 'Send the image', enregistrer: 'Save the image', fichier: 'our-favourite-names', echec: 'The image couldn’t be created. You can share the list instead.' },
  bilan: 'Copy my summary', bilanCopie: 'Summary copied, without your surname.',

  duo: {
    jouer: 'Play with my partner', titre: 'Our game for two', quitte: 'You would also leave the game for two.',
    etapes: ['Send the link to your partner, who plays on their own phone, in their own language.', 'Your answers stay hidden from each other until you’ve both finished.', 'See the names you both love, and new ones picked for the two of you.'],
    vie: 'The link contains your settings, including your surname, so only send it to your partner. Your tastes are kept for 30 days under a random code, without your name.',
    inviter: 'Send the invitation', renvoyer: 'Send the link again', lien: 'Invitation link', lienCopie: 'Link copied. Paste it into a message.',
    message: 'Shall we pick a baby name together? Play on your side, then we’ll compare:',
    etats: { absent: 'Your partner hasn’t started yet.', joue: 'Your partner has started playing.', pret: 'Your partner has finished and is waiting for you.' },
    encore: n => `Find ${pl(n, 'more favourite', 'more favourites')} to be able to compare.`,
    finiTexte: 'Ready to compare? Your partner will see your favourites once you’ve both finished. You can still add more later.',
    fini: 'I’m done, let’s compare', attente: 'Sent. The results will appear here as soon as your partner has finished.',
    reessayer: 'Try again',
    problemes: { reseau: 'Can’t reach the game for two right now.', perdu: 'This game for two no longer exists. It is deleted 30 days after the invitation.', plein: 'Two people are already playing with this link.' },
    invite: 'You’re invited to choose a baby name together', inviteTexte: 'Play on your side. Your answers stay hidden until you’ve both finished, then you compare.',
    famille: 'Surname', fratrie: 'Brothers and sisters', eviter: 'To avoid',
    garderPartie: n => `Use my current game (${pl(n, 'favourite', 'favourites')})`, remplace: 'A new game will replace the one in progress on this device.',
    vieInvite: 'Your tastes are kept for 30 days under a random code, without your name.',
    pretAnnonce: 'Your partner has finished: tap “For two”.',
    accords: n => (n ? `You both love (${n})` : 'You both love'),
    aucunAccord: 'No names in common yet, and that’s normal. Start with your partner’s favourites.',
    siens: n => `See my partner’s favourites (${n})`, deux: 'Names for both of us',
    gardes: 'Kept by both of you', proches: 'Close behind',
    duels: 'Narrow them down together', reprendreDuels: 'Resume the head-to-heads', aVous: 'Your partner has started narrowing down your shared names. Your turn!',
    duelsFaits: 'Your head-to-heads are done. The result will appear once your partner has finished theirs.',
    dejaCourt: 'Five names or fewer: this is already your final list, unless you want to look for more.', plusTard: 'Later',
    analyse: 'Your tastes compared', ensemble: 'You both like a name that is:', ecarts: 'Where you differ:', vous: 'You', autre: 'Your partner',
    moins: mot => `not necessarily ${mot}`,
    sesAutres: 'Your partner’s other favourites', sesAutresTexte: 'You didn’t pick these. Tap a name to change your mind.',
    veto: n => `Veto this name (${n} left)`, mesVetos: (n, max) => `My vetoes (${n} of ${max})`, leverVeto: 'Remove my veto', sesVetos: 'Your partner’s vetoes',
    avancePaquet: (n, total) => `Name ${n} of ${total}`, aimeParAutre: 'Your partner loves it', pourVousDeux: 'For both of you',
  },

  // Bilan à copier
  resume: {
    titre: 'The baby name game, summary', recherche: 'Looking for', f: 'girl', m: 'boy', a: 'either', anglais: 'English', allemand: 'German',
    enTete: 'Already in mind', favoris: 'Favourites', listes: 'Lists seen', finalistes: 'Finalists', reactions: 'Reactions', reponses: 'Answers',
    aucun: 'none', separateur: ': ',
  },
  reactions: { o: 'loved', p: 'almost', n: 'no', son: 'almost (the sound)', sty: 'almost (the style)', fre: 'almost (too common)', lon: 'almost (the length)', epe: 'almost (the spelling)', con: 'almost (someone we know)' },
  journal: { ou: 'or', lesDeux: 'both', aucun: 'none', oui: 'yes', non: 'no' },

  nuances: { son: 'The sound', sty: 'The style', fre: 'Too common', lon: ['Too short', 'Too long'], epe: 'The spelling', con: 'We know someone' },

  lieux: {
    'en Suisse': 'in Switzerland', 'en Suisse romande': 'in French-speaking Switzerland', 'au Canada': 'in Canada', 'au Québec': 'in Quebec',
    'aux États-Unis': 'in the United States', 'en Angleterre': 'in England', 'en Écosse': 'in Scotland', 'en Irlande': 'in Ireland',
    'en Autriche': 'in Austria', 'à Munich': 'in Munich', 'en Pologne': 'in Poland', 'en Norvège': 'in Norway', 'en Suède': 'in Sweden',
    'au Chili': 'in Chile', 'en Australie': 'in Australia', 'en Tchéquie': 'in Czechia', 'en Argentine': 'in Argentina', 'en Finlande': 'in Finland', 'en Espagne': 'in Spain',
    'en France': 'in France', 'en Suisse italienne': 'in Italian-speaking Switzerland', 'au Brésil': 'in Brazil',
  },

  // « voy » et « epe » sont notés à la française : rien à en dire dans une autre langue.
  mots: {
    lon: ['short', 'long and flowing'], dou: ['crisp-sounding', 'soft-sounding'], voy: [null, null],
    epe: [null, null], ang: [null, 'easy in English'], all: [null, 'easy in German'],
    ret: ['no old-time feel', 'full of vintage charm'], mar: ['not tied to the 80s and 90s', 'familiar from the France of the 80s and 90s'],
    hau: ['outside the trends in France', 'on trend in France'], fre: ['rarely given today', 'very common today'],
    cla: ['off the classic path', 'classic'], mod: [null, 'modern'], boh: ['well-behaved', 'a touch bohemian'], chi: ['unfussy', 'chic'],
    dec: ['elegant', 'laid-back'], rom: [null, 'straight out of a novel'], nat: [null, 'inspired by nature'], ant: [null, 'from the ancient world'],
    rel: ['no strong religious link', 'linked to a religious tradition'], esp: ['calm', 'mischievous'], mix: [null, 'unisex'],
    des: [null, 'ripe for rediscovery'],
    F: [null, 'very French'], A: [null, 'with an English or American feel'], N: [null, 'with a Nordic feel'], M: [null, 'with a Mediterranean feel'],
    C: [null, 'with a Breton or Celtic feel'], S: [null, 'with a Slavic feel'], R: [null, 'with an Arabic feel'], H: [null, 'with a Hebrew feel'],
  },

  questions: {
    // rarete
    classe: ['Three children in their class have the same name.', ['That would bother me', 'I don’t mind', 'Rather reassuring']],
    square: ['At the playground, you call their name and three children turn round.', ['Ouch', 'We’d laugh about it', 'It must be a good one']],
    bol: ['A gift shop has a rack of mugs with names on. Theirs…', ['Isn’t there, and that’s fine by us', 'Doesn’t matter', 'Is there, how lovely']],
    neveu: ['“Just like my nephew!” someone says when you mention the name.', ['What a shame', 'So what?', 'A good sign']],
    // autrefois
    aieul: ['A great-grandparent’s name is…', ['Charming', 'It depends', 'Old-fashioned']],
    album: ['You find a forgotten name in an old family album.', ['Let’s bring it back!', 'Maybe', 'It’s fine where it is']],
    carte: ['A name signed on the back of a postcard from 1910.', ['So charming', 'Why not', 'Too dated']],
    brode: ['A name embroidered on an antique handkerchief.', ['Delightful', 'Depends on the name', 'A bit dusty']],
    // image
    compliment: ['You announce the name. Which reaction would please you most?', ['“How elegant”', '“Never heard it before, I love it”', '“So cute”', '“You can’t go wrong with that”']],
    fairepart: ['When they open the birth announcement, your friends should think…', ['“How stylish”', '“What a find”', '“Adorable”', '“A lovely classic”']],
    mot: ['One word to describe their name?', ['Refined', 'Unexpected', 'Playful', 'Timeless']],
    rentree: ['First day of school, their name is read out. The class thinks…', ['“That’s impressive”', '“That’s a new one”', '“This one will be fun”', '“Easy to remember”']],
    // airs
    ori: ['What flavour would you like the name to have?', ['French', 'English or American', 'Nordic', 'Mediterranean', 'Celtic', 'Slavic', 'Arabic', 'Hebrew', 'No preference']],
    voyage: ['Their name takes you travelling. Where to?', ['Paris, Lyon', 'London, New York', 'Oslo, Berlin', 'Rome, Seville', 'Brittany, Ireland', 'Prague, Warsaw', 'Tunis, Beirut', 'Jerusalem', 'No preference']],
    // enfant
    huit: ['At 8 years old, you picture your child with…', ['Scraped knees and trainers', 'A book in hand', 'Impossible to say']],
    gouter: ['Their birthday party?', ['A den and sack races', 'Costumes and a treasure hunt', 'A pretty table and a big cake']],
    costume: ['From the dressing-up box, they need…', ['The pirate hat', 'The cape and crown', 'A sheet, instant ghost']],
    bulletin: ['Which school report would make you smile?', ['“Chatty and always laughing”', '“Often daydreaming”', '“Very careful work”']],
    // ambiance
    vac: ['Your ideal holiday?', ['Campervan and campfire', 'The same family house every year', 'A big city']],
    maison: ['Your home, real or dreamed of, is more…', ['Plants and flea-market finds', 'Wooden floors, mouldings and books', 'Clean lines and big windows']],
    musique: ['Sunday morning music?', ['A folk guitar', 'A classical piano', 'The latest pop']],
    samedi: ['A perfect Saturday?', ['Flea market and picnic', 'Museum and tea room', 'Gig and burgers']],
    // temps
    temps: ['Fifty years from now, their name…', ['Won’t have aged a day', 'Will tell of its time', 'We’ll see']],
    photo: ['In thirty years, under the class photo, their name…', ['Will still feel current', 'Will date the photo, so what?', 'We don’t think about it']],
    vetement: ['If their name were something to wear?', ['A well-cut coat', 'Brand-new trainers', 'A vintage jumper']],
    // avis
    famille: ['The family winces when they hear the name.', ['We stand firm', 'It would make us hesitate', 'We won’t tell until the birth']],
    voisin: ['“Oh… that’s different,” says a neighbour.', ['Thank you!', 'Hmm, now we’re unsure', 'Their opinion hardly matters']],
    cv: ['One day, their name will be at the top of a CV.', ['It should work anywhere', 'It can surprise', 'We don’t think about it']],
    // mode
    mode: ['A name you hear more and more…', ['A good sign', 'Doesn’t matter', 'We’ll pass']],
    palmares: ['The name you loved makes this year’s top list.', ['We had good instincts', 'Doesn’t matter', 'We look for another']],
    serie: ['A hit TV series makes a name fashionable.', ['It has everything going for it', 'Doesn’t matter', 'Anything but that one']],
    // generation
    ecole: ['A name your own classmates had?', ['I like that', 'Why not', 'Definitely not']],
    tube: ['A name that brings back the hits of the 80s and 90s?', ['Turn it up', 'Why not', 'Change the record']],
    collegues: ['A name several of your colleagues already have?', ['Doesn’t bother me at all', 'Maybe', 'No, that’s another generation']],
    // ecriture
    epeler: ['Having to spell out their name all their life…', ['Best avoided', 'Never mind', 'It’s a signature']],
    gobelet: ['At the café, their name is misspelled on the cup.', ['We’d rather avoid that', 'It happens', 'It makes a good story']],
    trema: ['An accent, an unexpected y, a silent letter…', ['As simple as possible', 'Doesn’t matter', 'I love those details']],
    // roman
    roman: ['A name from a novel?', ['Love it', 'Why not', 'Too much']],
    heros: ['Naming them after a character you loved?', ['What a good idea', 'Why not', 'Let them write their own story']],
    cape: ['A swashbuckling name, all cloak and sword?', ['With a flourish', 'Why not', 'A bit theatrical']],
    // nature
    nature: ['A flower, a gemstone or a star in their name?', ['Yes, lovely', 'Why not', 'Not for us']],
    balade: ['A walk in the woods gives you a name idea.', ['We write it down', 'We’ll talk about it', 'We leave it to the trees']],
    fenetre: ['A name that smells of gardens or the sea?', ['A breath of fresh air', 'Why not', 'Really not for us']],
    // antique
    mytho: ['Ulysses, Achilles, Daphne: mythology…', ['Speaks to me', 'No opinion', 'Is a lot to carry']],
    statue: ['In a museum, an ancient statue has a pretty name.', ['We keep it in mind', 'No opinion', 'It’s fine on its pedestal']],
    toge: ['A name from ancient Rome or Greece?', ['Gladly', 'No opinion', 'Too solemn']],
    // religion
    rel: ['A name with a noticeable religious link?', ['That’s a plus', 'Neutral', 'Best avoided']],
    textes: ['A name from the Bible or the Quran?', ['That matters to us', 'Neutral', 'Rather not']],
    // mixte
    mix: ['A name used for both girls and boys?', ['I like that', 'Why not', 'No']],
    liste: ['On a list, you can’t tell if it’s a girl or a boy.', ['I like the idea', 'No problem', 'I’d rather it was clear']],
    // son
    son: ['To the ear, you prefer…', ['Soft and round, like {Ella|Milo}', 'Crisp and punchy, like {Astrid|Victor}', 'No preference']],
    instrument: ['If their name were an instrument?', ['A flute, soft and gentle', 'A drum, with a clear beat', 'The whole marching band']],
    berceuse: ['Whispered at bedtime, their name…', ['Should melt, like {Luna|Noah}', 'Can snap, like {Ingrid|Hector}', 'No preference']],
    // finale
    fin: ['Said out loud, it should end…', ['In a vowel, like {Alma|Hugo}', 'In a consonant, like {Grace|Jack}', 'No preference']],
    echo: ['You shout their name in the mountains. The echo…', ['Draws out the vowel, like {Emma|Romeo}', 'Stops short, like {Kate|David}', 'No preference']],
    // longueur
    parc: ['At the park, you call them from far away.', ['A short name, like {Ivy|Max}', 'Doesn’t matter', 'A long name, like {Alexandra|Sebastian}']],
    gateau: ['Their name has to fit on the cake.', ['Four letters, quickly done', 'Doesn’t matter', 'We’ll get a big cake']],
    diminutif: ['A long name, with a nickname for every day?', ['I like the idea', 'Doesn’t matter', 'Might as well pick a short one']],
  },

  // Accueil : une clé par data-t de index.html
  accueil: {
    titrePage: 'The baby name game',
    description: 'Answer 15 questions, then discover names picked for your tastes, one by one.',
    langue: 'Language',
    titre: 'The name you hadn’t thought of',
    intro: '15 questions about your tastes, then names to discover one by one.',
    aDeux: 'For two', seulOuDeux: 'Play alone or as a couple, each on your own phone.',
    reprendre: 'Resume my game', recommencer: 'Start a new game',
    cherche: 'You’re looking for a name for', fille: 'a girl', garcon: 'a boy', lesDeux: 'either',
    preciser: 'Refine your search', preciserDetail: 'surname, siblings, languages',
    famille: 'Surname', familleAide: 'To avoid awkward combinations. It stays in your browser.',
    fratrie: 'Names of brothers and sisters', fratrieAide: 'To keep the same spirit. They stay in your browser.',
    enTete: 'Names you already have in mind', enTeteAide: 'They steer the game and won’t be suggested again.',
    eviter: 'Names to avoid',
    prononcer: 'It must be easy to pronounce', anglais: 'in English', allemand: 'in German',
    chargement: 'Loading…',
    enregistrement: 'Your answers and reactions are saved anonymously, to improve the suggestions.',
    erreur: 'The names couldn’t be loaded. Check your connection, then reload the page.',
    sources: 'Where the figures come from',
    sourcesTexte: 'Births in France: INSEE, first names file, 2025 edition. Switzerland: Federal Statistical Office, STATPOP 2025. Canada: adapted from Statistics Canada, Table 17-10-0147-01, 2026; this does not constitute an endorsement by Statistics Canada of this product. Quebec: Retraite Québec, Banque de prénoms, CC BY 4.0 licence, grouped data. Other countries, data grouped by spelling: United States, Social Security Administration (CC0); United Kingdom, ONS, National Records of Scotland and NISRA (Open Government Licence 3.0); Ireland, CSO; Austria, Statistik Austria; Argentina, RENAPER, sex inferred; Czechia, ČSÚ, adapted data; Norway, SSB; Sweden, SCB; Finland, DVV; Spain, INE (CC BY 4.0); Australia, NSW Registry of Births, Deaths and Marriages and Government of South Australia (CC BY 3.0 AU); Munich, Landeshauptstadt München (dl-de/by-2-0); Poland, PESEL register (CC0); Chile, Registro Civil, guaguas package (CC0). Brazil, IBGE, 2022 census.',
    sourcesLien: 'Links and licences (in French)',
    sourcesFin: 'The origin and meaning of names are summarised and translated from Wiktionary (CC BY-SA 4.0). The style and sound of each name are estimates.',
    retour: 'Back', favoris: 'My favourites',
  },
};
