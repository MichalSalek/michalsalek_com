Zanim ktoś zamówi asystenta AI, zwykle pyta o dwie kwoty: ile kosztuje zbudowanie i ile kosztuje utrzymanie. Pierwsza zależy od zakresu i trzeba ją wycenić osobno. Drugą, w części dotyczącej modelu, można policzyć samemu w kilka minut. Pokażę to na przykładzie.

## Za co płaci się dostawcy modelu

Dostawcy liczą tokeny, czyli kawałki tekstu, zwykle krótsze niż słowo. Płacisz osobno za tokeny wejściowe (wszystko, co aplikacja wysyła do modelu) i wyjściowe (odpowiedź). Wyjściowe są kilka razy droższe.

Do wejścia wlicza się dużo więcej niż pytanie klienta: instrukcja dla modelu, opis dostępnych funkcji, znalezione produkty lub dokumenty i wcześniejsza część rozmowy. Podczas testu mojego [demo sklepu z asystentem](/portfolio/ai-shopping-assistant/) z prawdziwym modelem jedno wywołanie zużyło łącznie 1974 tokeny wejściowe i wyjściowe, nie licząc tych z pamięci podręcznej dostawcy, o której piszę niżej.

## Wzór na miesięczny koszt

```text
koszt = liczba rozmów × wiadomości w rozmowie × wywołania modelu na wiadomość
        × (tokeny wejściowe × cena wejścia + tokeny wyjściowe × cena wyjścia) / 1 000 000
```

Wywołanie to jedno zapytanie wysłane do modelu i najłatwiej przeoczyć, że na jedną wiadomość klienta może przypadać ich kilka. Asystent, który korzysta z funkcji sklepu, często pyta model dwa razy: najpierw co zrobić, a potem jak opisać wynik. W moim demo jedna wiadomość może wymagać nawet czterech wywołań.

## Przykład: 1000 rozmów miesięcznie

Przyjmuję 6 wiadomości klienta w rozmowie, 2 wywołania modelu na każdą i średnio 2000 tokenów na wywołanie, w tym 1700 wejściowych i 300 wyjściowych. Miesięcznie daje to 20,4 mln tokenów wejściowych i 3,6 mln wyjściowych. To założenia do przykładu, więc podstaw własne liczby.

| Model | Cena wejścia za 1 mln | Cena wyjścia za 1 mln | Koszt miesięczny |
|---|---:|---:|---:|
| Claude Haiku 5.5 | 0,10 USD | 0,50 USD | 3,84 USD |
| gpt-6-luna | 0,10 USD | 0,50 USD | 3,84 USD |
| Gemini 3.5 Flash-Lite | 0,30 USD | 2,50 USD | 15,12 USD |
| Claude Sonnet 5.6 | 2,00 USD | 10,00 USD | 76,80 USD |
| Claude Opus 5.6 | 4,00 USD | 20,00 USD | 153,60 USD |
| gpt-6.3-astra | 8,00 USD | 40,00 USD | 307,20 USD |

Ceny odczytałem 23 grudnia 2026 z cenników [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) i [Google](https://ai.google.dev/gemini-api/docs/pricing). Zmieniają się często, więc przed decyzją sprawdź je ponownie.

Między najtańszym a najdroższym modelem w tabeli jest osiemdziesięciokrotna różnica. Dlatego warto sprawdzić, który z tańszych modeli poradzi sobie z zadaniem, i zrobić to na prawdziwych pytaniach klientów, zamiast kierować się ogólnymi rankingami.

## Co podnosi rachunek

- **Długie rozmowy.** Model nie pamięta poprzednich wiadomości, więc aplikacja wysyła je za każdym razem. Dziesiąta wiadomość kosztuje więcej niż pierwsza. Pomaga skracanie historii do tego, co potrzebne.
- **Zbyt dużo znalezionych danych.** Dwadzieścia produktów wysłanych do modelu zamiast pięciu to cztery razy więcej tokenów na same dane o produktach, a odpowiedź nie musi być lepsza.
- **Ponawianie.** Gdy odpowiedź nie nadaje się do użycia, aplikacja pyta ponownie, a dostawca liczy obie próby. Piszę o tym w artykule o [awariach dostawców modeli](/blog/when-an-ai-provider-stops-answering/).
- **Brak limitu.** Z publicznego czatu może korzystać też ktoś, kto nie jest klientem, a za jego wiadomości płacisz ty. Potrzebny jest limit wiadomości po stronie aplikacji i limit wydatków u dostawcy.

Rachunek może obniżyć pamięć podręczna u dostawcy: powtarzający się początek zapytania bywa liczony nawet dwudziestokrotnie taniej. Aplikacja musi go jednak wysyłać zawsze w tej samej postaci i na tyle często, żeby zapis nie wygasł, a samo zapisanie bywa dodatkowo płatne. Przy kilkudziesięciu rozmowach dziennie oszczędność może być niewielka.

## Czego ta kwota nie obejmuje

Przy tysiącu rozmów miesięcznie tańszy model może być najmniejszą pozycją. Dochodzą serwer i baza danych, monitorowanie, poprawki po zmianach w sklepie oraz czas osoby, która czyta część rozmów i sprawdza, czy odpowiedzi są dobre. O tej ostatniej pracy najczęściej się zapomina, a bez niej nie wiadomo, czy asystent pomaga klientom.

## Co ustalić przed zamówieniem

Zapytaj wykonawcę o trzy rzeczy: o założenia, na których oparł szacunek zużycia, o sposób pomiaru rzeczywistego zużycia po uruchomieniu i o to, co się stanie po przekroczeniu limitu. Jeżeli odpowiedź na ostatnie pytanie brzmi „asystent przestanie działać”, ustal, co zobaczy wtedy klient.

Jeśli chcesz policzyć to dla swojej firmy, [napisz do mnie](/contact/). Wystarczy, że opiszesz, o co pytają klienci i ile takich pytań jest w miesiącu.
