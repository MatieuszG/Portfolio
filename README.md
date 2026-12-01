# Retro portfolio 3D (monitor CRT)

Ciemny pokój. Po chwili zapala się lampa, monitor CRT się włącza, przechodzi przez BIOS i ekran ładowania, a potem pokazuje działający pulpit z oknem portfolio. Ekran to zwykły HTML ustawiony w 3D, więc wszystko na nim da się klikać.

Nie trzeba niczego instalować ani budować: Three.js (r170) jest dołączony w folderze `lib/`.

## Struktura

```
index.html          – strona główna
js/config.js        – TU ZMIENIASZ TREŚĆ: teksty, projekty, ikony, okna, czasy intro
js/os.js            – "system" na ekranie (pulpit, okna, pasek zadań, aplikacje)
js/main.js          – scena 3D (monitor, biurko, lampa, kamera)
css/os.css          – wygląd pulpitu i aplikacji
css/scene.css       – wygląd strony wokół sceny
assets/wallpaper.jpg – tapeta
lib/                – Three.js (bez zmian)
```

## Uruchomienie lokalnie

Moduły JavaScript nie działają po otwarciu pliku z dysku (`file://`), więc trzeba uruchomić prosty serwer w folderze projektu:

```bash
python -m http.server 8000
# potem otwórz http://localhost:8000
```

Możesz też użyć rozszerzenia „Live Server” w VS Code.

Przydatne parametry w adresie:

- `?skip` – pomija intro i od razu pokazuje pulpit,
- `?flat` – sam pulpit, bez 3D (wygodne przy edycji treści).

## Publikacja na GitHub Pages

1. Utwórz repozytorium na GitHubie i wrzuć do niego **zawartość** tego folderu (tak, żeby `index.html` był w głównym katalogu).
2. W repozytorium wejdź w **Settings → Pages**.
3. W „Build and deployment” wybierz **Deploy from a branch**, gałąź `main` i folder `/ (root)`, a potem **Save**.
4. Po minucie strona będzie pod adresem `https://twoj-login.github.io/nazwa-repo/`.

Jeśli repozytorium nazwiesz `twoj-login.github.io`, strona będzie pod adresem `https://twoj-login.github.io/`.

## Najczęstsze zmiany

**Treść portfolio:** sekcja `profile` w `js/config.js` (imię, opis, projekty, umiejętności, doświadczenie, kontakt).

**Położenie ikon na pulpicie:** lista `desktopIcons` w `js/config.js`:

```js
{ app: 'projects', col: 0, row: 3 },   // kolumna 0, wiersz 3
{ app: 'terminal', col: -1, row: 0 },  // pierwsza kolumna od prawej
{ app: 'cv', x: 300, y: 120 },         // dokładna pozycja w pikselach
```

**Nowa ikona lub okno:** dodaj wpis w `apps`, a potem w `desktopIcons`. Typy okien to `portfolio`, `notepad`, `explorer`, `mail`, `terminal` i `link` (otwiera adres w nowej karcie).

**CV:** wrzuć plik `assets/cv.pdf` (ikona „CV.pdf” do niego prowadzi).

**Czasy intro:** sekcja `intro` w `js/config.js`.

**Tapeta:** podmień `assets/wallpaper.jpg` albo zmień ścieżkę w `system.wallpaper`.

**Przybliżanie:** `camera.focusOn: 'hover'` przybliża po najechaniu na ekran, a `'click'` dopiero po kliknięciu. `Esc` albo kliknięcie obok ekranu oddala kamerę.

## Własny model 3D zamiast monitora z kodu

Monitor jest zbudowany z prostych brył w `js/main.js` (sekcja „monitor CRT”). Żeby użyć modelu z Blendera albo Sketchfab (`.glb`):

1. Skopiuj `GLTFLoader.js` z repozytorium three.js (wersja r170, `examples/jsm/loaders/`) do `lib/addons/loaders/`.
2. Wczytaj model przez `GLTFLoader` i dodaj go do `monitor`.
3. Ustaw `SCR_W`, `SCR_Y` i `SCR_Z` tak, żeby pasowały do szyby w modelu. Ekran HTML i „dziura” w WebGL dopasują się same.

## Jak to działa (w skrócie)

- WebGL (canvas na wierzchu) rysuje pokój i monitor. W miejscu ekranu rysuje przezroczystą „dziurę”.
- Pod spodem `CSS3DRenderer` ustawia zwykły `<div>` 1024×768 px w tym samym miejscu w 3D. Przez dziurę widać HTML i można go klikać.
- Scena CSS jest liczona w jednostkach 1000× większych niż scena WebGL. Bez tego przeglądarki źle wykrywają kliknięcia przy krawędziach ekranu.

## Formularz kontaktowy

Przycisk „Wyślij” otwiera program pocztowy (`mailto:`). Żeby wiadomości przychodziły bezpośrednio, możesz podpiąć darmowy serwis typu Formspree.

## Licencje

Three.js: licencja MIT (© three.js authors).
