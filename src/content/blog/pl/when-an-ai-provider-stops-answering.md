Aplikacje z funkcjami AI, na przykład z czatem dla klientów, zwykle nie mają własnego modelu językowego, czyli programu, który układa odpowiedzi. Wysyłają pytania do firmy, która taki model udostępnia, i czekają na odpowiedź. Osobom, które budują albo zamawiają takie aplikacje, pokazuję, co powinno się wydarzyć, gdy odpowiedź nie przychodzi.

> **W skrócie:** dostawca modelu prędzej czy później odmówi odpowiedzi, najczęściej dlatego, że skończył się limit zużycia. Reszta aplikacji powinna wtedy działać dalej, a klient ma wiedzieć, kiedy spróbować ponownie. Drugi dostawca pomaga, ale tylko wtedy, gdy jego model naprawdę radzi sobie z tym samym zadaniem.

Pierwsza wersja funkcji z AI wygląda zwykle tak: jeden model, jedno zapytanie i jeden klucz dostępu do usługi dostawcy. Działa, dopóki dostawca nie odmówi odpowiedzi, na przykład dlatego, że skończył się limit. Wtedy użytkownik widzi pusty ekran, a program próbuje w kółko tego samego.

## Jak wygląda wyczerpany limit

Na taki limit trafiłem przy testach asystenta w moim [demo sklepu](/portfolio/ai-shopping-assistant/). Dostawca liczy tokeny, czyli kawałki tekstu, zwykle krótsze niż słowo.

[[figure:daily-limit]]

Ponawianie co sekundę nic by tu nie dało, a dostawca sam podał, ile trzeba czekać.

### Skąd się wzięło 797 sekund

Z tych dwóch odmów da się odczytać, jak działa taki limit. Za pierwszym razem brakowało 1843 tokenów, za drugim 1215. Obie liczby podzielone przez czas czekania dają ten sam wynik: około 2,3 tokena na sekundę. To dokładnie 200 000 tokenów rozłożone równo na całą dobę.

Limit nie odnawia się więc o północy, tylko stopniowo, mniej więcej po 139 tokenów na minutę.

[[figure:waiting]]

Komunikat „spróbuj za chwilę” byłby w takiej sytuacji nieprawdziwy.

## Co powinien zobaczyć klient

Gdy model nie odpowiada, reszta aplikacji nadal może działać. Warto to zaplanować, zanim zdarzy się pierwsza awaria. W takiej chwili aplikacja powinna:

- powiedzieć, że odpowiedzi teraz nie będzie, i podać, kiedy spróbować ponownie, jeśli dostawca to wskazał,
- zachować to, co klient napisał,
- nie wyłączać funkcji, które działają bez modelu.

Tak wygląda to w demo sklepu:

| Funkcja | Co się z nią dzieje po wyczerpaniu limitu |
|---|---|
| Przeglądanie katalogu | działa |
| Koszyk | działa |
| Gotowe pytania w czacie, na przykład o meble ogrodowe | działają, bo wyszukuje program |
| Pytanie własnymi słowami | nie dostaje odpowiedzi, a czat pokazuje odliczanie |
| Dotychczasowa rozmowa | zostaje na ekranie |

Odliczanie przetrwa też odświeżenie strony, a przycisk ponowienia jest do jego końca nieaktywny. Wyniki wyszukiwania, które sklep zdążył znaleźć, zostają na ekranie, nawet jeśli zabrakło już limitu na radę modelu.

## Kiedy wystarczy jeden dostawca

Jeśli funkcja z AI jest dodatkiem, z którego korzysta kilka osób dziennie, wystarczy jeden dostawca, rozsądny limit czasu oczekiwania i czytelny komunikat.

| | Jeden dostawca | Dwóch dostawców |
|---|---|---|
| Umowy i klucze dostępu | jeden zestaw | dwa zestawy |
| Rozmowy do przetestowania | na jednym modelu | te same na obu modelach |
| Co widzi klient przy awarii | komunikat i czas oczekiwania | odpowiedź drugiego modelu |
| Kiedy się opłaca | gdy AI jest dodatkiem | gdy przerwa zatrzymuje pracę zespołu albo obsługę klientów |

### Zapasowy model, który odwrócił role

Moje demo miało kiedyś zapasowy, mniejszy model. Technicznie wszystko działało: gdy główny odmówił w połowie rozmowy, zapasowy przejął ją i dodał produkt do koszyka dokładnie raz.

Potem w zwykłej rozmowie oba modele dostały to samo pytanie w odstępie kilku sekund.

[[figure:swapped-roles]]

Żaden nie odpowiedział dobrze, ale tylko zapasowy pomylił, kto jest klientem, a kto sprzedawcą.

Od tamtej pory demo ma jeden model, a przy wyczerpanym limicie pokazuje odliczanie. Zapasowy model trzeba sprawdzić na tych samych rozmowach co główny. To, że odpowiada, jeszcze nie znaczy, że go zastąpi.

