// ============================================================================
//  KONFIGURACJA PORTFOLIO
//  Tutaj zmieniasz prawie wszystko: treść, ikony na pulpicie, okna, czasy intro.
//  Nie musisz ruszać plików main.js ani os.js.
//
//  Dane przeniesione ze starej strony portfolio (Portfolio-Develop).
// ============================================================================

export const CONFIG = {

  // --------------------------------------------------------------------------
  //  INTRO (ciemność -> światło -> monitor się włącza -> bootowanie)
  //  Wszystkie czasy w milisekundach.
  //  Podgląd bez intro: dopisz do adresu  ?skip   (np. index.html?skip)
  //  Sam pulpit bez 3D (wygodne przy edycji treści):  ?flat
  // --------------------------------------------------------------------------
  intro: {
    darknessBefore: 1400,   // ile trwa całkowita ciemność na początku
    lampFlicker: true,      // czy lampa ma "mrugnąć" przy włączaniu
    monitorOnAfter: 1300,   // po ilu ms od zapalenia lampy włącza się monitor
    bootLines: [            // tekst "BIOS-u" (pusty tablica = pomiń)
      'RETRO-BIOS v2.04   (C) 1998 Portfolio Systems',
      '',
      'Procesor : Portfolio-586 @ 233 MHz',
      'Pamięć   : {MEM} KB',
      'Dysk C:  : 2.1 GB  ............ OK',
      'Mysz     : PS/2  .............. OK',
      '',
      'Uruchamianie systemu...',
    ],
    bootLineDelay: 180,     // odstęp między liniami BIOS-u
    loaderDuration: 2200,   // ekran ładowania z kręcącymi się kropkami
    loaderText: 'Witaj',
  },

  // --------------------------------------------------------------------------
  //  KAMERA / ZACHOWANIE EKRANU
  // --------------------------------------------------------------------------
  camera: {
    focusOn: 'hover',       // 'hover' – przybliża po najechaniu na ekran, 'click' – po kliknięciu
    showHint: true,         // podpowiedź na dole strony po załadowaniu pulpitu
  },

  // --------------------------------------------------------------------------
  //  SYSTEM NA EKRANIE
  // --------------------------------------------------------------------------
  system: {
    wallpaper: 'assets/wallpaper.jpg',
    userName: 'Mateusz Goleń',
    initials: 'MG',                 // logo na przycisku Start i ekranie ładowania
    accent: '#0078d7',              // kolor akcentu (pasek zadań, zaznaczenia)
    autoOpen: ['portfolio'],        // okna otwierane automatycznie po starcie
    crtEffects: 1,                  // siła efektu CRT (linie, winieta): 0 – wyłącz, 1 – normalnie
  },

  // --------------------------------------------------------------------------
  //  IKONY NA PULPICIE
  //  Siatka: każda komórka ma 84 x 92 px.  col = kolumna, row = wiersz (od 0).
  //  Ujemne wartości liczą od prawej / od dołu:  col: -1 = pierwsza kolumna od prawej.
  //  Zamiast col/row możesz podać dokładne piksele:  { app: 'cv', x: 300, y: 120 }
  // --------------------------------------------------------------------------
  desktopIcons: [
    { app: 'recycle',   col: 0,  row: 0 },
    { app: 'portfolio', col: 0,  row: 1 },
    { app: 'about',     col: 0,  row: 2 },
    { app: 'projects',  col: 0,  row: 3 },
    { app: 'contact',   col: 0,  row: 4 },
    // { app: 'cv',     col: 0,  row: 5 },   // odkomentuj po dodaniu assets/cv.pdf
    { app: 'terminal',  col: -1, row: 0 },
  ],

  // Ikony przypięte do paska zadań (obok wyszukiwarki)
  taskbarPinned: ['portfolio', 'projects', 'terminal'],

  // --------------------------------------------------------------------------
  //  APLIKACJE (okna)
  //  type: 'portfolio' | 'notepad' | 'explorer' | 'mail' | 'terminal' | 'link'
  //  icon: browser | folder | notepad | mail | terminal | pdf | recycle | user
  //  x, y, w, h – startowa pozycja i rozmiar okna w pikselach ekranu (1024 x 728)
  // --------------------------------------------------------------------------
  apps: {
    portfolio: { title: 'Portfolio',     label: 'Moje portfolio', icon: 'browser',  type: 'portfolio', x: 150, y: 28,  w: 800, h: 590 },
    about:     { title: 'O mnie.txt – Notatnik', label: 'O mnie.txt', icon: 'notepad', type: 'notepad', x: 120, y: 90, w: 520, h: 400 },
    projects:  { title: 'Projekty',      label: 'Projekty',       icon: 'folder',   type: 'explorer',  x: 200, y: 70,  w: 640, h: 420 },
    recycle:   { title: 'Kosz',          label: 'Kosz',           icon: 'recycle',  type: 'explorer',  x: 240, y: 110, w: 560, h: 360, empty: true },
    contact:   { title: 'Nowa wiadomość', label: 'Kontakt',       icon: 'mail',     type: 'mail',      x: 260, y: 90,  w: 520, h: 430 },
    terminal:  { title: 'Terminal',      label: 'Terminal',       icon: 'terminal', type: 'terminal',  x: 300, y: 140, w: 600, h: 380 },
    // Po wrzuceniu pliku assets/cv.pdf odkomentuj linię poniżej (i ikonę w desktopIcons):
    // cv:     { title: 'CV.pdf',        label: 'CV.pdf',         icon: 'pdf',      type: 'link', url: 'assets/cv.pdf' },
  },

  // --------------------------------------------------------------------------
  //  TREŚĆ PORTFOLIO (okno przeglądarki)
  //  Pola opcjonalne możesz usunąć albo zostawić puste – strona je pominie.
  // --------------------------------------------------------------------------
  profile: {
    pageTitle: 'Mateusz Goleń – Game Developer',  // tytuł karty przeglądarki
    domain: 'matieuszg.github.io/Portfolio',      // tylko do wyświetlenia w pasku adresu
    name: 'Mateusz Goleń',
    role: 'Game Developer',
    location: 'Poznań, Polska',
    status: 'Otwarty na współpracę',              // opcjonalne; usuń, jeśli nieaktualne
    intro: 'Robię gry głównie w silniku Unity. Lubię czysty i zoptymalizowany kod oraz szukanie rozwiązań do skomplikowanych problemów.',
    about: [
      'Moje przygody z programowaniem zaczęły się wiele lat temu, kiedy po raz pierwszy poznałem Scratcha w szkole podstawowej. Już wtedy zamiast po prostu wykonywać zadania, szukałem sposobów na usprawnienie kodu lub dodawanie nowych funkcji. Na poważnie kodowaniem zająłem się dopiero w technikum, gdzie poznałem takie języki jak HTML, JS, PHP, CSS oraz C# i Unity, w których aktywnie siedzę do dziś.',
      'W wolnym czasie interesuję się sytuacją na rynku oraz gram w gry, z których moje ulubione to Terraria, Ultrakill oraz Hollow Knight: Silksong.',
    ],
    skills: [
      { group: 'Języki',    items: ['C#', 'JavaScript'] },
      { group: 'Narzędzia', items: ['GitHub', 'Unity', 'GitKraken'] },
    ],
    // Doświadczenie / edukacja – pusta lista ukrywa całą sekcję. Wzór wpisu:
    // { when: '2024 – teraz', what: 'Stanowisko lub kierunek', where: 'Firma lub szkoła', desc: 'Krótki opis' },
    experience: [],
    // PROJEKTY.  Wszystko poza name i desc jest opcjonalne.
    //  thumb: miniatura na karcie – obrazek, GIF albo krótki klip .mp4 (odtwarzany w pętli, bez dźwięku)
    //  info:  pary [etykieta, wartość], np. ['Silnik', 'Unity']
    //  links: przyciski z linkami (kod, itch.io, Steam...)
    //  about: dłuższy opis na podstronie projektu – każdy element listy to osobny akapit
    //  media: galeria na podstronie projektu. Każdy element to JEDNO z poniższych:
    //    { youtube: 'https://youtu.be/ID_FILMU', caption: 'Podpis' }          – film z YouTube (link albo samo ID)
    //  Dodaj do elementu  text: 'Opis'  (albo listę akapitów ['...', '...']), a film stanie obok tekstu.
    //  Kolejne takie wiersze układają się naprzemiennie: film | tekst, tekst | film...
    //    { video: 'assets/projects/nazwa/klip.mp4', caption: 'Podpis' }       – plik wideo z odtwarzaczem
    //    { video: 'assets/projects/nazwa/petla.mp4', loop: true }             – krótka pętla bez dźwięku, jak GIF
    //    { image: 'assets/projects/nazwa/zrzut.png', caption: 'Podpis' }      – obrazek lub GIF
    projects: [
      {
        name: 'Cat Guardian', year: '',
        thumb: '',   // np. 'assets/projects/cat-guardian/miniatura.mp4'
        desc: 'Projekt typu metroidvania, platformer 2D inspirowany takimi grami jak Hollow Knight i Nine Sols.',
        tags: ['Unity', 'C#'],
        info: [['Gatunek', 'Metroidvania, platformer 2D']],
        links: [{ label: 'Kod na GitLabie', url: 'https://gitlab.com/wokun/cat-guardian-the-game' }],
        about: [],
        media: [
          { youtube: 'https://youtu.be/oOqPJCDXBxw', caption: 'Dialogi', text: 'Sample text' },
          { youtube: 'https://youtu.be/sD5KBM5wxRk', caption: 'Dziennik', text: 'Sample text' },
          { youtube: 'https://youtu.be/yENxbp930aA', caption: 'Główne menu', text: 'Sample text' },
          { youtube: 'https://youtu.be/j79Hg6Ap5Io', caption: 'Menu i UI', text: 'Sample text' },
          { youtube: 'https://youtu.be/DWgWxcbeSQw', caption: 'Minigierka', text: 'Sample text' },
          // { video: 'assets/projects/cat-guardian/klip.mp4', loop: true, caption: 'Krótka pętla' },
          // { image: 'assets/projects/cat-guardian/zrzut.png', caption: 'Zrzut ekranu' },
        ],
      },
      {
        name: 'Lume rush', year: '',
        thumb: '',   // np. 'assets/projects/lume-rush/miniatura.mp4'
        desc: 'Projekt 3D o próbie ucieczki z naszego układu słonecznego. Zbieraj materiały rozsiane po wielu planetach i stwórz hipernapęd, żeby uciec.',
        tags: ['Unity', 'C#'],
        info: [['Typ', 'Gra 3D']],
        links: [{ label: 'Kod na GitLabie', url: 'https://gitlab.com/Rumsse/evacuation' }],
        about: [],
        media: [
          { youtube: 'https://youtu.be/0LGVLH5GAf4', caption: 'Menu Audio', text: 'Sample text' },
          { youtube: 'https://youtu.be/aYFmGs1sf4M', caption: 'Cinematic', text: 'Sample text' },
          { youtube: 'https://youtu.be/pIPFSCOLMNY', caption: 'Workshop UI', text: 'Sample text' },
          // { video: 'assets/projects/lume-rush/klip.mp4', loop: true, caption: 'Krótka pętla' },
          // { image: 'assets/projects/lume-rush/zrzut.png', caption: 'Zrzut ekranu' },
        ],
      },
      {
        name: 'UltraJump', year: '',
        thumb: '',   // np. 'assets/projects/ultrajump/miniatura.mp4'
        desc: 'Projekt wykonany na zajęcia z Unreal Engine. Gra platformowa 3D, która trudnością przypomina gry takie jak Getting Over It.',
        tags: ['Unreal Engine'],
        info: [['Gatunek', 'Platformówka 3D'], ['Kontekst', 'Projekt na zajęcia']],
        links: [{ label: 'Kod na GitLabie', url: 'https://gitlab.com/Rumsse/unrealengineproject' }],
        about: [],
        media: [
          // { youtube: 'https://youtu.be/ID_FILMU', caption: 'Gameplay', text: 'Sample text' },
          // { video: 'assets/projects/ultrajump/klip.mp4', loop: true, caption: 'Krótka pętla' },
          // { image: 'assets/projects/ultrajump/zrzut.png', caption: 'Zrzut ekranu' },
        ],
      },
    ],
    contact: {
      text: 'Szukasz developera do projektu lub masz pomysł i chcesz, żeby ktoś go wprowadził w życie? Pisz śmiało.',
      email: 'mateusz.businessmail@gmail.com',
      links: [
        { label: 'GitHub', url: 'https://github.com/MatieuszG' },
      ],
    },
  },

  // Tekst w Notatniku (O mnie.txt). Możesz wpisać dowolny tekst.
  notepadText:
`O MNIE
======

Imię:        Mateusz Goleń
Miasto:      Poznań
Zajmuję się: tworzeniem gier (głównie Unity, C#)

Jak zaczynałem:
 - Scratch w podstawówce
 - w technikum: HTML, JS, PHP, CSS, C# i Unity

Ulubione gry:
 - Terraria
 - Ultrakill
 - Hollow Knight: Silksong

Ten plik możesz edytować – to zwykły Notatnik :)
`,
};
