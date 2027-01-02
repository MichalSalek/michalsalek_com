Firma, która ma na stronie asystenta AI, czyli czat odpowiadający na pytania klientów, płaci za każde jego użycie. Odpowiedzi tworzy model językowy, czyli program piszący teksty, który udostępnia zewnętrzny dostawca, na przykład OpenAI, Google albo Anthropic. Kto planuje dodać takiego asystenta do swojej strony, dowie się stąd, jakich miesięcznych rachunków może się spodziewać.

> **W skrócie:** przy 1000 rozmów miesięcznie sam model kosztuje od kilku do kilkuset dolarów, zależnie od tego, który wybierzesz. Rachunek rośnie najszybciej przez długie rozmowy i kilka zapytań do modelu na jedną wiadomość klienta. Niżej jest wzór i kalkulator na własne liczby.

Zanim ktoś zamówi asystenta AI, zwykle pyta o dwie kwoty: ile kosztuje zbudowanie i ile kosztuje utrzymanie. Pierwsza zależy od zakresu i trzeba ją wycenić osobno. Drugą, w części dotyczącej modelu, można policzyć samemu w kilka minut.

## Za co płaci się dostawcy modelu

Dostawcy liczą tokeny, czyli kawałki tekstu, zwykle krótsze niż słowo. Płacisz osobno za tokeny wejściowe (wszystko, co aplikacja wysyła do modelu) i wyjściowe (odpowiedź). Wyjściowe są kilka razy droższe.

Do wejścia wlicza się dużo więcej niż pytanie klienta.

[[figure:request]]

Stała instrukcja dla modelu miała wcześniej około 1200 tokenów i powtarzała te same zasady w kilku miejscach. Po skróceniu pierwsze zapytanie zmalało o jedną czwartą, z 2700 do 2030 tokenów. Taką instrukcję warto co jakiś czas przeczytać od początku, bo po każdej poprawce coś się do niej dopisuje, a płaci się za nią przy każdym zapytaniu.

Z każdą wiadomością dochodzą jeszcze znalezione produkty lub dokumenty i wcześniejsza część rozmowy. Gdy testowałem swoje [demo sklepu z asystentem](/portfolio/ai-shopping-assistant/) na prawdziwym modelu, jedno zapytanie zużyło łącznie 1974 tokeny wejściowe i wyjściowe liczone po pełnej cenie. Powtarzająca się część zapytania bywa tańsza, o czym piszę niżej.

### Po polsku płaci się więcej

[[figure:tokens]]

Polskie słowa częściej rozpadają się na kawałki, bo lista takich kawałków powstała głównie z tekstów angielskich, a my odmieniamy prawie wszystko. Policzyłem to też na dłuższych tekstach.

[[figure:languages]]

Po polsku te artykuły mają mniej słów, a zajmują od 31 do 45% więcej tokenów.

Wniosek jest praktyczny. Stałą instrukcję dla modelu, której klient nie widzi, można napisać po angielsku, a odpowiedzi zostawić po polsku. Każdy dostawca dzieli tekst po swojemu, więc dokładną różnicę sprawdź u wybranego.

## Wzór na miesięczny koszt

```text
koszt = liczba rozmów × wiadomości w rozmowie × wywołania modelu na wiadomość
        × (tokeny wejściowe × cena wejścia + tokeny wyjściowe × cena wyjścia) / 1 000 000
```

Wywołanie to jedno zapytanie wysłane do modelu. Łatwo przeoczyć, że na jedną wiadomość klienta może ich przypadać kilka. Asystent, który korzysta z funkcji sklepu, często pyta model dwa razy: najpierw o to, co zrobić, a potem o to, jak opisać wynik. W moim demo jedna wiadomość może wymagać nawet czterech wywołań.

## Kalkulator

Na początek wpisałem 1000 rozmów po 6 wiadomości klienta, 2 wywołania na wiadomość i średnio 2000 tokenów na wywołanie, w tym 300 wyjściowych. Miesięcznie to 20,4 mln tokenów wejściowych i 3,6 mln wyjściowych.

[[figure:from-talks-to-bill]]

[[figure:calculator]]

