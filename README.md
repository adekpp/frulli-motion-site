# Frulli · Motion site z GSAP i Three.js

Przewijając stronę, wrzucasz maliny, banana i płatki owsiane do blendera, miksujesz je i przelewasz smoothie do szklanki. Przewiń w górę, a zobaczysz tę samą sekwencję od końca.

![Frulli — składniki unoszą się wokół napisu Malinowe smoothie](docs/frulli.webp)

## Uruchomienie

Użyj Node.js 22.12 lub nowszego i npm. Wszystkie grafiki i fonty są w repozytorium. Do uruchomienia strony nie potrzebujesz kluczy API.

```sh
git clone https://github.com/adekpp/frulli-motion-site.git
cd frulli-motion-site
npm ci
npm run dev
```

Otwórz adres wyświetlony przez Vite, zwykle [127.0.0.1:5173](http://127.0.0.1:5173/). Przewijaj powoli lub użyj przycisków pod sceną. Przycisk **Zobacz przepis** przenosi bezpośrednio do proporcji i instrukcji.

## Jak powstaje animacja

| Składniki | Miksowanie | Nalewanie | Finał |
| :---: | :---: | :---: | :---: |
| ![Owoce wpadają do kielicha](docs/skladniki.webp) | ![Wir wewnątrz blendera](docs/miksowanie.webp) | ![Smoothie płynie do szklanki](docs/nalewanie.webp) | ![Gotowy napój](docs/smoothie.webp) |
| 23,5% | 51% | 83,1% | 99,5% |

Procenty oznaczają pozycje na osi czasu sceny. Najważniejszą zmienną w projekcie jest **`progress.p`**. GSAP ScrollTrigger przesuwa ją od `0` do `1`. Z tej wartości korzystają zarówno napisy w HTML, jak i obiekty w Three.js.

1. W [src/style.css](src/style.css) wysoka sekcja `.story` wyznacza dystans przewijania. `.stage` pozostaje na ekranie dzięki `position: sticky`.
2. W [src/main.js](src/main.js) `storyTime` wiąże ten dystans z osią czasu. `scrub` wygładza zmiany, a `paint()` przekazuje aktualny postęp do sceny.
3. W [src/choreography.js](src/choreography.js) `layout()` oblicza położenie blendera, przechył kielicha i poziom napoju. `position()` wyznacza tor każdego składnika. Najważniejsze ruchy zależą od przewijania. Czas dodaje delikatne unoszenie i drgania.
4. W [src/stage.js](src/stage.js) Three.js nakłada tekstury na siatki, ustawia kolejność warstw i buduje strumień napoju. [src/materials.js](src/materials.js) zawiera shadery GLSL odpowiedzialne za odbicia w szkle, kolor i powierzchnię płynu.

Zacznij od funkcji `phase`. Dla dowolnego przedziału przewijania zwraca wartość od `0` do `1` z łagodnym startem i zatrzymaniem. Na przykład w `layout()` zmienna `blend` rośnie między 43% a 59,4% sceny.

```js
const blend = phase(p, .43, .594)
```

## Pierwsze ćwiczenie

W funkcji `ingredients()` w [src/choreography.js](src/choreography.js) znajdź wiersz z opóźnieniami głównych owoców.

```js
if (i===1 || i===2 || i===4) v.delay = [0,.068,.11,0,.187][i]
```

Zmień `.068` na `.15`. Teraz plaster banana zacznie spadać przed dużą maliną po lewej. Cofnij przewijanie i sprawdź, czy obydwa składniki wracają na miejsce. Następnie przywróć `.068`.

## Jak wykorzystać projekt do własnej strony

| Chcę zmienić | Od czego zacząć |
| --- | --- |
| Kompozycję na telefonie i komputerze | W tablicy `fruit` każdy obiekt ma osobne współrzędne, rozmiar i kąt dla układu poziomego i pionowego. Ostatnie pole określa głębię. |
| Tempo całej historii | Zmień wysokość `.story` w [src/style.css](src/style.css). Większa wysokość wydłuży dystans potrzebny do przejścia przez tę samą scenę. |
| Napisy, kolory i typografię | Edytuj [index.html](index.html), zmienne CSS i wywołania `show()` w [src/main.js](src/main.js). Założenia wizualne znajdziesz w [DESIGN.md](DESIGN.md). |
| Zdjęcia składników | Oryginały PNG i prompty Nano Banana MCP są w [art/](art/). [tools/assets.mjs](tools/assets.mjs) wycina pojedyncze elementy i tworzy tekstury WebP. Po zmianie układu arkusza dostosuj współrzędne wycinków. |
| Kształt blendera lub szklanki | Dopasuj punkt obrotu i wymiary w [src/stage.js](src/stage.js) oraz obrys i poziomy płynu w [src/materials.js](src/materials.js). Są skalibrowane do obecnych zdjęć. |
| Dźwięki i przepis | [src/sound.js](src/sound.js) generuje efekty przez Web Audio po włączeniu dźwięku. [src/recipe.js](src/recipe.js) obsługuje porcje, kopiowanie i druk. |

## Testy i publikacja

| Polecenie | Wynik |
| --- | --- |
| `npm test` | Buduje stronę i uruchamia testy Playwright w lokalnym Google Chrome. |
| `npm run assets` | Ponownie tworzy tekstury i metadane w `src/art/` z zapisanych plików PNG i TXT. |
| `npm run build` | Zapisuje statyczną stronę w `dist/`. Na hosting skopiuj zawartość tego katalogu. |
| `npm run preview` | Uruchamia lokalny podgląd zawartości `dist/`. |
| `npm run standalone` | Tworzy samodzielny plik `release/Frulli.html`, który działa offline. |

Przy włączonym ograniczeniu ruchu (`prefers-reduced-motion`) strona pokazuje kolejne kadry. Gdy przeglądarka nie udostępnia WebGL 2, [src/fallback.js](src/fallback.js) rysuje scenę na Canvas 2D. Obie ścieżki korzystają z tych samych obliczeń ruchu.

[Informacje o bibliotekach i fontach](public/licenses.txt)
