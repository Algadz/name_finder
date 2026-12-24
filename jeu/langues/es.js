// Espagnol. Mêmes clés que fr.js.
import { compteur } from './commun.js';
const pl = compteur('es-ES');

export default {
  commencer: 'Empezar',
  chargementImpossible: 'No se pudo cargar',
  enCours: n => (n ? `Tienes ${pl(n, 'favorito', 'favoritos')}. Una partida nueva los borraría.` : 'Una partida nueva borraría esta.'),

  // Questions
  duel: '¿Cuál prefieres?', trio: '¿Y entre estos tres?', reaction: '¿Y este?', coince: '¿Qué es lo que no encaja?',
  lesDeux: 'Los dos', aucunDeux: 'Ninguno de los dos', aucunTrois: 'Ninguno de los tres',
  oui: 'Me gusta', presque: 'Casi', non: 'No', jeNeSaisPas: 'No lo sé',
  plusieurs: 'Puedes elegir varias respuestas.', valider: 'Confirmar',
  enJeu: n => `Tus respuestas cambian el orden de los ${pl(n, 'nombre', 'nombres')}, sin descartar ninguno.`,
  auDepart: n => `${pl(n, 'nombre', 'nombres')} para empezar`,
  plusDeQuestions: 'Afinar con más preguntas',
  avanceQuestions: (n, total) => `Pregunta ${n} de ${total}`,

  // Prénoms
  avanceListe: (n, total) => `Nombre ${n} de ${total} antes del próximo ajuste`,
  decale: 'Se aparta un poco de tus respuestas',
  niveaux: ['Raro en España', 'Poco frecuente en España', 'Frecuente en España', 'Muy frecuente en España'],
  ailleurs: lieu => `más frecuente ${lieu}`,
  graphies: l => `también se escribe ${l.join(', ')}`,
  origine: (langue, sens, probable) => `${probable ? 'Origen probable: ' : 'Origen: '}${langue}${sens && `, ${sens}`}`,
  source: 'Wiktionary',
  origines: {
    he: 'hebreo', arc: 'arameo', akk: 'acadio', ar: 'árabe', fa: 'persa', tr: 'turco', grc: 'griego',
    la: 'latín', gem: 'germánico', ang: 'inglés antiguo', non: 'nórdico antiguo', en: 'inglés', fr: 'francés', es: 'español',
    it: 'italiano', oc: 'occitano', nl: 'neerlandés', sv: 'sueco', sla: 'eslavo', sq: 'albanés', cel: 'celta',
    ga: 'irlandés', gd: 'gaélico escocés', br: 'bretón', cy: 'galés', kw: 'córnico', eu: 'vasco', tpn: 'tupí',
  },
  ajuste: 'Los siguientes nombres tienen en cuenta tus reacciones.',
  premiers: 'Primero buscamos tu estilo: nombres cercanos a tus respuestas y otros muy distintos.',
  toutVu: 'Ya lo has visto todo', toutVuTexte: 'Se han mostrado todos los nombres que cumplen tus criterios.',
  voirFavoris: 'Ver mis favoritos',

  cigogne: {
    titre: 'Una cigüeña blanca de papel recortado', bonjour: '¡Hola! ¿Buscamos juntos?', reflechit: 'Estoy pensando…',
    oui: ['Oh, qué bonito.', 'Lo guardo bien calentito.', 'Este lo abrazamos fuerte.', '¡Qué hallazgo!', 'Te queda bien.', 'Lo presentía.'],
    non: ['Anotado.', 'Eso me ayuda a afinar.', 'Ya veo mejor lo que buscas.', 'Ese estilo baja un poco.', 'Tus gustos se van aclarando.', 'Tengo otra pista.'],
    presque: ['Nos acercamos.', 'Guardo la idea y cambio el detalle.', 'Ya sé qué ajustar.'],
    serieOui: '¡Tres seguidos! Nos entendemos bien.', serieNon: 'Muy claro. Cambio de dirección.',
    propose: ['¿Y este?', 'Mira lo que he encontrado.', 'Dilo en voz alta.', 'Este merece una mirada.'],
    aime: nom => `Te gustó ${nom}. ¿Y este?`,
    surprise: 'Una sorpresa, para mirar más lejos.', contraste: 'Distinto a propósito: me ayuda a captar tu estilo.',
    touche: ['¡Ji, ji, qué cosquillas!', 'Tienes las manos suaves.', 'Tú también me caes bien.'],
    attente: ['Tómate tu tiempo.', 'Pruébalo con tu apellido.', 'Imagínalo dentro de diez años.'],
    pense: {
      tri: n => `Ordeno ${pl(n, 'nombre', 'nombres')} según tus respuestas…`, contraste: 'Pruebo otro estilo…', surprise: '¿Y si salimos de lo habitual?',
      moins: nom => `Lejos de ${nom} esta vez…`, presque: nom => `Como ${nom}, con un detalle menos…`, aime: nom => `En la misma línea que ${nom}…`, compare: 'Comparo con tus gustos…',
    },
  },

  // Miroir : suivi d'adjectifs de « mots »
  miroir: {
    titre: 'Tus favoritos dicen mucho de ti', dit: 'Habías dicho:', mais: 'Pero los nombres que te gustan tienen sobre todo este estilo:',
    aime: 'No lo habías dicho, pero los nombres que te gustan tienen sobre todo este estilo:',
    explorer: 'Explorar este estilo', garder: 'Seguir como antes',
  },

  // Étape finale
  conseil: (n, panne) => (panne ? 'Los últimos nombres no te han convencido. ¿Elegimos entre tus favoritos?' : `Ya tienes ${pl(n, 'favorito', 'favoritos')}. ¿Elegimos entre ellos?`),
  conseilTexte: 'Unos cuantos duelos y quedarán cinco como máximo. Los demás siguen en tu lista.',
  departager: 'Elegir entre mis favoritos', continuer: 'Seguir buscando', garderDeux: 'Quedarme con los dos',
  finale: '¿Con cuál te quedas?',
  avanceFinale: (n, total) => `Duelo ${n} de unos ${total}`,
  finalistes: 'Tus finalistas', autres: 'Otros favoritos', refaire: 'Repetir los duelos',
  utile: { question: '¿Has encontrado un nombre que podrías elegir de verdad?', oui: 'Sí', peutEtre: 'Quizás', non: 'No', merci: 'Gracias, anotado.' },

  // Carnet
  carnet: 'Mis favoritos',
  carnetBouton: n => pl(n, 'favorito', 'favoritos'),
  vide: 'Los nombres que te gusten se guardarán aquí.',
  presqueTitre: 'Casi', presqueTexte: 'Toca un nombre para darle otra oportunidad.',
  retirer: 'Quitar', remettre: 'Añadir a mis favoritos',
  fermer: 'Cerrar',
  envoyer: 'Enviar la lista', envoi: noms => `Nuestros nombres preferidos: ${noms.join(', ')}`,
  listeCopiee: 'Lista copiada.',
  image: { partager: 'Compartir como imagen', titre: 'Nuestros nombres preferidos', envoyer: 'Enviar la imagen', enregistrer: 'Guardar la imagen', fichier: 'nuestros-nombres-preferidos', echec: 'No se ha podido crear la imagen. Puedes enviar la lista.' },
  bilan: 'Copiar mi resumen', bilanCopie: 'Resumen copiado, sin tu apellido.',

  duo: {
    jouer: 'Jugar en pareja', titre: 'Nuestro juego en pareja', quitte: 'También saldrías del juego en pareja.',
    etapes: ['Envía el enlace a tu pareja, que juega por su cuenta, en su teléfono y en su idioma.', 'Las respuestas de cada uno quedan ocultas hasta que terminéis los dos.', 'Descubrid los nombres que os gustan a los dos y otros elegidos para ambos.'],
    vie: 'El enlace contiene tus ajustes, incluido el apellido: envíalo solo a tu pareja. Tus gustos se guardan 30 días con un código al azar, sin tu nombre.',
    inviter: 'Enviar la invitación', renvoyer: 'Volver a enviar el enlace', lien: 'Enlace de invitación', lienCopie: 'Enlace copiado. Pégalo en un mensaje.',
    message: '¿Buscamos un nombre juntos? Juega por tu cuenta y luego comparamos:',
    etats: { absent: 'Tu pareja aún no ha empezado.', joue: 'Tu pareja ha empezado a jugar.', pret: 'Tu pareja ha terminado y te espera.' },
    encore: n => `Encuentra ${pl(n, 'favorito más', 'favoritos más')} para poder comparar.`,
    finiTexte: '¿Comparamos? Tu pareja verá tus favoritos cuando hayáis terminado los dos. Podrás seguir añadiendo más.',
    fini: 'He terminado, a comparar', attente: 'Enviado. El resultado aparecerá aquí en cuanto tu pareja termine.',
    reessayer: 'Reintentar',
    problemes: { reseau: 'Ahora mismo no hay conexión con el juego en pareja.', perdu: 'Este juego en pareja ya no existe. Se borra 30 días después de la invitación.', plein: 'Ya hay dos personas jugando con este enlace.' },
    invite: 'Te invitan a elegir un nombre en pareja', inviteTexte: 'Juega por tu cuenta. Tus respuestas quedan ocultas hasta que terminéis los dos, y luego comparáis.',
    famille: 'Apellido', fratrie: 'Hermanos y hermanas', eviter: 'Para evitar',
    garderPartie: n => `Usar mi partida actual (${pl(n, 'favorito', 'favoritos')})`, remplace: 'Una partida nueva sustituirá la que tienes en este dispositivo.',
    vieInvite: 'Tus gustos se guardan 30 días con un código al azar, sin tu nombre.',
    pretAnnonce: 'Tu pareja ha terminado: toca «En pareja».',
    accords: n => (n ? `Os gustan a los dos (${n})` : 'Os gustan a los dos'),
    aucunAccord: 'Todavía no hay nombres en común, y es normal. Empieza por los favoritos de tu pareja.',
    siens: n => `Ver los favoritos de mi pareja (${n})`, deux: 'Nombres para los dos',
    gardes: 'Elegidos por los dos', proches: 'Justo detrás',
    duels: 'Elegir entre los dos', reprendreDuels: 'Seguir con los duelos', aVous: 'Tu pareja ha empezado a elegir entre vuestros nombres en común. ¡Te toca!',
    duelsFaits: 'Tus duelos están hechos. El resultado aparecerá cuando tu pareja termine los suyos.',
    dejaCourt: 'Cinco nombres o menos: ya es vuestra lista final, salvo que busquéis más.', plusTard: 'Más tarde',
    analyse: 'Vuestros gustos comparados', ensemble: 'A los dos os gusta un nombre:', ecarts: 'En qué os diferenciáis:', vous: 'Tú', autre: 'Tu pareja',
    moins: mot => `no necesariamente ${mot}`,
    sesAutres: 'Otros favoritos de tu pareja', sesAutresTexte: 'No los elegiste. Toca un nombre para cambiar de opinión.',
    veto: n => `Vetar este nombre (quedan ${n})`, mesVetos: (n, max) => `Mis vetos (${n} de ${max})`, leverVeto: 'Quitar mi veto', sesVetos: 'Vetos de tu pareja',
    avancePaquet: (n, total) => `Nombre ${n} de ${total}`, aimeParAutre: 'Le gusta a tu pareja', pourVousDeux: 'Para los dos',
  },

  // Bilan à copier
  resume: {
    titre: 'El juego de los nombres, resumen', recherche: 'Búsqueda', f: 'niña', m: 'niño', a: 'da igual', anglais: 'inglés', allemand: 'alemán',
    enTete: 'Ya en mente', favoris: 'Favoritos', listes: 'Listas vistas', finalistes: 'Finalistas', reactions: 'Reacciones', reponses: 'Respuestas',
    aucun: 'ninguno', separateur: ': ',
  },
  reactions: { o: 'me gusta', p: 'casi', n: 'no', son: 'casi (el sonido)', sty: 'casi (el estilo)', fre: 'casi (demasiado común)', lon: 'casi (la longitud)', epe: 'casi (la ortografía)', con: 'casi (alguien conocido)' },
  journal: { ou: 'o', lesDeux: 'los dos', aucun: 'ninguno', oui: 'sí', non: 'no' },

  nuances: { son: 'El sonido', sty: 'El estilo', fre: 'Demasiado común', lon: ['Demasiado corto', 'Demasiado largo'], epe: 'La ortografía', con: 'Conocemos a alguien' },

  lieux: {
    'en Suisse': 'en Suiza', 'en Suisse romande': 'en la Suiza francófona', 'au Canada': 'en Canadá', 'au Québec': 'en Quebec',
    'aux États-Unis': 'en Estados Unidos', 'en Angleterre': 'en Inglaterra', 'en Écosse': 'en Escocia', 'en Irlande': 'en Irlanda',
    'en Autriche': 'en Austria', 'à Munich': 'en Múnich', 'en Pologne': 'en Polonia', 'en Norvège': 'en Noruega', 'en Suède': 'en Suecia',
    'au Chili': 'en Chile', 'en Australie': 'en Australia', 'en Tchéquie': 'en Chequia', 'en Argentine': 'en Argentina', 'en Finlande': 'en Finlandia', 'en Espagne': 'en España',
    'en France': 'en Francia', 'en Suisse italienne': 'en la Suiza italiana', 'au Brésil': 'en Brasil',
  },

  // « voy » et « epe » sont notés à la française : rien à en dire dans une autre langue.
  mots: {
    lon: ['corto', 'largo y sonoro'], dou: ['de sonido firme', 'de sonido suave'], voy: [null, null],
    epe: [null, null], ang: [null, 'fácil en inglés'], all: [null, 'fácil en alemán'],
    ret: ['sin aire de antaño', 'con encanto de antaño'], mar: ['sin huella de los 80 y 90', 'típico de la Francia de los 80 y 90'],
    hau: ['ajeno a las modas en Francia', 'de moda en Francia'], fre: ['poco frecuente hoy', 'muy frecuente hoy'],
    cla: ['fuera de los clásicos', 'clásico'], mod: [null, 'moderno'], boh: ['formal', 'un toque bohemio'], chi: ['sin pretensiones', 'refinado'],
    dec: ['elegante', 'desenfadado'], rom: [null, 'de novela'], nat: [null, 'inspirado en la naturaleza'], ant: [null, 'llegado de la Antigüedad'],
    rel: ['sin vínculo religioso marcado', 'ligado a una tradición religiosa'], esp: ['sereno', 'travieso'], mix: [null, 'unisex'],
    des: [null, 'por redescubrir'],
    F: [null, 'muy francés'], A: [null, 'de aire anglosajón'], N: [null, 'de aire nórdico'], M: [null, 'de aire mediterráneo'],
    C: [null, 'de aire bretón o celta'], S: [null, 'de aire eslavo'], R: [null, 'de aire árabe'], H: [null, 'de aire hebreo'],
  },

  questions: {
    // rarete
    classe: ['En su clase, tres niños tienen el mismo nombre.', ['Me molestaría', 'Da igual', 'Más bien me tranquiliza']],
    square: ['En el parque gritas su nombre y se giran tres niños.', ['Vaya', 'Nos haría gracia', 'Será que gusta']],
    bol: ['En una tienda hay un estante de tazas con nombres. El suyo…', ['No está, y mejor así', 'Da igual', 'Está, ¡qué bien!']],
    neveu: ['«¡Como mi sobrino!», te contestan cuando dices su nombre.', ['Qué pena', '¿Y qué?', 'Buena señal']],
    // autrefois
    aieul: ['Un nombre de bisabuelos es…', ['Encantador', 'Depende', 'Anticuado']],
    album: ['En un viejo álbum familiar aparece un nombre olvidado.', ['¡Lo recuperamos!', 'Ya veremos', 'Está muy bien donde está']],
    carte: ['Un nombre firmado en el dorso de una postal de 1910.', ['Qué encanto', 'Por qué no', 'Demasiado antiguo']],
    brode: ['Un nombre bordado en un pañuelo antiguo.', ['Precioso', 'Depende del nombre', 'Un poco polvoriento']],
    // image
    compliment: ['Anuncias el nombre. ¿Qué reacción te haría más ilusión?', ['«Qué elegante»', '«No lo había oído nunca, me encanta»', '«Qué mono»', '«Un valor seguro»']],
    fairepart: ['Al recibir la noticia del nacimiento, tus amigos deberían pensar…', ['«Qué porte»', '«Qué hallazgo»', '«Qué ricura»', '«Un gran clásico»']],
    mot: ['¿Una sola palabra para describir su nombre?', ['Refinado', 'Inesperado', 'Travieso', 'Atemporal']],
    rentree: ['Primer día de clase, leen su nombre en voz alta. La clase piensa…', ['«Impresiona»', '«Anda, es la primera vez que lo oigo»', '«Nos lo vamos a pasar bien»', '«Fácil de recordar»']],
    // airs
    ori: ['¿Qué aire te gustaría darle?', ['Francés', 'Anglosajón', 'Nórdico', 'Mediterráneo', 'Celta', 'Eslavo', 'Árabe', 'Hebreo', 'Da igual']],
    voyage: ['Su nombre te hace viajar. ¿Adónde?', ['París, Lyon', 'Londres, Nueva York', 'Oslo, Berlín', 'Roma, Sevilla', 'Bretaña, Irlanda', 'Praga, Varsovia', 'Túnez, Beirut', 'Jerusalén', 'Da igual']],
    // enfant
    huit: ['Con 8 años, te lo imaginas más bien…', ['Con zapatillas y rodillas raspadas', 'Con un libro en la mano', 'Imposible saberlo']],
    gouter: ['¿Su fiesta de cumpleaños?', ['Cabaña y carrera de sacos', 'Disfraces y búsqueda del tesoro', 'Mesa bonita y una gran tarta']],
    costume: ['Del baúl de los disfraces necesita…', ['El sombrero de pirata', 'La capa y la corona', 'Una sábana de fantasma y listo']],
    bulletin: ['¿Qué nota del colegio te haría sonreír?', ['«Habla y ríe mucho»', '«A menudo está en las nubes»', '«Trabajo muy cuidado»']],
    // ambiance
    vac: ['¿Tus vacaciones ideales?', ['Furgoneta y hoguera', 'La misma casa de siempre, en familia', 'Una gran ciudad']],
    maison: ['Tu casa, real o soñada, es más bien…', ['Plantas y muebles de rastro', 'Parqué, molduras y libros', 'Líneas limpias y grandes ventanales']],
    musique: ['¿La música del domingo por la mañana?', ['Una guitarra folk', 'Un piano clásico', 'El pop del momento']],
    samedi: ['¿Un sábado perfecto?', ['Rastro y pícnic', 'Museo y salón de té', 'Concierto y hamburguesa']],
    // temps
    temps: ['Dentro de cincuenta años, su nombre…', ['No habrá envejecido nada', 'Hablará de su época', 'Ya veremos']],
    photo: ['Dentro de treinta años, bajo la foto de clase, su nombre…', ['Seguirá siendo actual', 'Delatará la época, ¿y qué?', 'No pensamos en eso']],
    vetement: ['¿Y si su nombre fuera una prenda?', ['Un abrigo bien cortado', 'Unas zapatillas a estrenar', 'Un jersey de segunda mano']],
    // avis
    famille: ['La familia tuerce el gesto al oír el nombre.', ['Nos mantenemos firmes', 'Nos haría dudar', 'No lo diremos hasta que nazca']],
    voisin: ['«Ah… qué original», dice un vecino.', ['¡Gracias!', 'Uy, dudamos', 'Su opinión importa poco']],
    cv: ['Un día, su nombre encabezará un currículum.', ['Tiene que servir en todas partes', 'Puede sorprender', 'No pensamos en eso']],
    // mode
    mode: ['Un nombre que se oye cada vez más…', ['Buena señal', 'Da igual', 'Lo dejamos']],
    palmares: ['El nombre que te gustaba entra en la lista de los más puestos del año.', ['Teníamos buen ojo', 'Da igual', 'Buscamos otro']],
    serie: ['Una serie de éxito pone de moda un nombre.', ['Lo tiene todo para gustar', 'Da igual', 'Cualquiera menos ese']],
    // generation
    ecole: ['¿Un nombre que tenían tus compañeros de clase?', ['Me gusta', 'Por qué no', 'Ni hablar']],
    tube: ['¿Un nombre que recuerda a los éxitos de los 80 y 90?', ['Sube el volumen', 'Por qué no', 'Cambiemos de disco']],
    collegues: ['¿Un nombre que ya tienen varios compañeros de trabajo?', ['No me molesta nada', 'Ya veremos', 'No, es otra generación']],
    // ecriture
    epeler: ['Tener que deletrear su nombre toda la vida…', ['Mejor evitarlo', 'Qué se le va a hacer', 'Es una seña de identidad']],
    gobelet: ['En la cafetería escriben mal su nombre en el vaso.', ['Preferimos evitarlo', 'Son cosas que pasan', 'Da para una anécdota']],
    trema: ['Una diéresis, una y inesperada, una letra muda…', ['Lo más sencillo posible', 'Da igual', 'Me encantan esos detalles']],
    // roman
    roman: ['¿Un nombre de personaje de novela?', ['Me encanta', 'Por qué no', 'Demasiado']],
    heros: ['¿Ponerle el nombre de un personaje que te gustó?', ['Qué buena idea', 'Por qué no', 'Que escriba su propia historia']],
    cape: ['¿Un nombre de capa y espada?', ['Con mucho estilo', 'Por qué no', 'Un poco teatral']],
    // nature
    nature: ['¿Una flor, una piedra o una estrella en su nombre?', ['Sí, qué bonito', 'Por qué no', 'No es para nosotros']],
    balade: ['Un paseo por el bosque te da una idea de nombre.', ['La apuntamos', 'Ya hablaremos', 'Se la dejamos a los árboles']],
    fenetre: ['¿Un nombre que huele a jardín o a mar?', ['Aire fresco', 'Por qué no', 'No nos va nada']],
    // antique
    mytho: ['Ulises, Aquiles, Dafne: la mitología…', ['Me gusta', 'Sin opinión', 'Pesa demasiado']],
    statue: ['En el museo, una estatua antigua tiene un nombre bonito.', ['Lo tenemos en cuenta', 'Sin opinión', 'Está bien en su pedestal']],
    toge: ['¿Un nombre llegado de la antigua Roma o de Grecia?', ['Con mucho gusto', 'Sin opinión', 'Demasiado solemne']],
    // religion
    rel: ['¿Un nombre con un vínculo religioso visible?', ['Es un punto a favor', 'Neutro', 'Mejor evitarlo']],
    textes: ['¿Un nombre de la Biblia o del Corán?', ['Es importante para nosotros', 'Neutro', 'Mejor no']],
    // mixte
    mix: ['¿Un nombre que llevan tanto niñas como niños?', ['Me gusta', 'Por qué no', 'No']],
    liste: ['En una lista no se sabe si es una niña o un niño.', ['Me gusta la idea', 'No importa', 'Prefiero que quede claro']],
    // son
    son: ['Al oído, prefieres…', ['Suave y redondo, como {Emilia|Milo}', 'Firme y rotundo, como {Astrid|Víctor}', 'Da igual']],
    instrument: ['¿Y si su nombre fuera un instrumento?', ['Una flauta, con dulzura', 'Un tambor, bien marcado', 'Toda la banda']],
    berceuse: ['Dicho en voz baja, por la noche, su nombre…', ['Tiene que derretirse, como {Luna|Gabriel}', 'Puede restallar, como {Ingrid|Héctor}', 'Da igual']],
    // finale
    fin: ['En voz alta, termina más bien…', ['En vocal, como {Alma|Hugo}', 'En consonante, como {Carmen|Daniel}', 'Da igual']],
    echo: ['Gritas su nombre en la montaña. El eco…', ['Alarga la vocal, como {Emma|Romeo}', 'Se corta en seco, como {Beatriz|David}', 'Da igual']],
    // longueur
    parc: ['En el parque, le llamas desde lejos.', ['Un nombre breve, como {Mía|Max}', 'Da igual', 'Un nombre largo, como {Valentina|Francisco}']],
    gateau: ['Hay que escribir su nombre en la tarta.', ['Cuatro letras y listo', 'Da igual', 'Compraremos una tarta grande']],
    diminutif: ['¿Un nombre largo y un diminutivo para el día a día?', ['Me gusta la idea', 'Da igual', 'Mejor elegirlo corto']],
  },

  accueil: {
    titrePage: 'El juego de los nombres',
    description: 'Responde a 15 preguntas y descubre, uno a uno, nombres elegidos según tus gustos.',
    langue: 'Idioma',
    titre: 'El nombre que no se te había ocurrido',
    intro: '15 preguntas sobre tus gustos y, después, nombres para descubrir uno a uno.',
    aDeux: 'En pareja', seulOuDeux: 'Por tu cuenta o en pareja, cada uno en su teléfono.',
    reprendre: 'Continuar mi partida', recommencer: 'Empezar una partida nueva',
    cherche: 'Buscas un nombre', fille: 'de niña', garcon: 'de niño', lesDeux: 'los dos',
    preciser: 'Precisar la búsqueda', preciserDetail: 'apellido, hermanos, idiomas',
    famille: 'Apellido', familleAide: 'Para evitar combinaciones desafortunadas. Se queda en tu navegador.',
    fratrie: 'Nombres de sus hermanos y hermanas', fratrieAide: 'Para mantener el mismo estilo. Se quedan en tu navegador.',
    enTete: 'Nombres que ya tienes en mente', enTeteAide: 'Orientan el juego y no se te volverán a proponer.',
    eviter: 'Nombres que quieres evitar',
    prononcer: 'También debe pronunciarse bien', anglais: 'en inglés', allemand: 'en alemán',
    chargement: 'Cargando…',
    enregistrement: 'Tus respuestas y reacciones se guardan de forma anónima para mejorar las sugerencias.',
    erreur: 'No se han podido cargar los nombres. Comprueba tu conexión y vuelve a cargar la página.',
    sources: 'De dónde vienen las cifras',
    sourcesTexte: 'Nacimientos en Francia: INSEE, fichero de nombres, edición 2025. Suiza: Oficina Federal de Estadística, STATPOP 2025. Canadá: adaptado de Statistics Canada, tabla 17-10-0147-01, 2026; esto no constituye una aprobación de este producto por parte de Statistics Canada. Quebec: Retraite Québec, Banque de prénoms, licencia CC BY 4.0, datos agrupados. Otros países, datos agrupados por grafía: Estados Unidos, Social Security Administration (CC0); Reino Unido, ONS, National Records of Scotland y NISRA (Open Government Licence 3.0); Irlanda, CSO; Austria, Statistik Austria; Argentina, RENAPER, sexo deducido; Chequia, ČSÚ, datos adaptados; Noruega, SSB; Suecia, SCB; Finlandia, DVV; España, INE (CC BY 4.0); Australia, NSW Registry of Births, Deaths and Marriages y Government of South Australia (CC BY 3.0 AU); Múnich, Landeshauptstadt München (dl-de/by-2-0); Polonia, registro PESEL (CC0); Chile, Registro Civil, paquete guaguas (CC0). Brasil, IBGE, censo de 2022.',
    sourcesLien: 'Enlaces y licencias (en francés)',
    sourcesFin: 'El origen y el significado de los nombres se resumen y traducen a partir de Wiktionary (CC BY-SA 4.0). El estilo y el sonido de cada nombre son estimaciones.',
    retour: 'Volver', favoris: 'Mis favoritos',
  },
};
