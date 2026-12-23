Pierwsza wersja funkcji z AI wygląda zwykle tak: jeden model, jedno zapytanie i jeden klucz dostępu do usługi dostawcy. Działa, dopóki dostawca nie odmówi odpowiedzi, na przykład dlatego, że skończył się limit. Wtedy użytkownik widzi pusty ekran, a program próbuje w kółko tego samego.

Na taki limit trafiłem przy testach asystenta w moim [demo sklepu](/portfolio/ai-shopping-assistant/). Dostawca przyznawał 200 000 tokenów dziennie (token to kawałek tekstu, zwykle krótszy niż słowo). Licznik pokazywał 199 453, gdy przyszło kolejne zapytanie, które wymagało 2390 tokenów. Odpowiedź brzmiała: spróbuj za 797 sekund. Ponawianie co sekundę nic by tu nie dało.

## Co powinien zobaczyć klient

Gdy model nie odpowiada, reszta aplikacji nadal może działać. Warto to zaplanować, zanim zdarzy się pierwsza awaria:

- powiedzieć, że odpowiedzi teraz nie będzie, i podać, kiedy spróbować ponownie, jeśli dostawca to wskazał,
- zachować to, co klient napisał,
- nie wyłączać funkcji, które działają bez modelu.

W demo sklepu po wyczerpaniu limitu można dalej przeglądać katalog i korzystać z koszyka, a czat pokazuje odliczanie i zachowuje rozmowę.

## Kiedy wystarczy jeden dostawca

Jeśli funkcja z AI jest dodatkiem, z którego korzysta kilka osób dziennie, wystarczy jeden dostawca, rozsądny limit czasu oczekiwania i czytelny komunikat. Drugi dostawca to druga umowa, drugi klucz i drugi zestaw testów.

Dodaj go wtedy, gdy przerwa rzeczywiście kosztuje, bo zatrzymuje pracę zespołu albo obsługę klientów. Dalsza część artykułu opisuje, jak taki układ zbudować, i jest przeznaczona głównie dla programistów.

## Różne błędy wymagają różnych reakcji

Najczęstsza pomyłka to traktowanie każdego błędu tak samo. Tymczasem błędny klucz po minucie nadal będzie błędny, a limit minutowy sam się odnowi. W bibliotece [llm-models-chain](https://github.com/MichalSalek/llm-models-chain), którą napisałem do tego celu, reakcja zależy od rodzaju błędu:

| Co się stało | Co robi program |
|---|---|
| Brak połączenia albo przekroczony czas | pomija dostawcę do końca partii, pyta następnego |
| Błąd 401 lub 403, zły klucz | pomija dostawcę do końca partii, pyta następnego |
| Limit na minutę | po włączeniu ponawiania czeka i pyta jeszcze raz, w ramach łącznego limitu czekania na partię |
| Limit dzienny albo nieznany | pomija dostawcę do końca partii, pyta następnego |
| Błąd serwera, ucięta lub pusta odpowiedź | pyta następnego, ale nie skreśla dostawcy |
| Przekroczony budżet | zatrzymuje się i zgłasza błąd |

Partia to grupa zapytań przetwarzanych razem, na przykład tysiąc dokumentów. Jeśli pierwszy dostawca nie działa, a program sprawdza to od nowa przy każdym dokumencie i za każdym razem czeka dwie minuty, samo czekanie zajmie ponad dobę.

## Kolejność dostawców wpływa na jakość odpowiedzi i ochronę danych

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

Mniejszy model może odpowiedzieć gorzej, więc zapasowy nie zawsze jest dobrym zastępcą. Czasem lepiej pokazać komunikat „spróbuj później” niż podać słabą odpowiedź. A jeżeli dokumenty zawierają dane osobowe, zapasowym dostawcą nie może zostać firma, z którą nie masz odpowiedniej umowy. Dlatego dla każdego zadania można zawęzić listę, na przykład tylko do modelu na własnym serwerze.

Przy każdym wyniku biblioteka podaje, który dostawca odpowiedział. Bez tej informacji łatwo przeoczyć, że od tygodnia wszystko obsługuje model zapasowy.

## Do budżetu wliczają się także nieudane próby

Odpowiedź ucięta w połowie albo zapisana w złym formacie jest dla programu bezużyteczna, ale dostawca i tak ją policzy. Jeśli licznik kosztów obejmuje tylko udane odpowiedzi, przy serii błędów pokaże zero, a rachunek będzie rósł. Dlatego zużycie trzeba dodać do licznika, zanim program oceni odpowiedź.

Taki licznik jest przybliżeniem. Widzi tylko te próby, dla których dostawca podał zużycie. Program sprawdza wydatki przed każdym zapytaniem, więc ostatnie z nich może przekroczyć próg, a kilka równoległych zapytań przekroczy go bardziej. Twardy limit ustaw dodatkowo u dostawcy. Jak oszacować samą kwotę, opisałem w artykule o [kosztach działania asystenta AI](/blog/how-much-an-ai-assistant-costs-to-run/).
