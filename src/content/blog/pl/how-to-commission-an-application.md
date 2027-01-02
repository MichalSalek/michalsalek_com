Ten artykuł jest dla właścicieli firm, którzy chcą zamówić własną aplikację, na przykład do przyjmowania zleceń albo rezerwacji, i nie wiedzą, od czego zacząć rozmowę z wykonawcą. Pokazuję, co warto przygotować wcześniej, o co zapytać i jak porównać dwie oferty. Dzięki temu łatwiej dostać wycenę, która obejmuje to, czego firma naprawdę potrzebuje.

> **W skrócie:** przed rozmową z wykonawcą nie potrzebujesz specyfikacji. Wystarczy opis jednego procesu, trzy prawdziwe zlecenia i odpowiedź na pytanie, po czym poznasz, że aplikacja działa. Oferty porównuj według tego, co obejmują, i zapytaj, co stanie się podczas awarii.

Rozmowa o aplikacji często zaczyna się od listy funkcji: logowanie, panel, powiadomienia, raporty. Z takiej listy trudno cokolwiek wycenić, bo nie mówi, kto i po co będzie z tego korzystał. Poniżej opisuję, co możesz przygotować sam w jedno popołudnie.

## Zacznij od pracy, która zabiera czas

Wybierz jedną czynność, która się powtarza, i policz, ile czasu zajmuje. Rachunek nie musi być dokładny. Ma pokazać, czy aplikacja może się opłacić.

[[figure:cost-of-now]]

W tym przykładzie do odzyskania jest 70 godzin miesięcznie. Z taką liczbą łatwiej ocenić ofertę i zdecydować, od czego zacząć. Jeśli z rachunku wychodzi godzina w miesiącu, lepiej poszukać innego procesu albo gotowego programu.

## Opisz proces na jednej stronie

Wykonawca zna technologię, ale Twoją pracę musi dopiero poznać. Pomaga pięć krótkich odpowiedzi. Tak mogłyby wyglądać w firmie serwisowej:

| Pytanie | Przykładowa odpowiedź |
|---|---|
| Co rozpoczyna pracę? | klient dzwoni albo pisze, że zepsuł się piec |
| Kto się tym zajmuje? | biuro przyjmuje zgłoszenie, a serwisant jedzie na miejsce |
| Co trzeba zapisać? | adres, model pieca, zdjęcie tabliczki znamionowej, termin |
| Co jest wynikiem? | podpisany protokół i faktura |
| Gdzie dziś giną informacje? | zdjęcia zostają w telefonie serwisanta |

Do tego dołącz trzy prawdziwe zlecenia: jedno zwykłe, jedno trudne i jedno, które poszło źle. Usuń z nich dane osobowe. Trudne zlecenie jest dla wykonawcy szczególnie cenne, bo widać w nim wyjątki.

## Ustal, co wejdzie do pierwszej wersji

Pierwsza wersja ma obsłużyć jeden proces od początku do końca. Resztę lepiej dopisać po kilku tygodniach używania, bo wtedy wiadomo, czego naprawdę brakuje.

| Funkcja | Kiedy |
|---|---|
| Przyjęcie zgłoszenia i zdjęcia z naprawy | w pierwszej wersji |
| Lista zleceń serwisanta w telefonie | w pierwszej wersji |
| Protokół z podpisem klienta | w pierwszej wersji |
| Automatyczna faktura | później, gdy protokoły będą kompletne |
| Raport dla właściciela | później, po miesiącu zbierania danych |
| Strona, na której klient widzi swoje zlecenia | później, jeśli klienci o nią pytają |

[[figure:journey]]

## Zapisz, po czym poznasz, że aplikacja działa

Wymaganie „ma być intuicyjna” trudno sprawdzić. Przykład z konkretną osobą i wynikiem sprawdzisz w minutę. Dobrze, żeby kilka takich zdań trafiło do umowy:

| Trudno sprawdzić | Łatwo sprawdzić |
|---|---|
| aplikacja działa szybko | lista zleceń otwiera się w telefonie w dwie sekundy |
| dane są bezpieczne | były pracownik nie otworzy zlecenia, nawet jeśli ma do niego link |
| zdjęcia się zapisują | zdjęcie zrobione bez zasięgu wysyła się samo, gdy wróci sieć |
| zgłoszenia nie giną | każde zgłoszenie ma numer, który klient dostaje od razu |

