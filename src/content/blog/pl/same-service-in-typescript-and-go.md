Duże aplikacje często składają się z kilku mniejszych programów, nazywanych usługami, a każdy z nich można napisać w innym języku programowania. W tym artykule porównuję dwie wersje tej samej usługi, jedną w TypeScripcie, a drugą w Go. Piszę go z myślą o programistach i kierownikach zespołów, którzy zastanawiają się, czy warto przepisać część systemu z TypeScriptu na Go.

> **W skrócie:** ta sama usługa magazynowa w Go obsługuje ponad trzy i pół raza więcej zamówień na sekundę niż w TypeScripcie i zużywa jedną piątą pamięci. Dopóki obie nadążają, kupujący nie zauważy różnicy. Najwięcej pracy zajęło ustalenie, co oryginał gwarantował, choć nikt tego nie zapisał.

Łatwo powiedzieć, że język programowania to szczegół implementacji. Sprawdziłem to na usłudze ze sklepu internetowego, która decyduje, czy dla zamówienia wystarczy towaru. Powstały dwie wersje, w TypeScripcie i w Go, a potem jedna zastąpiła drugą, podczas gdy zamówienia wciąż napływały. Reszta systemu miała działać tak, jakby nic się nie zmieniło.

[[figure:swap]]

Obie wersje są publiczne, a testy, które je porównują, są w [osobnym repozytorium](https://github.com/MichalSalek/one-service-many-languages).

## Ile kosztuje ta sama praca

Wersja w TypeScripcie używa Node.js 24, NestJS i Prismy. Wersja w Go obywa się bez frameworka i ORM, czyli warstwy tłumaczącej obiekty na zapytania do bazy. Porównuję więc dwa typowe zestawy narzędzi. Każda usługa dostała jeden procesor.

[[figure:results]]

Tak wypadają obie wersje poniżej limitu procesora, przy 200 zamówieniach i 1000 odczytów stanu na sekundę, oraz przy starcie usługi:

| Pomiar | TypeScript | Go |
|---|---:|---:|
| Połowa odpowiedzi trwa krócej niż | 17 ms | 4 ms |
| 99% odpowiedzi trwa krócej niż | 31 ms | 11 ms |
| Połowa odczytów stanu magazynu trwa krócej niż | 0,9 ms | 0,8 ms |
| Pamięć w spoczynku | 82 MiB | 6 MiB |
| Od uruchomienia do pierwszej odpowiedzi | 1614 ms | 342 ms |
| Rozmiar obrazu | 373 MB | 30 MB |

## Kiedy ta różnica przekłada się na pieniądze

Kupujący nie odróżni 17 ms od 4 ms. Różnica ma znaczenie, gdy usługa dochodzi do limitu procesora, bo wtedy decyduje o liczbie instancji, za które płacisz. Z pomiaru dla jednego procesora wynika taki rachunek, jeśli instancje dzielą się ruchem po równo:

| Ruch w szczycie | Instancje w TypeScripcie | Instancje w Go |
|---|---:|---:|
| 100 zamówień na sekundę | 1 | 1 |
| 1000 zamówień na sekundę | 3 | 1 |
| 2000 zamówień na sekundę | 5 | 2 |

Sto zamówień na sekundę przez całą dobę to ponad osiem milionów zamówień. Większość sklepów nigdy nie zobaczy takiego ruchu, więc ważniejsze jest dla nich, w czym zespół pracuje szybciej i pewniej.

## Szybsza usługa, która odpowiadała później

Pierwszy pomiar mnie zaskoczył. Przy 200 zamówieniach na sekundę środkowy czas odpowiedzi wersji w Go wynosił ponad 50 ms, trzy razy więcej niż w TypeScripcie.

Obie wersje zapisują zdarzenie w tabeli razem ze zmianą stanu magazynu i dopiero stamtąd je wysyłają. Obie zaglądały do tej tabeli co 100 ms.

[[figure:empty-table]]

Sama zmiana języka by tego nie naprawiła, bo opóźnienie wynikało z projektu usługi. Teraz usługa zagląda do tabeli zaraz po zapisaniu zdarzenia. Tę samą poprawkę dostała [wersja w TypeScripcie](https://github.com/MichalSalek/ecommerce-order-platform/commit/d253966) i [wersja w Go](https://github.com/MichalSalek/inventory-service-go/commit/6ea9fe5).

[[figure:relay]]

Szybsza odpowiedź kosztuje więcej czasu procesora. Wcześniej wersja w Go wysyłała około dwudziestu zdarzeń naraz, a teraz wysyła je w mniejszych porcjach. Przy pełnym obciążeniu zdarzenia i tak zbierają się w większe grupy, więc koszt zamówienia w wersji w Go prawie się nie zmienił.

## Co psuje się przy przepisywaniu

Samo przetłumaczenie kodu było mniejszą częścią pracy. Więcej czasu zajęło ustalanie, na jakich zachowaniach oryginału polega reszta systemu, choć nikt ich nie opisał. Każdą z tych różnic łatwo przeoczyć w code review:

| Różnica | Skutek |
|---|---|
| Starszy pakiet `encoding/json` w Go ignoruje wielkość liter w nazwach pól, a JavaScript nie | jedna usługa przyjmuje wiadomość, którą druga odrzuca |
| JavaScript uznaje `1.0` i `1e3` za liczby całkowite, a pole całkowite w Go ich nie przyjmuje | poprawne zamówienia są odkładane jako błędne |
| Parser w Go przyjmuje UUID w klamrach albo bez myślników, a Zod nie | odpowiedzi zawierają identyfikatory, które inne usługi odrzucają |
| Klienty Kafki domyślnie inaczej dzielą partycje, czyli części kolejki | nowa instancja nie dołączy do grupy, w której działają stare |
| `localeCompare` i porównanie bajtów inaczej ustawiają `a_b` i `a-b` | dwie instancje blokują te same produkty w odwrotnej kolejności |

### Błąd, który był w oryginale

Ostatnia różnica okazała się błędem wersji w TypeScripcie. Funkcja `localeCompare` układa kody produktów według ustawień językowych procesu, więc kolejność nie była wszędzie ta sama. Gdy dwie instancje sprzedawały te same produkty, blokowały je w różnej kolejności i czekały na siebie nawzajem, czyli dochodziło do zakleszczenia.

[[figure:deadlocks]]

[Poprawka](https://github.com/MichalSalek/ecommerce-order-platform/commit/989f5a3) skróciła też sam test, nawet z minuty do kilku sekund. W działającym sklepie taki błąd mógłby długo pozostać niezauważony, bo nieudane operacje są ponawiane.

## Jak sprawdzić, że dwie wersje robią to samo

Każda wersja z osobna może działać poprawnie, a mimo to nie współpracować z drugą. Dlatego testy mają cztery poziomy i żaden nie zagląda do kodu:

| Poziom | Na czym polega |
|---|---|
| [Opis niezależny od języka](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/spec/behaviour.md) | zwykłe zdania o tym, co usługa robi |
| [Jeden zestaw testów](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/conformance/service.test.ts) | każda reguła dla jednej instancji sprawdzona przez HTTP, Kafkę i SQL |
| [Zepsute wiadomości](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/conformance/agreement.test.ts) | obie wersje tak samo oceniają 4000 wiadomości, w większości uszkodzonych |
| [Obie naraz](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/conformance/mixed.test.ts) | 300 sztuk i 600 kupujących, a potem podmiana, gdy zamówienia wciąż napływają |

Dzięki losowo zepsutym wiadomościom znalazłem dwa błędy, których nie było na mojej liście przypadków. Gdy pole pojawiało się dwa razy, wersja w Go oceniała pierwszą wartość, choć liczy się ostatnia. Długość tekstu liczyła z kolei w innych jednostkach niż oryginał. Po poprawkach obie wersje tak samo oceniły wszystkie 16 000 wiadomości z czterech uruchomień.

## Podmiana w trakcie sprzedaży

Na koniec uruchomiłem całą platformę na Kubernetesie i podmieniałem wersje usługi podczas składania zamówień, najpierw w jedną stronę, potem w drugą.

[[figure:cluster]]

Stan magazynu zmniejszył się dokładnie o tyle sztuk, ile sprzedano ([surowy wynik](https://github.com/MichalSalek/one-service-many-languages/blob/e5092968553aa79ccdc78beb0396fe494e6537a6/results/2026-12-23-cluster.json)). Podobnie przebiega stopniowe przepisywanie usługi w firmie: przez pewien czas obie wersje pracują razem.

## Co zmienia się razem z językiem

| | TypeScript | Go |
|---|---|---|
| Przerwa po błędzie w obsłudze wiadomości | trzeba wstrzymać partycję i wznowić ją po czasie | każda partycja czeka osobno |
| Sprawdzanie danych | kilka linijek w Zod, typ powstaje sam | osobno typ i osobno reguły w kodzie |
| Zależności | Node.js i około 170 pakietów | jeden plik 25 MB z 39 modułami w środku |
| Gotowe narzędzia | Swagger, zapytania SQL widoczne w śladach żądań, zarządzanie schematem bazy | jest ich mniej |

Projekt pozostał ten sam: jedna transakcja na zamówienie, zapamiętywanie obsłużonych wiadomości i zdarzenie zapisane razem ze zmianą. Wszystkie trzy opisuję na przykładzie płatności w artykule o [webhookach Stripe](/blog/stripe-webhook-delivered-twice/).

## Zanim przepiszesz usługę

- Zmierz, co jest wąskim gardłem. Jeśli usługa czeka na bazę, nowy język niewiele da, co widać też w [teście konfliktów PostgreSQL](/blog/postgresql-write-conflicts-under-load/).
- Spisz zachowanie zwykłymi zdaniami, razem z błędnymi danymi i kolejnością zdarzeń.
- Przygotuj jeden zestaw testów niezależny od kodu i uruchom go najpierw na oryginale.
- Sprawdź obie wersje na wspólnej bazie i w tej samej kolejce, bo tak będą działać podczas przejścia.
- Zaplanuj drogę powrotną i przećwicz ją, zanim będzie potrzebna.
