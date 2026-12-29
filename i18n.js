/* Traduction : l'interface est écrite en français, ce fichier la traduit à l'affichage.
   Une ligne = français|anglais|espagnol|portugais|allemand|italien */
const I18N = (() => {
  const ORDER = ['en', 'es', 'pt', 'de', 'it'];
  const LANGS = { fr: 'Français', en: 'English', es: 'Español', pt: 'Português', de: 'Deutsch', it: 'Italiano' };
  const RAW = `
Accueil|Home|Inicio|Início|Start|Home
Pour toi|For you|Para ti|Para ti|Für dich|Per te
Ma liste|My list|Mi lista|Lista|Merkliste|La mia lista
Top applis|Top apps|Top apps|Top apps|Top-Apps|Top app
Réglages|Settings|Ajustes|Definições|Optionen|Opzioni
Tout|All|Todo|Tudo|Alle|Tutto
Films|Movies|Películas|Filmes|Filme|Film
Séries|Series|Series|Séries|Serien|Serie
Film|Movie|Película|Filme|Film|Film
Série|Series|Serie|Série|Serie|Serie
Cherche un film, une série, un anime…|Search a movie, series or anime…|Busca una película, serie o anime…|Procura um filme, série ou anime…|Film, Serie oder Anime suchen…|Cerca un film, una serie, un anime…
Rechercher|Search|Buscar|Procurar|Suchen|Cerca
Retour|Back|Atrás|Voltar|Zurück|Indietro
Retour (Alt + flèche gauche)|Back (Alt + left arrow)|Atrás (Alt + flecha izquierda)|Voltar (Alt + seta esquerda)|Zurück (Alt + Pfeil links)|Indietro (Alt + freccia sinistra)
Impossible d'enregistrer tes données|Couldn't save your data|No se han podido guardar tus datos|Não foi possível guardar os teus dados|Deine Daten konnten nicht gespeichert werden|Impossibile salvare i tuoi dati
Ta clé TMDB n'est pas acceptée. Vérifie-la dans les réglages.|Your TMDB key isn't accepted. Check it in Settings.|Tu clave de TMDB no es válida. Revísala en Ajustes.|A tua chave TMDB não é aceite. Verifica-a nas Definições.|Dein TMDB-Schlüssel wird nicht akzeptiert. Prüf ihn in den Optionen.|La tua chiave TMDB non è accettata. Controllala nelle Opzioni.
Pas de réponse d'Internet. Vérifie ta connexion et réessaie.|No response from the internet. Check your connection and try again.|No hay respuesta de Internet. Revisa tu conexión e inténtalo de nuevo.|Sem resposta da Internet. Verifica a ligação e tenta de novo.|Keine Antwort aus dem Internet. Prüf deine Verbindung und versuch es noch mal.|Nessuna risposta da Internet. Controlla la connessione e riprova.
Le catalogue n'a pas répondu. Réessaie dans un instant.|The catalog didn't respond. Try again in a moment.|El catálogo no ha respondido. Inténtalo de nuevo en un momento.|O catálogo não respondeu. Tenta de novo daqui a pouco.|Der Katalog hat nicht geantwortet. Versuch es gleich noch mal.|Il catalogo non ha risposto. Riprova tra un attimo.
Gratuit|Free|Gratis|Grátis|Gratis|Gratis
Payant|Paid|De pago|Pago|Kostenpflichtig|A pagamento
Abonnement|Subscription|Suscripción|Subscrição|Abo|Abbonamento
gratuit|free|gratis|grátis|gratis|gratis
payant|paid|de pago|pago|kostenpflichtig|a pagamento
sans abonnement|no subscription|sin suscripción|sem subscrição|ohne Abo|senza abbonamento
avec pubs|with ads|con anuncios|com anúncios|mit Werbung|con pubblicità
abonnement|subscription|suscripción|subscrição|Abo|abbonamento
location ou achat|rent or buy|alquiler o compra|aluguer ou compra|leihen oder kaufen|noleggio o acquisto
location|rent|alquiler|aluguer|leihen|noleggio
achat|buy|compra|compra|kaufen|acquisto
Pas en streaming|Not streaming|No está en streaming|Não está em streaming|Nicht im Streaming|Non in streaming
Ta note|Your rating|Tu nota|A tua nota|Deine Bewertung|Il tuo voto
Vu ✓|Seen ✓|Vista ✓|Visto ✓|Gesehen ✓|Visto ✓
Déjà vu ?|Seen it?|¿Ya vista?|Já viste?|Schon gesehen?|Già visto?
Déjà vu|Seen it|Ya vista|Já vi|Schon gesehen|Già visto
Déjà vu ✓|Seen ✓|Ya vista ✓|Já vi ✓|Schon gesehen ✓|Già visto ✓
Dans ma liste ✓|In my list ✓|En mi lista ✓|Na minha lista ✓|In meiner Liste ✓|Nella mia lista ✓
J'adore|Love it|Me encanta|Adoro|Finde ich super|Lo adoro
J'adore ✓|Love it ✓|Me encanta ✓|Adoro ✓|Finde ich super ✓|Lo adoro ✓
Action|Action|Acción|Ação|Action|Azione
Animation|Animation|Animación|Animação|Animation|Animazione
Aventure|Adventure|Aventura|Aventura|Abenteuer|Avventura
Comédie|Comedy|Comedia|Comédia|Komödie|Commedia
Crime|Crime|Crimen|Crime|Krimi|Crime
Documentaire|Documentary|Documental|Documentário|Doku|Documentario
Drame|Drama|Drama|Drama|Drama|Dramma
Famille|Family|Familia|Família|Familie|Famiglia
Fantastique|Fantasy|Fantasía|Fantasia|Fantasy|Fantasy
Guerre|War|Guerra|Guerra|Krieg|Guerra
Histoire|History|Historia|História|Geschichte|Storia
Horreur|Horror|Terror|Terror|Horror|Horror
Musique|Music|Música|Música|Musik|Musica
Mystère|Mystery|Misterio|Mistério|Mystery|Mistero
Romance|Romance|Romance|Romance|Romantik|Romantico
Science-fiction|Sci-fi|Ciencia ficción|Ficção científica|Science-Fiction|Fantascienza
Thriller|Thriller|Suspense|Thriller|Thriller|Thriller
Western|Western|Wéstern|Western|Western|Western
Dans mes applis|In my apps|En mis apps|Nas minhas apps|In meinen Apps|Nelle mie app
À louer ou acheter|To rent or buy|Para alquilar o comprar|Para alugar ou comprar|Zum Leihen oder Kaufen|Da noleggiare o comprare
Depuis 2020|Since 2020|Desde 2020|Desde 2020|Seit 2020|Dal 2020
Années 2010|2010s|Años 2010|Anos 2010|2010er|Anni 2010
Années 2000|2000s|Años 2000|Anos 2000|2000er|Anni 2000
Avant 2000|Before 2000|Antes de 2000|Antes de 2000|Vor 2000|Prima del 2000
Moins d'1 h 30|Under 1h30|Menos de 1 h 30|Menos de 1h30|Unter 1:30 Std.|Meno di 1 h 30
1 h 30 à 2 h|1h30 to 2h|De 1 h 30 a 2 h|De 1h30 a 2h|1:30 bis 2 Std.|Da 1 h 30 a 2 h
Plus de 2 h|Over 2h|Más de 2 h|Mais de 2h|Über 2 Std.|Più di 2 h
Bien notés (7+)|Well rated (7+)|Bien valoradas (7+)|Bem avaliados (7+)|Gut bewertet (7+)|Ben votati (7+)
Animes japonais|Japanese anime|Anime japonés|Anime japonês|Japanische Anime|Anime giapponesi
Pas encore vus|Not seen yet|Aún no vistas|Ainda não vistos|Noch nicht gesehen|Non ancora visti
Filtres|Filters|Filtros|Filtros|Filter|Filtri
Tout effacer|Clear all|Borrar todo|Limpar tudo|Alles löschen|Cancella tutto
Prix|Price|Precio|Preço|Preis|Prezzo
Mes applis|My apps|Mis apps|As minhas apps|Meine Apps|Le mie app
Genres|Genres|Géneros|Géneros|Genres|Generi
Époque|Era|Época|Época|Zeitraum|Epoca
Durée des films|Movie length|Duración de las películas|Duração dos filmes|Filmlänge|Durata dei film
En plus|More|Más|Mais|Mehr|Altro
Populaires|Popular|Populares|Populares|Beliebt|Popolari
Mieux notés|Top rated|Mejor valoradas|Mais bem avaliados|Bestbewertet|Più votati
Plus récents|Newest|Más recientes|Mais recentes|Neueste|Più recenti
Me marrer|A good laugh|Reírme|Rir|Lachen|Ridere
De l'action|Action|Acción|Ação|Action|Azione
Flipper|To get scared|Pasar miedo|Apanhar um susto|Gruseln|Spaventarmi
Me retourner le cerveau|A mind-bender|Que me vuele la cabeza|Dar a volta à cabeça|Etwas zum Grübeln|Rompermi la testa
Un anime|An anime|Un anime|Um anime|Einen Anime|Un anime
Une histoire vraie|A true story|Una historia real|Uma história verídica|Eine wahre Geschichte|Una storia vera
Surprends-moi|Surprise me|Sorpréndeme|Surpreende-me|Überrasch mich|Sorprendimi
Sortis récemment|Recently released|Estrenos recientes|Estreias recentes|Neu erschienen|Usciti di recente
Avec tes filtres|With your filters|Con tus filtros|Com os teus filtros|Mit deinen Filtern|Con i tuoi filtri
Tous les films et séries|All movies and series|Todas las películas y series|Todos os filmes e séries|Alle Filme und Serien|Tutti i film e le serie
Tous les films|All movies|Todas las películas|Todos os filmes|Alle Filme|Tutti i film
Tous les séries|All series|Todas las series|Todas as séries|Alle Serien|Tutte le serie
Toutes les séries|All series|Todas las series|Todas as séries|Alle Serien|Tutte le serie
Plus d'infos|More info|Más información|Mais informações|Mehr Infos|Più info
Le catalogue s'arrête là pour cette liste. Ajoute un filtre ou utilise la recherche pour trouver le reste.|The catalog stops here for this list. Add a filter or use search to find the rest.|El catálogo termina aquí para esta lista. Añade un filtro o usa la búsqueda para encontrar el resto.|O catálogo acaba aqui para esta lista. Adiciona um filtro ou usa a pesquisa para encontrar o resto.|Für diese Liste endet der Katalog hier. Setz einen Filter oder nutz die Suche für den Rest.|Il catalogo finisce qui per questa lista. Aggiungi un filtro o usa la ricerca per trovare il resto.
T'as tout vu !|That's everything!|¡Eso es todo!|É tudo!|Das war alles!|È tutto!
Rien avec ces filtres|Nothing with these filters|Nada con estos filtros|Nada com estes filtros|Nichts mit diesen Filtern|Niente con questi filtri
Enlèves-en un ou deux pour élargir.|Remove one or two to see more.|Quita uno o dos para ver más.|Tira um ou dois para veres mais.|Nimm einen oder zwei weg, um mehr zu sehen.|Togline uno o due per vedere di più.
Réessayer|Try again|Reintentar|Tentar de novo|Noch mal versuchen|Riprova
Ce soir, t'as envie de quoi ?|What are you in the mood for tonight?|¿Qué te apetece esta noche?|O que te apetece esta noite?|Worauf hast du heute Abend Lust?|Di cosa hai voglia stasera?
Plus rien dans cette ambiance|Nothing left in this mood|No queda nada en este ambiente|Já não há nada neste ambiente|Nichts mehr in dieser Stimmung|Non c'è più niente per questo umore
Essaie une autre envie, ou passe des films aux séries en haut à droite.|Try another mood, or switch between movies and series at the top right.|Prueba otro ambiente o cambia entre películas y series arriba a la derecha.|Experimenta outro ambiente ou troca entre filmes e séries no canto superior direito.|Probier eine andere Stimmung oder wechsle oben rechts zwischen Filmen und Serien.|Prova un altro umore o passa dai film alle serie in alto a destra.
Un autre|Another one|Otra|Outro|Etwas anderes|Un altro
Pas pour moi|Not for me|No es para mí|Não é para mim|Nichts für mich|Non fa per me
Dis-moi ce que t’aimes|Tell me what you like|Dime qué te gusta|Diz-me do que gostas|Sag mir, was du magst|Dimmi cosa ti piace
Ouvre quelques films que t'as déjà vus et clique sur « J'adore ». Je te sortirai des trucs du même genre, dispos sur tes plateformes.|Open a few movies you've seen and click “Love it”. I'll find similar ones available on your apps.|Abre algunas películas que hayas visto y pulsa «Me encanta». Te buscaré otras parecidas en tus apps.|Abre alguns filmes que já viste e clica em «Adoro». Vou procurar outros parecidos nas tuas apps.|Öffne ein paar Filme, die du schon gesehen hast, und klick auf „Finde ich super“. Ich suche dir Ähnliches in deinen Apps.|Apri qualche film che hai già visto e clicca su «Lo adoro». Ti troverò titoli simili nelle tue app.
Calculé avec tes notes, ce que t'as adoré, vu ou mis dans ta liste.|Based on your ratings and what you loved, watched or added to your list.|Calculado con tus notas y lo que te ha encantado, has visto o tienes en tu lista.|Calculado com as tuas notas e com o que adoraste, viste ou puseste na lista.|Berechnet aus deinen Bewertungen und dem, was du super fandest, gesehen oder gemerkt hast.|Calcolato con i tuoi voti e ciò che hai adorato, visto o messo in lista.
Rien sur tes plateformes|Nothing on your apps|Nada en tus apps|Nada nas tuas apps|Nichts in deinen Apps|Niente nelle tue app
J'ai trouvé des idées mais aucune n'est dispo chez toi. Ajoute d'autres titres que t'aimes pour élargir.|I found ideas, but none are on your apps. Add more titles you like to widen the search.|He encontrado ideas, pero ninguna está en tus apps. Añade más títulos que te gusten.|Encontrei ideias, mas nenhuma está nas tuas apps. Adiciona mais títulos de que gostes.|Ich habe Ideen gefunden, aber keine läuft in deinen Apps. Füg mehr Titel hinzu, die du magst.|Ho trovato delle idee, ma nessuna è nelle tue app. Aggiungi altri titoli che ti piacciono.
À regarder|To watch|Por ver|Para ver|Noch zu sehen|Da vedere
Derniers ajoutés|Last added|Últimas añadidas|Últimos adicionados|Zuletzt hinzugefügt|Ultimi aggiunti
Mes mieux notés|My top rated|Mis mejor valoradas|Os meus preferidos|Meine Bestbewerteten|I miei più votati
Déjà vus|Already seen|Ya vistas|Já vistos|Schon gesehen|Già visti
Ta liste est vide|Your list is empty|Tu lista está vacía|A tua lista está vazia|Deine Liste ist leer|La tua lista è vuota
Ouvre un film ou une série et clique sur « Ma liste » pour le garder ici.|Open a movie or series and click “My list” to keep it here.|Abre una película o serie y pulsa «Mi lista» para guardarla aquí.|Abre um filme ou série e clica em «Lista» para o guardares aqui.|Öffne einen Film oder eine Serie und klick auf „Merkliste“, um ihn hier zu speichern.|Apri un film o una serie e clicca su «La mia lista» per tenerlo qui.
Voir le catalogue|See the catalog|Ver el catálogo|Ver o catálogo|Zum Katalog|Vedi il catalogo
Quelle appli vaut le coup ?|Which app is worth it?|¿Qué app merece la pena?|Que app vale a pena?|Welche App lohnt sich?|Quale app vale la pena?
Je compte…|Counting…|Contando…|A contar…|Ich zähle…|Sto contando…
Ajoute des titres à ta liste|Add titles to your list|Añade títulos a tu lista|Adiciona títulos à tua lista|Füg Titel zu deiner Liste hinzu|Aggiungi titoli alla tua lista
Mets les films et séries que tu veux voir dans « Ma liste ». Je te dirai quelle appli en a le plus.|Put the movies and series you want to watch in “My list”. I'll tell you which app has the most.|Pon en «Mi lista» lo que quieras ver. Te diré qué app tiene más títulos.|Põe em «Lista» o que queres ver. Digo-te que app tem mais títulos.|Setz auf die „Merkliste“, was du sehen willst. Ich sag dir, welche App am meisten davon hat.|Metti in «La mia lista» ciò che vuoi vedere. Ti dirò quale app ne ha di più.
Avec tes applis, tu peux regarder|With your apps, you can watch|Con tus apps puedes ver|Com as tuas apps, podes ver|In deinen Apps findest du|Con le tue app puoi vedere
de ta liste.|from your list.|de tu lista.|da tua lista.|aus deiner Liste.|della tua lista.
Celle qui t'apporterait le plus :|The one that would add the most:|La que más te aportaría:|A que mais te daria:|Am meisten bringen würde dir:|Quella che ti darebbe di più:
Aucune autre appli ne t'apporterait un titre de plus.|No other app would add another title.|Ninguna otra app te aportaría más títulos.|Nenhuma outra app te daria mais títulos.|Keine andere App würde dir weitere Titel bringen.|Nessun'altra app ti darebbe titoli in più.
Tu l'as|You have it|La tienes|Já tens|Hast du|Ce l'hai
Rien de plus que tes applis|Nothing your apps don't have|Nada que no tengas ya|Nada que já não tenhas|Nichts, was du nicht schon hast|Niente che tu non abbia già
Calculé avec les titres « À regarder » de Ma liste. Les prix des abonnements ne sont pas pris en compte.|Based on the “To watch” titles in My list. Subscription prices aren't taken into account.|Calculado con los títulos «Por ver» de Mi lista. No tiene en cuenta el precio de las suscripciones.|Calculado com os títulos «Para ver» da tua lista. Os preços das subscrições não contam.|Berechnet aus „Noch zu sehen“ in deiner Merkliste. Abopreise sind nicht berücksichtigt.|Calcolato con i titoli «Da vedere» della tua lista. I prezzi degli abbonamenti non sono considerati.
Vérifie l'orthographe ou essaie le titre original.|Check the spelling or try the original title.|Revisa la ortografía o prueba con el título original.|Verifica a ortografia ou tenta o título original.|Prüf die Schreibweise oder versuch den Originaltitel.|Controlla l'ortografia o prova il titolo originale.
En couleur : dans tes applis. En gris : ailleurs, avec l'étiquette de l'appli où c'est dispo.|In color: on your apps. In gray: elsewhere, with a label for the app that has it.|En color: en tus apps. En gris: en otra parte, con la etiqueta de la app que lo tiene.|A cores: nas tuas apps. A cinzento: noutro lado, com a etiqueta da app que o tem.|Farbig: in deinen Apps. Grau: woanders, mit dem Label der passenden App.|A colori: nelle tue app. In grigio: altrove, con l'etichetta dell'app che ce l'ha.
Bande-annonce|Trailer|Tráiler|Trailer|Trailer|Trailer
Clique sur une étoile|Click a star|Pulsa una estrella|Clica numa estrela|Klick auf einen Stern|Clicca su una stella
Où le regarder|Where to watch|Dónde verla|Onde ver|Wo es läuft|Dove guardarlo
Pas dans tes applis, mais dispo ici :|Not on your apps, but available here:|No está en tus apps, pero sí aquí:|Não está nas tuas apps, mas está aqui:|Nicht in deinen Apps, aber hier:|Non è nelle tue app, ma lo trovi qui:
Pas compris dans tes abonnements, mais dispo ici :|Not included in your subscriptions, but available here:|No está incluida en tus suscripciones, pero sí aquí:|Não está incluído nas tuas subscrições, mas está aqui:|Nicht in deinen Abos enthalten, aber hier:|Non è compreso nei tuoi abbonamenti, ma lo trovi qui:
Dans les autres pays|In other countries|En otros países|Noutros países|In anderen Ländern|Negli altri paesi
De|By|De|De|Von|Di
Avec|With|Con|Com|Mit|Con
Dans le même genre|More like this|Parecidas|Do mesmo género|Ähnliche Titel|Dello stesso genere
Tes applis|Your apps|Tus apps|As tuas apps|Deine Apps|Le tue app
Coche celles que t'as. Les films et séries dispo dessus seront en couleur, les autres en gris avec l'appli où les trouver.|Tick the ones you have. Movies and series on them show in color, the others in gray with the app that has them.|Marca las que tengas. Lo que esté en ellas saldrá en color y lo demás en gris, con la app donde encontrarlo.|Marca as que tens. O que lá estiver aparece a cores e o resto a cinzento, com a app onde o encontrar.|Hak ab, was du hast. Titel darin sind farbig, die anderen grau mit der passenden App.|Spunta quelle che hai. I titoli disponibili saranno a colori, gli altri in grigio con l'app dove trovarli.
Dans Flow et Pour toi, proposer seulement ce qui est dans mes applis|In Flow and For you, only suggest what's on my apps|En Flow y Para ti, proponer solo lo que esté en mis apps|No Flow e Para ti, sugerir só o que está nas minhas apps|In Flow und Für dich nur Titel aus meinen Apps vorschlagen|In Flow e Per te, proporre solo ciò che è nelle mie app
Ton pays|Your country|Tu país|O teu país|Dein Land|Il tuo paese
Langue|Language|Idioma|Idioma|Sprache|Lingua
Automatique|Automatic|Automático|Automático|Automatisch|Automatico
Trouver une plateforme|Find an app|Buscar una plataforma|Procurar uma plataforma|Plattform suchen|Trova una piattaforma
Chaînes en option chez Amazon, Apple…|Add-on channels on Amazon, Apple…|Canales opcionales de Amazon, Apple…|Canais opcionais na Amazon, Apple…|Zusatzkanäle bei Amazon, Apple…|Canali aggiuntivi su Amazon, Apple…
Applis des autres pays|Apps from other countries|Apps de otros países|Apps de outros países|Apps aus anderen Ländern|App degli altri paesi
Coche-les si tu y as accès. Leurs étiquettes indiqueront le pays. Certaines ne marchent que sur place.|Tick them if you have access. Their labels show the country. Some only work there.|Márcalas si tienes acceso. Sus etiquetas indicarán el país. Algunas solo funcionan allí.|Marca-as se tiveres acesso. As etiquetas indicam o país. Algumas só funcionam lá.|Hak sie ab, wenn du Zugang hast. Ihre Labels zeigen das Land. Manche laufen nur dort.|Spuntale se hai accesso. Le etichette indicano il paese. Alcune funzionano solo lì.
C'est bon, on y va|All set, let's go|Listo, vamos|Está bom, vamos|Passt, los geht's|Fatto, andiamo
Partager MyStream|Share MyStream|Compartir MyStream|Partilhar o MyStream|MyStream teilen|Condividi MyStream
Copie un lien vers le site à envoyer à ta famille ou à tes potes. Chacun coche ses applis et a sa propre liste. Le lien contient la clé TMDB qui ouvre le catalogue : envoie-le seulement à des gens que tu connais.|Copy a link to the site for family and friends. Everyone ticks their own apps and has their own list. The link contains the TMDB key that opens the catalog, so only send it to people you know.|Copia un enlace al sitio para tu familia o tus amigos. Cada uno marca sus apps y tiene su lista. El enlace contiene la clave de TMDB que abre el catálogo: envíalo solo a gente que conozcas.|Copia uma ligação do site para a família ou amigos. Cada um marca as suas apps e tem a sua lista. A ligação contém a chave TMDB que abre o catálogo: envia-a só a pessoas que conheces.|Kopier einen Link zur Seite für Familie oder Freunde. Jeder hakt seine Apps ab und hat seine eigene Liste. Der Link enthält den TMDB-Schlüssel für den Katalog: Schick ihn nur Leuten, die du kennst.|Copia un link al sito per famiglia e amici. Ognuno spunta le sue app e ha la propria lista. Il link contiene la chiave TMDB che apre il catalogo: mandalo solo a persone che conosci.
Copier le lien|Copy link|Copiar enlace|Copiar ligação|Link kopieren|Copia link
Couleur|Color|Color|Cor|Farbe|Colore
Clé TMDB|TMDB key|Clave de TMDB|Chave TMDB|TMDB-Schlüssel|Chiave TMDB
Elle est enregistrée dans ce navigateur.|It's saved in this browser.|Está guardada en este navegador.|Está guardada neste navegador.|Er ist in diesem Browser gespeichert.|È salvata in questo browser.
Elle est enregistrée et chiffrée sur ton PC.|It's saved and encrypted on your PC.|Está guardada y cifrada en tu PC.|Está guardada e encriptada no teu PC.|Er ist verschlüsselt auf deinem PC gespeichert.|È salvata e cifrata sul tuo PC.
Changer de clé|Change key|Cambiar la clave|Mudar de chave|Schlüssel ändern|Cambia chiave
Coche au moins une plateforme|Tick at least one app|Marca al menos una plataforma|Marca pelo menos uma plataforma|Hak mindestens eine Plattform ab|Spunta almeno una piattaforma
Lien copié, tu peux le coller où tu veux|Link copied, paste it anywhere|Enlace copiado, pégalo donde quieras|Ligação copiada, cola-a onde quiseres|Link kopiert, füg ihn ein, wo du willst|Link copiato, incollalo dove vuoi
Impossible de copier le lien|Couldn't copy the link|No se ha podido copiar el enlace|Não foi possível copiar a ligação|Der Link konnte nicht kopiert werden|Impossibile copiare il link
Il manque juste une clé|Just one key missing|Solo falta una clave|Só falta uma chave|Es fehlt nur ein Schlüssel|Manca solo una chiave
Si on t'a envoyé MyStream, rouvre le lien complet du message : la clé est dedans.|If someone sent you MyStream, reopen the full link from the message: the key is in it.|Si te han enviado MyStream, vuelve a abrir el enlace completo del mensaje: la clave está dentro.|Se te enviaram o MyStream, reabre a ligação completa da mensagem: a chave está lá.|Wenn dir jemand MyStream geschickt hat, öffne noch mal den ganzen Link aus der Nachricht: Der Schlüssel steckt drin.|Se ti hanno mandato MyStream, riapri il link completo del messaggio: la chiave è lì dentro.
C'est elle qui donne accès au catalogue des films et séries. Elle est gratuite et tu ne la fais qu'une fois.|It gives access to the movie and series catalog. It's free and you only do this once.|Da acceso al catálogo de películas y series. Es gratis y solo se hace una vez.|Dá acesso ao catálogo de filmes e séries. É grátis e só a fazes uma vez.|Er öffnet den Katalog mit Filmen und Serien. Er ist kostenlos, und du brauchst das nur einmal zu machen.|Dà accesso al catalogo di film e serie. È gratuita e la fai una volta sola.
Ouvre TMDB et crée un compte, ou connecte-toi.|Open TMDB and create an account, or sign in.|Abre TMDB y crea una cuenta o inicia sesión.|Abre o TMDB e cria uma conta, ou inicia sessão.|Öffne TMDB und erstell ein Konto oder melde dich an.|Apri TMDB e crea un account, oppure accedi.
Va dans les paramètres du compte, puis « API », et demande une clé pour un usage personnel.|Go to your account settings, then “API”, and request a key for personal use.|Ve a los ajustes de la cuenta, luego «API», y pide una clave para uso personal.|Vai às definições da conta, depois «API», e pede uma chave para uso pessoal.|Geh in die Kontoeinstellungen, dann „API“, und beantrage einen Schlüssel für den persönlichen Gebrauch.|Vai nelle impostazioni dell'account, poi «API», e richiedi una chiave per uso personale.
Copie la « Clé d'API » et colle-la ici.|Copy the “API Key” and paste it here.|Copia la «Clave de API» y pégala aquí.|Copia a «Chave da API» e cola-a aqui.|Kopier den „API-Schlüssel“ und füg ihn hier ein.|Copia la «Chiave API» e incollala qui.
Ouvrir TMDB|Open TMDB|Abrir TMDB|Abrir o TMDB|TMDB öffnen|Apri TMDB
Colle ta clé ici|Paste your key here|Pega tu clave aquí|Cola a tua chave aqui|Schlüssel hier einfügen|Incolla qui la chiave
Valider|Confirm|Validar|Validar|Bestätigen|Conferma
TMDB n'accepte pas cette clé. Recopie-la en entier et réessaie.|TMDB doesn't accept this key. Copy all of it and try again.|TMDB no acepta esta clave. Cópiala entera e inténtalo de nuevo.|O TMDB não aceita esta chave. Copia-a toda e tenta de novo.|TMDB akzeptiert diesen Schlüssel nicht. Kopier ihn ganz und versuch es noch mal.|TMDB non accetta questa chiave. Ricopiala per intero e riprova.
Oups, ça a coincé|Oops, something went wrong|Vaya, algo ha fallado|Ups, algo correu mal|Ups, da hat was geklemmt|Ops, qualcosa è andato storto
Noté, on passe au suivant|Got it, on to the next one|Anotado, vamos a la siguiente|Anotado, passamos ao seguinte|Notiert, weiter geht's|Segnato, passiamo al prossimo
Au hasard|Random|Al azar|Ao acaso|Zufall|A caso
Un autre au hasard|Another random one|Otra al azar|Outro ao acaso|Noch ein Zufallstitel|Un altro a caso
Apparence|Appearance|Aspecto|Aspeto|Aussehen|Aspetto
Sombre|Dark|Oscuro|Escuro|Dunkel|Scuro
Clair|Light|Claro|Claro|Hell|Chiaro
Comme l'appareil|Same as device|Como el dispositivo|Igual ao dispositivo|Wie das Gerät|Come il dispositivo
Passer en mode sombre|Switch to dark mode|Pasar a modo oscuro|Mudar para modo escuro|Dunklen Modus einschalten|Passa alla modalità scura
Passer en mode clair|Switch to light mode|Pasar a modo claro|Mudar para modo claro|Hellen Modus einschalten|Passa alla modalità chiara
Compte (facultatif)|Account (optional)|Cuenta (opcional)|Conta (opcional)|Konto (optional)|Account (facoltativo)
Pour retrouver ta liste, tes notes et tes applis sur tous tes appareils. Sans compte, tout reste sur cet appareil.|Get your list, ratings and apps on all your devices. Without an account, everything stays on this device.|Para tener tu lista, tus notas y tus apps en todos tus dispositivos. Sin cuenta, todo se queda en este dispositivo.|Para teres a tua lista, notas e apps em todos os dispositivos. Sem conta, tudo fica neste dispositivo.|Damit hast du deine Liste, Bewertungen und Apps auf allen Geräten. Ohne Konto bleibt alles auf diesem Gerät.|Per ritrovare lista, voti e app su tutti i tuoi dispositivi. Senza account, tutto resta su questo dispositivo.
Mot de passe|Password|Contraseña|Palavra-passe|Passwort|Password
Mot de passe (8 caractères minimum)|Password (at least 8 characters)|Contraseña (mínimo 8 caracteres)|Palavra-passe (mínimo 8 caracteres)|Passwort (mindestens 8 Zeichen)|Password (almeno 8 caratteri)
Afficher le mot de passe|Show password|Mostrar la contraseña|Mostrar a palavra-passe|Passwort anzeigen|Mostra password
Se connecter|Sign in|Iniciar sesión|Iniciar sessão|Anmelden|Accedi
Créer un compte|Create account|Crear cuenta|Criar conta|Konto erstellen|Crea account
Connecté :|Signed in:|Sesión iniciada:|Sessão iniciada:|Angemeldet:|Connesso:
Se déconnecter|Sign out|Cerrar sesión|Terminar sessão|Abmelden|Esci
Supprimer le compte|Delete account|Eliminar la cuenta|Eliminar a conta|Konto löschen|Elimina account
Confirmer la suppression|Confirm deletion|Confirmar eliminación|Confirmar eliminação|Löschen bestätigen|Conferma eliminazione
Synchronisé|Synced|Sincronizado|Sincronizado|Synchronisiert|Sincronizzato
Synchronisation…|Syncing…|Sincronizando…|A sincronizar…|Wird synchronisiert…|Sincronizzazione…
Pas synchronisé : nouvel essai dès que possible|Not synced: will retry soon|Sin sincronizar: se reintentará pronto|Não sincronizado: nova tentativa em breve|Nicht synchronisiert: neuer Versuch folgt|Non sincronizzato: riprovo appena possibile
Ta liste est trop grosse pour être synchronisée.|Your list is too big to sync.|Tu lista es demasiado grande para sincronizarla.|A tua lista é demasiado grande para sincronizar.|Deine Liste ist zu groß zum Synchronisieren.|La tua lista è troppo grande da sincronizzare.
Le compte ne répond pas. Vérifie ta connexion et réessaie.|The account isn't responding. Check your connection and try again.|La cuenta no responde. Revisa tu conexión e inténtalo de nuevo.|A conta não responde. Verifica a ligação e tenta de novo.|Das Konto antwortet nicht. Prüf deine Verbindung und versuch es noch mal.|L'account non risponde. Controlla la connessione e riprova.
Il faut au moins 8 caractères dans le mot de passe.|The password needs at least 8 characters.|La contraseña necesita al menos 8 caracteres.|A palavra-passe precisa de pelo menos 8 caracteres.|Das Passwort braucht mindestens 8 Zeichen.|La password deve avere almeno 8 caratteri.
Déconnecté. Ta liste reste sur cet appareil.|Signed out. Your list stays on this device.|Sesión cerrada. Tu lista se queda en este dispositivo.|Sessão terminada. A tua lista fica neste dispositivo.|Abgemeldet. Deine Liste bleibt auf diesem Gerät.|Disconnesso. La tua lista resta su questo dispositivo.
Compte supprimé. Ta liste reste sur cet appareil.|Account deleted. Your list stays on this device.|Cuenta eliminada. Tu lista se queda en este dispositivo.|Conta eliminada. A tua lista fica neste dispositivo.|Konto gelöscht. Deine Liste bleibt auf diesem Gerät.|Account eliminato. La tua lista resta su questo dispositivo.
E-mail|Email|Correo electrónico|E-mail|E-Mail|E-mail
Mot de passe oublié ?|Forgot password?|¿Olvidaste la contraseña?|Esqueceste a palavra-passe?|Passwort vergessen?|Password dimenticata?
Changer de mot de passe|Change password|Cambiar la contraseña|Mudar a palavra-passe|Passwort ändern|Cambia password
Ton e-mail sert seulement à te connecter et à récupérer ton mot de passe. La personne qui gère MyStream peut techniquement voir ton adresse et ta liste. N'utilise pas le mot de passe d'un autre site.|Your email is only used to sign in and recover your password. The person who runs MyStream can technically see your address and list. Don't reuse a password from another site.|Tu correo solo sirve para iniciar sesión y recuperar la contraseña. Quien gestiona MyStream puede técnicamente ver tu dirección y tu lista. No uses la contraseña de otro sitio.|O teu e-mail só serve para iniciar sessão e recuperar a palavra-passe. Quem gere o MyStream pode tecnicamente ver o teu endereço e a tua lista. Não uses a palavra-passe de outro site.|Deine E-Mail dient nur zum Anmelden und Zurücksetzen des Passworts. Wer MyStream betreibt, kann deine Adresse und deine Liste technisch sehen. Nimm kein Passwort von einer anderen Seite.|La tua e-mail serve solo per accedere e recuperare la password. Chi gestisce MyStream può tecnicamente vedere il tuo indirizzo e la tua lista. Non usare la password di un altro sito.
Si un compte existe avec cette adresse, un e-mail vient de partir. Regarde aussi dans les indésirables.|If an account exists for this address, an email is on its way. Check your spam folder too.|Si existe una cuenta con esta dirección, acabamos de enviar un correo. Mira también en spam.|Se existir uma conta com este endereço, acabámos de enviar um e-mail. Vê também no spam.|Falls es ein Konto mit dieser Adresse gibt, ist eine E-Mail unterwegs. Schau auch im Spam nach.|Se esiste un account con questo indirizzo, è appena partita un'e-mail. Controlla anche lo spam.
Un e-mail pour changer ton mot de passe vient de partir. Regarde aussi dans les indésirables.|An email to change your password is on its way. Check your spam folder too.|Acabamos de enviarte un correo para cambiar la contraseña. Mira también en spam.|Enviámos um e-mail para mudares a palavra-passe. Vê também no spam.|Eine E-Mail zum Ändern des Passworts ist unterwegs. Schau auch im Spam nach.|È appena partita un'e-mail per cambiare la password. Controlla anche lo spam.
Un compte existe déjà avec cet e-mail. Connecte-toi, ou utilise « Mot de passe oublié ? ».|An account already exists for this email. Sign in, or use “Forgot password?”.|Ya existe una cuenta con este correo. Inicia sesión o usa «¿Olvidaste la contraseña?».|Já existe uma conta com este e-mail. Inicia sessão ou usa «Esqueceste a palavra-passe?».|Für diese E-Mail gibt es schon ein Konto. Melde dich an oder nutz „Passwort vergessen?“.|Esiste già un account con questa e-mail. Accedi o usa «Password dimenticata?».
E-mail ou mot de passe incorrect.|Wrong email or password.|Correo o contraseña incorrectos.|E-mail ou palavra-passe incorretos.|E-Mail oder Passwort falsch.|E-mail o password errati.
Cette adresse e-mail n'est pas valide.|This email address isn't valid.|Esta dirección de correo no es válida.|Este endereço de e-mail não é válido.|Diese E-Mail-Adresse ist ungültig.|Questo indirizzo e-mail non è valido.
Trop d'essais. Attends un peu et réessaie.|Too many attempts. Wait a bit and try again.|Demasiados intentos. Espera un poco e inténtalo de nuevo.|Demasiadas tentativas. Espera um pouco e tenta de novo.|Zu viele Versuche. Warte kurz und versuch es noch mal.|Troppi tentativi. Aspetta un po' e riprova.
Ce mot de passe est trop simple.|This password is too simple.|Esta contraseña es demasiado simple.|Esta palavra-passe é demasiado simples.|Dieses Passwort ist zu einfach.|Questa password è troppo semplice.
Par sécurité, déconnecte-toi, reconnecte-toi, puis réessaie.|For security, sign out, sign back in, then try again.|Por seguridad, cierra sesión, vuelve a entrar e inténtalo de nuevo.|Por segurança, termina a sessão, inicia de novo e tenta outra vez.|Melde dich zur Sicherheit ab und wieder an und versuch es dann noch mal.|Per sicurezza, esci, accedi di nuovo e riprova.
Écris ton mot de passe.|Enter your password.|Escribe tu contraseña.|Escreve a tua palavra-passe.|Gib dein Passwort ein.|Scrivi la tua password.
Compte créé. Un e-mail de confirmation t'attend.|Account created. A confirmation email is waiting for you.|Cuenta creada. Te espera un correo de confirmación.|Conta criada. Tens um e-mail de confirmação à espera.|Konto erstellt. Eine Bestätigungsmail wartet auf dich.|Account creato. Ti aspetta un'e-mail di conferma.
C'est bon, tu es connecté|You're signed in|Listo, sesión iniciada|Sessão iniciada|Fertig, du bist angemeldet|Fatto, accesso eseguito
Ton mot de passe a changé ou ta connexion a expiré. Reconnecte-toi pour reprendre la synchronisation.|Your password changed or your session expired. Sign in again to resume syncing.|Tu contraseña cambió o la sesión caducó. Vuelve a entrar para seguir sincronizando.|A tua palavra-passe mudou ou a sessão expirou. Inicia sessão de novo para continuar a sincronizar.|Dein Passwort wurde geändert oder die Sitzung ist abgelaufen. Melde dich neu an, um weiter zu synchronisieren.|La password è cambiata o la sessione è scaduta. Accedi di nuovo per riprendere la sincronizzazione.
Reconnecte-toi dans les réglages pour reprendre la synchronisation.|Sign in again in Settings to resume syncing.|Vuelve a iniciar sesión en Ajustes para seguir sincronizando.|Inicia sessão de novo nas Definições para continuar a sincronizar.|Melde dich in den Optionen neu an, um weiter zu synchronisieren.|Accedi di nuovo nelle Opzioni per riprendere la sincronizzazione.
Les comptes passent par e-mail maintenant, pour pouvoir récupérer un mot de passe oublié. Crée le tien : ta liste est toujours là.|Accounts now use email, so a forgotten password can be recovered. Create yours: your list is still here.|Las cuentas ahora usan correo, para poder recuperar la contraseña. Crea la tuya: tu lista sigue aquí.|As contas agora usam e-mail, para poderes recuperar a palavra-passe. Cria a tua: a tua lista continua aqui.|Konten laufen jetzt über E-Mail, damit sich ein vergessenes Passwort zurücksetzen lässt. Erstell deins: Deine Liste ist noch da.|Gli account ora usano l'e-mail, per poter recuperare la password. Crea il tuo: la tua lista è ancora qui.
Les comptes passent par e-mail maintenant : recrée le tien dans les réglages. Ta liste est toujours là.|Accounts now use email: create yours again in Settings. Your list is still here.|Las cuentas ahora usan correo: vuelve a crear la tuya en Ajustes. Tu lista sigue aquí.|As contas agora usam e-mail: cria a tua de novo nas Definições. A tua lista continua aqui.|Konten laufen jetzt über E-Mail: Erstell deins in den Optionen neu. Deine Liste ist noch da.|Gli account ora usano l'e-mail: ricrea il tuo nelle Opzioni. La tua lista è ancora qui.
Maintenant|Now|Ahora|Agora|Jetzt|Adesso
`;
  // Textes avec une partie qui change. {1}, {2}… : morceaux capturés ; {t1} : morceau traduit à son tour.
  const PAT = [
    [/^(\d+) titres? sur (\d+)$/, '{1} of {2} titles', '{1} de {2} títulos', '{1} de {2} títulos', '{1} von {2} Titeln', '{1} titoli su {2}'],
    [/^([\d\s\u202f\u00a0.,]+) titres?$/, '{1} titles', '{1} títulos', '{1} títulos', '{1} Titel', '{1} titoli'],
    [/^, avec (\d+) titres? de plus\.$/, ', with {1} more.', ', con {1} más.', ', com mais {1}.', ', mit {1} mehr.', ', con {1} in più.'],
    [/^, avec (\d+) titres? de plus, et elle est gratuite\.$/, ", with {1} more, and it's free.", ', con {1} más, y es gratis.', ', com mais {1}, e é grátis.', ', mit {1} mehr, und sie ist gratis.', ', con {1} in più, ed è gratis.'],
    [/^Rien de ta liste en ce moment sur (.+)\.$/, 'Nothing from your list right now on {1}.', 'Ahora mismo no hay nada de tu lista en {1}.', 'De momento não há nada da tua lista em {1}.', 'Aus deiner Liste läuft gerade nichts auf {1}.', 'Al momento niente della tua lista su {1}.'],
    [/^(\d+) titres? sur aucune appli : seulement à louer ou acheter, ou pas dispo\.$/, 'On no app: {1} (rent or buy only, or unavailable).', 'En ninguna app: {1} (solo alquiler o compra, o no disponible).', 'Em nenhuma app: {1} (só aluguer ou compra, ou indisponível).', 'In keiner App: {1} (nur leihen oder kaufen, oder nicht verfügbar).', 'In nessuna app: {1} (solo noleggio o acquisto, o non disponibile).'],
    [/^\+(\d+) titres? que t'as pas ailleurs$/, "+{1} you don't have elsewhere", '+{1} que no tienes en otra', '+{1} que não tens noutra', '+{1}, die du sonst nicht hast', '+{1} che non hai altrove'],
    [/^Rien trouvé pour « (.*) »$/, 'Nothing found for “{1}”', 'Nada encontrado para «{1}»', 'Nada encontrado para «{1}»', 'Nichts gefunden für „{1}“', 'Nessun risultato per «{1}»'],
    [/^Dans les autres pays \((\d+) plateformes?\)$/, 'In other countries (apps: {1})', 'En otros países (plataformas: {1})', 'Noutros países (plataformas: {1})', 'In anderen Ländern (Plattformen: {1})', 'Negli altri paesi (piattaforme: {1})'],
    [/^et (\d+) autres pays$/, 'and {1} more countries', 'y {1} países más', 'e mais {1} países', 'und {1} weitere Länder', 'e altri {1} paesi'],
    [/^Catalogue réglé sur : (.+)$/, 'Catalog set to: {1}', 'Catálogo ajustado a: {1}', 'Catálogo definido para: {1}', 'Katalog eingestellt auf: {1}', 'Catalogo impostato su: {1}'],
    [/^(\d) sur 5$/, '{1} out of 5', '{1} de 5', '{1} em 5', '{1} von 5', '{1} su 5'],
    [/^(\d+) saisons?$/, 'Seasons: {1}', 'Temporadas: {1}', 'Temporadas: {1}', 'Staffeln: {1}', 'Stagioni: {1}'],
    [/^Pas dispo en streaming pour le moment \((.+)\)\.$/, 'Not available to stream right now ({1}).', 'No disponible en streaming por ahora ({1}).', 'Não disponível em streaming de momento ({1}).', 'Zurzeit nicht im Streaming ({1}).', 'Al momento non disponibile in streaming ({1}).'],
    [/^La version (.+) s'installera toute seule quand tu ne te serviras plus de l'appli\.$/, "Version {1} will install itself when you're not using the app.", 'La versión {1} se instalará sola cuando no uses la app.', 'A versão {1} instala-se sozinha quando não estiveres a usar a app.', 'Version {1} installiert sich von selbst, wenn du die App nicht benutzt.', "La versione {1} si installerà da sola quando non userai l'app."],
    [/^MyStream s'est mise à jour \(version (.+)\)$/, 'MyStream updated itself (version {1})', 'MyStream se ha actualizado (versión {1})', 'O MyStream atualizou-se (versão {1})', 'MyStream hat sich aktualisiert (Version {1})', 'MyStream si è aggiornato (versione {1})'],
    [/^Version (\S+)\. Les films, séries et affiches viennent de TMDB.*$/, "Version {1}. Movies, series and posters come from TMDB, availability from JustWatch. This app uses the TMDB API but is not endorsed or certified by TMDB.", 'Versión {1}. Las películas, series y carteles vienen de TMDB, y la disponibilidad de JustWatch. Esta app usa la API de TMDB, pero TMDB no la avala ni la certifica.', 'Versão {1}. Os filmes, séries e cartazes vêm do TMDB e a disponibilidade do JustWatch. Esta app usa a API do TMDB, mas não é apoiada nem certificada pelo TMDB.', 'Version {1}. Filme, Serien und Poster stammen von TMDB, die Verfügbarkeit von JustWatch. Diese App nutzt die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.', "Versione {1}. Film, serie e locandine vengono da TMDB, la disponibilità da JustWatch. Questa app usa l'API di TMDB ma non è approvata né certificata da TMDB."],
    [/^Couleur (#\w+)$/, 'Color {1}', 'Color {1}', 'Cor {1}', 'Farbe {1}', 'Colore {1}'],
    [/^(.+) : (abonnement)$/, '{1}: {t2}', '{1}: {t2}', '{1}: {t2}', '{1}: {t2}', '{1}: {t2}'],
    [/^(.+) : (gratuit|payant), (.+)$/, '{1}: {t2}, {t3}', '{1}: {t2}, {t3}', '{1}: {t2}, {t3}', '{1}: {t2}, {t3}', '{1}: {t2}, {t3}'],
    [/^(.+?) \(([^()]+)\)$/, '{t1} ({2})', '{t1} ({2})', '{t1} ({2})', '{t1} ({2})', '{t1} ({2})', true]
  ];
  let lang = 'fr', col = -1, dict = new Map(), seen = new WeakMap();
  const o = { LANGS, miss: null, names: null, auto: 'fr', get lang() { return lang; }, tmdb: 'fr-FR' };
  function core(s) {
    const d = dict.get(s); if (d != null) return d;
    for (const p of PAT) {
      const m = p[0].exec(s); if (!m) continue;
      if (p[6] && !dict.has(m[1])) continue;
      return p[col + 1].replace(/\{(t?)(\d)\}/g, (_, t, n) => t ? core(m[n]) ?? m[n] : m[n]);
    }
    if (s.includes(' · ')) { const l = s.split(' · '), t = l.map(core); if (t.some(x => x != null)) return t.map((x, i) => x ?? l[i]).join(' · '); }
    if (lang === 'en' && /^\d+,\d\/10$/.test(s)) return s.replace(',', '.');
    return null;
  }
  o.t = s => {
    if (lang === 'fr') return s;
    const k = s.trim(); if (!/[a-zà-ÿ\d]/i.test(k)) return s;
    const r = core(k);
    if (r == null) { if (o.miss && /[a-zà-ÿ]{2}/i.test(k)) o.miss.add(k); return s; }
    return s.replace(k, () => r);
  };
  // Titres, résumés et noms : jamais traduits ici (TMDB les donne déjà dans la bonne langue).
  const KEEP = '.op>b,.poster,.hero h1,.hero p,.nm,.rn>b,.far b,.plat span,script,style,[data-raw]', ATTR = ['placeholder', 'title', 'aria-label'];
  function text(n) {
    if (!n.nodeValue || seen.get(n) === n.nodeValue || n.parentElement?.closest(KEEP)) return;
    const t = o.t(n.nodeValue); seen.set(n, t); if (t !== n.nodeValue) n.nodeValue = t;
  }
  function attrs(e) {
    const d = seen.get(e) || {};
    for (const a of ATTR) { const v = e.getAttribute(a); if (!v || d[a] === v || (a === 'title' && e.matches('.op,[data-raw]'))) continue; const t = o.t(v); d[a] = t; seen.set(e, d); if (t !== v) e.setAttribute(a, t); }
  }
  function walk(r) {
    if (r.nodeType === 3) return text(r); if (r.nodeType !== 1) return;
    attrs(r); r.querySelectorAll('[placeholder],[title],[aria-label]').forEach(attrs);
    const w = document.createTreeWalker(r, 4); while (w.nextNode()) text(w.currentNode);
  }
  o.set = want => {
    const n = (navigator.language || 'fr').toLowerCase(), c = n.split('-')[0];
    o.auto = LANGS[c] ? c : 'en';
    lang = LANGS[want] ? want : o.auto; col = ORDER.indexOf(lang);
    o.tmdb = lang === 'pt' && n === 'pt-br' ? 'pt-BR' : { fr: 'fr-FR', en: 'en-US', es: 'es-ES', pt: 'pt-PT', de: 'de-DE', it: 'it-IT' }[lang];
    o.names = new Intl.DisplayNames(lang, { type: 'region' });
    document.documentElement.lang = lang;
    if (lang === 'fr') return;
    dict = new Map(RAW.trim().split('\n').map(l => { const p = l.split('|'); return [p[0], p[col + 1]]; }));
    walk(document.body);
    new MutationObserver(ms => ms.forEach(m => m.type === 'childList' ? m.addedNodes.forEach(walk) : m.type === 'attributes' ? attrs(m.target) : text(m.target)))
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  };
  o.check = () => RAW.trim().split('\n').filter(l => l.split('|').length !== 6 || l.split('|').some(x => !x));
  return o;
})();