Ceny pochodzą z cenników [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) i [Google](https://ai.google.dev/gemini-api/docs/pricing). Zmieniają się często, więc przed decyzją sprawdź je ponownie.

[[figure:conversation-price]]

Przy małym ruchu nawet drogi model kosztuje niewiele, a przy dużym różnica robi się poważna. Miesięczny koszt modelu w dolarach:

| Rozmowy w miesiącu | Claude Haiku 5.5 | Claude Sonnet 5.6 | gpt-6.3-astra |
|---|---:|---:|---:|
| 100 | 0,38 | 7,68 | 30,72 |
| 1000 | 3,84 | 76,80 | 307,20 |
| 10 000 | 38,40 | 768,00 | 3072,00 |

Dlatego warto sprawdzić, który z tańszych modeli poradzi sobie z zadaniem, i zrobić to na prawdziwych pytaniach klientów, zamiast kierować się ogólnymi rankingami.

## Dlaczego długa rozmowa kosztuje więcej, niż się wydaje

Model nie pamięta poprzednich wiadomości. Aplikacja wysyła mu więc całą dotychczasową rozmowę od nowa, przy każdej wiadomości.

[[figure:growing-conversation]]

Koszt całej rozmowy rośnie jeszcze szybciej, bo sumują się wszystkie jej wiadomości.

[[figure:whole-conversation]]

Rozmowa z 12 wiadomościami jest dwa razy dłuższa niż ta z 6, a jej tokeny wejściowe kosztują prawie trzy razy więcej.

Pomaga wysyłanie tylko ostatniej części rozmowy razem z krótkim zapisem ustaleń, na przykład budżetu i wybranych produktów. Moje demo przekazuje modelowi najwyżej dwanaście ostatnich wiadomości, a listę pokazanych produktów trzyma w programie.

## Co jeszcze podnosi rachunek

| Przyczyna | Przykład | Skutek |
|---|---|---|
| Zbyt dużo znalezionych danych | dwadzieścia produktów wysłanych do modelu zamiast pięciu | cztery razy więcej tokenów na dane o produktach |
| Ponawianie | odpowiedź nie nadaje się do użycia i aplikacja pyta ponownie | dostawca liczy obie próby |
| Brak limitu | skrypt wysyła na publiczny czat 10 000 wiadomości | 128 dolarów przy założeniach z kalkulatora i modelu Claude Sonnet 5.6 |

O ponawianiu piszę więcej w artykule o [awariach dostawców modeli](/blog/when-an-ai-provider-stops-answering/).

Rachunek może obniżyć pamięć podręczna u dostawcy: powtarzający się początek zapytania bywa liczony nawet dwudziestokrotnie taniej. Aplikacja musi go jednak wysyłać zawsze w tej samej postaci i na tyle często, żeby zapis nie wygasł, a samo zapisanie bywa dodatkowo płatne. Przy kilkudziesięciu rozmowach dziennie oszczędność może być niewielka.

## Limity, które ustawiłem w swoim demo

| Limit | Wartość |
|---|---|
| Wiadomości klienta w jednej rozmowie | 20 |
| Długość całej rozmowy | 24 000 znaków |
| Wywołania modelu na jedną wiadomość | 4 |
| Długość odpowiedzi modelu | 1024 tokeny, a samej porady do znalezionych produktów 384 |

Do tego dochodzi najprostsza oszczędność: część pracy nie wymaga modelu. Po kliknięciu gotowego pytania, na przykład „pokaż meble ogrodowe do 150 euro”, program szuka od razu w katalogu. Takie wyszukiwanie nic nie kosztuje i nie zależy od limitu u dostawcy.

## Jak zmierzyć zużycie u siebie

Dostawca podaje zużycie przy każdej odpowiedzi, więc po uruchomieniu wystarczy je zapisywać razem z numerem rozmowy:

```ts
const { usage } = await response.json();
saveUsage({ conversationId, model, input: usage.prompt_tokens, output: usage.completion_tokens });
```

Po tygodniu widać, ile średnio kosztuje rozmowa i które rozmowy były najdroższe. Te najdroższe warto przeczytać w pierwszej kolejności, bo pokazują, co poprawić.

## Czego nie obejmuje koszt modelu

Przy tysiącu rozmów miesięcznie opłata za tańszy model może być najmniejszą pozycją w kosztach asystenta.

| Pozycja | Od czego zależy |
|---|---|
| Serwer i baza danych | od ruchu i wielkości katalogu |
| Monitorowanie | od tego, jak szybko chcesz dowiedzieć się o awarii |
| Poprawki po zmianach w sklepie | od tego, jak często zmieniają się produkty i zasady |
| Czytanie części rozmów i ocena odpowiedzi | od liczby rozmów i tego, ile kosztuje pomyłka |

O tej ostatniej pracy najczęściej się zapomina, a bez niej nie wiadomo, czy asystent pomaga klientom.

## Co ustalić przed zamówieniem

Zapytaj wykonawcę o cztery rzeczy:

- na jakich założeniach oparł szacunek zużycia,
- jak po uruchomieniu zmierzysz rzeczywisty koszt jednej rozmowy,
- które zadania asystent wykona bez pytania modelu,
- co zobaczy klient, gdy limit się skończy.

Jeśli chcesz policzyć to dla swojej firmy, [napisz do mnie](/contact/). Wystarczy, że opiszesz, o co pytają klienci i ile takich pytań jest w miesiącu.
