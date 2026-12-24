> **W skrócie:** przy 1000 rozmów miesięcznie sam model kosztuje od kilku do kilkuset dolarów, zależnie od tego, który wybierzesz. Rachunek rośnie najszybciej przez długie rozmowy i kilka zapytań do modelu na jedną wiadomość klienta. Niżej jest wzór i kalkulator na własne liczby.

Zanim ktoś zamówi asystenta AI, zwykle pyta o dwie kwoty: ile kosztuje zbudowanie i ile kosztuje utrzymanie. Pierwsza zależy od zakresu i trzeba ją wycenić osobno. Drugą, w części dotyczącej modelu, można policzyć samemu w kilka minut.

## Za co płaci się dostawcy modelu

Dostawcy liczą tokeny, czyli kawałki tekstu, zwykle krótsze niż słowo. Płacisz osobno za tokeny wejściowe (wszystko, co aplikacja wysyła do modelu) i wyjściowe (odpowiedź). Wyjściowe są kilka razy droższe.

Do wejścia wlicza się dużo więcej niż pytanie klienta: instrukcja dla modelu, opis dostępnych funkcji, znalezione produkty lub dokumenty i wcześniejsza część rozmowy. Podczas testu mojego [demo sklepu z asystentem](/portfolio/ai-shopping-assistant/) z prawdziwym modelem jedno zapytanie do modelu zużyło 1974 tokeny wejściowe i wyjściowe liczone po pełnej cenie. Powtarzająca się część zapytania bywa tańsza, o czym piszę niżej.

### Po polsku płaci się więcej

[[figure:tokens]]

Polskie słowa częściej rozpadają się na kawałki, bo lista takich kawałków powstała głównie z tekstów angielskich, a my odmieniamy prawie wszystko. Policzyłem to też na dłuższych tekstach. Trzy artykuły z tego bloga mają po polsku mniej słów niż po angielsku, a zajmują od 32 do 45% więcej tokenów.

Wniosek jest praktyczny. Stałą instrukcję dla modelu, której klient nie widzi, można napisać po angielsku, a odpowiedzi zostawić po polsku. Każdy dostawca dzieli tekst po swojemu, więc dokładną różnicę sprawdź u wybranego.

## Wzór na miesięczny koszt

```text
koszt = liczba rozmów × wiadomości w rozmowie × wywołania modelu na wiadomość
        × (tokeny wejściowe × cena wejścia + tokeny wyjściowe × cena wyjścia) / 1 000 000
```

Wywołanie to jedno zapytanie wysłane do modelu. Łatwo przeoczyć, że na jedną wiadomość klienta może ich przypadać kilka. Asystent, który korzysta z funkcji sklepu, często pyta model dwa razy: najpierw co zrobić, a potem jak opisać wynik. W moim demo jedna wiadomość może wymagać nawet czterech wywołań.

## Kalkulator

Na początek wpisałem 1000 rozmów po 6 wiadomości klienta, 2 wywołania na wiadomość i średnio 2000 tokenów na wywołanie, w tym 300 wyjściowych. Miesięcznie to 20,4 mln tokenów wejściowych i 3,6 mln wyjściowych.

[[figure:calculator]]

