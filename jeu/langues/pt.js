// Portugais, tel qu'on l'écrit au Brésil. Mêmes clés que fr.js.
import { compteur } from './commun.js';
const pl = compteur('pt-BR');

export default {
  commencer: 'Começar',
  chargementImpossible: 'Não foi possível carregar',
  enCours: n => (n ? `Você tem ${pl(n, 'favorito', 'favoritos')}. Uma nova partida apagaria tudo.` : 'Uma nova partida apagaria esta.'),

  // Questions
  duel: 'Qual você prefere?', trio: 'E entre estes três?', reaction: 'E este?', coince: 'O que não encaixa?',
  lesDeux: 'Os dois', aucunDeux: 'Nenhum dos dois', aucunTrois: 'Nenhum dos três',
  oui: 'Gosto', presque: 'Quase', non: 'Não', jeNeSaisPas: 'Não sei',
  plusieurs: 'Você pode escolher mais de uma resposta.', valider: 'Confirmar',
  enJeu: n => `Suas respostas mudam a ordem dos ${pl(n, 'nome', 'nomes')}, sem descartar nenhum.`,
  auDepart: n => `${pl(n, 'nome', 'nomes')} para começar`,
  plusDeQuestions: 'Refinar com mais perguntas',
  avanceQuestions: (n, total) => `Pergunta ${n} de ${total}`,

  // Prénoms
  avanceListe: (n, total) => `Nome ${n} de ${total} antes do próximo ajuste`,
  decale: 'Um passo ao lado das suas respostas',
  niveaux: ['Raro no Brasil', 'Pouco comum no Brasil', 'Comum no Brasil', 'Muito comum no Brasil'],
  ailleurs: lieu => `mais comum ${lieu}`,
  graphies: l => `também se escreve ${l.join(', ')}`,
  origine: (langue, sens, probable) => `${probable ? 'Origem provável: ' : 'Origem: '}${langue}${sens && `, ${sens}`}`,
  source: 'Wiktionary',
  origines: {
    he: 'hebraico', arc: 'aramaico', akk: 'acádio', ar: 'árabe', fa: 'persa', tr: 'turco', grc: 'grego',
    la: 'latim', gem: 'germânico', ang: 'inglês antigo', non: 'nórdico antigo', en: 'inglês', fr: 'francês', es: 'espanhol',
    it: 'italiano', oc: 'occitano', nl: 'holandês', sv: 'sueco', sla: 'eslavo', sq: 'albanês', cel: 'celta',
    ga: 'irlandês', gd: 'gaélico escocês', br: 'bretão', cy: 'galês', kw: 'córnico', eu: 'basco', tpn: 'tupi',
  },
  ajuste: 'Os próximos nomes levam em conta suas reações.',
  premiers: 'Primeiro, vamos achar o seu estilo: nomes próximos das suas respostas e outros bem diferentes.',
  toutVu: 'Você já viu tudo', toutVuTexte: 'Todos os nomes que atendem aos seus critérios foram mostrados.',
  voirFavoris: 'Ver meus favoritos',

  cigogne: {
    titre: 'Uma cegonha branca de papel recortado', bonjour: 'Olá! Vamos procurar juntos?', reflechit: 'Estou pensando…',
    oui: ['Ah, que bonito.', 'Vou guardar bem quentinho.', 'Este merece um abraço.', 'Que achado!', 'Combina com você.', 'Eu já imaginava.'],
    non: ['Anotado.', 'Isso me ajuda a acertar.', 'Já vejo melhor o que você procura.', 'Esse estilo desce um pouco.', 'Seu gosto está ficando mais claro.', 'Tenho outra pista.'],
    presque: ['Estamos chegando perto.', 'Guardo a ideia e mudo o detalhe.', 'Já sei o que ajustar.'],
    serieOui: 'Três seguidos! A gente se entende.', serieNon: 'Muito claro. Vou mudar de direção.',
    propose: ['E este?', 'Olhe o que eu encontrei.', 'Diga em voz alta.', 'Este merece um olhar.'],
    aime: nom => `Você gostou de ${nom}. E este?`,
    surprise: 'Uma surpresa, para olhar mais longe.', contraste: 'Diferente de propósito: me ajuda a entender seu estilo.',
    touche: ['Hihi, faz cócegas!', 'Você tem mãos macias.', 'Eu também gosto de você.'],
    attente: ['Sem pressa.', 'Experimente com o seu sobrenome.', 'Imagine daqui a dez anos.'],
    pense: {
      tri: n => `Organizo ${pl(n, 'nome', 'nomes')} pelas suas respostas…`, contraste: 'Testo outro estilo…', surprise: 'E se a gente saísse do comum?',
      moins: nom => `Longe de ${nom} desta vez…`, presque: nom => `Como ${nom}, com um detalhe a menos…`, aime: nom => `No mesmo espírito de ${nom}…`, compare: 'Comparo com o seu gosto…',
    },
  },

  // Miroir : suivi d'adjectifs de « mots »
  miroir: {
    titre: 'Seus favoritos dizem muito', dit: 'Você tinha dito:', mais: 'Mas os nomes de que você gosta têm sobretudo este estilo:',
    aime: 'Você não tinha dito, mas os nomes de que você gosta têm sobretudo este estilo:',
    explorer: 'Explorar esse estilo', garder: 'Continuar como antes',
  },

  // Étape finale
  conseil: (n, panne) => (panne ? 'Os últimos nomes não agradaram. Vamos escolher entre os seus favoritos?' : `Já são ${pl(n, 'favorito', 'favoritos')}. Vamos escolher entre eles?`),
  conseilTexte: 'Alguns duelos e restam cinco no máximo. Os outros continuam na sua lista.',
  departager: 'Escolher entre meus favoritos', continuer: 'Continuar procurando', garderDeux: 'Ficar com os dois',
  finale: 'Com qual você fica?',
  avanceFinale: (n, total) => `Duelo ${n} de cerca de ${total}`,
  finalistes: 'Seus finalistas', autres: 'Outros favoritos', refaire: 'Refazer os duelos',
  utile: { question: 'Você encontrou um nome que escolheria de verdade?', oui: 'Sim', peutEtre: 'Talvez', non: 'Não', merci: 'Obrigado, anotado.' },

  // Carnet
  carnet: 'Meus favoritos',
  carnetBouton: n => pl(n, 'favorito', 'favoritos'),
  vide: 'Os nomes de que você gostar ficam guardados aqui.',
  presqueTitre: 'Quase', presqueTexte: 'Toque em um nome para dar outra chance a ele.',
  retirer: 'Remover', remettre: 'Adicionar aos meus favoritos',
  fermer: 'Fechar',
  envoyer: 'Enviar a lista', envoi: noms => `Nossos nomes preferidos: ${noms.join(', ')}`,
  listeCopiee: 'Lista copiada.',
  image: { partager: 'Compartilhar como imagem', titre: 'Nossos nomes preferidos', envoyer: 'Enviar a imagem', enregistrer: 'Salvar a imagem', fichier: 'nossos-nomes-preferidos', echec: 'Não foi possível criar a imagem. Você pode enviar a lista.' },
  bilan: 'Copiar meu resumo', bilanCopie: 'Resumo copiado, sem o seu sobrenome.',

  duo: {
    jouer: 'Jogar a dois', titre: 'Nosso jogo a dois', quitte: 'Você também sairia do jogo a dois.',
    etapes: ['Envie o link para a outra pessoa, que joga por conta própria, no celular dela e no idioma dela.', 'As respostas de cada um ficam escondidas até que os dois terminem.', 'Descubram os nomes de que os dois gostam e outros escolhidos para vocês dois.'],
    vie: 'O link contém seus ajustes, inclusive o sobrenome: envie só para a outra pessoa. Suas preferências ficam guardadas por 30 dias com um código aleatório, sem o seu nome.',
    inviter: 'Enviar o convite', renvoyer: 'Enviar o link de novo', lien: 'Link do convite', lienCopie: 'Link copiado. Cole em uma mensagem.',
    message: 'Vamos escolher um nome juntos? Jogue por aí e depois a gente compara:',
    etats: { absent: 'A outra pessoa ainda não começou.', joue: 'A outra pessoa começou a jogar.', pret: 'A outra pessoa terminou e está esperando você.' },
    encore: n => `Encontre mais ${pl(n, 'favorito', 'favoritos')} para poder comparar.`,
    finiTexte: 'Vamos comparar? A outra pessoa verá seus favoritos quando os dois tiverem terminado. Você ainda poderá adicionar outros.',
    fini: 'Terminei, vamos comparar', attente: 'Enviado. O resultado aparece aqui assim que a outra pessoa terminar.',
    reessayer: 'Tentar de novo',
    problemes: { reseau: 'Sem conexão com o jogo a dois no momento.', perdu: 'Este jogo a dois não existe mais. Ele é apagado 30 dias depois do convite.', plein: 'Duas pessoas já estão jogando com este link.' },
    invite: 'Convite para escolher um nome a dois', inviteTexte: 'Jogue por conta própria. Suas respostas ficam escondidas até que os dois terminem, e então vocês comparam.',
    famille: 'Sobrenome', fratrie: 'Irmãos e irmãs', eviter: 'A evitar',
    garderPartie: n => `Usar minha partida atual (${pl(n, 'favorito', 'favoritos')})`, remplace: 'Uma nova partida substituirá a que está em andamento neste aparelho.',
    vieInvite: 'Suas preferências ficam guardadas por 30 dias com um código aleatório, sem o seu nome.',
    pretAnnonce: 'A outra pessoa terminou: toque em “A dois”.',
    accords: n => (n ? `Vocês dois gostam (${n})` : 'Vocês dois gostam'),
    aucunAccord: 'Ainda não há nomes em comum, e isso é normal. Comece pelos favoritos da outra pessoa.',
    siens: n => `Ver os favoritos da outra pessoa (${n})`, deux: 'Nomes para nós dois',
    gardes: 'Escolhidos pelos dois', proches: 'Logo atrás',
    duels: 'Escolher a dois', reprendreDuels: 'Continuar os duelos', aVous: 'A outra pessoa começou a escolher entre os nomes em comum. Sua vez!',
    duelsFaits: 'Seus duelos estão feitos. O resultado aparece quando a outra pessoa terminar os dela.',
    dejaCourt: 'Cinco nomes ou menos: esta já é a lista final, a não ser que vocês procurem outros.', plusTard: 'Mais tarde',
    analyse: 'Comparando seus gostos', ensemble: 'Vocês dois gostam de um nome:', ecarts: 'Onde vocês diferem:', vous: 'Você', autre: 'A outra pessoa',
    moins: mot => `não necessariamente ${mot}`,
    sesAutres: 'Outros favoritos da outra pessoa', sesAutresTexte: 'Você não escolheu estes. Toque em um nome para mudar de ideia.',
    veto: n => `Vetar este nome (restam ${n})`, mesVetos: (n, max) => `Meus vetos (${n} de ${max})`, leverVeto: 'Retirar meu veto', sesVetos: 'Vetos da outra pessoa',
    avancePaquet: (n, total) => `Nome ${n} de ${total}`, aimeParAutre: 'Favorito da outra pessoa', pourVousDeux: 'Para vocês dois',
  },

  // Bilan à copier
  resume: {
    titre: 'O jogo dos nomes, resumo', recherche: 'Busca', f: 'menina', m: 'menino', a: 'tanto faz', anglais: 'inglês', allemand: 'alemão',
    enTete: 'Já em mente', favoris: 'Favoritos', listes: 'Listas vistas', finalistes: 'Finalistas', reactions: 'Reações', reponses: 'Respostas',
    aucun: 'nenhum', separateur: ': ',
  },
  reactions: { o: 'gosto', p: 'quase', n: 'não', son: 'quase (o som)', sty: 'quase (o estilo)', fre: 'quase (comum demais)', lon: 'quase (o tamanho)', epe: 'quase (a grafia)', con: 'quase (alguém conhecido)' },
  journal: { ou: 'ou', lesDeux: 'os dois', aucun: 'nenhum', oui: 'sim', non: 'não' },

  nuances: { son: 'O som', sty: 'O estilo', fre: 'Comum demais', lon: ['Curto demais', 'Longo demais'], epe: 'A grafia', con: 'Conhecemos alguém' },

  lieux: {
    'en Suisse': 'na Suíça', 'en Suisse romande': 'na Suíça francófona', 'au Canada': 'no Canadá', 'au Québec': 'no Quebec',
    'aux États-Unis': 'nos Estados Unidos', 'en Angleterre': 'na Inglaterra', 'en Écosse': 'na Escócia', 'en Irlande': 'na Irlanda',
    'en Autriche': 'na Áustria', 'à Munich': 'em Munique', 'en Pologne': 'na Polônia', 'en Norvège': 'na Noruega', 'en Suède': 'na Suécia',
    'au Chili': 'no Chile', 'en Australie': 'na Austrália', 'en Tchéquie': 'na Tchéquia', 'en Argentine': 'na Argentina', 'en Finlande': 'na Finlândia', 'en Espagne': 'na Espanha',
    'en France': 'na França', 'en Suisse italienne': 'na Suíça italiana', 'au Brésil': 'no Brasil',
  },

  // « voy » et « epe » sont notés à la française : rien à en dire dans une autre langue.
  mots: {
    lon: ['curto', 'longo e sonoro'], dou: ['de som firme', 'de som suave'], voy: [null, null],
    epe: [null, null], ang: [null, 'fácil em inglês'], all: [null, 'fácil em alemão'],
    ret: ['sem ar de antigamente', 'com charme de antigamente'], mar: ['sem a marca dos anos 80 e 90', 'típico da França dos anos 80 e 90'],
    hau: ['fora das modas na França', 'em alta na França'], fre: ['pouco comum hoje', 'muito comum hoje'],
    cla: ['fora dos clássicos', 'clássico'], mod: [null, 'moderno'], boh: ['comportado', 'um toque boêmio'], chi: ['sem frescura', 'chique'],
    dec: ['elegante', 'descontraído'], rom: [null, 'de romance'], nat: [null, 'inspirado na natureza'], ant: [null, 'vindo da Antiguidade'],
    rel: ['sem ligação religiosa marcada', 'ligado a uma tradição religiosa'], esp: ['sereno', 'travesso'], mix: [null, 'unissex'],
    des: [null, 'a redescobrir'],
    F: [null, 'bem francês'], A: [null, 'com ar anglo-saxão'], N: [null, 'com ar nórdico'], M: [null, 'com ar mediterrâneo'],
    C: [null, 'com ar bretão ou celta'], S: [null, 'com ar eslavo'], R: [null, 'com ar árabe'], H: [null, 'com ar hebraico'],
  },

  questions: {
    // rarete
    classe: ['Três crianças da turma têm o mesmo nome.', ['Isso me incomodaria', 'Tanto faz', 'Até me tranquiliza']],
    square: ['No parquinho, você chama e três crianças se viram.', ['Ai', 'A gente daria risada', 'É sinal de que agrada']],
    bol: ['Em uma loja, há uma prateleira de canecas com nomes. O do seu bebê…', ['Não está lá, melhor assim', 'Tanto faz', 'Está lá, que legal']],
    neveu: ['“Igual ao meu sobrinho!”, respondem quando você diz o nome.', ['Que pena', 'E daí?', 'Bom sinal']],
    // autrefois
    aieul: ['Um nome de bisavó ou bisavô é…', ['Encantador', 'Depende', 'Antiquado']],
    album: ['Em um velho álbum de família, um nome esquecido.', ['Vamos resgatar!', 'Vamos ver', 'Está muito bem onde está']],
    carte: ['Um nome assinado no verso de um cartão-postal de 1910.', ['Que charme', 'Por que não', 'Datado demais']],
    brode: ['Um nome bordado em um lenço antigo.', ['Lindo', 'Depende do nome', 'Meio empoeirado']],
    // image
    compliment: ['Você anuncia o nome. Qual reação deixaria você mais feliz?', ['“Que elegante”', '“Nunca ouvi, adorei”', '“Que fofo”', '“Não tem erro”']],
    fairepart: ['Ao receber a notícia do nascimento, seus amigos devem pensar…', ['“Que classe”', '“Que achado”', '“Que gracinha”', '“Um belo clássico”']],
    mot: ['Uma só palavra para descrever o nome?', ['Refinado', 'Inesperado', 'Travesso', 'Atemporal']],
    rentree: ['Primeiro dia de aula, leem o nome em voz alta. A turma pensa…', ['“Impõe respeito”', '“Olha, esse é novidade”', '“Vai ser divertido”', '“Fácil de lembrar”']],
    // airs
    ori: ['Que ar você gostaria de dar ao nome?', ['Francês', 'Anglo-saxão', 'Nórdico', 'Mediterrâneo', 'Celta', 'Eslavo', 'Árabe', 'Hebraico', 'Tanto faz']],
    voyage: ['O nome faz você viajar. Para onde?', ['Paris, Lyon', 'Londres, Nova York', 'Oslo, Berlim', 'Roma, Sevilha', 'Bretanha, Irlanda', 'Praga, Varsóvia', 'Túnis, Beirute', 'Jerusalém', 'Tanto faz']],
    // enfant
    huit: ['Aos 8 anos, você imagina seu filho ou sua filha mais…', ['De tênis e joelho ralado', 'Com um livro na mão', 'Impossível dizer']],
    gouter: ['A festa de aniversário?', ['Cabana e corrida do saco', 'Fantasias e caça ao tesouro', 'Mesa bonita e um bolo enorme']],
    costume: ['No baú de fantasias, o que não pode faltar?', ['O chapéu de pirata', 'A capa e a coroa', 'Um lençol de fantasma, rapidinho']],
    bulletin: ['Que recado da escola faria você sorrir?', ['“Fala e ri bastante”', '“Vive no mundo da lua”', '“Trabalho muito caprichado”']],
    // ambiance
    vac: ['Suas férias ideais?', ['Motorhome e fogueira', 'A mesma casa de sempre, em família', 'Uma cidade grande']],
    maison: ['Sua casa, real ou dos sonhos, é mais…', ['Plantas e móveis garimpados', 'Piso de madeira, molduras e livros', 'Linhas retas e janelões']],
    musique: ['A música do domingo de manhã?', ['Um violão folk', 'Um piano clássico', 'O pop do momento']],
    samedi: ['Um sábado perfeito?', ['Feira de antiguidades e piquenique', 'Museu e casa de chá', 'Show e hambúrguer']],
    // temps
    temps: ['Daqui a cinquenta anos, o nome…', ['Não terá envelhecido nada', 'Vai contar a sua época', 'Vamos ver']],
    photo: ['Daqui a trinta anos, embaixo da foto da turma, o nome…', ['Continuará atual', 'Vai entregar a época, e daí?', 'Não pensamos nisso']],
    vetement: ['E se o nome fosse uma roupa?', ['Um casaco bem cortado', 'Um par de tênis novinho', 'Um suéter de brechó']],
    // avis
    famille: ['A família torce o nariz ao ouvir o nome.', ['A gente não abre mão', 'Isso nos faria hesitar', 'Só vamos contar depois do parto']],
    voisin: ['“Ah… que original”, diz um vizinho.', ['Que bom!', 'Ih, bateu a dúvida', 'A opinião dele pouco importa']],
    cv: ['Um dia, o nome vai estar no topo de um currículo.', ['Precisa funcionar em qualquer lugar', 'Pode surpreender', 'Não pensamos nisso']],
    // mode
    mode: ['Um nome que se ouve cada vez mais…', ['Bom sinal', 'Tanto faz', 'A gente passa']],
    palmares: ['O nome de que você gostava entra na lista dos mais escolhidos do ano.', ['A gente tinha bom faro', 'Tanto faz', 'Vamos procurar outro']],
    serie: ['Uma série de sucesso lança a moda de um nome.', ['Tem tudo para agradar', 'Tanto faz', 'Qualquer um, menos esse']],
    // generation
    ecole: ['Um nome que seus colegas de escola tinham?', ['Eu gosto', 'Por que não', 'De jeito nenhum']],
    tube: ['Um nome que lembra os sucessos dos anos 80 e 90?', ['Aumenta o som', 'Por que não', 'Troca o disco']],
    collegues: ['Um nome que vários colegas de trabalho já têm?', ['Não me incomoda nem um pouco', 'Vamos ver', 'Não, é outra geração']],
    // ecriture
    epeler: ['Ter que soletrar o nome a vida toda…', ['Melhor evitar', 'Paciência', 'É uma marca registrada']],
    gobelet: ['No café, escrevem o nome errado no copo.', ['Preferimos evitar isso', 'Acontece', 'Rende uma boa história']],
    trema: ['Um acento, um y, uma letra muda…', ['O mais simples possível', 'Tanto faz', 'Adoro esses detalhes']],
    // roman
    roman: ['Um nome de personagem de livro?', ['Adoro', 'Por que não', 'É demais']],
    heros: ['Dar o nome de um personagem que você amou?', ['Que boa ideia', 'Por que não', 'Cada um com a sua história']],
    cape: ['Um nome de capa e espada?', ['Com muita pose', 'Por que não', 'Meio teatral']],
    // nature
    nature: ['Uma flor, uma pedra, uma estrela no nome?', ['Sim, que bonito', 'Por que não', 'Não é para nós']],
    balade: ['Um passeio na mata inspira uma ideia de nome.', ['A gente anota', 'Depois conversamos', 'Deixamos para as árvores']],
    fenetre: ['Um nome com cheiro de jardim ou de mar?', ['Dá para respirar', 'Por que não', 'Não faz nosso estilo']],
    // antique
    mytho: ['Ulisses, Aquiles, Dafne: a mitologia…', ['Tem a ver comigo', 'Sem opinião', 'Pesa demais']],
    statue: ['No museu, uma estátua antiga tem um nome bonito.', ['Guardamos a ideia', 'Sem opinião', 'Está bem no pedestal']],
    toge: ['Um nome vindo da Roma ou da Grécia antiga?', ['Com prazer', 'Sem opinião', 'Solene demais']],
    // religion
    rel: ['Um nome com ligação religiosa perceptível?', ['É um ponto a favor', 'Neutro', 'Melhor evitar']],
    textes: ['Um nome da Bíblia ou do Alcorão?', ['É importante para nós', 'Neutro', 'Melhor não']],
    // mixte
    mix: ['Um nome usado tanto por meninas quanto por meninos?', ['Eu gosto', 'Por que não', 'Não']],
    liste: ['Em uma lista, não dá para saber se é menina ou menino.', ['Gosto da ideia', 'Sem problema', 'Prefiro que fique claro']],
    // son
    son: ['Ao ouvido, você prefere…', ['Suave e redondo, como {Emília|Gabriel}', 'Firme e marcante, como {Astrid|Victor}', 'Tanto faz']],
    instrument: ['E se o nome fosse um instrumento?', ['Uma flauta, com doçura', 'Um tambor, bem marcado', 'A banda inteira']],
    berceuse: ['Dito baixinho, à noite, o nome…', ['Deve derreter, como {Luna|Milo}', 'Pode estalar, como {Ingrid|Hector}', 'Tanto faz']],
    // finale
    fin: ['Em voz alta, ele termina mais…', ['Em vogal, como {Alma|Hugo}', 'Em consoante, como {Beatriz|Oscar}', 'Tanto faz']],
    echo: ['Você grita o nome na montanha. O eco…', ['Prolonga a vogal, como {Emma|Romeo}', 'Para de repente, como {Ester|Victor}', 'Tanto faz']],
    // longueur
    parc: ['No parque, você chama de longe.', ['Um nome curto, como {Mia|Max}', 'Tanto faz', 'Um nome longo, como {Valentina|Francisco}']],
    gateau: ['É preciso escrever o nome no bolo.', ['Quatro letras, rapidinho', 'Tanto faz', 'A gente compra um bolo grande']],
    diminutif: ['Um nome longo e um apelido para o dia a dia?', ['Gosto da ideia', 'Tanto faz', 'Melhor já escolher um curto']],
  },

  accueil: {
    titrePage: 'O jogo dos nomes',
    description: 'Responda a 15 perguntas e descubra, um a um, nomes escolhidos de acordo com o seu gosto.',
    langue: 'Idioma',
    titre: 'O nome em que você não tinha pensado',
    intro: '15 perguntas sobre o seu gosto e, depois, nomes para descobrir um a um.',
    aDeux: 'A dois', seulOuDeux: 'Por conta própria ou a dois, cada um no seu celular.',
    reprendre: 'Continuar minha partida', recommencer: 'Começar uma nova partida',
    cherche: 'Você procura um nome', fille: 'de menina', garcon: 'de menino', lesDeux: 'os dois',
    preciser: 'Detalhar a busca', preciserDetail: 'sobrenome, irmãos, idiomas',
    famille: 'Sobrenome', familleAide: 'Para evitar combinações infelizes. Ele fica no seu navegador.',
    fratrie: 'Nomes dos irmãos e irmãs', fratrieAide: 'Para manter o mesmo estilo. Eles ficam no seu navegador.',
    enTete: 'Nomes que você já tem em mente', enTeteAide: 'Eles orientam o jogo e não serão sugeridos de novo.',
    eviter: 'Nomes a evitar',
    prononcer: 'Também deve ser fácil de pronunciar', anglais: 'em inglês', allemand: 'em alemão',
    chargement: 'Carregando…',
    enregistrement: 'Suas respostas e reações são salvas de forma anônima, para melhorar as sugestões.',
    erreur: 'Não foi possível carregar os nomes. Verifique sua conexão e recarregue a página.',
    sources: 'De onde vêm os números',
    sourcesTexte: 'Nascimentos na França: INSEE, arquivo de nomes, edição 2025. Suíça: Escritório Federal de Estatística, STATPOP 2025. Canadá: adaptado de Statistics Canada, tabela 17-10-0147-01, 2026; isso não constitui um endosso deste produto pela Statistics Canada. Quebec: Retraite Québec, Banque de prénoms, licença CC BY 4.0, dados agrupados. Outros países, dados agrupados por grafia: Estados Unidos, Social Security Administration (CC0); Reino Unido, ONS, National Records of Scotland e NISRA (Open Government Licence 3.0); Irlanda, CSO; Áustria, Statistik Austria; Argentina, RENAPER, sexo deduzido; Tchéquia, ČSÚ, dados adaptados; Noruega, SSB; Suécia, SCB; Finlândia, DVV; Espanha, INE (CC BY 4.0); Austrália, NSW Registry of Births, Deaths and Marriages e Government of South Australia (CC BY 3.0 AU); Munique, Landeshauptstadt München (dl-de/by-2-0); Polônia, registro PESEL (CC0); Chile, Registro Civil, pacote guaguas (CC0). Brasil, IBGE, Censo 2022.',
    sourcesLien: 'Links e licenças (em francês)',
    sourcesFin: 'A origem e o significado dos nomes são resumidos e traduzidos do Wiktionary (CC BY-SA 4.0). O estilo e o som de cada nome são estimativas.',
    retour: 'Voltar', favoris: 'Meus favoritos',
  },
};
