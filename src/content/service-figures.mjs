// Figures of offer pages: concrete examples that replace general description. `after` counts the paragraphs of a chapter.
// `source` borrows a figure from an article. Examples are possibilities and say so; they never describe a client.
const t = (pl, en) => ({pl, en});
const table = (id, chapter, after, title, caption, columns, rows) => ({id, chapter, after, figure: {type: 'table', title, ...(caption ? {caption} : {}), columns, rows}});
const drawn = (id, chapter, after, figure) => ({id, chapter, after, figure});
const borrowed = (chapter, after, source) => ({chapter, after, source});
const yes = t('tak', 'yes'), no = t('nie', 'no');
const example = t('Przykładowe dane.', 'Example data.');

export const serviceFigures = {
    '/software/ai-automation/': [
        table('enquiry', 'review', 1, t('Z wiadomości do wpisu', 'From a message to a record'), t('Przykład. Klientka pisze: „Dzień dobry, chcę zamówić rolety do trzech okien, najlepiej po 15 stycznia. Wymiary są w załączniku”.', 'Example. A customer writes: “Hello, I would like to order blinds for three windows, ideally after 15 January. The measurements are attached.”'),
            [t('Pole', 'Field'), t('Propozycja AI', 'AI suggestion'), t('Co robi pracownik', 'What the employee does')], [
                [t('Usługa', 'Service'), t('rolety okienne', 'window blinds'), t('zatwierdza', 'approves')],
                [t('Liczba okien', 'Number of windows'), '3', t('zatwierdza', 'approves')],
                [t('Termin', 'Date'), t('po 15 stycznia', 'after 15 January'), t('potwierdza z klientką', 'confirms with the customer')],
                [t('Wymiary', 'Measurements'), t('odczytane z załącznika', 'read from the attachment'), t('porównuje z załącznikiem', 'compares with the attachment')],
                [t('Adres montażu', 'Installation address'), t('brak w wiadomości', 'missing from the message'), t('pyta klientkę', 'asks the customer')],
            ]),
        table('rule-or-ai', 'scope', 2, t('Reguła czy AI', 'A rule or AI'), undefined,
            [t('Zadanie', 'Task'), t('Co wystarczy', 'What it takes'), t('Dlaczego', 'Why')], [
                [t('Przydzielenie zgłoszenia według wybranej usługi', 'Assigning a request by the selected service'), t('reguła', 'a rule'), t('klient sam wybrał usługę z listy', 'the customer chose the service from a list')],
                [t('Przypomnienie przed terminem', 'A reminder before a deadline'), t('reguła', 'a rule'), t('potrzebna jest tylko data', 'only the date is needed')],
                [t('Rozpoznanie sprawy na podstawie swobodnego opisu', 'Working out the issue from free text'), 'AI', t('każdy pisze inaczej', 'everyone writes differently')],
                [t('Odczytanie faktur o różnych układach', 'Reading invoices with different layouts'), 'AI', t('na każdej kwota może być w innym miejscu', 'the amount can be in a different place on each')],
                [t('Odpowiedź na podstawie firmowych dokumentów', 'An answer based on company documents'), t('AI ze wskazaniem źródła', 'AI that names its source'), t('trzeba znaleźć właściwy fragment', 'the right passage has to be found')],
            ]),
        table('when-it-fails', 'failure', 0, t('Gdy coś pójdzie nie tak', 'When something goes wrong'), t('Przykładowe ustalenia.', 'Example arrangements.'),
            [t('Sytuacja', 'Situation'), t('Co robi aplikacja', 'What the application does'), t('Co widzi pracownik', 'What the employee sees')], [
                [t('Usługa AI nie odpowiada', 'The AI service does not respond'), t('próbuje ponownie w ustalonych odstępach', 'tries again at agreed intervals'), t('sprawa oznaczona jako czekająca', 'a case marked as waiting')],
                [t('Odpowiedzi AI nie da się wpisać do pól', 'The AI response does not fit the fields'), t('pyta jeszcze raz, a potem przekazuje sprawę pracownikowi', 'asks once more, then passes the case to an employee'), t('wiadomość bez propozycji', 'the message without a suggestion')],
                [t('Ta sama wiadomość przychodzi drugi raz', 'The same message arrives twice'), t('rozpoznaje ją i nie tworzy drugiego wpisu', 'recognises it and adds no second record'), t('nadal jeden wpis', 'still one record')],
                [t('W dokumencie brakuje danych', 'Information is missing from the document'), t('zostawia puste pole', 'leaves the field empty'), t('pole do uzupełnienia', 'a field to fill in')],
            ]),
    ],
    '/software/integrations/': [
        table('three-ways', 'connection', 1, t('Trzy sposoby połączenia programów', 'Three ways to connect programs'), undefined,
            [t('Sposób', 'Method'), t('Kiedy pasuje', 'When it fits'), t('Kiedy docierają dane', 'When data arrives')], [
                [t('Gotowe połączenie w programie', 'A built-in connection'), t('producent przewidział je razem z potrzebnymi polami', 'the vendor offers it and it has the fields you need'), t('zwykle od razu', 'usually at once')],
                [t('API, czyli interfejs do wymiany danych', 'An API, an interface for exchanging data'), t('potrzebujesz własnych zasad lub pól', 'you need your own rules or fields'), t('od razu albo co kilka minut', 'at once or every few minutes')],
                [t('Import i eksport plików', 'File import and export'), t('program nie ma API', 'the program has no API'), t('na przykład raz dziennie', 'once a day, for example')],
            ]),
        table('same-order', 'matching', 1, t('To samo zamówienie w dwóch programach', 'The same order in two programs'), example,
            [t('Pole', 'Field'), t('Sklep', 'Shop'), t('Program magazynowy', 'Warehouse program'), t('Kto decyduje', 'Which one decides')], [
                [t('Numer zamówienia', 'Order number'), '1047', '1047', t('sklep', 'shop')],
                [t('Płatność', 'Payment'), t('opłacone', 'paid'), t('opłacone', 'paid'), t('sklep', 'shop')],
                [t('Adres', 'Address'), t('Lipowa 8, Kraków', '8 Lipowa St, Kraków'), t('Lipowa 8, Kraków', '8 Lipowa St, Kraków'), t('sklep', 'shop')],
                [t('Etap', 'Stage'), t('wysłane', 'dispatched'), t('wydane z magazynu', 'released from the warehouse'), t('program magazynowy', 'warehouse program')],
                [t('Numer zlecenia', 'Job number'), 'ZL-218', 'ZL-218', t('program magazynowy', 'warehouse program')],
            ]),
        drawn('two-failures', 'recovery', 0, {type: 'sequences', title: t('Dwie typowe sytuacje', 'Two typical situations'), rows: [
            {label: t('Program nie odpowiada', 'A program does not respond'), steps: [{text: t('Zamówienie 1047 jest opłacone', 'Order 1047 is paid')}, {text: t('Program magazynowy nie odpowiada', 'The warehouse program does not respond'), tone: 'stop'}, {text: t('Integracja ponawia próbę później', 'The integration tries again later')}, {text: t('Powstaje jedno zlecenie', 'One job is created'), tone: 'done'}]},
            {label: t('Ta sama informacja przychodzi dwa razy', 'The same information arrives twice'), steps: [{text: t('Zamówienie 1047 ma już zlecenie', 'Order 1047 already has a job')}, {text: t('Sklep przekazuje to zamówienie drugi raz', 'The shop sends the order again'), tone: 'stop'}, {text: t('Integracja sprawdza numer', 'The integration checks the number')}, {text: t('Nadal jest jedno zlecenie', 'There is still one job'), tone: 'done'}]},
        ]}),
        table('running-costs', 'operation', 0, t('Co składa się na koszt działania', 'What makes up the running cost'), undefined,
            [t('Pozycja', 'Item'), t('Komu płacisz', 'Who you pay'), t('Od czego zależy', 'What it depends on')], [
                [t('Licencje programów', 'Program licences'), t('ich producentom', 'their vendors'), t('liczba kont i wersja produktu', 'number of accounts and product version')],
                [t('Opłaty za API', 'API charges'), t('producentom, którzy je pobierają', 'vendors that charge for it'), t('liczba zapytań', 'number of requests')],
                [t('Serwer integracji', 'Integration server'), t('dostawcy hostingu', 'the hosting provider'), t('liczba operacji i czas przechowywania historii', 'number of operations and how long history is kept')],
                [t('Utrzymanie', 'Maintenance'), t('firmie, która się nim zajmuje', 'the company that takes care of it'), t('zakres nadzoru i czas reakcji', 'scope of monitoring and response time')],
            ]),
    ],
    '/software/automation/': [
        drawn('one-request', 'pause', 1, {type: 'timeline', title: t('Jedno zgłoszenie serwisowe', 'One service request'), caption: t('Przykład z ustalonymi regułami.', 'An example with agreed rules.'), events: [
            {time: '09:02', title: t('Klient wysyła formularz', 'The customer submits a form'), detail: t('System sprawdza wymagane pola i nadaje numer 318.', 'The system checks the required fields and assigns number 318.')},
            {time: '09:02', title: t('Powstaje zadanie', 'A task is created'), detail: t('Trafia do serwisanta odpowiedzialnego za tę usługę, a klient dostaje potwierdzenie.', 'It goes to the technician responsible for the service, and the customer gets a confirmation.')},
            {time: '09:40', tone: 'stop', title: t('Potrzebna jest zgoda', 'Approval is needed'), detail: t('Koszt naprawy przekracza ustaloną kwotę, więc sprawa czeka na przełożonego.', 'The cost of the repair is over the agreed limit, so the case waits for a manager.')},
            {time: t('Dzień później, 09:40', 'A day later, 09:40'), title: t('Przypomnienie', 'Reminder'), detail: t('Po dobie bez decyzji przełożony dostaje wiadomość.', 'After a day without a decision the manager gets a message.')},
            {time: t('Dzień później, 10:15', 'A day later, 10:15'), tone: 'done', title: t('Zgoda', 'Approval'), detail: t('Zadanie wraca do serwisanta, a klient widzi nowy status.', 'The task returns to the technician and the customer sees the new status.')},
        ]}),
        table('triggers', 'workflow', 0, t('Co może uruchomić automatyzację', 'What can start an automation'), t('Przykładowe reguły.', 'Example rules.'),
            [t('Zdarzenie', 'Event'), t('Warunek', 'Condition'), t('Co dzieje się samo', 'What happens by itself')], [
                [t('Nowe zgłoszenie', 'A new request'), t('wypełnione wymagane pola', 'required fields are filled in'), t('powstaje zadanie, a klient dostaje potwierdzenie', 'a task is created and the customer gets a confirmation')],
                [t('Zbliża się termin', 'A deadline approaches'), t('zostały dwa dni, a zadanie jest otwarte', 'two days are left and the task is open'), t('odpowiedzialna osoba dostaje przypomnienie', 'the person responsible gets a reminder')],
                [t('Praca zakończona', 'Work is finished'), t('serwisant zmienił status', 'the technician has changed the status'), t('zlecenie trafia do rozliczenia', 'the job goes to invoicing')],
                [t('Faktura po terminie', 'An overdue invoice'), t('trzy dni po terminie nadal nie ma wpłaty', 'no payment three days after the due date'), t('klient dostaje przypomnienie o płatności', 'the customer gets a payment reminder')],
            ]),
        table('stops', 'exceptions', 0, t('Co się dzieje w nietypowych sytuacjach', 'What happens in unusual situations'), t('Przykładowe ustalenia.', 'Example arrangements.'),
            [t('Sytuacja', 'Situation'), t('Co robi automatyzacja', 'What the automation does'), t('Co robi pracownik', 'What the employee does')], [
                [t('Brakuje danych', 'Information is missing'), t('prosi klienta o uzupełnienie', 'asks the customer to provide it'), t('czeka na odpowiedź', 'waits for the answer')],
                [t('Zgłoszenie przyszło drugi raz', 'The request arrived twice'), t('dołącza je do istniejącej sprawy', 'adds it to the existing case'), t('prowadzi jedną sprawę', 'handles one case')],
                [t('Program nie odpowiada', 'A program does not respond'), t('ponawia próbę i oznacza opóźnienie', 'tries again and marks the delay'), t('w razie potrzeby wznawia ręcznie', 'restarts it by hand if needed')],
                [t('Przełożony odmówił', 'The manager refused'), t('kończy proces i zapisuje powód', 'ends the workflow and saves the reason'), t('kontaktuje się z klientem', 'contacts the customer')],
            ]),
    ],
    '/software/custom-software/': [
        table('permissions', 'roles', 1, t('Kto co może zrobić', 'Who can do what'), t('Przykład firmy serwisowej.', 'Example of a service business.'),
            [t('Działanie', 'Action'), t('Klient', 'Customer'), t('Pracownik', 'Employee'), t('Kierownik', 'Manager')], [
                [t('Dodanie zgłoszenia ze zdjęciami', 'Adding a request with photographs'), yes, yes, yes],
                [t('Podgląd spraw', 'Viewing cases'), t('własne', 'own'), t('przydzielone', 'assigned'), t('wszystkie', 'all')],
                [t('Zmiana terminu', 'Changing the date'), t('prosi o zmianę', 'requests it'), t('proponuje', 'suggests it'), t('zatwierdza', 'approves it')],
                [t('Zmiana statusu', 'Changing the status'), no, yes, yes],
                [t('Zatwierdzenie wykonania', 'Approving completed work'), no, no, yes],
            ]),
        table('where-to-start', 'fit', 0, t('Od czego zacząć', 'Where to start'), undefined,
            [t('Twoja sytuacja', 'Your situation'), t('Rozsądny początek', 'A sensible start')], [
                [t('Gotowy program robi prawie wszystko, czego potrzebujesz', 'An existing product does almost everything you need'), t('konfiguracja programu i dodanie brakującego połączenia', 'setting it up and adding one missing connection')],
                [t('Obecny program działa, ale brakuje mu funkcji', 'Your current software works but lacks a feature'), t('rozbudowa tego, co już masz', 'extending what you already have')],
                [t('Praca odbywa się w arkuszach i wiadomościach', 'Work happens in spreadsheets and messages'), t('pierwsza wersja aplikacji dla jednego procesu', 'a first version of an application for one process')],
            ]),
        table('what-if', 'fit', 2, t('Co się stanie, gdy coś pójdzie nie tak', 'If something goes wrong'), t('Przykładowe ustalenia.', 'Example arrangements.'),
            [t('Sytuacja', 'Situation'), t('Co widzi użytkownik', 'What the user sees'), t('Co robi system', 'What the system does')], [
                [t('Połączenie zrywa się przy zapisie', 'The connection drops during a save'), t('wpisane dane zostają, można spróbować ponownie', 'entered data stays and the save can be retried'), t('zapisuje sprawę najwyżej raz', 'saves the case at most once')],
                [t('Ktoś klika „Zapłać” dwa razy', 'Someone clicks “Pay” twice'), t('jedno potwierdzenie', 'one confirmation'), t('pomija drugą próbę', 'ignores the second attempt')],
                [t('Płatność przychodzi z opóźnieniem', 'A payment arrives late'), t('status „czekamy na potwierdzenie”', 'the status “waiting for confirmation”'), t('przekazuje zamówienie do realizacji po informacji od operatora', 'processes the order once the provider confirms')],
                [t('Dwie osoby zmieniają ten sam termin', 'Two people change the same date'), t('druga widzi, że termin już się zmienił', 'the second person sees that it has changed'), t('nie nadpisuje pierwszej zmiany', 'does not overwrite the first change')],
            ]),
        table('acceptance', 'acceptance', 0, t('Kryteria odbioru na przykładach', 'Acceptance criteria as examples'), undefined,
            [t('Kto i co robi', 'Who does what'), t('Co zapisuje system', 'What the system stores'), t('Wynik', 'Result')], [
                [t('Klient wysyła zgłoszenie z trzema zdjęciami', 'A customer sends a request with three photographs'), t('sprawę z numerem i zdjęciami', 'a case with a number and the photographs'), t('klient widzi numer i status „przyjęta”', 'the customer sees the number and the status “received”')],
                [t('Pracownik oznacza sprawę jako wykonaną', 'An employee marks a case as done'), t('datę i osobę', 'the date and the person'), t('kierownik widzi ją na liście do zatwierdzenia', 'the manager sees it on the approval list')],
                [t('Klient otwiera link do cudzej sprawy', 'A customer opens a link to someone else’s case'), t('próbę dostępu', 'the access attempt'), t('dostaje odmowę', 'access is refused')],
            ]),
    ],
    '/software/websites/': [
        table('questions', 'enquiry', 1, t('Pytania klienta i miejsce na odpowiedź', 'Customer questions and where the answers are'), t('Przykład strony firmy montażowej.', 'Example of an installation business’s website.'),
            [t('Pytanie klienta', 'Customer’s question'), t('Gdzie jest odpowiedź', 'Where the answer is')], [
                [t('Czy robicie to, czego potrzebuję?', 'Do you do what I need?'), t('osobna strona każdej usługi', 'a separate page for each service')],
                [t('Czy dojeżdżacie do mojej miejscowości?', 'Do you come to my town?'), t('obszar działania przy opisie usługi i na stronie kontaktowej', 'the coverage area next to the service and on the contact page')],
                [t('Jak wyglądają wasze prace?', 'What does your work look like?'), t('zdjęcia wykonanych montaży z krótkim opisem', 'photographs of finished installations with a short description')],
                [t('Co muszę przygotować?', 'What do I need to prepare?'), t('lista wymiarów i zdjęć potrzebnych do wyceny', 'a list of the measurements and photographs needed for a quote')],
                [t('Czy moja wiadomość dotarła?', 'Did my message arrive?'), t('potwierdzenie po wysłaniu formularza', 'a confirmation after the form is sent')],
            ]),
        table('before-launch', 'publication', 0, t('Lista przed publikacją', 'A checklist before launch'), undefined,
            [t('Co sprawdzamy', 'What we check'), t('Kiedy jest gotowe', 'When it is ready')], [
                [t('Dane firmy', 'Company details'), t('potwierdzasz nazwę, adres, telefon i odbiorcę wiadomości', 'you confirm the name, address, phone number and message recipient')],
                [t('Formularz', 'Form'), t('testowe zapytanie trafia do właściwej osoby', 'a test enquiry reaches the right person')],
                [t('Telefon i komputer', 'Phone and computer'), t('każda podstrona jest czytelna bez przesuwania w bok', 'every page is readable without scrolling sideways')],
                [t('Adresy starych podstron', 'Old web addresses'), t('prowadzą do nowych odpowiedników', 'they lead to their new counterparts')],
                [t('Wersje językowe', 'Language versions'), t('każda ma komplet treści i działające linki', 'each has complete content and working links')],
            ]),
    ],
    '/software/reporting/': [
        table('sample-report', 'question', 1, t('Zamówienia, które czekają na wysyłkę', 'Orders waiting to be dispatched'), t('Przykładowy raport, stan na 24 grudnia, 7:00.', 'An example report, as of 24 December, 7:00.'),
            [t('Zamówienie', 'Order'), t('Opłacone', 'Paid'), t('Czeka', 'Waiting'), t('Uwaga', 'Note')], [
                ['1047', t('21 grudnia', '21 December'), t('3 dni', '3 days'), t('brak towaru', 'out of stock')],
                ['1052', t('22 grudnia', '22 December'), t('2 dni', '2 days'), t('adres do potwierdzenia', 'address to confirm')],
                ['1058', t('23 grudnia', '23 December'), t('1 dzień', '1 day'), t('gotowe do wysyłki', 'ready to dispatch')],
                ['1060', t('brak danych', 'no data'), t('nie wiadomo', 'unknown'), t('sprawdź u operatora płatności', 'check with the payment provider')],
            ]),
        drawn('one-sales-figure', 'definitions', 0, {type: 'bars', title: t('Jedna sprzedaż, cztery wyniki', 'One week of sales, four results'), caption: t('Przykład: te same zamówienia z jednego tygodnia.', 'Example: the same orders from one week.'), groups: [{bars: [
            {label: t('Wszystkie złożone zamówienia', 'All orders placed'), value: 12400, text: t('12 400 zł', 'PLN 12,400')},
            {label: t('Bez anulowanych', 'Without cancelled orders'), value: 11600, text: t('11 600 zł', 'PLN 11,600')},
            {label: t('Bez anulowanych i zwrotów', 'Without cancellations and returns'), value: 10500, text: t('10 500 zł', 'PLN 10,500')},
            {label: t('To samo bez 23% VAT', 'The same without 23% VAT'), value: 8537, text: t('8537 zł', 'PLN 8,537'), tone: 'accent'},
        ]}]}),
        table('missing-data', 'definitions', 1, t('Gdy dane są niepełne lub niepewne', 'When data is incomplete or uncertain'), t('Przykładowe ustalenia.', 'Example arrangements.'),
            [t('Sytuacja', 'Situation'), t('Co pokazuje raport', 'What the report shows')], [
                [t('Sklep nie odpowiedział o 6:00', 'The shop did not respond at 6:00'), t('ostatni poprawny wynik z godziną i ostrzeżeniem', 'the last correct result with its time and a warning')],
                [t('Nie ma informacji o płatności', 'There is no payment information'), t('„brak danych” zamiast 0 zł', '“no data” instead of PLN 0')],
                [t('Ta sama sprawa ma dwa wpisy', 'The same case has two records'), t('jeden wiersz z oznaczeniem duplikatu', 'one row marked as a duplicate')],
                [t('Źródło zmieniło format danych', 'A source changed its data format'), t('wiadomość do osoby odpowiedzialnej zamiast błędnego zestawienia', 'no report, and an alert to the person in charge')],
            ]),
        table('recipients', 'access', 0, t('Kto co dostaje', 'Who gets what'), t('Przykładowy podział.', 'An example breakdown.'),
            [t('Odbiorca', 'Recipient'), t('Co widzi', 'What they see'), t('Postać', 'Format')], [
                [t('Właściciel', 'Owner'), t('całe podsumowanie', 'the full summary'), t('panel po zalogowaniu', 'a dashboard after signing in')],
                [t('Kierownik magazynu', 'Warehouse manager'), t('zamówienia do wysłania', 'orders to dispatch'), t('e-mail co rano', 'an email every morning')],
                [t('Handlowiec', 'Salesperson'), t('swoich klientów', 'their own customers'), t('panel po zalogowaniu', 'a dashboard after signing in')],
                [t('Księgowość', 'Accounts'), t('kwoty netto, VAT oraz korekty', 'net amounts, VAT and corrections'), t('arkusz raz w miesiącu', 'a spreadsheet once a month')],
            ]),
    ],
    '/software/architecture/': [
        drawn('where-time-goes', 'requirements', 1, {type: 'bars', title: t('Najpierw pomiar, potem zmiana', 'Measure first, then change'), caption: t('Przykład: 480 ms od kliknięcia do wyniku, w tym osiem zapytań do bazy po 30 ms.', 'Example: 480 ms from click to result, including eight database queries of 30 ms each.'), groups: [
            {label: t('Na co schodzi czas', 'Where the time goes'), max: 240, bars: [
                {label: t('Zapytania do bazy', 'Database queries'), value: 240, text: '240 ms', tone: 'accent'},
                {label: t('Sieć', 'Network'), value: 90, text: '90 ms'},
                {label: t('Kod serwera', 'Server code'), value: 90, text: '90 ms'},
                {label: t('Przeglądarka', 'Browser'), value: 60, text: '60 ms'},
            ]},
            {label: t('O ile skróci się czas', 'What a change would save'), max: 240, bars: [
                {label: t('Osiem zapytań połączonych w dwa', 'Eight queries merged into two'), value: 180, text: '180 ms', tone: 'accent'},
                {label: t('Dwa razy szybszy kod serwera', 'Server code twice as fast'), value: 45, text: '45 ms'},
            ]},
        ]}),
        table('when-to-use', 'boundaries', 2, t('Kiedy co stosować', 'What to use and when'), undefined,
            [t('Rozwiązanie', 'Approach'), t('Kiedy pomaga', 'When it helps'), t('Kiedy wystarczy coś prostszego', 'When something simpler is enough')], [
                [t('Moduły w jednej aplikacji', 'Modules in one application'), t('zamówienia, płatności i powiadomienia mają własne reguły', 'orders, payments and notifications have their own rules'), t('mały program z jednym zadaniem', 'a small program with one task')],
                ['Domain-Driven Design', t('dużo reguł i wyjątków, które zna tylko firma', 'many rules and exceptions that only the business knows'), t('zwykły zapis i odczyt danych', 'plain saving and reading of data')],
                [t('CQRS, czyli osobny zapis i odczyt', 'CQRS, separate writes and reads'), t('odczytów jest dużo więcej i wyglądają inaczej niż zapis', 'there are far more reads and they look different from the writes'), t('jeden widok na jedną tabelę', 'one view of one table')],
                [t('Osobna usługa', 'A separate service'), t('jedna część ma zupełnie inne obciążenie', 'one part has a completely different load'), t('obciążenie jest podobne jak w reszcie aplikacji', 'the load is similar to the rest of the application')],
            ]),
        table('history', 'history', 1, t('Historia jednej reklamacji', 'The history of one claim'), example,
            [t('Kiedy', 'When'), t('Kto', 'Who'), t('Co się zmieniło', 'What changed')], [
                [t('3 grudnia, 10:12', '3 December, 10:12'), t('klientka', 'customer'), t('zgłoszenie uszkodzonej paczki', 'reported a damaged parcel')],
                [t('3 grudnia, 10:12', '3 December, 10:12'), t('system', 'system'), t('numer R-77, status „przyjęta”', 'number R-77, status “received”')],
                [t('4 grudnia, 09:30', '4 December, 09:30'), t('pracownik magazynu', 'warehouse employee'), t('status „uznana”, zwrot 129 zł', 'status “approved”, refund of PLN 129')],
                [t('4 grudnia, 09:31', '4 December, 09:31'), t('system', 'system'), t('zwrot zlecony operatorowi płatności', 'refund requested from the payment provider')],
                [t('5 grudnia, 14:05', '5 December, 14:05'), t('operator płatności', 'payment provider'), t('zwrot wykonany', 'refund completed')],
            ]),
    ],
    '/software/frontend/': [
        table('states', 'action', 1, t('Stany jednego przycisku „Zapisz”', 'The states of one “Save” button'), undefined,
            [t('Stan', 'State'), t('Co widzi użytkownik', 'What the user sees'), t('Co może zrobić', 'What they can do')], [
                [t('Oczekiwanie', 'Waiting'), t('„Zapisuję” i nieaktywny przycisk', '“Saving” and an inactive button'), t('poczekać, dane zostają w polach', 'wait, the data stays in the fields')],
                [t('Powodzenie', 'Success'), t('„Zapisano o 14:05”', '“Saved at 14:05”'), t('przejść dalej', 'move on')],
                [t('Błąd w danych', 'An error in the data'), t('komunikat przy polu: „Podaj datę późniejszą niż dzisiejsza”', 'a message next to the field: “Enter a date later than today”'), t('poprawić wskazane pole', 'correct that field')],
                [t('Brak połączenia', 'No connection'), t('„Brak potwierdzenia zapisu. Dane są nadal w formularzu”', '“The save is not confirmed. Your data is still in the form”'), t('zapisać ponownie', 'save again')],
            ]),
        table('unsaved-work', 'draft', 1, t('Co zrobić z niezapisaną pracą', 'What to do with unsaved work'), t('Przykładowe ustalenia.', 'Example arrangements.'),
            [t('Rodzaj danych', 'Kind of data'), t('Po zerwaniu połączenia', 'After the connection drops'), t('Dlaczego', 'Why')], [
                [t('Długi opis zlecenia', 'A long job description'), t('szkic zostaje na urządzeniu', 'a draft stays on the device'), t('ponowne wpisywanie zajmuje dużo czasu', 'retyping takes a lot of time')],
                [t('Dane osobowe na wspólnym tablecie', 'Personal data on a shared tablet'), t('szkic znika po wylogowaniu', 'the draft disappears after signing out'), t('następna osoba nie powinna ich zobaczyć', 'the next person should not see it')],
                [t('Płatność', 'A payment'), t('sprawdzenie poprzedniej próby', 'the previous attempt is checked'), t('mogła już dotrzeć do serwera', 'it may have reached the server')],
                [t('Zadanie wykonane w terenie', 'A task finished on site'), t('kolejka i wysłanie po odzyskaniu sieci', 'it is queued and sent once the network is back'), t('pracownik bywa poza zasięgiem', 'the employee is sometimes out of range')],
            ]),
        table('browser-checks', 'system', 2, t('Co sprawdzamy w przeglądarce', 'What we check in the browser'), undefined,
            [t('Obszar', 'Area'), t('Przykład', 'Example')], [
                [t('Zapis', 'Saving'), t('dane są na miejscu po odświeżeniu strony', 'the data is there after the page is refreshed')],
                [t('Uprawnienia', 'Permissions'), t('pracownik nie otworzy sprawy innego zespołu, także z linku', 'an employee cannot open another team’s case, even from a link')],
                [t('Klawiatura', 'Keyboard'), t('cały formularz da się wypełnić bez myszy', 'the whole form can be completed without a mouse')],
                [t('Mały telefon', 'A small phone'), t('nic nie wychodzi poza ekran o szerokości 320 pikseli', 'nothing runs off a screen 320 pixels wide')],
                [t('Wolna sieć', 'A slow network'), t('widać, że operacja trwa, i nie da się jej wysłać dwa razy', 'it is clear that the operation is in progress and it cannot be sent twice')],
            ]),
    ],
    '/software/backend/': [
        borrowed('duplicate', 0, 'stripe-webhook-delivered-twice/claim'),
        table('four-questions', 'rules', 1, t('Jedna operacja, cztery pytania', 'One operation, four questions'), t('Przykład: anulowanie rezerwacji.', 'Example: cancelling a booking.'),
            [t('Pytanie', 'Question'), t('Ustalenie', 'What was agreed')], [
                [t('Kto może to zrobić?', 'Who can do it?'), t('klient do 24 godzin przed terminem, pracownik zawsze', 'the customer up to 24 hours before, an employee at any time')],
                [t('Jakie dane są potrzebne?', 'What data is needed?'), t('numer rezerwacji, powód nieobowiązkowo', 'the booking number, a reason is optional')],
                [t('Kiedy operacja jest zakończona?', 'When is the operation complete?'), t('termin jest wolny, a zwrot zlecony', 'the slot is free and the refund has been requested')],
                [t('Co się dzieje przy błędzie?', 'What happens if it fails?'), t('rezerwacja zostaje, a użytkownik poznaje przyczynę', 'the booking stays and the user learns the reason')],
            ]),
        table('together-or-apart', 'exceptions', 0, t('Co wykonać razem, a co osobno', 'What runs together and what separately'), undefined,
            [t('Czynność', 'Action'), t('Jak ją wykonujemy', 'How we run it'), t('Co po awarii', 'What happens after a failure')], [
                [t('Zamówienie i stan magazynu', 'An order and the stock level'), t('w jednej transakcji', 'in one transaction'), t('zapisują się obie zmiany albo żadna', 'both changes are saved or neither is')],
                [t('E-mail z potwierdzeniem', 'A confirmation email'), t('po zatwierdzeniu zapisu', 'after the write is committed'), t('ponowienie bez drugiego zamówienia', 'a retry without a second order')],
                [t('Raport z 10 000 wierszy', 'A report of 10,000 rows'), t('jako zadanie w tle ze statusem', 'as a background job with a status'), t('ponowne uruchomienie zadania', 'the job is started again')],
                [t('Płatność u operatora', 'A payment through the provider'), t('z własnym numerem operacji', 'with its own operation number'), t('sprawdzenie wyniku przed kolejną próbą', 'the outcome is checked before another attempt')],
            ]),
    ],
    '/software/fullstack/': [
        table('one-change', 'contract', 0, t('Jedna zmiana w całej aplikacji', 'One change across the application'), t('Przykład: klient może podać preferowaną godzinę dostawy.', 'Example: a customer can state a preferred delivery time.'),
            [t('Warstwa', 'Layer'), t('Co się zmienia', 'What changes'), t('Jak to sprawdzamy', 'How we check it')], [
                [t('Baza danych', 'Database'), t('nowa kolumna, która dopuszcza brak wartości', 'a new column that may be left empty'), t('migracja na kopii danych', 'the migration runs on a copy of the data')],
                ['API', t('pole w schemacie Zod i w odpowiedzi', 'a field in the Zod schema and in the response'), t('test kontraktu i błędnych wartości', 'a test of the contract and of invalid values')],
                [t('Interfejs', 'Interface'), t('pole wyboru i komunikat o błędzie', 'a selection field and an error message'), t('test w przeglądarce, także na telefonie', 'a browser test, also on a phone')],
                [t('Integracja', 'Integration'), t('godzina przekazana do programu kuriera', 'sending the time to the courier’s system'), t('test powtórzonej i nieudanej wysyłki', 'a test of a repeated and a failed transfer')],
                [t('Wdrożenie', 'Deployment'), t('najpierw baza, potem API i interfejs', 'the database first, then the API and the interface'), t('kontrola działającej wersji i dziennika błędów', 'a check of the running version and the error log')],
            ]),
        borrowed('contract', 3, 'stripe-webhook-delivered-twice/together'),
        table('tests-by-risk', 'release', 0, t('Test dobrany do ryzyka', 'A test chosen for the risk'), t('Przykłady z naszego publicznego kodu.', 'Examples from our public code.'),
            [t('Co może pójść źle', 'What can go wrong'), t('Rodzaj testu', 'Kind of test'), t('Przykład', 'Example')], [
                [t('Zła reguła', 'A wrong rule'), t('jednostkowy', 'unit test'), t('licznik tokenów w bibliotece do modeli AI', 'the token counter in a library for AI models')],
                [t('Dwa zapisy naraz', 'Two writes at once'), t('z prawdziwą bazą PostgreSQL', 'real-database test (PostgreSQL)'), t('ta sama wiadomość z dwóch równoczesnych żądań zapisuje się raz', 'the same message from two simultaneous requests is saved once')],
                [t('Awaria w połowie pracy', 'A crash halfway through'), t('z procesem zabitym sygnałem SIGKILL', 'process-kill test (SIGKILL)'), t('po ponownym uruchomieniu e-mail wychodzi tylko raz', 'after a restart the email goes out only once')],
                [t('Duży ruch', 'Heavy traffic'), t('obciążeniowy, k6', 'a k6 load test'), t('68 żądań na sekundę w ustalonych limitach', '68 requests per second within the agreed limits')],
                [t('Zepsuty ekran', 'A broken page layout'), t('w przeglądarce, Playwright', 'browser test (Playwright)'), t('każda strona tego serwisu na telefonie i komputerze', 'every page of this website on a phone and a computer')],
            ]),
    ],
};
