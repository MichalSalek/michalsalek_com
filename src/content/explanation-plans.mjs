// Localized, schematic explanations paired with the existing editorial chapters.
const text = (pl, en) => ({pl, en});
const step = (icon, pl, en, plDetail, enDetail) => ({icon, title: text(pl, en), detail: text(plDetail, enDetail)});
const diagram = (chapter, layout, pl, en, plCaption, enCaption, steps, exception) => ({
    chapter, layout, title: text(pl, en), caption: text(plCaption, enCaption), steps, ...(exception ? {exception} : {}),
});

export const explanationPlans = {
    '/software/integrations/': [diagram('connection', 'flow', 'Formularz i system obsługi', 'Form and customer system', 'Przykładowa wymiana danych między używanymi narzędziami.', 'Example data exchange between existing tools.', [
        step('form', 'Formularz', 'Form', 'Klient wysyła zgłoszenie.', 'A customer submits an enquiry.'),
        step('link', 'Połączenie', 'Connection', 'Integracja przekazuje uzgodnione pola.', 'The integration passes the agreed fields.'),
        step('database', 'Wpis', 'Record', 'Zgłoszenie trafia do systemu obsługi.', 'The enquiry reaches the customer system.'),
    ])],
    '/software/reporting/': [diagram('definitions', 'flow', 'Jak powstaje liczba w raporcie', 'From data to a measure', 'Wynik zależy od tego, jak go zdefiniujemy i czy dane są aktualne.', 'This example shows why definitions and data freshness matter.', [
        step('database', 'Źródła', 'Sources', 'Dane pochodzą z uzgodnionych narzędzi.', 'Data comes from agreed tools.'),
        step('link', 'Powiązanie', 'Matching', 'Identyfikatory łączą wpisy dotyczące tej samej sprawy.', 'Identifiers link records about the same case.'),
        step('chart', 'Miara', 'Measure', 'Raport stosuje uzgodnioną definicję i okres.', 'The report uses an agreed definition and period.'),
    ], step('clock', 'Brak źródła', 'Missing source', 'Raport oznacza opóźnienia i brakujące dane.', 'A delay or missing data is flagged.'))],
    '/software/backend/': [diagram('rules', 'flow', 'Co sprawdza serwer', 'What the server checks', 'Przykładowa operacja przesłana przez interfejs.', 'Example operation submitted through an interface.', [
        step('screen', 'Żądanie', 'Request', 'Interfejs przesyła dane operacji.', 'The interface sends operation data.'),
        step('key', 'Uprawnienia', 'Permissions', 'Serwer sprawdza dostęp do działania.', 'The server checks access to the action.'),
        step('check', 'Walidacja', 'Validation', 'Serwer sprawdza wymagane dane.', 'The server validates the required data.'),
        step('database', 'Zmiana', 'Change', 'Dozwolona operacja zapisuje dane.', 'An allowed operation writes the data.'),
    ], step('branch', 'Odmowa', 'Rejection', 'Brak dostępu lub błędne dane zwracają błąd.', 'Missing access or invalid data returns an error.'))],
    '/software/custom-software/': [diagram('fit', 'hub', 'Elementy aplikacji', 'Parts of an application', 'Schemat pokazuje możliwy zakres aplikacji biznesowej.', 'A schematic view of possible business application components.', [
        step('screen', 'Ekrany', 'Screens', 'Użytkownicy wykonują uzgodnione zadania.', 'Users carry out agreed tasks.'),
        step('key', 'Dostęp', 'Access', 'Role określają dostępne działania.', 'Roles determine permitted actions.'),
        step('database', 'Dane', 'Data', 'System przechowuje potrzebne informacje.', 'The system stores the information needed.'),
        step('link', 'Połączenia', 'Connections', 'Aplikacja może korzystać z usług zewnętrznych.', 'The application can use external services.'),
    ])],
    '/software/websites/': [diagram('discovery', 'flow', 'Jak treść trafia do wyszukiwarki', 'How content reaches search engines', 'Te elementy pomagają odczytać stronę, ale nie gwarantują pozycji w wynikach.', 'A simplified view of what helps a search engine read a website. It does not promise a position in the results.', [
        step('document', 'Treść strony', 'Page content', 'Pełna treść opisuje ofertę.', 'Complete content describes your services.'),
        step('link', 'Adresy i linki', 'URLs and links', 'Każda podstrona ma własny adres i prowadzą do niej odnośniki.', 'Separate URLs and links lead to pages.'),
        step('globe', 'Mapa i metadane', 'Sitemap and metadata', 'Pomagają systemom interpretować witrynę.', 'They help systems interpret the website.'),
        step('search', 'Odczyt', 'Reading', 'Wyszukiwarka może odczytać informacje.', 'A search engine can read the information.'),
    ])],
    '/software/fullstack/': [diagram('release', 'flow', 'Kontrola zmiany', 'Checking a change', 'Przykładowe punkty kontroli od kodu do działającej wersji.', 'Example checks from code to the running version.', [
        step('code', 'Zmiana', 'Change', 'Kod przechodzi przegląd i kontrolę typów.', 'The code is reviewed and type-checked.'),
        step('check', 'Testy', 'Tests', 'Scenariusze sprawdzają uzgodnione zachowanie.', 'Scenarios check the agreed behaviour.'),
        step('upload', 'Wdrożenie', 'Deployment', 'Publikacja uwzględnia konfigurację i migracje.', 'The release allows for configuration and migrations.'),
        step('search', 'Weryfikacja', 'Verification', 'Sprawdzana jest działająca wersja i jej błędy.', 'The running version and its errors are checked.'),
    ])],
    '/sound/studio/': [diagram('listening', 'hub', 'Rozmowa o brzmieniu', 'Discussing the sound', 'Przykład, jak opisać brzmienie, porównując je z innym utworem.', 'Example elements to compare with a reference track.', [
        step('music', 'Referencja', 'Reference', 'Utwór pokazuje wybrany kierunek brzmienia.', 'A track illustrates a desired sound.'),
        step('wave', 'Rytm i bas', 'Rhythm and bass', 'Można wskazać relację stopy i basu.', 'You can point to how the kick and bass work together.'),
        step('speaker', 'Wokal i przestrzeń', 'Vocal and space', 'Można omówić czytelność wokalu i ilość przestrzeni.', 'Vocal clarity and the amount of space can be discussed.'),
    ])],
    '/sound/soundtracks/': [diagram('picture', 'flow', 'Podkład do filmu z narracją', 'Music for a narrated film', 'Przykład dopasowania muzyki do krótkiego filmu z narracją.', 'Example of shaping music for a short narrated film.', [
        step('screen', 'Obraz', 'Picture', 'Długość i montaż wyznaczają ramy utworu.', 'The length and the edit set the limits of the track.'),
        step('speaker', 'Narracja', 'Narration', 'Aranżacja zostawia miejsce na głos.', 'The arrangement leaves room for the voice.'),
        step('wave', 'Akcenty', 'Accents', 'Muzyka podkreśla wybrane momenty.', 'The music emphasises selected moments.'),
        step('music', 'Zakończenie', 'Ending', 'Utwór kończy się wraz z ostatnim kadrem.', 'The track ends with the closing frame.'),
    ])],
};

export const overviewExplanationPlans = {
    '/sound/': [diagram('overview', 'split', 'Dwie drogi pracy z dźwiękiem', 'Two ways to work with sound', 'Wybierz usługę w zależności od tego, czy masz już nagrania.', 'It depends on whether you already have recordings or need new music.', [
        step('wave', 'Twoje nagrania', 'Your recordings', 'Zmiksujemy Twoje ślady i zrobimy mastering.', 'We mix and master the tracks you send us.'),
        step('music', 'Nowa muzyka', 'New music', 'Skomponujemy muzykę do wokalu lub filmu.', 'We compose music for vocals or video.'),
    ])],
};
