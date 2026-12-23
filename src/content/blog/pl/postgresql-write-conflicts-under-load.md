W [Nailfolio](/portfolio/service-business-platform/), mojej aplikacji dla stylistek paznokci, klientki piszą do stylistek wiadomości. W teście obciążenia 300 symulowanych osób otworzyło aplikację w ciągu dwóch sekund i 24% wysyłanych przez nie wiadomości skończyło się błędem.

Opisuję, skąd się to wzięło, co zmieniłem i co pokazały pomiary przed zmianą i po niej. Liczby pochodzą z testów na osobnym środowisku, nie z ruchu prawdziwych użytkowniczek.

## W teście trzeba odtworzyć opóźnienie z produkcji

Baza na tym samym komputerze odpowiada w ułamku milisekundy. Przy takim teście prawie nic nie czeka w kolejce i wszystko wygląda dobrze.

Na produkcji serwer aplikacji i baza stoją w różnych centrach danych. Zmierzyłem, że jedno zapytanie trwa tam około 12 ms, licząc drogę w obie strony. W teście dodałem więc między aplikacją a bazą serwer proxy, który opóźnia ruch o 6 ms w każdą stronę. Różnica była duża: przy opóźnieniu 2 ms konflikty dotyczyły 2% wiadomości, a przy takim jak na produkcji już 24%.

## Skąd konflikty między niezależnymi rozmowami

Przed zapisem wiadomości aplikacja sprawdza kilka rzeczy: czy te dwie osoby mogą do siebie pisać, ile wiadomości nadawca wysłał w ostatniej godzinie i czy nie jest to powtórzenie po podwójnym kliknięciu. Wszystko działo się w transakcji z poziomem izolacji Serializable, czyli najostrzejszym, jaki ma PostgreSQL.

Na tym poziomie baza zapamiętuje, co transakcja przeczytała. Jeśli druga transakcja zapisze coś, co mogłoby zmienić ten odczyt, jedna z nich może zostać przerwana. Problem w tym, że przy odczycie zakresu, na przykład „wiadomości z ostatniej godziny”, PostgreSQL pilnuje całych stron indeksu, a nie pojedynczych wierszy. Zapisy z zupełnie różnych rozmów trafiały na tę samą stronę indeksu i baza przerywała jedną z transakcji.

Aplikacja ponawiała przerwaną transakcję, w sumie do pięciu prób. Przy 300 osobach naraz to nie wystarczało.

## Co zmieniłem: blokada tego, co rzeczywiście wspólne

Wspólne są tu tylko dwie rzeczy: nadawca, bo aplikacja liczy jego wiadomości z ostatniej godziny, i rozmowa, bo jej stan może się zmienić. Transakcja zakłada więc blokady na dwa wiersze, zawsze w tej samej kolejności:

1. wiersz nadawcy, żeby jego wiadomości zapisywały się po kolei, a licznik uwzględniał każdą poprzednią,
2. wiersz rozmowy, żeby nikt nie zmienił jej stanu w połowie wysyłania.

Poziom izolacji spadł do zwykłego Read Committed. Różne osoby piszące w różnych rozmowach nie blokują się teraz nawzajem. Wiadomości jednego nadawcy albo jednej rozmowy czekają na swoją kolej i nie są przerywane. Stała kolejność blokad ogranicza ryzyko zakleszczenia, czyli sytuacji, w której dwie transakcje czekają na siebie nawzajem.

[Kod wysyłania wiadomości](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/domain/messaging/operations/messaging-write.operations.ts) jest publiczny, razem z komentarzem, który opisuje tę decyzję.

## Ile żądań zmieści się w puli połączeń

Drugi problem był prostszy. Serwer trzyma określoną liczbę połączeń z bazą, a każde żądanie zajmuje jedno z nich na czas swoich zapytań. Górną granicę można policzyć na kartce:

```text
żądania na sekundę = liczba połączeń / (zapytania w żądaniu × czas jednego zapytania)
5 połączeń / (10 zapytań × 0,012 s) ≈ 42 żądania na sekundę
```

Pomiar dał mniej: aplikacja zaczynała przekraczać limit czasu przy 35 żądaniach na sekundę. Procesor nie miał z tym nic wspólnego, więc mocniejszy serwer niczego by nie zmienił.

Zmniejszyłem liczbę zapytań przy sprawdzaniu, kto jest zalogowany, i podwoiłem pulę do dziesięciu połączeń. Pula dwudziestu wytrzymywała w pomiarze jeszcze większy ruch, ale w tym samym pomiarze, wykonanym jeszcze przy starym sposobie wysyłania, pojawiły się konflikty zapisu. Dziesięć połączeń na razie wystarcza, więc przy nich zostałem. W kodzie zapisałem, że przed kolejną zmianą trzeba powtórzyć pomiar.

## Wynik

Za granicę przyjąłem czas odpowiedzi: 95% żądań miało się zmieścić w sekundzie. Błędów mogło być najwyżej 1%, a niewykonanych akcji z planu testu najwyżej 5%.

| Pomiar | Przed | Po |
|---|---|---|
| Wiadomości z konfliktem zapisu, 300 symulowanych osób w 2 s | 24% | 0 |
| Najwyższy ruch, przy którym limity były zachowane | 33 żądania/s | 68 żądań/s |
| Ruch, przy którym limity zostały przekroczone | 35 żądań/s | 74 żądania/s |
| Zapytania do bazy w jednym żądaniu | około 10 | 8 |

Po każdym teście skrypt porównywał liczniki z rzeczywistymi wierszami w bazie. Szybszy zapis, który gubi wiadomości, nie byłby poprawą. [Opis testów i zestawienie wyników](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/README.md) są w repozytorium.

## Co z tego wynika dla innych aplikacji

- Za najostrzejszy poziom izolacji płaci się przerwanymi transakcjami. Pasuje do operacji rzadkich, w których pomyłka jest droga. W Nailfolio nadal używam go tam, gdzie aplikacja pilnuje, ile klientek może mieć jedna stylistka.
- Przy częstych zapisach lepiej zablokować dokładnie te wiersze, o które chodzi.
- Zanim dokupisz serwer, policz połączenia i zapytania. Często to one są granicą.
- Zmierz to samo przed zmianą i po niej, na tym samym środowisku. Bez pierwszego pomiaru nie wiadomo, czy zmiana pomogła.
