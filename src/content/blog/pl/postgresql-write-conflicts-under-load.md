> **W skrócie:** poziom izolacji Serializable pilnuje w PostgreSQL całych stron indeksu, więc pod obciążeniem przerywał zapisy, które nie miały ze sobą nic wspólnego. Pomogło przejście na Read Committed i blokada dwóch wierszy. Drugim ograniczeniem okazała się liczba połączeń z bazą, a nie procesor.

W [Nailfolio](/portfolio/service-business-platform/), mojej aplikacji dla stylistek paznokci, klientki piszą do stylistek wiadomości. W teście obciążenia 300 symulowanych osób otworzyło aplikację w ciągu dwóch sekund i 24% wysyłanych przez nie wiadomości skończyło się błędem, bo baza zgłosiła konflikt zapisu.

## Jak zmierzyć opóźnienie bazy na produkcji

Baza na tym samym komputerze odpowiada w ułamku milisekundy. Przy takim teście prawie nic nie czeka w kolejce i wszystko wygląda dobrze. Na produkcji serwer aplikacji i baza stoją w różnych centrach danych, więc każde zapytanie ma do pokonania drogę w obie strony.

Tę drogę da się zmierzyć z zewnątrz, zwykłymi żądaniami HTTP. Wysłałem ich 45, jedno po drugim, i porównałem ten sam odczyt po zalogowaniu i bez logowania. Mediana różnicy wyniosła 69,9 ms, a odczyt po zalogowaniu wykonuje o sześć zapytań do bazy więcej. Jedno zapytanie kosztuje więc około 12 ms, mniej więcej po 6 ms w każdą stronę.

W teście między aplikacją a bazą stanął serwer proxy, który przetrzymuje każdą porcję danych przez 6 ms. To [jeden krótki skrypt](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/latency-proxy.mjs), a przy opóźnieniu 2 ms problem był prawie niewidoczny.

[[figure:conflicts]]

Transakcja złożona z kilku zapytań po 12 ms trwa kilkadziesiąt milisekund, a przy lokalnej bazie tylko kilka. Im dłużej trwa, tym więcej innych transakcji zdąży w tym czasie zapisać coś, co ona już przeczytała.

## Skąd konflikty między niezależnymi rozmowami

Przed zapisem wiadomości aplikacja sprawdza kilka rzeczy: czy te dwie osoby mogą do siebie pisać, ile wiadomości nadawca wysłał w ostatniej godzinie i czy nie jest to powtórzenie po podwójnym kliknięciu. Wszystko działo się w transakcji z poziomem izolacji Serializable, czyli najostrzejszym, jaki ma PostgreSQL.

Na tym poziomie baza zapamiętuje, co transakcja przeczytała. Jeśli druga transakcja zapisze coś, co mogłoby zmienić ten odczyt, jedna z nich może zostać przerwana. Przy odczycie zakresu, na przykład „wiadomości z ostatniej godziny”, PostgreSQL pilnuje jednak całych stron indeksu, a nie pojedynczych wierszy.

[[figure:index-page]]

