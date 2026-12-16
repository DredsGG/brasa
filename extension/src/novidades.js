// Brasa — novidades por versão (regra 12). Atualizar em toda versão nova, nos três idiomas.
// Frases curtas, do ponto de vista de quem usa. Aparece uma vez, na primeira abertura depois da atualização.
globalThis.BRASA_NOVIDADES = {
  pt: {
    '1.0.5': [
      "Mais segurança por dentro: a Brasa passou a conferir de onde vem e como é cada mensagem interna antes de agir, e ignora o que não for dela. Nada muda no que você vê e usa; é só uma trava a mais, principalmente para o guarda-foguinho e o baixar vídeos.",
    ],
    '1.0.4': [
      "Guarda-foguinho mais firme com a janela minimizada: quando uma conversa trava, a Brasa para ela antes de escrever, recarrega a página e tenta de novo com a janela à frente por instantes, em vez de deixar as seguintes falharem com \"outra rodada em andamento\".",
    ],
    '1.0.3': [
      "Guarda-foguinho consertado: a Brasa não conseguia escrever na caixa de mensagem do TikTok e por isso nada era enviado, nem no \"Mandar agora\" nem no horário. Agora ela escreve do jeito que a caixa aceita, e se algo falhar o Registro mostra o motivo com detalhes.",
      "Com o vídeo aberto pelo Explorar, por um perfil ou pela busca (o quadro com o X no canto), o Auto agora continua quando você troca de aba: o vídeo segue tocando, passa para o próximo, e o Curtir/Seguir sozinho, se estiver ligado, vai junto. Chave \"Continuar com a aba em segundo plano\", ligada.",
      "No feed Para você isso ainda não dá: lá o TikTok só troca de vídeo com a aba na tela.",
    ],
    '1.0.2': [
      "O vídeo aberto de um perfil (ou do Explorar e da busca), no quadro com o X no canto, agora tem a Brasa inteira: o bloco com Baixar, Auto, Curtir e Seguir ao lado da seta, e tudo funciona ali também.",
      "No quadro, o Auto passa para o próximo quando o vídeo acaba (lá ele não repete), e os carrosséis de fotos também passam, depois dos segundos que você escolheu.",
      "O botão Baixar não aparece mais solto em páginas sem vídeo, como a grade de um perfil.",
    ],
    '1.0.1': [
      "Abrindo o TikTok direto, às vezes ele caía num vídeo solto com \"Você pode gostar\" do lado. Agora a Brasa vai sozinha para o Para você (chave \"Abrir sempre no Para você\", ligada). Link de vídeo que você abriu de propósito fica onde está.",
      "Na página de um vídeo, os Comentários abertos trocam a aba da direita para Comentários. Se você escolher \"Você pode gostar\", ela fica lá.",
      "O modo foco agora também tira anúncio e LIVE do Amigos e da lista \"Você pode gostar\".",
    ],
    '1.0.0': [
      "Brasa 1.0: primeira versão pública, agora no GitHub (DredsGG/brasa). Tudo das versões de teste revisado e conferido no TikTok de verdade. Obrigado por testar junto!",
      "Daqui em diante a Brasa avisa sozinha quando sair versão nova, e o \"Relatar bug\" do rodapé abre o relato direto no GitHub.",
    ],
    '0.6.5': [
      "Comentários abertos também no Seguindo e no Amigos (antes só no Para você).",
      "Curtir sozinho e Seguir sozinho: duas chaves novas, desligadas de fábrica, no bloco da Brasa ao lado do Auto e no menu. Curte cada vídeo que você abrir e segue quem postou. Só faz o que ainda não foi feito: nunca descurte nem deixa de seguir ninguém. Até 500 curtidas e 150 perfis por dia.",
      "A \"Rolagem automática\" do próprio TikTok sumiu da tela para você não apertar sem querer (use o Auto da Brasa).",
    ],
    '0.6.4': [
      "Trocar de conta: um item novo na barra lateral, logo abaixo da Brasa. Usa o Sair do próprio TikTok e abre a tela de entrar para você escolher a outra conta.",
      "Modo foco não bloqueia mais nada na barra lateral: Explorar, LIVE, Loja, Amigos, Carregar e Mais ficam do jeito do TikTok, tudo clicável. Ele só tira anúncio, LIVE e loja do feed.",
      "O botão Brasa agora aparece em todas as páginas (no perfil, Seguindo e busca ele sumia).",
    ],
    '0.6.3': [
      "Foguinho em grupos: seus grupos aparecem na aba Foguinho (com a marca Grupo) e dá para marcar igual às conversas.",
      "Só um botão Brasa: o botão solto do canto não aparece mais junto com o da barra lateral.",
      "Comentários abertos agora abrem também quando o TikTok mostra os botões (curtir, comentar…) numa coluna só.",
    ],
    '0.6.2': [
      'Comentários abertos: ao entrar no Para você, os comentários já abrem do lado do vídeo (dá para desligar no menu).',
      'Passar sozinho agora continua funcionando com os comentários abertos.',
    ],
    '0.6.1': [
      'Menu mais fácil de ler: um cartão para cada recurso, com uma frase simples e as opções em botões.',
      'Baixar e Auto agora ficam num bloco da Brasa à direita do vídeo, logo acima das setas de passar: fácil de ver e de clicar.',
      'Explorar, LIVE e Loja não somem mais: ficam apagados, com cadeado, e não abrem.',
    ],
    '0.6.0': [
      'Guarda-foguinho mais seguro: nunca duas rodadas ao mesmo tempo, espera a conversa certa abrir antes de escrever, não manda junto um rascunho seu e só conta como enviada a mensagem nova que apareceu.',
      'Sequência perdida mostrada na lista desmarca a conversa; "Mandar agora" não gasta mais a rodada das 19:00.',
    ],
    '0.5.0': [
      'Novo: rolagem automática. No fim do vídeo a Brasa passa para o próximo, uma vez; fotos passam depois de 8 s.',
      'Ligue no menu (Recursos) ou no botão Auto da barra do player. Não passa com o vídeo pausado, comentários abertos, digitando ou com o mouse na barra.',
    ],
    '0.4.0': [
      'Novo: baixar vídeo. Ligue em Recursos → Baixar; aparece um botão na barra do player (ou aperte D).',
      'O vídeo sai com som e sem marca d\'água, com a capa junto; carrossel baixa as fotos. Vai para Downloads/Brasa/<perfil>.',
    ],
    '0.3.0': [
      'Novo: guarda-foguinho. Na aba Foguinho do menu, marque as conversas que têm foguinho; às 19:00 (reserva às 22:00) a Brasa manda uma frase curta só onde você ainda não mandou nada no dia.',
      'Comece pelo Ensaio: faz tudo, menos apertar enviar. Ela nunca escreve em conversa não marcada, nem duas vezes no mesmo dia, nem se a sequência já se perdeu.',
      'Quando o próprio TikTok manda o número de dias da sequência, ele aparece ao lado da conversa.',
    ],
    '0.2.0': [
      'Novo: modo foco, já ligado. O Para você e o Seguindo vêm sem anúncio, sem LIVE e sem loja: a Brasa tira antes de o TikTok mostrar.',
      'Barra lateral limpa: ficam Para você, Seguindo, Mensagens, Perfil e Brasa. Cada grupo tem sua chave no menu (o Mais, com as configurações do TikTok, também).',
      'No menu, a conta do dia: quantos anúncios, lives e vídeos de loja foram tirados.',
    ],
    '0.1.0': [
      'Primeira versão: o botão Brasa na barra lateral do TikTok, o menu com o registro e o rodapé.',
      'O ícone da extensão abre o mesmo menu quando você não está no TikTok.',
    ],
  },
  en: {
    '1.0.5': [
      "Safer inside: Brasa now checks where each internal message comes from and what it looks like before acting, and ignores anything that isn't its own. Nothing changes in what you see or use; it's an extra lock, mainly for the streak keeper and video download.",
    ],
    '1.0.4': [
      "Streak keeper steadier with the window minimized: when a chat gets stuck, Brasa stops it before typing, reloads the page and tries again with the window in front for a moment, instead of letting the next chats fail with \"another round running\".",
    ],
    '1.0.3': [
      "Streak keeper fixed: Brasa could not type into TikTok's message box, so nothing was sent, neither with \"Send now\" nor on schedule. Now it types the way the box accepts, and if something fails the Log shows the reason in detail.",
      "With a video opened from Explore, a profile or search (the panel with the X in the corner), Auto now keeps going when you switch tabs: the video keeps playing, moves on to the next one, and auto Like/Follow, if on, goes along. Switch \"Keep going with the tab in the background\", on.",
      "On the For You feed this is not possible yet: there TikTok only changes videos with the tab on screen.",
    ],
    '1.0.2': [
      "A video opened from a profile (or from Explore and search), in the panel with the X in the corner, now has all of Brasa: the block with Save, Auto, Like and Follow next to the arrow, and everything works there too.",
      "In that panel, Auto moves on when the video ends (there it does not loop), and photo carousels move on too, after the seconds you picked.",
      "The Save button no longer shows up loose on pages without a video, like a profile grid.",
    ],
    '1.0.1': [
      "Opening TikTok directly sometimes landed on a lone video with \"You may like\" next to it. Brasa now goes to For You by itself (the \"Always open on For You\" switch, on). A video link you opened on purpose stays where it is.",
      "On a video page, Comments open switches the right column to Comments. If you pick \"You may like\", it stays there.",
      "Focus mode now also removes ads and LIVE from Friends and from the \"You may like\" list.",
    ],
    '1.0.0': [
      "Brasa 1.0: first public release, now on GitHub (DredsGG/brasa). Everything from the test versions reviewed and checked on real TikTok. Thanks for testing along!",
      "From now on Brasa tells you by itself when a new version is out, and \"Report a bug\" in the footer opens the report straight on GitHub.",
    ],
    '0.6.5': [
      "Comments open on Following and Friends too (before, only on For You).",
      "Auto like and Auto follow: two new switches, off by default, in the Brasa block next to Auto and in the menu. Likes every video you open and follows whoever posted it. Only does what isn't done yet: it never unlikes or unfollows anyone. Up to 500 likes and 150 follows a day.",
      "TikTok's own \"Auto scroll\" is hidden so you don't press it by accident (use Brasa's Auto).",
    ],
    '0.6.4': [
      "Switch account: a new sidebar item right below Brasa. It uses TikTok's own Log out and opens the log in screen so you can pick the other account.",
      "Focus mode no longer locks anything in the sidebar: Explore, LIVE, Shop, Friends, Upload and More stay as TikTok made them, all clickable. It only removes ads, LIVE and shop from the feed.",
      "The Brasa button now shows on every page (it used to vanish on profiles, Following and search).",
    ],
    '0.6.3': [
      "Streaks in groups: your groups show up in the Streak tab (tagged Group) and can be marked like chats.",
      "Just one Brasa button: the floating corner button no longer shows next to the sidebar one.",
      "Comments open now also works when TikTok shows the buttons (like, comment…) in a single column.",
    ],
    '0.6.2': [
      'Comments open: when you open For You, the comments open next to the video (you can turn it off in the menu).',
      'Auto next now keeps working with the comments open.',
    ],
    '0.6.1': [
      'Easier menu: one card per feature, with a plain sentence and the options as buttons.',
      'Download and Auto now sit in a Brasa block to the right of the video, just above the up/down arrows: easy to see and click.',
      'Explore, LIVE and Shop no longer disappear: they are dimmed with a lock and do not open.',
    ],
    '0.6.0': [
      'Safer streak keeper: never two rounds at once, waits for the right chat to open before typing, never sends your draft along, and only counts as sent the new message that showed up.',
      'A lost streak shown in the chat list unmarks the chat; "Send now" no longer uses up the 19:00 round.',
    ],
    '0.5.0': [
      'New: auto scroll. When the video ends Brasa moves to the next one, once; photos move on after 8 s.',
      'Turn it on in the menu (Features) or with the Auto button on the player bar. It waits while paused, with comments open, typing or with the mouse on the bar.',
    ],
    '0.4.0': [
      'New: download video. Turn it on in Features → Download; a button shows up on the player bar (or press D).',
      'The video comes with sound and no watermark, plus the cover; carousels download the photos. Saved to Downloads/Brasa/<profile>.',
    ],
    '0.3.0': [
      'New: streak keeper. In the menu Streaks tab, mark the chats that have a streak; at 19:00 (backup at 22:00) Brasa sends a short phrase only where you have not sent anything that day.',
      'Start with Rehearsal: everything except pressing send. It never writes in an unmarked chat, never twice the same day, and not if the streak is already lost.',
      'When TikTok itself sends the number of streak days, it shows next to the chat.',
    ],
    '0.2.0': [
      'New: focus mode, already on. For You and Following come without ads, LIVE or shop: Brasa removes them before TikTok shows them.',
      'Clean sidebar: For You, Following, Messages, Profile and Brasa stay. Each group has its own switch in the menu (More, with the TikTok settings, too).',
      "In the menu, today's count: how many ads, lives and shop videos were removed.",
    ],
    '0.1.0': [
      'First version: the Brasa button in the TikTok sidebar, the menu with the log and the footer.',
      'The extension icon opens the same menu when you are not on TikTok.',
    ],
  },
  es: {
    '1.0.5': [
      "Más seguridad por dentro: Brasa ahora comprueba de dónde viene y cómo es cada mensaje interno antes de actuar, e ignora lo que no sea suyo. No cambia nada de lo que ves y usas; es un cerrojo más, sobre todo para el guardián de rachas y la descarga de vídeos.",
    ],
    '1.0.4': [
      "Guardián de rachas más firme con la ventana minimizada: cuando un chat se traba, Brasa lo detiene antes de escribir, recarga la página y lo intenta de nuevo con la ventana al frente un momento, en vez de dejar que los siguientes fallen con \"otra ronda en curso\".",
    ],
    '1.0.3': [
      "Guardián de rachas arreglado: Brasa no lograba escribir en la caja de mensajes de TikTok y por eso no se enviaba nada, ni con \"Enviar ahora\" ni en el horario. Ahora escribe como la caja lo acepta, y si algo falla el Registro muestra el motivo con detalle.",
      "Con un video abierto desde Explorar, un perfil o la búsqueda (el panel con la X en la esquina), Auto ahora sigue cuando cambias de pestaña: el video sigue sonando, pasa al siguiente, y el Me gusta/Seguir automático, si está activado, va junto. Interruptor \"Seguir con la pestaña en segundo plano\", activado.",
      "En el feed Para ti todavía no se puede: ahí TikTok solo cambia de video con la pestaña en pantalla.",
    ],
    '1.0.2': [
      "El video abierto desde un perfil (o desde Explorar y la búsqueda), en el panel con la X en la esquina, ahora tiene todo Brasa: el bloque con Bajar, Auto, Me gusta y Seguir junto a la flecha, y todo funciona ahí también.",
      "En ese panel, Auto pasa al siguiente cuando el video termina (ahí no se repite), y los carruseles de fotos también pasan, después de los segundos que elegiste.",
      "El botón Bajar ya no aparece suelto en páginas sin video, como la cuadrícula de un perfil.",
    ],
    '1.0.1': [
      "Al abrir TikTok directo, a veces caía en un video suelto con \"Te puede gustar\" al lado. Ahora Brasa va sola a Para ti (el interruptor \"Abrir siempre en Para ti\", activado). Un enlace de video que abriste a propósito se queda donde está.",
      "En la página de un video, Comentarios abiertos cambia la columna de la derecha a Comentarios. Si eliges \"Te puede gustar\", se queda ahí.",
      "El modo foco ahora también quita anuncios y LIVE de Amigos y de la lista \"Te puede gustar\".",
    ],
    '1.0.0': [
      "Brasa 1.0: primera versión pública, ahora en GitHub (DredsGG/brasa). Todo lo de las versiones de prueba revisado y comprobado en TikTok de verdad. ¡Gracias por probar con nosotros!",
      "A partir de ahora Brasa avisa sola cuando sale una versión nueva, y \"Reportar error\" en el pie abre el reporte directo en GitHub.",
    ],
    '0.6.5': [
      "Comentarios abiertos también en Siguiendo y Amigos (antes solo en Para ti).",
      "Me gusta solo y Seguir solo: dos interruptores nuevos, desactivados de fábrica, en el bloque de Brasa junto a Auto y en el menú. Da me gusta a cada video que abras y sigue a quien lo publicó. Solo hace lo que aún no está hecho: nunca quita un me gusta ni deja de seguir a nadie. Hasta 500 me gusta y 150 perfiles por día.",
      "El \"Desplazamiento automático\" de TikTok ya no aparece, para que no lo pulses sin querer (usa el Auto de Brasa).",
    ],
    '0.6.4': [
      "Cambiar de cuenta: un elemento nuevo en la barra lateral, justo debajo de Brasa. Usa el Cerrar sesión de TikTok y abre la pantalla de entrar para que elijas la otra cuenta.",
      "El modo foco ya no bloquea nada en la barra lateral: Explorar, LIVE, Tienda, Amigos, Subir y Más quedan como los hizo TikTok, todo se puede pulsar. Solo quita anuncios, LIVE y tienda del feed.",
      "El botón Brasa ahora aparece en todas las páginas (en perfiles, Siguiendo y búsqueda desaparecía).",
    ],
    '0.6.3': [
      "Racha en grupos: tus grupos aparecen en la pestaña Racha (con la marca Grupo) y se marcan igual que los chats.",
      "Un solo botón Brasa: el botón suelto de la esquina ya no aparece junto al de la barra lateral.",
      "Comentarios abiertos ahora también funciona cuando TikTok muestra los botones (me gusta, comentar…) en una sola columna.",
    ],
    '0.6.2': [
      'Comentarios abiertos: al entrar en Para ti, los comentarios se abren junto al video (se puede apagar en el menú).',
      'Pasar solo ahora sigue funcionando con los comentarios abiertos.',
    ],
    '0.6.1': [
      'Menú más fácil: una tarjeta por función, con una frase simple y las opciones en botones.',
      'Descargar y Auto ahora están en un bloque de Brasa a la derecha del video, justo encima de las flechas: fácil de ver y de pulsar.',
      'Explorar, LIVE y Tienda ya no desaparecen: quedan atenuados, con candado, y no se abren.',
    ],
    '0.6.0': [
      'Guardián de rachas más seguro: nunca dos rondas a la vez, espera a que abra el chat correcto antes de escribir, no envía tu borrador y solo cuenta como enviado el mensaje nuevo que apareció.',
      'Una racha perdida mostrada en la lista desmarca el chat; "Enviar ahora" ya no gasta la ronda de las 19:00.',
    ],
    '0.5.0': [
      'Nuevo: desplazamiento automático. Al terminar el video Brasa pasa al siguiente, una vez; las fotos pasan después de 8 s.',
      'Actívalo en el menú (Funciones) o con el botón Auto de la barra del reproductor. Espera si está en pausa, con comentarios abiertos, escribiendo o con el mouse en la barra.',
    ],
    '0.4.0': [
      'Nuevo: descargar video. Actívalo en Funciones → Descargar; aparece un botón en la barra del reproductor (o pulsa D).',
      'El video sale con sonido y sin marca de agua, con la portada; los carruseles descargan las fotos. Va a Descargas/Brasa/<perfil>.',
    ],
    '0.3.0': [
      'Nuevo: guardián de rachas. En la pestaña Rachas del menú, marca los chats que tienen racha; a las 19:00 (reserva a las 22:00) Brasa envía una frase corta solo donde aún no enviaste nada ese día.',
      'Empieza por el Ensayo: todo menos pulsar enviar. Nunca escribe en un chat no marcado, ni dos veces el mismo día, ni si la racha ya se perdió.',
      'Cuando el propio TikTok envía el número de días de racha, aparece junto al chat.',
    ],
    '0.2.0': [
      'Nuevo: modo foco, ya activado. Para ti y Siguiendo llegan sin anuncios, sin LIVE y sin tienda: Brasa los quita antes de que TikTok los muestre.',
      'Barra lateral limpia: quedan Para ti, Siguiendo, Mensajes, Perfil y Brasa. Cada grupo tiene su interruptor en el menú (Más, con los ajustes de TikTok, también).',
      'En el menú, la cuenta del día: cuántos anuncios, lives y videos de tienda se quitaron.',
    ],
    '0.1.0': [
      'Primera versión: el botón Brasa en la barra lateral de TikTok, el menú con el registro y el pie.',
      'El ícono de la extensión abre el mismo menú cuando no estás en TikTok.',
    ],
  },
};
