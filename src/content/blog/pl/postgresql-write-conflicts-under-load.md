W [Nailfolio](/portfolio/service-business-platform/), mojej aplikacji dla stylistek paznokci, klientki piszą do stylistek wiadomości. Na co dzień działało to bez zarzutu. Pierwszy test, w którym 300 osób otworzyło aplikację w ciągu dwóch sekund, pokazał coś innego: 24% wysyłanych wiadomości kończyło się błędem.

Opisuję, skąd się to wzięło, co zmieniłem i ile dała każda informacja z pomiaru. Liczby pochodzą z testów na osobnym środowisku, nie z ruchu prawdziwych użytkowniczek.

## Test musi mieć opóźnienie z produkcji

Baza na tym samym komputerze odpowiada w ułamku milisekundy. Przy takim teście prawie nic nie czeka w kolejce i wszystko wygląda dobrze.

Na produkcji serwer aplikacji i baza stoją w różnych centrach danych. Zmierzyłem, że jedno zapytanie trwa tam około 12 ms, licząc drogę w obie strony. W teście dodałem więc między aplikacją a bazą pośrednika, który opóźnia ruch o 6 ms w każdą stronę. Dopiero wtedy problemy z produkcji pojawiły się w teście.

## Skąd konflikty między obcymi rozmowami

Przed zapisem wiadomości aplikacja sprawdza kilka rzeczy: czy ta para może do siebie pisać, ile wiadomości nadawca wysłał w ostatniej godzinie i czy nie jest to powtórzenie po podwójnym kliknięciu. Wszystko działo się w transakcji z poziomem izolacji Serializable, czyli najostrzejszym, jaki ma PostgreSQL.

Na tym poziomie baza zapamiętuje, co transakcja przeczytała. Jeśli druga transakcja zapisze coś, co mogłoby zmienić ten odczyt, jedna z nich zostaje przerwana. Problem w tym, że przy odczycie zakresu, na przykład „wiadomości z ostatniej godziny”, PostgreSQL pilnuje całych stron indeksu, a nie pojedynczych wierszy. Dwie osoby piszące w zupełnie różnych rozmowach trafiały na tę samą stronę i przerywały sobie nawzajem.

Aplikacja ponawiała przerwaną transakcję, w sumie do pięciu prób. Przy 300 osobach naraz to nie wystarczało.

## Co zmieniłem: blokada tego, co rzeczywiście wspólne

Wspólne są tu tylko dwie rzeczy: nadawca, bo jego wiadomości się liczą, i rozmowa, bo jej stan może się zmienić. Transakcja zakłada więc blokady na dwa wiersze, zawsze w tej samej kolejności:

1. wiersz nadawcy, żeby jego wiadomości wysyłały się jedna po drugiej, a licznik widział poprzednią,
2. wiersz rozmowy, żeby nikt nie zmienił jej stanu w połowie wysyłania.

Poziom izolacji spadł do zwykłego Read Committed. Osoby w różnych rozmowach nie mają teraz o co się blokować, a te w jednej rozmowie czekają na siebie zamiast się przerywać. Stała kolejność blokad ogranicza ryzyko zakleszczenia, czyli sytuacji, w której dwie transakcje czekają na siebie nawzajem.

[Kod wysyłania wiadomości](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/domain/messaging/operations/messaging-write.operations.ts) jest publiczny, razem z komentarzem, który opisuje tę decyzję.

## Ile żądań zmieści się w puli połączeń

Drugi limit był prostszy. Serwer trzyma określoną liczbę połączeń z bazą, a każde żądanie zajmuje jedno z nich na czas swoich zapytań. Górną granicę można policzyć na kartce:

```text
żądania na sekundę = liczba połączeń / (zapytania w żądaniu × czas jednego zapytania)
5 połączeń / (10 zapytań × 0,012 s) ≈ 42 żądania na sekundę
```

Pomiar dał mniej, bo żądania nie rozkładają się równo: aplikacja zaczynała przekraczać limit czasu przy 35 żądaniach na sekundę. Procesor nie miał z tym nic wspólnego, więc mocniejszy serwer niczego by nie zmienił.

Zmniejszyłem liczbę zapytań przy sprawdzaniu, kto jest zalogowany, i podwoiłem pulę do dziesięciu połączeń. Pula dwudziestu dawała w pomiarze jeszcze więcej, ale nie wziąłem jej na zapas: baza ma limit wszystkich połączeń, a podczas wdrożenia przez chwilę działają dwie kopie serwera.

## Wynik

| Pomiar | Przed | Po |
|---|---|---|
| Wiadomości z konfliktem zapisu, 300 osób w 2 s | 24% | 0 |
| Ostatni poziom ruchu bez przekroczenia limitów | 33 żądania/s | 68 żądań/s |
| Poziom, przy którym limity zostały przekroczone | 35 żądań/s | 74 żądania/s |
| Zapytania do bazy w jednym żądaniu | około 10 | 8 |

Po każdym teście skrypt porównywał liczniki z rzeczywistymi wierszami w bazie. Szybszy zapis, który gubi wiadomości, nie byłby poprawą. [Opis testów i pełne wyniki](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/README.md) są w repozytorium.

## Co z tego wynika dla innych aplikacji

- Najostrzejszy poziom izolacji nie jest darmowy. Pasuje tam, gdzie decyzji jest mało, a pomyłka droga. W Nailfolio nadal chroni limit klientek stylistki.
- Przy częstych zapisach lepiej zablokować dokładnie te wiersze, o które chodzi.
- Zanim dokupisz serwer, policz połączenia i zapytania. Często to one są granicą.
- Zmierz to samo przed zmianą i po niej, na tym samym środowisku. Bez pierwszego pomiaru nie wiadomo, czy zmiana pomogła.