Zapisy z zupełnie różnych rozmów trafiały na tę samą stronę i baza przerywała jedną z transakcji. Taka transakcja kończy się błędem o kodzie 40001. PostgreSQL [zapowiada to w dokumentacji](https://www.postgresql.org/docs/current/transaction-iso.html): aplikacja, która wybiera Serializable, ma być gotowa na ponawianie.

## Dlaczego ponawianie nie wystarczyło

Aplikacja ponawiała przerwaną transakcję, w sumie do pięciu prób. Przy 300 osobach naraz przerwane transakcje wracały w ten sam tłok i zderzały się z kolejnymi. Każda próba powtarzała też wszystkie zapytania, więc dłużej zajmowała połączenie z bazą, na które czekali inni.

Ponawianie dobrze działa wtedy, gdy konflikt jest rzadkim przypadkiem. Jeśli po pięciu próbach nadal nie przechodzi co czwarta wiadomość, trzeba usunąć jego przyczynę.

## Co zmieniłem: blokada dwóch wierszy

Wspólne są tu tylko dwie rzeczy: nadawca, bo aplikacja liczy jego wiadomości z ostatniej godziny, i rozmowa, bo jej stan może się zmienić. Transakcja zakłada więc blokady na dwa wiersze, zawsze w tej samej kolejności:

1. wiersz nadawcy, żeby jego wiadomości zapisywały się po kolei, a licznik uwzględniał każdą poprzednią,
2. wiersz rozmowy, żeby nikt nie zmienił jej stanu w połowie wysyłania.

```ts
await lockUserForOwnWrites(tx, currentUser.id);
const conversation = await lockConversation(tx, pairId);
```

Poziom izolacji spadł do zwykłego Read Committed. Różne osoby piszące w różnych rozmowach nie blokują się teraz nawzajem. Wiadomości jednego nadawcy albo jednej rozmowy czekają na swoją kolej i nie są przerywane.

[[figure:same-conversation]]

Stała kolejność blokad ogranicza ryzyko zakleszczenia, czyli sytuacji, w której dwie transakcje czekają na siebie nawzajem. [Kod wysyłania wiadomości](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/domain/messaging/operations/messaging-write.operations.ts) jest publiczny, razem z komentarzem, który opisuje tę decyzję.

### Słabsza blokada, która przepuszcza innych

Funkcja `lockUserForOwnWrites` używa `SELECT ... FOR NO KEY UPDATE`, czyli słabszej odmiany popularnego `FOR UPDATE`. Różnica wychodzi przy kluczach obcych. Gdy aplikacja dodaje powiadomienie dla tej samej osoby, PostgreSQL sprawdza, czy jej wiersz istnieje, i zakłada na nim najlżejszą z blokad. `FOR UPDATE` by ją zatrzymał, a słabsza odmiana przepuszcza.

W Nailfolio mocniejsza blokada groziłaby zakleszczeniem: wiadomość stylistki i prośba klientki o wizytę mogłyby czekać na siebie nawzajem. [Komentarz przy tej funkcji](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/application/db/lock-rows.ts) opisuje cały ten przypadek.

### Podwójne kliknięcie „Wyślij”

Ta sama blokada rozwiązuje jeszcze jeden problem. Dwa szybkie kliknięcia uruchamiają dwa równoległe żądania. Drugie czeka na pierwsze, a potem widzi identyczną wiadomość sprzed chwili i zwraca ją, zamiast zapisywać kolejną. Za powtórkę aplikacja uznaje tylko identyczną wiadomość sprzed najwyżej pięciu sekund, więc celowe drugie „ok” wysłane później dotrze.

## Skąd wiadomo, że żadna wiadomość nie zginęła

Szybszy zapis, który gubi dane, nie byłby poprawą. Po każdym teście osobny skrypt porównuje więc stan bazy z tym, co aplikacja potwierdziła użytkownikom. Test kończy się błędem, gdy:

- liczba potwierdzonych wiadomości, wizyt klientek albo wyświetleń profilu różni się od liczby wierszy w bazie,
- licznik zapisany przy koncie nie zgadza się z policzonymi wierszami,
- w dzienniku serwera pojawi się zakleszczenie, konflikt zapisu albo wyczerpana pula połączeń.

## Ile żądań zmieści się w puli połączeń

Drugi problem był prostszy. Serwer trzyma określoną liczbę połączeń z bazą, a każde żądanie zajmuje jedno z nich na czas swoich zapytań. Górną granicę można policzyć na kartce:

```text
żądania na sekundę = liczba połączeń / (zapytania w żądaniu × czas jednego zapytania)
5 połączeń / (10 zapytań × 0,012 s) ≈ 42 żądania na sekundę
```

Pomiar dał mniej: aplikacja zaczynała przekraczać limit czasu przy 35 żądaniach na sekundę. Procesor nie miał z tym nic wspólnego, więc mocniejszy serwer niczego by nie zmienił.

Zmniejszyłem liczbę zapytań przy sprawdzaniu, kto jest zalogowany, i podwoiłem pulę do dziesięciu połączeń. Przy dwudziestu połączeniach aplikacja wytrzymywała jeszcze większy ruch, ale ten test wykonałem przed zmianą sposobu wysyłania i pojawiły się w nim konflikty zapisu. Dziesięć połączeń na razie wystarcza.

### Pułapka: transakcja czeka krócej niż zapytanie

Przy zajętej puli zwykłe zapytanie czekało na wolne połączenie, a transakcja po dwóch sekundach kończyła się błędem 500. Tak działa domyślne ustawienie `maxWait` w Prisma. W efekcie odczyty przechodziły, a zapisy, którym wystarczyłaby chwila dłużej, były odrzucane. Teraz transakcje i zwykłe zapytania czekają tak samo długo.

## Wynik

Ustaliłem trzy limity: 95% żądań ma się zmieścić w sekundzie, błędów może być najwyżej 1%, a niewykonanych akcji z planu testu najwyżej 5%.

[[figure:results]]

Przed zmianą aplikacja mieściła się w limitach do 33 żądań na sekundę i przekraczała je przy 35. Po zmianie te liczby to 68 i 74. Jedno żądanie wysyła teraz do bazy średnio 8 zapytań, a przed zmianą około 10. [Opis testów i zestawienie wyników](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/tests/load/README.md) są w repozytorium.

## Co z tego wynika dla innych aplikacji

- Za najostrzejszy poziom izolacji płaci się przerwanymi transakcjami. Pasuje do operacji rzadkich, w których pomyłka jest droga. W Nailfolio nadal używam go tam, gdzie aplikacja pilnuje, ile klientek może mieć jedna stylistka.
- Przy częstych zapisach lepiej zablokować dokładnie te wiersze, o które chodzi.
- Zanim dokupisz serwer, policz połączenia i zapytania. Często to one są granicą.
- Odtwórz w teście opóźnienie bazy. Bez niego test sprawdza inną aplikację niż ta, z której korzystają ludzie.
- Zmierz to samo przed zmianą i po niej, na tym samym środowisku. Bez pierwszego pomiaru nie wiadomo, czy zmiana pomogła.