## Różne błędy wymagają różnych reakcji

Od tego miejsca artykuł jest przeznaczony głównie dla programistów.

Najczęstsza pomyłka to traktowanie każdego błędu tak samo. Tymczasem błędny klucz po minucie nadal będzie błędny, a limit minutowy sam się odnowi. W bibliotece [llm-models-chain](https://github.com/MichalSalek/llm-models-chain), którą napisałem do przetwarzania większych partii zapytań, reakcja zależy od rodzaju błędu. Partia to grupa zapytań przetwarzanych razem, na przykład tysiąc dokumentów.

[[figure:decision]]

Niedziałający dostawca wypada z listy do końca partii, bo sprawdzanie go od nowa przy każdym dokumencie trwałoby bardzo długo.

[[figure:dead-provider]]

### Jeden kod błędu, dwa znaczenia

Gdy skończy się limit minutowy albo dzienny, dostawca zwraca ten sam kod, 429. Różnicę widać dopiero w treści komunikatu, w której pojawia się „per minute” albo „per day”, czasem tylko skrót: TPM (tokeny na minutę) lub TPD (tokeny na dobę). Biblioteka szuka tych słów:

```ts
const kind = /per[ _-]?minute|\b(?:tpm|rpm|itpm|otpm)\b/i.test(text) ? 'minute'
  : /per[ _-]?day|\b(?:tpd|rpd)\b/i.test(text) ? 'daily' : 'unknown';
```

Gdy nie znajdzie żadnego, zakłada gorszy wariant i nie czeka. Przy limicie, który odnawia się przez dobę, minuta czekania byłaby stratą czasu.

[[figure:same-code]]

## Kolejność dostawców, budżet i dane osobowe

Kolejność zapisuje się w konfiguracji. W tym przykładzie program najpierw pyta model u zewnętrznego dostawcy, a gdy ten zawiedzie, model na własnym serwerze. Budżet wynosi 5 dolarów i obejmuje tylko dostawców z podaną ceną, a ceny w przykładzie są umowne. Ostatnia opcja włącza ponawianie po limicie minutowym.

```ts
const chain = new LlmChain({
  providers: [
    {
      id: 'hosted',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'openai/gpt-oss-120b',
      apiKey: process.env.GROQ_API_KEY,
      price: { input: 1, output: 2 }, // USD per million tokens, replace with the current price list
    },
    { id: 'local', baseUrl: 'http://127.0.0.1:8080/v1', model: 'your-local-model', tags: ['local'] },
  ],
  budgetUsd: 5,
  rateLimitRetry: { maxRetries: 1, maxWaitMs: 65_000 },
});
```

[[figure:fallback]]

Jeżeli dokumenty zawierają dane osobowe, zapasowym dostawcą nie może zostać firma, z którą nie masz odpowiedniej umowy. Dlatego dla każdego zadania można zawęzić listę, na przykład tylko do modelu na własnym serwerze.

Przy każdym wyniku biblioteka podaje, który dostawca odpowiedział. Bez tej informacji łatwo przeoczyć, że od tygodnia wszystko obsługuje model zapasowy.

## Do budżetu wliczają się także nieudane próby

Odpowiedź ucięta w połowie albo zapisana w złym formacie jest dla programu bezużyteczna, ale dostawca i tak ją policzy. Jeśli licznik kosztów obejmuje tylko udane odpowiedzi, przy serii błędów pokaże zero, a rachunek będzie rósł. Dlatego zużycie trzeba dodać do licznika, zanim program oceni odpowiedź.

Taki licznik jest przybliżeniem. Widzi tylko te próby, dla których dostawca podał zużycie. Program sprawdza wydatki przed każdym zapytaniem, więc ostatnie z nich może przekroczyć próg, a kilka równoległych zapytań przekroczy go bardziej. Twardy limit ustaw dodatkowo u dostawcy.

### Tokeny policzone dwa razy

Pierwsza wersja mojej biblioteki sama źle liczyła. Niektórzy dostawcy podają łączną liczbę tokenów i liczbę wyjściowych, a wejściowych już nie. Program traktował łączną liczbę jako wejściową, a potem dodawał do niej jeszcze wyjściową.

[[figure:counted-twice]]

Poprawka to jedno odejmowanie, ale bez testu z takim dostawcą budżet kończyłby się za wcześnie i nikt by nie wiedział dlaczego.

Jak oszacować samą kwotę, opisałem w artykule o [kosztach działania asystenta AI](/blog/how-much-an-ai-assistant-costs-to-run/).

## Co sprawdzić u siebie

- Co zobaczy klient, jeśli dostawca odmówi właśnie teraz?
- Czy program odróżnia limit, który minie za minutę, od takiego, na który trzeba czekać znacznie dłużej?
- Które funkcje działają bez modelu?
- Czy zapasowy model został sprawdzony na tych samych rozmowach co główny?
- Czy widać, który model odpowiadał w tym tygodniu?