## Pięć pytań, które warto zadać wykonawcy

Aplikację, w której wszystko idzie zgodnie z planem, pokaże każdy. Różnicę widać w odpowiedziach na pytania o to, co się dzieje, gdy coś pójdzie nie tak.

| Pytanie | Co powinno być w odpowiedzi |
|---|---|
| Co się stanie, gdy informacja o tej samej wpłacie przyjdzie dwa razy? | aplikacja rozpozna powtórkę i zapisze jedną wpłatę |
| Co zobaczy pracownik, gdy zewnętrzny program nie odpowiada? | komunikat, a dane zostaną zapisane i wysłane ponownie |
| Jak sprawdzacie aplikację przed oddaniem zmian? | testy uruchamiane przy każdej zmianie i próba na kopii danych |
| Ile osób naraz może z niej korzystać? | wynik pomiaru albo plan, jak to zmierzyć |
| Co dostanę, jeśli zakończymy współpracę? | kod, dane, dostępy i instrukcja uruchomienia |

Pierwsze pytanie wygląda na drobiazg, ale dwukrotne zapisanie tej samej wpłaty oznacza pomyłki w rozliczeniach.

[[figure:paid-twice]]

Jak to wygląda od środka, opisałem w artykule o [powtarzających się powiadomieniach o płatności](/blog/stripe-webhook-delivered-twice/). Liczbie osób korzystających naraz poświęciłem [osobny tekst](/blog/postgresql-write-conflicts-under-load/). W teście z 300 symulowanymi osobami co czwarta wiadomość kończyła się błędem, dopóki nie zmieniłem sposobu zapisu w bazie.

## Jak porównać dwie oferty

Oferty często różnią się zakresem, a brakujący punkt łatwo przeoczyć. Rozpisz obie według tych samych punktów i dopiero wtedy patrz na cenę.

| Co obejmuje | Oferta A | Oferta B |
|---|---|---|
| Ekrany i podstawowe działanie | tak | tak |
| Przeniesienie obecnych danych | osobno płatne | tak, z próbą na kopii |
| Obsługa błędów i powtórek | brak informacji | opisana na przykładach |
| Testy | „na koniec” | przy każdej zmianie |
| Szkolenie zespołu | nie | jedno spotkanie i instrukcja |
| Poprawki po uruchomieniu | płatne według stawki godzinowej | w ustalonym okresie i zakresie |

W tym przykładzie oferta A może być tańsza na papierze. Brakujące prace i tak trzeba będzie wykonać, tylko później i często w pośpiechu. Poproś więc o uzupełnienie oferty, zanim porównasz kwoty.

## Na kogo zapisać domenę, serwer i kod

Ustal to przed pierwszą płatnością, bo później trudniej to zmienić.

| Element | Jak to ustalić |
|---|---|
| Domena i poczta | na Twoją firmę |
| Serwer i baza danych | na Twoją firmę, wykonawca dostaje dostęp |
| Konto operatora płatności | na Twoją firmę |
| Kod aplikacji | według umowy, z kopią w repozytorium Twojej firmy, czyli magazynie kodu |
| Kopie zapasowe | w miejscu, do którego masz dostęp bez wykonawcy |

## Plan na pierwszy miesiąc

Na uruchomieniu praca się nie kończy. Najwięcej uwag pojawia się wtedy, gdy aplikacji zaczynają używać ludzie, którzy nie brali udziału w rozmowach.

[[figure:after-launch]]

Po miesiącu wróć do rachunku z początku i sprawdź, ile ta sama czynność zajmuje teraz. Łatwiej wtedy zdecydować, czy i w co inwestować dalej.

## Co przygotować przed pierwszą rozmową

- jedna czynność i czas, który dziś zabiera,
- odpowiedzi na pięć pytań o proces,
- trzy zlecenia bez danych osobowych,
- nazwy programów, z których teraz korzystasz,
- dwa lub trzy zdania o tym, po czym poznasz, że aplikacja działa.

Jeśli czegoś z tej listy nie masz, i tak możesz [napisać do mnie](/contact/). Brakujące odpowiedzi ustalimy w rozmowie. Zakres takich prac opisuję na stronie o [aplikacjach na zamówienie](/software/custom-software/).
