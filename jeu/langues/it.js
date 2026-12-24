// Italien. Mêmes clés que fr.js.
import { compteur } from './commun.js';
const pl = compteur('it-IT');

export default {
  commencer: 'Inizia',
  chargementImpossible: 'Caricamento non riuscito',
  enCours: n => (n ? `Hai ${pl(n, 'preferito', 'preferiti')}. Una nuova partita cancellerebbe tutto.` : 'Una nuova partita cancellerebbe questa.'),

  // Questions
  duel: 'Quale preferisci?', trio: 'E fra questi tre?', reaction: 'E questo?', coince: 'Che cosa non ti convince?',
  lesDeux: 'Tutti e due', aucunDeux: 'Nessuno dei due', aucunTrois: 'Nessuno dei tre',
  oui: 'Mi piace', presque: 'Quasi', non: 'No', jeNeSaisPas: 'Non lo so',
  plusieurs: 'Puoi scegliere più risposte.', valider: 'Conferma',
  enJeu: n => `Le tue risposte cambiano l’ordine dei nomi (${n.toLocaleString('it-IT')} in tutto), senza escluderne nessuno.`,
  auDepart: n => `${pl(n, 'nome', 'nomi')} in partenza`,
  plusDeQuestions: 'Affina con altre domande',
  avanceQuestions: (n, total) => `Domanda ${n} di ${total}`,

  // Prénoms
  avanceListe: (n, total) => `Nome ${n} di ${total} prima del prossimo aggiustamento`,
  decale: 'Si discosta un po’ dalle tue risposte',
  niveaux: ['Raro in Italia', 'Poco diffuso in Italia', 'Diffuso in Italia', 'Molto diffuso in Italia'],
  ailleurs: lieu => `più diffuso ${lieu}`,
  graphies: l => `si scrive anche ${l.join(', ')}`,
  origine: (langue, sens, probable) => `${probable ? 'Origine probabile: ' : 'Origine: '}${langue}${sens && `, ${sens}`}`,
  source: 'Wiktionary',
  origines: {
    he: 'ebraico', arc: 'aramaico', akk: 'accadico', ar: 'arabo', fa: 'persiano', tr: 'turco', grc: 'greco',
    la: 'latino', gem: 'germanico', ang: 'inglese antico', non: 'norreno', en: 'inglese', fr: 'francese', es: 'spagnolo',
    it: 'italiano', oc: 'occitano', nl: 'olandese', sv: 'svedese', sla: 'slavo', sq: 'albanese', cel: 'celtico',
    ga: 'irlandese', gd: 'gaelico scozzese', br: 'bretone', cy: 'gallese', kw: 'cornico', eu: 'basco', tpn: 'tupi',
  },
  ajuste: 'I prossimi nomi tengono conto delle tue reazioni.',
  premiers: 'Prima cerchiamo il tuo stile: nomi vicini alle tue risposte e altri molto diversi.',
  toutVu: 'Hai visto tutto', toutVuTexte: 'Tutti i nomi che rispettano i tuoi criteri sono stati mostrati.',
  voirFavoris: 'Vedi i miei preferiti',

  cigogne: {
    titre: 'Una cicogna bianca di carta ritagliata', bonjour: 'Ciao! Cerchiamo insieme?', reflechit: 'Sto pensando…',
    oui: ['Oh, che bello.', 'Lo tengo al calduccio.', 'Questo lo abbracciamo forte.', 'Che scoperta!', 'Ti sta bene.', 'Me lo sentivo.'],
    non: ['Annotato.', 'Mi aiuta a mirare meglio.', 'Vedo meglio che cosa cerchi.', 'Questo stile scende un po’.', 'I tuoi gusti si fanno più chiari.', 'Ho un’altra pista.'],
    presque: ['Ci avviciniamo.', 'Tengo l’idea e cambio il dettaglio.', 'So che cosa aggiustare.'],
    serieOui: 'Tre di fila! Ci capiamo bene.', serieNon: 'Chiarissimo. Cambio direzione.',
    propose: ['E questo?', 'Guarda che cosa ho trovato.', 'Dillo ad alta voce.', 'Questo merita uno sguardo.'],
    aime: nom => `Ti è piaciuto ${nom}. E questo?`,
    surprise: 'Una sorpresa, per guardare più lontano.', contraste: 'Diverso apposta: mi aiuta a capire il tuo stile.',
    touche: ['Hihi, mi fai il solletico!', 'Hai le mani delicate.', 'Anche tu mi piaci.'],
    attente: ['Fai con calma.', 'Provalo con il tuo cognome.', 'Immaginalo fra dieci anni.'],
    pense: {
      tri: n => `Riordino ${pl(n, 'nome', 'nomi')} secondo le tue risposte…`, contraste: 'Provo un altro stile…', surprise: 'E se uscissimo dai soliti sentieri?',
      moins: nom => `Lontano da ${nom}, stavolta…`, presque: nom => `Come ${nom}, con un dettaglio in meno…`, aime: nom => `Nello stesso spirito di ${nom}…`, compare: 'Confronto con i tuoi gusti…',
    },
  },

  // Miroir : suivi d'adjectifs de « mots »
  miroir: {
    titre: 'I tuoi preferiti dicono molto di te', dit: 'Avevi detto:', mais: 'Ma i nomi che ti piacciono hanno soprattutto questo stile:',
    aime: 'Non l’avevi detto, ma i nomi che ti piacciono hanno soprattutto questo stile:',
    explorer: 'Esplorare questo stile', garder: 'Continuare come prima',
  },

  // Étape finale
  conseil: (n, panne) => (panne ? 'Gli ultimi nomi non ti sono piaciuti. Scegliamo fra i tuoi preferiti?' : `Hai già ${pl(n, 'preferito', 'preferiti')}. Scegliamo fra questi?`),
  conseilTexte: 'Qualche duello e ne restano al massimo cinque. Gli altri rimangono nella tua lista.',
  departager: 'Scegli fra i miei preferiti', continuer: 'Continua a cercare', garderDeux: 'Tieni tutti e due',
  finale: 'Quale tieni?',
  avanceFinale: (n, total) => `Duello ${n} di ${total} circa`,
  finalistes: 'I tuoi finalisti', autres: 'Altri preferiti', refaire: 'Ripeti i duelli',
  utile: { question: 'Hai trovato un nome che sceglieresti davvero?', oui: 'Sì', peutEtre: 'Forse', non: 'No', merci: 'Grazie, annotato.' },

  // Carnet
  carnet: 'I miei preferiti',
  carnetBouton: n => pl(n, 'preferito', 'preferiti'),
  vide: 'I nomi che ti piacciono si raccolgono qui.',
  presqueTitre: 'Quasi', presqueTexte: 'Tocca un nome per dargli un’altra possibilità.',
  retirer: 'Togli', remettre: 'Aggiungi ai miei preferiti',
  fermer: 'Chiudi',
  envoyer: 'Invia la lista', envoi: noms => `I nostri nomi preferiti: ${noms.join(', ')}`,
  listeCopiee: 'Lista copiata.',
  image: { partager: 'Condividi come immagine', titre: 'I nostri nomi preferiti', envoyer: 'Invia l’immagine', enregistrer: 'Salva l’immagine', fichier: 'i-nostri-nomi-preferiti', echec: 'Non è stato possibile creare l’immagine. Puoi inviare la lista.' },
  bilan: 'Copia il riepilogo', bilanCopie: 'Riepilogo copiato, senza il tuo cognome.',

  duo: {
    jouer: 'Gioca in coppia', titre: 'Il nostro gioco in coppia', quitte: 'Usciresti anche dal gioco in coppia.',
    etapes: ['Invia il link all’altro genitore, che gioca per conto suo, sul suo telefono e nella sua lingua.', 'Le risposte di ciascuno restano nascoste finché non avete finito entrambi.', 'Scoprite i nomi che piacciono a tutti e due e altri scelti per voi due.'],
    vie: 'Il link contiene le tue impostazioni, cognome compreso: invialo solo all’altro genitore. I tuoi gusti sono conservati per 30 giorni con un codice casuale, senza il tuo nome.',
    inviter: 'Invia l’invito', renvoyer: 'Invia di nuovo il link', lien: 'Link di invito', lienCopie: 'Link copiato. Incollalo in un messaggio.',
    message: 'Cerchiamo un nome insieme? Gioca per conto tuo, poi confrontiamo:',
    etats: { absent: 'L’altro genitore non ha ancora iniziato.', joue: 'L’altro genitore ha iniziato a giocare.', pret: 'L’altro genitore ha finito e ti aspetta.' },
    encore: n => `Trova ancora ${pl(n, 'preferito', 'preferiti')} per poter confrontare.`,
    finiTexte: 'Confrontiamo? L’altro genitore vedrà i tuoi preferiti quando avrete finito entrambi. Potrai comunque aggiungerne altri.',
    fini: 'Ho finito, confrontiamo', attente: 'Inviato. Il risultato apparirà qui appena l’altro genitore avrà finito.',
    reessayer: 'Riprova',
    problemes: { reseau: 'Al momento non c’è connessione con il gioco in coppia.', perdu: 'Questo gioco in coppia non esiste più. Viene cancellato 30 giorni dopo l’invito.', plein: 'Due persone stanno già giocando con questo link.' },
    invite: 'Un invito a scegliere un nome in due', inviteTexte: 'Gioca per conto tuo. Le tue risposte restano nascoste finché non avete finito entrambi, poi confrontate.',
    famille: 'Cognome', fratrie: 'Fratelli e sorelle', eviter: 'Da evitare',
    garderPartie: n => `Usa la mia partita in corso (${pl(n, 'preferito', 'preferiti')})`, remplace: 'Una nuova partita sostituirà quella in corso su questo dispositivo.',
    vieInvite: 'I tuoi gusti sono conservati per 30 giorni con un codice casuale, senza il tuo nome.',
    pretAnnonce: 'L’altro genitore ha finito: tocca «In coppia».',
    accords: n => (n ? `Piacciono a tutti e due (${n})` : 'Piacciono a tutti e due'),
    aucunAccord: 'Ancora nessun nome in comune, ed è normale. Inizia dai preferiti dell’altro genitore.',
    siens: n => `Vedi i preferiti dell’altro genitore (${n})`, deux: 'Nomi per noi due',
    gardes: 'Scelti da tutti e due', proches: 'Subito dietro',
    duels: 'Scegliete insieme', reprendreDuels: 'Riprendi i duelli', aVous: 'L’altro genitore ha iniziato a scegliere fra i vostri nomi in comune. Tocca a te!',
    duelsFaits: 'I tuoi duelli sono finiti. Il risultato apparirà quando l’altro genitore avrà finito i suoi.',
    dejaCourt: 'Cinque nomi o meno: è già la vostra lista finale, a meno che ne cerchiate altri.', plusTard: 'Più tardi',
    analyse: 'I vostri gusti a confronto', ensemble: 'A tutti e due piace un nome:', ecarts: 'Dove siete diversi:', vous: 'Tu', autre: 'L’altro genitore',
    moins: mot => `non per forza ${mot}`,
    sesAutres: 'Altri preferiti dell’altro genitore', sesAutresTexte: 'Non li hai scelti. Tocca un nome per cambiare idea.',
    veto: n => `Metti un veto (ne restano ${n})`, mesVetos: (n, max) => `I miei veti (${n} di ${max})`, leverVeto: 'Togli il mio veto', sesVetos: 'Veti dell’altro genitore',
    avancePaquet: (n, total) => `Nome ${n} di ${total}`, aimeParAutre: 'Piace all’altro genitore', pourVousDeux: 'Per voi due',
  },

  // Bilan à copier
  resume: {
    titre: 'Il gioco dei nomi, riepilogo', recherche: 'Ricerca', f: 'bambina', m: 'bambino', a: 'indifferente', anglais: 'inglese', allemand: 'tedesco',
    enTete: 'Già in mente', favoris: 'Preferiti', listes: 'Liste viste', finalistes: 'Finalisti', reactions: 'Reazioni', reponses: 'Risposte',
    aucun: 'nessuno', separateur: ': ',
  },
  reactions: { o: 'mi piace', p: 'quasi', n: 'no', son: 'quasi (il suono)', sty: 'quasi (lo stile)', fre: 'quasi (troppo diffuso)', lon: 'quasi (la lunghezza)', epe: 'quasi (la grafia)', con: 'quasi (qualcuno che conosciamo)' },
  journal: { ou: 'o', lesDeux: 'tutti e due', aucun: 'nessuno', oui: 'sì', non: 'no' },

  nuances: { son: 'Il suono', sty: 'Lo stile', fre: 'Troppo diffuso', lon: ['Troppo corto', 'Troppo lungo'], epe: 'La grafia', con: 'Conosciamo qualcuno' },

  lieux: {
    'en Suisse': 'in Svizzera', 'en Suisse romande': 'nella Svizzera francese', 'au Canada': 'in Canada', 'au Québec': 'in Québec',
    'aux États-Unis': 'negli Stati Uniti', 'en Angleterre': 'in Inghilterra', 'en Écosse': 'in Scozia', 'en Irlande': 'in Irlanda',
    'en Autriche': 'in Austria', 'à Munich': 'a Monaco di Baviera', 'en Pologne': 'in Polonia', 'en Norvège': 'in Norvegia', 'en Suède': 'in Svezia',
    'au Chili': 'in Cile', 'en Australie': 'in Australia', 'en Tchéquie': 'in Cechia', 'en Argentine': 'in Argentina', 'en Finlande': 'in Finlandia', 'en Espagne': 'in Spagna',
    'en France': 'in Francia', 'en Suisse italienne': 'nella Svizzera italiana', 'au Brésil': 'in Brasile',
  },

  // « voy » et « epe » sont notés à la française : rien à en dire dans une autre langue.
  mots: {
    lon: ['corto', 'lungo e sonoro'], dou: ['dal suono deciso', 'dal suono dolce'], voy: [null, null],
    epe: [null, null], ang: [null, 'facile in inglese'], all: [null, 'facile in tedesco'],
    ret: ['senza aria d’altri tempi', 'dal fascino d’altri tempi'], mar: ['non legato agli anni 80 e 90', 'tipico della Francia degli anni 80 e 90'],
    hau: ['fuori dalle mode in Francia', 'di tendenza in Francia'], fre: ['poco diffuso oggi', 'molto diffuso oggi'],
    cla: ['fuori dai classici', 'classico'], mod: [null, 'moderno'], boh: ['composto', 'un tocco bohémien'], chi: ['senza pretese', 'chic'],
    dec: ['elegante', 'disinvolto'], rom: [null, 'da romanzo'], nat: [null, 'ispirato alla natura'], ant: [null, 'arrivato dall’antichità'],
    rel: ['senza un forte legame religioso', 'legato a una tradizione religiosa'], esp: ['pacato', 'birichino'], mix: [null, 'unisex'],
    des: [null, 'da riscoprire'],
    F: [null, 'molto francese'], A: [null, 'dall’aria anglosassone'], N: [null, 'dall’aria nordica'], M: [null, 'dall’aria mediterranea'],
    C: [null, 'dall’aria bretone o celtica'], S: [null, 'dall’aria slava'], R: [null, 'dall’aria araba'], H: [null, 'dall’aria ebraica'],
  },

  questions: {
    // rarete
    classe: ['In classe, tre bambini hanno lo stesso nome.', ['Mi darebbe fastidio', 'Non importa', 'Mi rassicura']],
    square: ['Al parco giochi lo chiami e si girano tre bambini.', ['Ahi', 'Ci farebbe ridere', 'Vuol dire che piace']],
    bol: ['In un negozio c’è uno scaffale di tazze con i nomi. Il suo…', ['Non c’è, meglio così', 'Non importa', 'C’è, che bello']],
    neveu: ['«Come mio nipote!», ti rispondono quando dici il nome.', ['Peccato', 'E allora?', 'Buon segno']],
    // autrefois
    aieul: ['Un nome da bisnonni è…', ['Affascinante', 'Dipende', 'Antiquato']],
    album: ['In un vecchio album di famiglia, un nome dimenticato.', ['Riprendiamolo!', 'Vedremo', 'Sta benissimo dov’è']],
    carte: ['Un nome firmato sul retro di una cartolina del 1910.', ['Che fascino', 'Perché no', 'Troppo datato']],
    brode: ['Un nome ricamato su un fazzoletto antico.', ['Delizioso', 'Dipende dal nome', 'Un po’ polveroso']],
    // image
    compliment: ['Annunci il nome. Quale reazione ti farebbe più piacere?', ['«Che eleganza»', '«Mai sentito, lo adoro»', '«Che carino»', '«Una certezza»']],
    fairepart: ['Aprendo il biglietto della nascita, gli amici devono pensare…', ['«Che classe»', '«Che scoperta»', '«Che tenerezza»', '«Un bel classico»']],
    mot: ['Una sola parola per descrivere il nome?', ['Raffinato', 'Inaspettato', 'Birichino', 'Intramontabile']],
    rentree: ['Primo giorno di scuola, leggono il nome ad alta voce. La classe pensa…', ['«Fa la sua figura»', '«Questo è nuovo»', '«Ci sarà da ridere»', '«Facile da ricordare»']],
    // airs
    ori: ['Che aria vorresti dargli?', ['Francese', 'Anglosassone', 'Nordica', 'Mediterranea', 'Celtica', 'Slava', 'Araba', 'Ebraica', 'Non importa']],
    voyage: ['Il nome ti fa viaggiare. Verso dove?', ['Parigi, Lione', 'Londra, New York', 'Oslo, Berlino', 'Roma, Siviglia', 'Bretagna, Irlanda', 'Praga, Varsavia', 'Tunisi, Beirut', 'Gerusalemme', 'Non importa']],
    // enfant
    huit: ['A 8 anni, te lo immagini più…', ['Ginocchia sbucciate e scarpe da ginnastica', 'Con un libro in mano', 'Impossibile dirlo']],
    gouter: ['La festa di compleanno?', ['Capanna e corsa nei sacchi', 'Costumi e caccia al tesoro', 'Bella tavola e una grande torta']],
    costume: ['Nel baule dei travestimenti non può mancare…', ['Il cappello da pirata', 'Il mantello e la corona', 'Un lenzuolo da fantasma, al volo']],
    bulletin: ['Quale nota della scuola ti farebbe sorridere?', ['«Chiacchiera e ride molto»', '«Spesso con la testa fra le nuvole»', '«Lavoro molto curato»']],
    // ambiance
    vac: ['La tua vacanza ideale?', ['Furgone e falò', 'La solita casa, in famiglia', 'Una grande città']],
    maison: ['Casa tua, vera o sognata, è più…', ['Piante e mobili da mercatino', 'Parquet, stucchi e libri', 'Linee pulite e grandi vetrate']],
    musique: ['La musica della domenica mattina?', ['Una chitarra folk', 'Un pianoforte classico', 'Il pop del momento']],
    samedi: ['Un sabato perfetto?', ['Mercatino e picnic', 'Museo e sala da tè', 'Concerto e hamburger']],
    // temps
    temps: ['Fra cinquant’anni, il nome…', ['Non sarà invecchiato di un giorno', 'Racconterà la sua epoca', 'Si vedrà']],
    photo: ['Fra trent’anni, sotto la foto di classe, il nome…', ['Sarà ancora attuale', 'Tradirà l’epoca, e allora?', 'Non ci pensiamo']],
    vetement: ['Se il nome fosse un capo d’abbigliamento?', ['Un cappotto dal taglio perfetto', 'Scarpe da ginnastica nuove di zecca', 'Un maglione vintage']],
    // avis
    famille: ['La famiglia storce il naso sentendo il nome.', ['Non cediamo', 'Ci farebbe esitare', 'Lo diremo solo alla nascita']],
    voisin: ['«Ah… originale», dice un vicino.', ['Grazie!', 'Ahi, ci viene il dubbio', 'Il suo parere conta poco']],
    cv: ['Un giorno, il nome sarà in cima a un curriculum.', ['Deve andare bene ovunque', 'Può sorprendere', 'Non ci pensiamo']],
    // mode
    mode: ['Un nome che si sente sempre di più…', ['Buon segno', 'Non importa', 'Passiamo']],
    palmares: ['Il nome che ti piaceva entra nella classifica dell’anno.', ['Avevamo buon fiuto', 'Non importa', 'Ne cerchiamo un altro']],
    serie: ['Una serie di successo lancia la moda di un nome.', ['Ha tutto per piacere', 'Non importa', 'Tutti, ma non quello']],
    // generation
    ecole: ['Un nome che avevano i tuoi compagni di classe?', ['Mi piace', 'Perché no', 'Assolutamente no']],
    tube: ['Un nome che ricorda i successi degli anni 80 e 90?', ['Alziamo il volume', 'Perché no', 'Cambiamo disco']],
    collegues: ['Un nome che hanno già diversi tuoi colleghi?', ['Non mi dà nessun fastidio', 'Vedremo', 'No, è un’altra generazione']],
    // ecriture
    epeler: ['Dover fare lo spelling del nome per tutta la vita…', ['Da evitare', 'Pazienza', 'È una firma']],
    gobelet: ['Al bar scrivono male il nome sul bicchiere.', ['Meglio evitarlo', 'Capita', 'È una storia da raccontare']],
    trema: ['Un accento, una y, una lettera muta…', ['Il più semplice possibile', 'Non importa', 'Adoro questi dettagli']],
    // roman
    roman: ['Un nome da personaggio di romanzo?', ['Lo adoro', 'Perché no', 'Troppo']],
    heros: ['Dargli il nome di un personaggio che hai amato?', ['Che bella idea', 'Perché no', 'A ognuno la sua storia']],
    cape: ['Un nome di cappa e spada?', ['Con slancio', 'Perché no', 'Un po’ teatrale']],
    // nature
    nature: ['Un fiore, una pietra, una stella nel nome?', ['Sì, che bello', 'Perché no', 'Non fa per noi']],
    balade: ['Una passeggiata nel bosco ti suggerisce un nome.', ['Lo annotiamo', 'Ne riparliamo', 'Lo lasciamo agli alberi']],
    fenetre: ['Un nome che profuma di giardino o di mare?', ['Si respira', 'Perché no', 'Non fa proprio per noi']],
    // antique
    mytho: ['Ulisse, Achille, Dafne: la mitologia…', ['Mi parla', 'Nessuna opinione', 'Pesa troppo']],
    statue: ['Al museo, una statua antica ha un bel nome.', ['Lo teniamo a mente', 'Nessuna opinione', 'Sta bene sul piedistallo']],
    toge: ['Un nome arrivato dall’antica Roma o dalla Grecia?', ['Con piacere', 'Nessuna opinione', 'Troppo solenne']],
    // religion
    rel: ['Un nome con un legame religioso evidente?', ['È un punto a favore', 'Neutro', 'Da evitare']],
    textes: ['Un nome che viene dalla Bibbia o dal Corano?', ['Per noi conta', 'Neutro', 'Meglio di no']],
    // mixte
    mix: ['Un nome usato sia per le bambine sia per i bambini?', ['Mi piace', 'Perché no', 'No']],
    liste: ['In un elenco non si capisce se è una bambina o un bambino.', ['Mi piace l’idea', 'Non è grave', 'Preferisco che sia chiaro']],
    // son
    son: ['All’orecchio, preferisci…', ['Dolce e rotondo, come {Emilia|Gabriel}', 'Netto e deciso, come {Astrid|Victor}', 'Non importa']],
    instrument: ['Se il nome fosse uno strumento?', ['Un flauto, tutto dolcezza', 'Un tamburo, ben scandito', 'Tutta la banda']],
    berceuse: ['Detto sottovoce, la sera, il nome…', ['Deve sciogliersi, come {Luna|Milo}', 'Può schioccare, come {Ingrid|Hector}', 'Non importa']],
    // finale
    fin: ['Ad alta voce, finisce piuttosto…', ['In vocale, come {Alma|Hugo}', 'In consonante, come {Carmen|Daniel}', 'Non importa']],
    echo: ['Gridi il nome in montagna. L’eco…', ['Allunga la vocale, come {Emma|Romeo}', 'Si ferma di colpo, come {Astrid|David}', 'Non importa']],
    // longueur
    parc: ['Al parco, chiami da lontano.', ['Un nome breve, come {Mia|Max}', 'Non importa', 'Un nome lungo, come {Valentina|Leonardo}']],
    gateau: ['Bisogna scrivere il nome sulla torta.', ['Quattro lettere e via', 'Non importa', 'Prenderemo una torta grande']],
    diminutif: ['Un nome lungo e un diminutivo per tutti i giorni?', ['Mi piace l’idea', 'Non importa', 'Tanto vale sceglierlo corto']],
  },

  accueil: {
    titrePage: 'Il gioco dei nomi',
    description: 'Rispondi a 15 domande e scopri, uno alla volta, nomi scelti in base ai tuoi gusti.',
    langue: 'Lingua',
    titre: 'Il nome a cui non avevi pensato',
    intro: '15 domande sui tuoi gusti, poi nomi da scoprire uno alla volta.',
    aDeux: 'In coppia', seulOuDeux: 'Per conto tuo o in coppia, ognuno sul suo telefono.',
    reprendre: 'Riprendi la partita', recommencer: 'Inizia una nuova partita',
    cherche: 'Cerchi un nome', fille: 'da bambina', garcon: 'da bambino', lesDeux: 'entrambi',
    preciser: 'Precisa la ricerca', preciserDetail: 'cognome, fratelli e sorelle, lingue',
    famille: 'Cognome', familleAide: 'Per evitare accostamenti infelici. Resta nel tuo browser.',
    fratrie: 'Nomi di fratelli e sorelle', fratrieAide: 'Per mantenere lo stesso stile. Restano nel tuo browser.',
    enTete: 'Nomi che hai già in mente', enTeteAide: 'Orientano il gioco e non ti verranno riproposti.',
    eviter: 'Nomi da evitare',
    prononcer: 'Deve pronunciarsi bene anche', anglais: 'in inglese', allemand: 'in tedesco',
    chargement: 'Caricamento…',
    enregistrement: 'Le tue risposte e reazioni vengono salvate in forma anonima, per migliorare i suggerimenti.',
    erreur: 'Non è stato possibile caricare i nomi. Controlla la connessione e ricarica la pagina.',
    sources: 'Da dove vengono i dati',
    sourcesTexte: 'Nascite in Francia: INSEE, archivio dei nomi, edizione 2025. Svizzera: Ufficio federale di statistica, STATPOP 2025. Canada: adattato da Statistics Canada, tabella 17-10-0147-01, 2026; ciò non costituisce un’approvazione di questo prodotto da parte di Statistics Canada. Québec: Retraite Québec, Banque de prénoms, licenza CC BY 4.0, dati raggruppati. Altri paesi, dati raggruppati per grafia: Stati Uniti, Social Security Administration (CC0); Regno Unito, ONS, National Records of Scotland e NISRA (Open Government Licence 3.0); Irlanda, CSO; Austria, Statistik Austria; Argentina, RENAPER, sesso dedotto; Cechia, ČSÚ, dati adattati; Norvegia, SSB; Svezia, SCB; Finlandia, DVV; Spagna, INE (CC BY 4.0); Australia, NSW Registry of Births, Deaths and Marriages e Government of South Australia (CC BY 3.0 AU); Monaco di Baviera, Landeshauptstadt München (dl-de/by-2-0); Polonia, registro PESEL (CC0); Cile, Registro Civil, pacchetto guaguas (CC0). Brasile, IBGE, censimento 2022. La diffusione in Italia è una stima.',
    sourcesLien: 'Link e licenze (in francese)',
    sourcesFin: 'L’origine e il significato dei nomi sono riassunti e tradotti da Wiktionary (CC BY-SA 4.0). Lo stile e il suono di ogni nome sono stime.',
    retour: 'Indietro', favoris: 'I miei preferiti',
  },
};
