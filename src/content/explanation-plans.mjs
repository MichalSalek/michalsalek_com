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
    '/software/reporting/': [diagram('definitions', 'flow', 'Od danych do miary', 'From data to a measure', 'Przykład pokazuje znaczenie definicji i aktualności danych.', 'This example shows why definitions and data freshness matter.', [
        step('database', 'Źródła', 'Sources', 'Dane pochodzą z uzgodnionych narzędzi.', 'Data comes from agreed tools.'),
        step('link', 'Powiązanie', 'Matching', 'Identyfikatory łączą wpisy dotyczące tej samej sprawy.', 'Identifiers link records about the same case.'),
        step('chart', 'Miara', 'Measure', 'Raport stosuje uzgodnioną definicję i okres.', 'The report uses an agreed definition and period.'),
    ], step('clock', 'Brak źródła', 'Missing source', 'Opóźnienie lub brak danych jest oznaczany.', 'A delay or missing data is flagged.'))],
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
    '/software/websites/': [diagram('discovery', 'flow', 'Jak treść trafia do wyszukiwarki', 'How content reaches search engines', 'Schemat elementów wspierających odczyt strony, bez obietnicy pozycji.', 'Schematic elements that support discovery, without a ranking guarantee.', [
        step('document', 'Treść strony', 'Page content', 'Pełna treść opisuje ofertę.', 'Complete content describes the offer.'),
        step('link', 'Adresy i linki', 'URLs and links', 'Osobne adresy i odnośniki prowadzą do stron.', 'Separate URLs and links lead to pages.'),
        step('globe', 'Mapa i metadane', 'Sitemap and metadata', 'Pomagają systemom interpretować witrynę.', 'They help systems interpret the website.'),
        step('search', 'Odczyt', 'Discovery', 'Wyszukiwarka może odczytać informacje.', 'A search engine can read the information.'),
    ])],
    '/software/fullstack/': [diagram('release', 'flow', 'Kontrola zmiany', 'Checking a change', 'Przykładowe punkty kontroli od kodu do działającej wersji.', 'Example checks from code to the running version.', [
        step('code', 'Zmiana', 'Change', 'Kod przechodzi przegląd i kontrolę typów.', 'The code is reviewed and type-checked.'),
        step('check', 'Testy', 'Tests', 'Scenariusze sprawdzają uzgodnione zachowanie.', 'Scenarios check the agreed behaviour.'),
        step('upload', 'Wdrożenie', 'Deployment', 'Publikacja uwzględnia konfigurację i migracje.', 'The release allows for configuration and migrations.'),
        step('search', 'Weryfikacja', 'Verification', 'Sprawdzana jest działająca wersja i jej błędy.', 'The running version and its errors are checked.'),
    ])],
    '/sound/studio/': [diagram('listening', 'hub', 'Rozmowa o brzmieniu', 'Discussing the sound', 'Przykład wskazania elementów do porównania z referencją.', 'Example elements to compare with a reference track.', [
        step('music', 'Referencja', 'Reference', 'Utwór pokazuje wybrany kierunek brzmienia.', 'A track illustrates a desired sound.'),
        step('wave', 'Rytm i bas', 'Rhythm and bass', 'Można wskazać relację stopy i basu.', 'The kick and bass relationship can be identified.'),
        step('speaker', 'Wokal i przestrzeń', 'Vocal and space', 'Można omówić czytelność wokalu i ilość przestrzeni.', 'Vocal clarity and the amount of space can be discussed.'),
    ])],
    '/sound/soundtracks/': [diagram('picture', 'flow', 'Podkład do filmu z narracją', 'Music for a narrated film', 'Przykład dopasowania muzyki do krótkiego filmu z narracją.', 'Example of shaping music for a short narrated film.', [
        step('screen', 'Obraz', 'Picture', 'Długość i montaż wyznaczają ramy utworu.', 'Length and edit set the bounds of the track.'),
        step('speaker', 'Narracja', 'Narration', 'Aranżacja zostawia miejsce na głos.', 'The arrangement leaves room for the voice.'),
        step('wave', 'Akcenty', 'Accents', 'Muzyka podkreśla wybrane momenty.', 'Music emphasizes selected moments.'),
        step('music', 'Zakończenie', 'Ending', 'Utwór kończy się wraz z ostatnim kadrem.', 'The track ends with the closing frame.'),
    ])],
};

export const overviewExplanationPlans = {
    '/sound/': [diagram('overview', 'split', 'Dwie drogi pracy z dźwiękiem', 'Two ways to work with sound', 'Przegląd usług zależnie od materiału i celu.', 'Overview of services by material and purpose.', [
        step('wave', 'Twoje nagrania', 'Your recordings', 'Ślady mogą zostać zmiksowane i poddane masteringowi.', 'Tracks can be mixed and mastered.'),
        step('music', 'Nowa muzyka', 'New music', 'Muzyka może powstać do wokalu lub obrazu.', 'Music can be created for vocals or picture.'),
    ])],
};
