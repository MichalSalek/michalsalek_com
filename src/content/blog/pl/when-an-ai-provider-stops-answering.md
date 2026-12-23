Pierwsza wersja funkcji z AI wygląda zwykle tak: jeden model, jedno wywołanie, jeden klucz. Działa, dopóki dostawca nie odpowie błędem 429, czyli „przekroczono limit”. Wtedy użytkownik widzi pusty ekran, a program próbuje w kółko tego samego.

Trafiłem na to przy testach własnego sklepu z asystentem. Dostawca przyznawał 200 000 tokenów dziennie, a licznik pokazywał 199 453, gdy przyszło kolejne zapytanie na 2390. Odpowiedź brzmiała: spróbuj za 797 sekund. Żadne ponawianie co sekundę by tu nie pomogło.

## Różne błędy wymagają różnych reakcji

Najczęstsza pomyłka to traktowanie każdego błędu tak samo. Tymczasem błędny klucz nie naprawi się po minucie, a limit minutowy naprawi się sam. W bibliotece [llm-models-chain](https://github.com/MichalSalek/llm-models-chain), którą napisałem do tego celu, reakcja zależy od rodzaju błędu:

| Co się stało | Co robi program |
|---|---|
| Brak połączenia albo przekroczony czas | pomija dostawcę do końca zadania, pyta następnego |
| Błąd 401 lub 403, zły klucz | pomija dostawcę do końca zadania, pyta następnego |
| Limit na minutę | może poczekać wskazany czas i spróbować ponownie |
| Limit dzienny albo nieznany | pomija dostawcę do końca zadania, pyta następnego |
| Błąd serwera, ucięta lub pusta odpowiedź | pyta następnego, ale nie skreśla dostawcy |
| Przekroczony budżet | zatrzymuje się i zgłasza błąd |

„Do końca zadania” ma znaczenie, gdy przetwarzasz na przykład tysiąc dokumentów. Jeśli pierwszy dostawca nie działa, a program sprawdza to od nowa przy każdym dokumencie i za każdym razem czeka dwie minuty, stracisz ponad dobę na samo czekanie.

## Kolejność dostawców to decyzja, nie szczegół

Lista dostawców wygląda jak konfiguracja, a jest decyzją o jakości i o danych:

```ts
const chain = new LlmChain({
  providers: [
    { id: 'hosted', baseUrl: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-120b', apiKey: process.env.GROQ_API_KEY },
    { id: 'local', baseUrl: 'http://127.0.0.1:8080/v1', model: 'your-local-model', tags: ['local'] },
  ],
  budgetUsd: 5,
});
```

Mniejszy model może odpowiedzieć gorzej, więc zapasowy nie zawsze jest dobrym zastępcą. Czasem lepiej pokazać komunikat „spróbuj później” niż podać słabą odpowiedź. A jeżeli dokumenty zawierają dane osobowe, zapasowym dostawcą nie może zostać firma, z którą nie masz odpowiedniej umowy. Dlatego dla każdego zadania można zawęzić listę, na przykład tylko do modelu na własnym serwerze.

Wynik zawsze mówi, który dostawca odpowiedział. Bez tej informacji nie zauważysz, że od tygodnia wszystko obsługuje model zapasowy.

## Budżet liczy także nieudane próby

Odpowiedź ucięta w połowie albo niepoprawny JSON są dla programu bezużyteczne, ale dostawca i tak za nie policzy. Jeśli licznik kosztów obejmuje tylko udane odpowiedzi, przy serii błędów pokaże zero, a rachunek będzie rósł. Dlatego zużycie trzeba dodać, zanim program oceni odpowiedź.

Taki licznik jest przybliżeniem. Sprawdza wydatki przed każdym zapytaniem, więc ostatnie z nich może przekroczyć próg, a kilka równoległych zapytań przekroczy go bardziej. Twardy limit ustaw dodatkowo u dostawcy. Jak oszacować samą kwotę, opisałem w artykule o [kosztach działania asystenta AI](/blog/how-much-an-ai-assistant-costs-to-run/).

## Co powinien zobaczyć użytkownik

Przełączanie dostawców skraca przerwy, ale ich nie usuwa. Gdy zawiodą wszyscy, aplikacja musi zachować się przewidywalnie:

- powiedzieć, że odpowiedzi teraz nie będzie, i podać czas, jeśli dostawca go wskazał,
- zachować to, co użytkownik napisał,
- pozostawić działające części, które nie potrzebują modelu.

W sklepie z asystentem oznacza to, że przy wyczerpanym limicie można dalej przeglądać katalog i korzystać z koszyka, a czat pokazuje odliczanie i zachowuje rozmowę.

## Kiedy to jest za dużo

Jeśli funkcja z AI jest dodatkiem, z którego korzysta kilka osób dziennie, wystarczy jeden dostawca, sensowny limit czasu i czytelny komunikat. Drugi dostawca to druga umowa, drugi klucz i drugi zestaw testów. Dodaj go wtedy, gdy przerwa rzeczywiście kosztuje: zatrzymuje pracę zespołu albo obsługę klientów.
