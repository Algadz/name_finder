// Allemand. Mêmes clés que fr.js. Le jeu dit « ihr », comme on parle à un couple.
import { compteur } from './commun.js';
const pl = compteur('de-DE');

export default {
  commencer: 'Los geht’s',
  chargementImpossible: 'Laden nicht möglich',
  enCours: n => (n ? `Ihr habt ${pl(n, 'Favoriten', 'Favoriten')}. Ein neues Spiel würde sie löschen.` : 'Ein neues Spiel würde dieses löschen.'),

  // Questions
  duel: 'Welcher gefällt euch besser?', trio: 'Und von diesen dreien?', reaction: 'Und dieser hier?', coince: 'Was passt nicht ganz?',
  lesDeux: 'Beide', aucunDeux: 'Keiner von beiden', aucunTrois: 'Keiner davon',
  oui: 'Gefällt', presque: 'Fast', non: 'Nein', jeNeSaisPas: 'Schwer zu sagen',
  plusieurs: 'Mehrere Antworten möglich.', valider: 'Bestätigen',
  enJeu: n => `Eure Antworten ändern nur die Reihenfolge (${pl(n, 'Name', 'Namen')}), keiner fällt weg.`,
  auDepart: n => `${pl(n, 'Name', 'Namen')} zu Beginn`,
  plusDeQuestions: 'Mit weiteren Fragen verfeinern',
  avanceQuestions: (n, total) => `Frage ${n} von ${total}`,

  // Prénoms
  avanceListe: (n, total) => `Name ${n} von ${total} bis zur nächsten Anpassung`,
  decale: 'Ein kleiner Seitenschritt zu euren Antworten',
  niveaux: ['Selten in Deutschland', 'Nicht sehr häufig in Deutschland', 'Häufig in Deutschland', 'Sehr häufig in Deutschland'],
  ailleurs: lieu => `häufiger ${lieu}`,
  graphies: l => `auch ${l.join(', ')} geschrieben`,
  origine: (langue, sens, probable) => `${probable ? 'Wahrscheinliche Herkunft: ' : 'Herkunft: '}${langue}${sens && `, ${sens}`}`,
  source: 'Wiktionary',
  origines: {
    he: 'Hebräisch', arc: 'Aramäisch', akk: 'Akkadisch', ar: 'Arabisch', fa: 'Persisch', tr: 'Türkisch', grc: 'Griechisch',
    la: 'Latein', gem: 'Germanisch', ang: 'Altenglisch', non: 'Altnordisch', en: 'Englisch', fr: 'Französisch', es: 'Spanisch',
    it: 'Italienisch', oc: 'Okzitanisch', nl: 'Niederländisch', sv: 'Schwedisch', sla: 'Slawisch', sq: 'Albanisch', cel: 'Keltisch',
    ga: 'Irisch', gd: 'Schottisch-Gälisch', br: 'Bretonisch', cy: 'Walisisch', kw: 'Kornisch', eu: 'Baskisch', tpn: 'Tupi',
  },
  ajuste: 'Die nächsten Namen berücksichtigen eure Reaktionen.',
  premiers: 'Zuerst suchen wir euren Stil: Namen, die zu euren Antworten passen, und ganz andere.',
  toutVu: 'Ihr habt alles gesehen', toutVuTexte: 'Alle Namen, die zu euren Kriterien passen, wurden gezeigt.',
  voirFavoris: 'Unsere Favoriten ansehen',

  cigogne: {
    titre: 'Ein weißer Storch aus Papier', bonjour: 'Hallo! Suchen wir zusammen?', reflechit: 'Ich überlege…',
    oui: ['Oh, der ist schön.', 'Den halte ich schön warm.', 'Den drücken wir ganz fest.', 'Was für ein Fund!', 'Der passt zu euch.', 'Das habe ich geahnt.'],
    non: ['Notiert.', 'Das hilft mir beim Zielen.', 'Jetzt sehe ich klarer, was ihr sucht.', 'Dieser Stil rückt etwas nach hinten.', 'Euer Geschmack wird deutlicher.', 'Ich habe eine andere Spur.'],
    presque: ['Wir kommen näher.', 'Die Idee bleibt, das Detail ändert sich.', 'Ich weiß, was ich anpasse.'],
    serieOui: 'Drei in Folge! Wir verstehen uns.', serieNon: 'Ganz klar. Ich ändere die Richtung.',
    propose: ['Und dieser hier?', 'Schaut, was ich gefunden habe.', 'Sagt ihn einmal laut.', 'Der ist einen Blick wert.'],
    aime: nom => `${nom} hat euch gefallen. Und dieser?`,
    surprise: 'Eine Überraschung, um weiter zu schauen.', contraste: 'Mit Absicht anders: So erkenne ich euren Stil.',
    touche: ['Hihi, das kitzelt!', 'Ihr habt sanfte Hände.', 'Ich mag euch auch.'],
    attente: ['Lasst euch Zeit.', 'Probiert ihn mit eurem Nachnamen.', 'Stellt ihn euch in zehn Jahren vor.'],
    pense: {
      tri: n => `Ich sortiere ${pl(n, 'Namen', 'Namen')} nach euren Antworten…`, contraste: 'Ich probiere einen anderen Stil…', surprise: 'Und abseits der üblichen Wege?',
      moins: nom => `Diesmal weit weg von ${nom}…`, presque: nom => `Wie ${nom}, nur ein Detail anders…`, aime: nom => `Im selben Stil wie ${nom}…`, compare: 'Ich vergleiche mit eurem Geschmack…',
    },
  },

  // Miroir : suivi d'adjectifs de « mots »
  miroir: {
    titre: 'Eure Favoriten verraten viel', dit: 'Ihr hattet gesagt:', mais: 'Aber eure Lieblingsnamen sind vor allem:',
    aime: 'Ihr hattet es nicht erwähnt, aber eure Lieblingsnamen sind vor allem:',
    explorer: 'Diesen Stil erkunden', garder: 'Weiter wie bisher',
  },

  // Étape finale
  conseil: (n, panne) => (panne ? 'Die letzten Namen haben euch nicht gefallen. Sollen eure Favoriten gegeneinander antreten?' : `Schon ${pl(n, 'Favorit', 'Favoriten')}. Sollen sie gegeneinander antreten?`),
  conseilTexte: 'Ein paar Duelle, dann bleiben höchstens fünf übrig. Die anderen bleiben auf eurer Liste.',
  departager: 'Favoriten-Duelle starten', continuer: 'Weitersuchen', garderDeux: 'Beide behalten',
  finale: 'Welchen behaltet ihr?',
  avanceFinale: (n, total) => `Duell ${n} von etwa ${total}`,
  finalistes: 'Eure Finalisten', autres: 'Weitere Favoriten', refaire: 'Duelle wiederholen',
  utile: { question: 'Habt ihr einen Namen gefunden, den ihr wirklich nehmen würdet?', oui: 'Ja', peutEtre: 'Vielleicht', non: 'Nein', merci: 'Danke, ist notiert.' },

  // Carnet
  carnet: 'Unsere Favoriten',
  carnetBouton: n => pl(n, 'Favorit', 'Favoriten'),
  vide: 'Hier sammeln sich die Namen, die euch gefallen.',
  presqueTitre: 'Fast', presqueTexte: 'Tippt auf einen Namen, um ihm noch eine Chance zu geben.',
  retirer: 'Entfernen', remettre: 'Zu den Favoriten hinzufügen',
  fermer: 'Schließen',
  envoyer: 'Liste senden', envoi: noms => `Unsere Lieblingsnamen: ${noms.join(', ')}`,
  listeCopiee: 'Liste kopiert.',
  image: { partager: 'Als Bild teilen', titre: 'Unsere Lieblingsnamen', envoyer: 'Bild senden', enregistrer: 'Bild speichern', fichier: 'unsere-lieblingsnamen', echec: 'Das Bild konnte nicht erstellt werden. Ihr könnt stattdessen die Liste senden.' },
  bilan: 'Übersicht kopieren', bilanCopie: 'Übersicht kopiert, ohne euren Nachnamen.',

  // Hier spielt jeder für sich: « du » für eine Person, « ihr » für beide.
  duo: {
    jouer: 'Zu zweit spielen', titre: 'Unser Spiel zu zweit', quitte: 'Auch das Spiel zu zweit würde beendet.',
    etapes: ['Schick den Link an den anderen Elternteil: Gespielt wird getrennt, auf dem eigenen Handy und in der eigenen Sprache.', 'Eure Antworten bleiben verborgen, bis ihr beide fertig seid.', 'Entdeckt die Namen, die euch beiden gefallen, und neue, die zu euch beiden passen.'],
    vie: 'Der Link enthält eure Einstellungen samt Nachnamen: Schick ihn nur an den anderen Elternteil. Deine Vorlieben werden 30 Tage unter einem Zufallscode gespeichert, ohne deinen Namen.',
    inviter: 'Einladung senden', renvoyer: 'Link erneut senden', lien: 'Einladungslink', lienCopie: 'Link kopiert. Füg ihn in eine Nachricht ein.',
    message: 'Suchen wir zusammen einen Namen? Spiel für dich, danach vergleichen wir:',
    etats: { absent: 'Der andere Elternteil hat noch nicht angefangen.', joue: 'Der andere Elternteil hat angefangen zu spielen.', pret: 'Der andere Elternteil ist fertig und wartet auf dich.' },
    encore: n => `Finde noch ${pl(n, 'Favoriten', 'Favoriten')}, dann könnt ihr vergleichen.`,
    finiTexte: 'Bereit zum Vergleichen? Deine Favoriten werden sichtbar, sobald ihr beide fertig seid. Du kannst danach weitere hinzufügen.',
    fini: 'Fertig, vergleichen', attente: 'Gesendet. Das Ergebnis erscheint hier, sobald der andere Elternteil fertig ist.',
    reessayer: 'Erneut versuchen',
    problemes: { reseau: 'Das Spiel zu zweit ist gerade nicht erreichbar.', perdu: 'Dieses Spiel zu zweit gibt es nicht mehr. Es wird 30 Tage nach der Einladung gelöscht.', plein: 'Mit diesem Link spielen schon zwei Personen.' },
    invite: 'Einladung: Sucht zu zweit einen Namen aus', inviteTexte: 'Spiel für dich. Deine Antworten bleiben verborgen, bis ihr beide fertig seid, dann vergleicht ihr.',
    famille: 'Nachname', fratrie: 'Geschwister', eviter: 'Nicht gewünscht',
    garderPartie: n => `Mein laufendes Spiel verwenden (${pl(n, 'Favorit', 'Favoriten')})`, remplace: 'Ein neues Spiel ersetzt das laufende auf diesem Gerät.',
    vieInvite: 'Deine Vorlieben werden 30 Tage unter einem Zufallscode gespeichert, ohne deinen Namen.',
    pretAnnonce: 'Ihr seid beide fertig: Tippe auf „Zu zweit“.',
    accords: n => (n ? `Gefällt euch beiden (${n})` : 'Gefällt euch beiden'),
    aucunAccord: 'Noch kein gemeinsamer Name, und das ist normal. Fang mit den Favoriten des anderen an.',
    siens: n => `Favoriten des anderen ansehen (${n})`, deux: 'Namen für uns beide',
    gardes: 'Von euch beiden behalten', proches: 'Knapp dahinter',
    duels: 'Gemeinsam auswählen', reprendreDuels: 'Duelle fortsetzen', aVous: 'Der andere Elternteil hat angefangen, unter euren gemeinsamen Namen auszuwählen. Du bist dran!',
    duelsFaits: 'Deine Duelle sind fertig. Das Ergebnis erscheint, sobald auch die anderen Duelle fertig sind.',
    dejaCourt: 'Fünf Namen oder weniger: Das ist schon eure endgültige Liste, außer ihr sucht weiter.', plusTard: 'Später',
    analyse: 'Eure Vorlieben im Vergleich', ensemble: 'Diese Eigenschaften gefallen euch beiden:', ecarts: 'Hier unterscheidet ihr euch:', vous: 'Du', autre: 'Der andere Elternteil',
    moins: mot => `nicht unbedingt ${mot}`,
    sesAutres: 'Weitere Favoriten des anderen', sesAutresTexte: 'Du hast sie nicht gewählt. Tippe auf einen Namen, um deine Meinung zu ändern.',
    veto: n => `Veto einlegen (noch ${n})`, mesVetos: (n, max) => `Meine Vetos (${n} von ${max})`, leverVeto: 'Mein Veto zurücknehmen', sesVetos: 'Vetos des anderen',
    avancePaquet: (n, total) => `Name ${n} von ${total}`, aimeParAutre: 'Favorit des anderen', pourVousDeux: 'Für euch beide',
  },

  // Bilan à copier
  resume: {
    titre: 'Das Vornamen-Spiel, Übersicht', recherche: 'Gesucht', f: 'Mädchen', m: 'Junge', a: 'egal', anglais: 'Englisch', allemand: 'Deutsch',
    enTete: 'Schon im Kopf', favoris: 'Favoriten', listes: 'Gesehene Listen', finalistes: 'Finalisten', reactions: 'Reaktionen', reponses: 'Antworten',
    aucun: 'keine', separateur: ': ',
  },
  reactions: { o: 'gefällt', p: 'fast', n: 'nein', son: 'fast (Klang)', sty: 'fast (Stil)', fre: 'fast (zu häufig)', lon: 'fast (Länge)', epe: 'fast (Schreibweise)', con: 'fast (jemand Bekanntes)' },
  journal: { ou: 'oder', lesDeux: 'beide', aucun: 'keiner', oui: 'ja', non: 'nein' },

  nuances: { son: 'Der Klang', sty: 'Der Stil', fre: 'Zu häufig', lon: ['Zu kurz', 'Zu lang'], epe: 'Die Schreibweise', con: 'Wir kennen jemanden' },

  lieux: {
    'en Suisse': 'in der Schweiz', 'en Suisse romande': 'in der französischsprachigen Schweiz', 'au Canada': 'in Kanada', 'au Québec': 'in Québec',
    'aux États-Unis': 'in den USA', 'en Angleterre': 'in England', 'en Écosse': 'in Schottland', 'en Irlande': 'in Irland',
    'en Autriche': 'in Österreich', 'à Munich': 'in München', 'en Pologne': 'in Polen', 'en Norvège': 'in Norwegen', 'en Suède': 'in Schweden',
    'au Chili': 'in Chile', 'en Australie': 'in Australien', 'en Tchéquie': 'in Tschechien', 'en Argentine': 'in Argentinien', 'en Finlande': 'in Finnland', 'en Espagne': 'in Spanien',
    'en France': 'in Frankreich', 'en Suisse italienne': 'in der italienischen Schweiz', 'au Brésil': 'in Brasilien',
  },

  // « voy » et « epe » sont notés à la française : rien à en dire dans une autre langue.
  mots: {
    lon: ['kurz', 'lang und klangvoll'], dou: ['klar im Klang', 'weich im Klang'], voy: [null, null],
    epe: [null, null], ang: [null, 'gut auf Englisch'], all: [null, 'gut auf Deutsch'],
    ret: ['ohne altmodischen Anklang', 'mit Charme von früher'], mar: ['nicht von den 80ern und 90ern geprägt', 'typisch für das Frankreich der 80er und 90er'],
    hau: ['abseits der Mode in Frankreich', 'in Frankreich im Trend'], fre: ['heute selten', 'heute sehr häufig'],
    cla: ['abseits der Klassiker', 'klassisch'], mod: [null, 'modern'], boh: ['brav', 'ein Hauch Boheme'], chi: ['unkompliziert', 'schick'],
    dec: ['elegant', 'lässig'], rom: [null, 'wie aus einem Roman'], nat: [null, 'von der Natur inspiriert'], ant: [null, 'aus der Antike'],
    rel: ['ohne deutlichen religiösen Bezug', 'mit religiöser Tradition verbunden'], esp: ['ruhig', 'verschmitzt'], mix: [null, 'für Mädchen und Jungen'],
    des: [null, 'neu zu entdecken'],
    F: [null, 'sehr französisch'], A: [null, 'mit englischem Flair'], N: [null, 'mit nordischem Flair'], M: [null, 'mit südländischem Flair'],
    C: [null, 'mit bretonischem oder keltischem Flair'], S: [null, 'mit slawischem Flair'], R: [null, 'mit arabischem Flair'], H: [null, 'mit hebräischem Flair'],
  },

  questions: {
    // rarete
    classe: ['Drei Kinder in der Klasse haben denselben Namen.', ['Das würde uns stören', 'Egal', 'Eher beruhigend']],
    square: ['Auf dem Spielplatz ruft ihr den Namen, und drei Kinder drehen sich um.', ['Autsch', 'Wir würden lachen', 'Er kommt eben gut an']],
    bol: ['Im Laden steht ein Regal mit Namenstassen. Der Name eures Kindes…', ['Fehlt, und das ist gut so', 'Egal', 'Ist dabei, wie schön']],
    neveu: ['„Wie mein Neffe!“, heißt es, als ihr den Namen nennt.', ['Schade', 'Na und?', 'Ein gutes Zeichen']],
    // autrefois
    aieul: ['Ein Name aus der Urgroßeltern-Generation ist…', ['Bezaubernd', 'Kommt darauf an', 'Altbacken']],
    album: ['In einem alten Familienalbum steht ein vergessener Name.', ['Den nehmen wir!', 'Mal sehen', 'Da ist er gut aufgehoben']],
    carte: ['Ein Name als Unterschrift auf einer Postkarte von 1910.', ['Wie charmant', 'Warum nicht', 'Zu altmodisch']],
    brode: ['Ein Name, gestickt auf ein altes Taschentuch.', ['Entzückend', 'Kommt auf den Namen an', 'Etwas verstaubt']],
    // image
    compliment: ['Ihr verratet den Namen. Welche Reaktion freut euch am meisten?', ['„Wie elegant“', '„Nie gehört, wunderbar“', '„Wie süß“', '„Damit macht man nichts falsch“']],
    fairepart: ['Beim Öffnen der Geburtskarte sollen eure Freunde denken…', ['„Der hat Stil“', '„Was für eine Entdeckung“', '„Zu niedlich“', '„Ein schöner Klassiker“']],
    mot: ['Der Name in einem Wort?', ['Fein', 'Unerwartet', 'Verschmitzt', 'Zeitlos']],
    rentree: ['Erster Schultag, der Name wird vorgelesen. Die Klasse denkt…', ['„Macht Eindruck“', '„Den hören wir zum ersten Mal“', '„Das wird lustig“', '„Leicht zu merken“']],
    // airs
    ori: ['Welches Flair soll der Name haben?', ['Französisch', 'Englisch', 'Nordisch', 'Südländisch', 'Keltisch', 'Slawisch', 'Arabisch', 'Hebräisch', 'Egal']],
    voyage: ['Der Name nimmt euch mit auf Reisen. Wohin?', ['Paris, Lyon', 'London, New York', 'Oslo, Berlin', 'Rom, Sevilla', 'Bretagne, Irland', 'Prag, Warschau', 'Tunis, Beirut', 'Jerusalem', 'Egal']],
    // enfant
    huit: ['Mit 8 Jahren seht ihr euer Kind eher…', ['Mit Turnschuhen und Schrammen', 'Mit einem Buch in der Hand', 'Unmöglich zu sagen']],
    gouter: ['Der Kindergeburtstag?', ['Bude bauen und Sackhüpfen', 'Kostüme und Schatzsuche', 'Schöner Tisch und große Torte']],
    costume: ['Aus der Verkleidungskiste muss es sein:', ['Der Piratenhut', 'Umhang und Krone', 'Ein Laken, fertig ist das Gespenst']],
    bulletin: ['Welcher Satz im Zeugnis brächte euch zum Lächeln?', ['„Redet und lacht viel“', '„Oft in Gedanken woanders“', '„Arbeitet sehr sorgfältig“']],
    // ambiance
    vac: ['Euer idealer Urlaub?', ['Campingbus und Lagerfeuer', 'Jedes Jahr dasselbe Familienhaus', 'Eine Großstadt']],
    maison: ['Euer Zuhause, echt oder erträumt, ist eher…', ['Pflanzen und Flohmarktmöbel', 'Parkett, Stuck und Bücher', 'Klare Linien, große Fenster']],
    musique: ['Die Musik am Sonntagmorgen?', ['Eine Folkgitarre', 'Klassisches Klavier', 'Aktueller Pop']],
    samedi: ['Ein perfekter Samstag?', ['Flohmarkt und Picknick', 'Museum und Teesalon', 'Konzert und Burger']],
    // temps
    temps: ['In fünfzig Jahren ist der Name…', ['Kein bisschen gealtert', 'Ein Kind seiner Zeit', 'Das sehen wir dann']],
    photo: ['In dreißig Jahren wirkt der Name unter dem Klassenfoto…', ['Immer noch aktuell', 'Wie aus seiner Zeit, na und?', 'Daran denken wir nicht']],
    vetement: ['Wenn der Name ein Kleidungsstück wäre?', ['Ein gut geschnittener Mantel', 'Nagelneue Sneaker', 'Ein Pullover vom Flohmarkt']],
    // avis
    famille: ['Die Familie verzieht beim Namen das Gesicht.', ['Wir bleiben dabei', 'Wir kämen ins Zweifeln', 'Wir verraten ihn erst nach der Geburt']],
    voisin: ['„Oh… das ist mal was anderes“, sagt ein Nachbar.', ['Danke!', 'Hm, jetzt zweifeln wir', 'Seine Meinung zählt kaum']],
    cv: ['Eines Tages steht der Name über einem Lebenslauf.', ['Er muss überall passen', 'Er darf überraschen', 'Daran denken wir nicht']],
    // mode
    mode: ['Ein Name, den man immer öfter hört…', ['Ein gutes Zeichen', 'Egal', 'Ohne uns']],
    palmares: ['Euer Lieblingsname kommt in die Hitliste des Jahres.', ['Wir hatten den richtigen Riecher', 'Egal', 'Wir suchen einen anderen']],
    serie: ['Eine Erfolgsserie bringt einen Namen in Mode.', ['Er hat alles, was es braucht', 'Egal', 'Bloß nicht den']],
    // generation
    ecole: ['Ein Name, den eure Mitschüler trugen?', ['Gefällt uns', 'Warum nicht', 'Auf keinen Fall']],
    tube: ['Ein Name, der an die Hits der 80er und 90er erinnert?', ['Lauter drehen', 'Warum nicht', 'Andere Platte, bitte']],
    collegues: ['Ein Name, den schon mehrere Kollegen tragen?', ['Stört uns gar nicht', 'Mal sehen', 'Nein, andere Generation']],
    // ecriture
    epeler: ['Den Namen ein Leben lang buchstabieren müssen…', ['Lieber nicht', 'Dann ist das so', 'Das ist ein Markenzeichen']],
    gobelet: ['Im Café steht der Name falsch auf dem Becher.', ['Das wollen wir vermeiden', 'Kommt vor', 'Eine Geschichte zum Erzählen']],
    trema: ['Ein Akzent, ein y, ein stummer Buchstabe…', ['So einfach wie möglich', 'Egal', 'Solche Details sind schön']],
    // roman
    roman: ['Ein Name wie aus einem Roman?', ['Wunderbar', 'Warum nicht', 'Zu viel']],
    heros: ['Der Name einer Figur, die ihr geliebt habt?', ['Was für eine gute Idee', 'Warum nicht', 'Jedem seine eigene Geschichte']],
    cape: ['Ein Name wie aus einem Mantel-und-Degen-Film?', ['Mit Schwung', 'Warum nicht', 'Etwas theatralisch']],
    // nature
    nature: ['Eine Blume, ein Edelstein, ein Stern im Namen?', ['Ja, schön', 'Warum nicht', 'Nichts für uns']],
    balade: ['Ein Waldspaziergang bringt euch auf eine Namensidee.', ['Wird notiert', 'Darüber reden wir noch', 'Die bleibt im Wald']],
    fenetre: ['Ein Name, der nach Garten oder Meer duftet?', ['Tief durchatmen', 'Warum nicht', 'Wirklich nichts für uns']],
    // antique
    mytho: ['Odysseus, Achilles, Daphne: Mythologie…', ['Spricht uns an', 'Keine Meinung', 'Trägt zu schwer']],
    statue: ['Im Museum trägt eine antike Statue einen schönen Namen.', ['Den merken wir uns', 'Keine Meinung', 'Auf dem Sockel steht er gut']],
    toge: ['Ein Name aus dem alten Rom oder Griechenland?', ['Sehr gern', 'Keine Meinung', 'Zu feierlich']],
    // religion
    rel: ['Ein Name mit spürbarem religiösem Bezug?', ['Ein Pluspunkt', 'Neutral', 'Lieber nicht']],
    textes: ['Ein Name aus der Bibel oder dem Koran?', ['Das ist uns wichtig', 'Neutral', 'Eher nicht']],
    // mixte
    mix: ['Ein Name für Mädchen und Jungen?', ['Gefällt uns', 'Warum nicht', 'Nein']],
    liste: ['Auf einer Liste erkennt man nicht, ob es ein Mädchen oder ein Junge ist.', ['Schöne Idee', 'Nicht schlimm', 'Es soll lieber klar sein']],
    // son
    son: ['Was hört ihr lieber?', ['Weich und rund, wie {Emilia|Milo}', 'Klar und markant, wie {Astrid|Viktor}', 'Egal']],
    instrument: ['Wenn der Name ein Instrument wäre?', ['Eine Flöte, ganz sanft', 'Eine Trommel, klar im Takt', 'Die ganze Blaskapelle']],
    berceuse: ['Abends leise gesagt, soll der Name…', ['Dahinschmelzen, wie {Luna|Noah}', 'Ruhig knackig sein, wie {Ingrid|Hector}', 'Egal']],
    // finale
    fin: ['Laut ausgesprochen, endet er eher…', ['Auf einen Vokal, wie {Alma|Hugo}', 'Auf einen Konsonanten, wie {Astrid|Konrad}', 'Egal']],
    echo: ['Ihr ruft den Namen in den Bergen. Das Echo…', ['Zieht den Vokal lang, wie {Emma|Romeo}', 'Bricht sofort ab, wie {Judith|David}', 'Egal']],
    // longueur
    parc: ['Im Park ruft ihr euer Kind von Weitem.', ['Ein kurzer Name, wie {Mia|Ben}', 'Egal', 'Ein langer Name, wie {Alexandra|Maximilian}']],
    gateau: ['Der Name muss auf die Torte.', ['Vier Buchstaben, schnell gemacht', 'Egal', 'Dann eben eine große Torte']],
    diminutif: ['Ein langer Name und ein Kosename für jeden Tag?', ['Schöne Idee', 'Egal', 'Dann lieber gleich kurz']],
  },

  accueil: {
    titrePage: 'Das Vornamen-Spiel',
    description: 'Beantwortet 15 Fragen und entdeckt dann Namen, die zu eurem Geschmack passen, einen nach dem anderen.',
    langue: 'Sprache',
    titre: 'Der Name, an den ihr nicht gedacht habt',
    intro: '15 Fragen zu eurem Geschmack, dann Namen zum Entdecken, einer nach dem anderen.',
    aDeux: 'Zu zweit', seulOuDeux: 'Allein oder zu zweit, jeder auf dem eigenen Handy.',
    reprendre: 'Spiel fortsetzen', recommencer: 'Neues Spiel beginnen',
    cherche: 'Ihr sucht einen Namen für', fille: 'ein Mädchen', garcon: 'einen Jungen', lesDeux: 'beides',
    preciser: 'Suche verfeinern', preciserDetail: 'Nachname, Geschwister, Sprachen',
    famille: 'Nachname', familleAide: 'Um unglückliche Kombinationen zu vermeiden. Er bleibt in eurem Browser.',
    fratrie: 'Vornamen der Geschwister', fratrieAide: 'Damit der Stil zusammenpasst. Sie bleiben in eurem Browser.',
    enTete: 'Namen, die ihr schon im Kopf habt', enTeteAide: 'Sie lenken das Spiel und werden nicht erneut vorgeschlagen.',
    eviter: 'Namen, die nicht infrage kommen',
    prononcer: 'Er soll gut auszusprechen sein', anglais: 'auf Englisch', allemand: 'auf Deutsch',
    chargement: 'Wird geladen…',
    enregistrement: 'Eure Antworten und Reaktionen werden anonym gespeichert, um die Vorschläge zu verbessern.',
    erreur: 'Die Namen konnten nicht geladen werden. Prüft eure Verbindung und ladet die Seite neu.',
    sources: 'Woher die Zahlen stammen',
    sourcesTexte: 'Geburten in Frankreich: INSEE, Vornamensdatei, Ausgabe 2025. Schweiz: Bundesamt für Statistik, STATPOP 2025. Kanada: nach Statistics Canada, Tabelle 17-10-0147-01, 2026, angepasst; dies stellt keine Billigung dieses Produkts durch Statistics Canada dar. Québec: Retraite Québec, Banque de prénoms, Lizenz CC BY 4.0, zusammengefasste Daten. Weitere Länder, Daten nach Schreibweise zusammengefasst: USA, Social Security Administration (CC0); Vereinigtes Königreich, ONS, National Records of Scotland und NISRA (Open Government Licence 3.0); Irland, CSO; Österreich, Statistik Austria; Argentinien, RENAPER, Geschlecht abgeleitet; Tschechien, ČSÚ, angepasste Daten; Norwegen, SSB; Schweden, SCB; Finnland, DVV; Spanien, INE (CC BY 4.0); Australien, NSW Registry of Births, Deaths and Marriages und Government of South Australia (CC BY 3.0 AU); München, Landeshauptstadt München (dl-de/by-2-0); Polen, PESEL-Register (CC0); Chile, Registro Civil, Paket guaguas (CC0). Brasilien, IBGE, Volkszählung 2022. Häufigkeit in Deutschland: nach den Geburten in München.',
    sourcesLien: 'Links und Lizenzen (auf Französisch)',
    sourcesFin: 'Herkunft und Bedeutung der Namen sind aus Wiktionary zusammengefasst und übersetzt (CC BY-SA 4.0). Stil und Klang jedes Namens sind Schätzungen.',
    retour: 'Zurück', favoris: 'Unsere Favoriten',
  },
};