Ceny pochodzą z cenników [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) i [Google](https://ai.google.dev/gemini-api/docs/pricing). Zmieniają się często, więc przed decyzją sprawdź je ponownie.

W przeliczeniu na jedną rozmowę najtańszy model z tej listy kosztuje około 0,4 centa, Claude Sonnet 5.6 niecałe 8 centów, a najdroższy około 31 centów. Różnica jest osiemdziesięciokrotna. Dlatego warto sprawdzić, który z tańszych modeli poradzi sobie z zadaniem, i zrobić to na prawdziwych pytaniach klientów, zamiast kierować się ogólnymi rankingami.

## Dlaczego długa rozmowa kosztuje więcej, niż się wydaje

Model nie pamięta poprzednich wiadomości. Aplikacja wysyła mu więc całą dotychczasową rozmowę od nowa, przy każdej wiadomości.

[[figure:growing-conversation]]

Przy jednym wywołaniu na wiadomość rozmowa z 6 wiadomościami zużywa w tym przykładzie razem 10 200 tokenów wejściowych, a z 12 wiadomościami już 29 400. Jest dwa razy dłuższa i prawie trzy razy droższa na wejściu.

Pomaga wysyłanie tylko ostatniej części rozmowy razem z krótkim zapisem ustaleń, na przykład budżetu i wybranych produktów. Moje demo przekazuje modelowi najwyżej dwanaście ostatnich wiadomości, a listę pokazanych produktów trzyma w programie.

## Co jeszcze podnosi rachunek

- **Zbyt dużo znalezionych danych.** Dwadzieścia produktów wysłanych do modelu zamiast pięciu to cztery razy więcej tokenów na same dane o produktach, a odpowiedź nie musi być lepsza.
- **Ponawianie.** Gdy odpowiedź nie nadaje się do użycia, aplikacja pyta ponownie, a dostawca liczy obie próby. Piszę o tym w artykule o [awariach dostawców modeli](/blog/when-an-ai-provider-stops-answering/).
- **Brak limitu.** Z publicznego czatu może korzystać też ktoś, kto nie jest klientem, a za jego wiadomości płacisz ty. Jeśli skrypt wyśle 10 000 wiadomości, przy założeniach z kalkulatora i modelu Claude Sonnet 5.6 zapłacisz za nie 128 dolarów.

Rachunek może obniżyć pamięć podręczna u dostawcy: powtarzający się początek zapytania bywa liczony nawet dwudziestokrotnie taniej. Aplikacja musi go jednak wysyłać zawsze w tej samej postaci i na tyle często, żeby zapis nie wygasł, a samo zapisanie bywa dodatkowo płatne. Przy kilkudziesięciu rozmowach dziennie oszczędność może być niewielka.

## Limity, które ustawiłem w swoim demo

| Limit | Wartość |
|---|---|
| Wiadomości klienta w jednej rozmowie | 20 |
| Długość całej rozmowy | 24 000 znaków |
| Wywołania modelu na jedną wiadomość | 4 |
| Długość odpowiedzi modelu | 1024 tokeny, a samej rady 384 |

Do tego dochodzi najprostsza oszczędność: część pracy nie wymaga modelu. Po kliknięciu gotowego pytania, na przykład „pokaż meble ogrodowe do 150 euro”, program szuka od razu w katalogu. Takie wyszukiwanie nic nie kosztuje i nie zależy od limitu u dostawcy.

## Jak zmierzyć zużycie u siebie

Dostawca podaje zużycie przy każdej odpowiedzi, więc po uruchomieniu wystarczy je zapisywać razem z numerem rozmowy:

```ts
const { usage } = await response.json();
saveUsage({ conversationId, model, input: usage.prompt_tokens, output: usage.completion_tokens });
```

Po tygodniu widać średni koszt rozmowy i najdroższe rozmowy. To od nich warto zacząć czytanie, bo pokazują, co poprawić.

## Czego ta kwota nie obejmuje

Przy tysiącu rozmów miesięcznie tańszy model może być najmniejszą pozycją. Dochodzą serwer i baza danych, monitorowanie, poprawki po zmianach w sklepie oraz czas osoby, która czyta część rozmów i sprawdza, czy odpowiedzi są dobre. O tej ostatniej pracy najczęściej się zapomina, a bez niej nie wiadomo, czy asystent pomaga klientom.

## Co ustalić przed zamówieniem

Zapytaj wykonawcę o cztery rzeczy:

- na jakich założeniach oparł szacunek zużycia,
- jak po uruchomieniu zmierzysz rzeczywisty koszt jednej rozmowy,
- które zadania asystent wykona bez pytania modelu,
- co zobaczy klient, gdy limit się skończy.

Jeśli chcesz policzyć to dla swojej firmy, [napisz do mnie](/contact/). Wystarczy, że opiszesz, o co pytają klienci i ile takich pytań jest w miesiącu.
