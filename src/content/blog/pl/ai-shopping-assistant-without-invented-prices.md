> **W skrócie:** model językowy ma rozumieć klienta, a program ma podawać liczby. W moim demo ceny, sumy i zawartość koszyka wstawia kod sklepu, a to, co napisze model, sprawdza przed pokazaniem.

Model językowy potrafi podać cenę, której nie ma w katalogu, i poda ją tym samym pewnym tonem co prawdziwą. W zwykłej rozmowie to drobiazg. W sklepie klient zobaczy w czacie 18 euro, a w koszyku 22 i nie będzie wiedział, której kwocie wierzyć.

Zbudowałem [demo sklepu z asystentem zakupowym](https://ecommerce-agent.michalsalek.com/chat), w którym ten problem rozwiązuje podział pracy, a nie dokładniejsze polecenie dla modelu. Poniżej opisuję ten podział. Kod jest [publiczny](https://github.com/MichalSalek/ecommerce-agent-ai).

## Dlaczego polecenie „nie zmyślaj” nie wystarcza

Model układa odpowiedź z najbardziej prawdopodobnych słów. Jeśli w rozmowie padło kilka produktów i kilka cen, może połączyć nazwę jednego z ceną drugiego. Może też policzyć sumę i się pomylić. Polecenie „podawaj tylko prawdziwe ceny” zmniejsza liczbę takich błędów, ale nie daje sposobu, żeby pozostałe wykryć.

W sklepie każdą liczbę, którą widzi klient, powinien wstawiać program na podstawie katalogu. Najłatwiej to osiągnąć, gdy model w ogóle nie pisze liczb.

## Co robi model, a co robi kod

| Zadanie | Kto je wykonuje |
|---|---|
| Zrozumienie, czego klient szuka | model |
| Wybór funkcji sklepu: szukaj, porównaj, pokaż zasady dostawy | model |
| Sprawdzenie argumentów tej funkcji | kod |
| Wyszukiwanie w katalogu | kod |
| Opis znalezionych produktów, porównania i zasad dostawy | kod |
| Krótka rada i odpowiedzi na pozostałe pytania | model |
| Ceny, sumy, różnice cen, liczba wyników | kod |
| Decyzja, czy dodać produkt do koszyka | kod |

Model dostaje listę funkcji sklepu i może poprosić o ich wywołanie. Każda ma opisane argumenty, czyli dane, które trzeba jej podać, na przykład kategorię i najwyższą cenę. Przed uruchomieniem funkcji kod je sprawdza: ich postać za pomocą Zod, gotowego narzędzia do kontroli danych, a nazwy z katalogiem. Gdy model poda ujemną cenę albo kategorię, której nie ma, funkcja się nie uruchomi, a model dostanie jedną szansę na poprawkę.

## Jedno pytanie krok po kroku

[[figure:one-question]]

Rada modelu ma najwyżej 400 znaków. Po wyszukiwaniu model ma w niej użyć jednego lub dwóch zdań z katalogu, a opis produktu, który się z katalogiem nie zgadza, kod zastępuje właściwym. Jeśli rada nie przejdzie kontroli, klient i tak widzi wyniki, bo nie zależą od niej.

[[figure:chat]]

## Znaczniki zamiast liczb

Po wyszukaniu lub porównaniu produktów główną odpowiedź układa kod, więc model nie przepisuje w niej cen. Gdy odpowiedź formułuje model, zamiast liczb ma wstawiać znaczniki:

```text
Karafka kosztuje [[price:carafe]], o [[difference:carafe]] więcej niż zaparzacz.
```

Aplikacja zamienia każdy znacznik na wartość z katalogu. Zanim to zrobi, sprawdza, czy produkt o tym identyfikatorze jest w danych, na które powołuje się odpowiedź, czyli na przykład w wynikach wyszukiwania albo w koszyku. To skrócony fragment [prawdziwego kodu](https://github.com/MichalSalek/ecommerce-agent-ai/blob/1a07b51af827c3f643f296209356388589b3ae67/src/application/chat/presentation-validation.ts):

```ts
text.replace(/\[\[(price|name):([^\]]+)\]\]/g, (_match, kind, id) => {
  if (!evidence.some(e => e.productIds.includes(id)))
    throw new Error("Unverified product reference.");
  const product = products.find(p => p.id === id)!;
  return kind === "price" ? `${product.price.toFixed(2)} EUR` : product.name;
});
```

Jeżeli model użyje znacznika dla produktu, którego w tych danych nie ma, aplikacja odrzuci odpowiedź. Tak samo powstają suma koszyka, różnica cen i liczba znalezionych produktów: liczy je program, a nie model.

Model może mimo polecenia wpisać kwotę cyframi. Aplikacja szuka w tekście także takich kwot i odrzuca odpowiedź, jeśli którejś nie potrafi potwierdzić. To dodatkowe zabezpieczenie, bo tę samą kwotę można zapisać na wiele sposobów i łatwo któryś przeoczyć. Pewniejsze są znaczniki, a najpewniejsze odpowiedzi, które w całości układa kod.

## Najpierw warunki, potem podobieństwo

W zdaniu „coś do porannej kawy, do 40 euro” jest potrzeba i twardy warunek. Wyszukiwanie wektorowe dobrze radzi sobie z potrzebą, bo porównuje znaczenie słów. Warunku ceny nie rozumie: produkt za 60 euro może być „podobny” do zapytania.

Dlatego warunki trafiają do zapytania jako zwykły filtr, a dopiero produkty, które go spełniają, są układane według podobieństwa. Ostatni krok odrzuca wyniki wyraźnie słabsze od najlepszego oraz te, których podobieństwo do pytania jest mniejsze niż ustalone minimum.

### Kubek na szczoteczki do zębów

Podobieństwo znaczeń potrafi zaskoczyć. Zmierzyłem je dla całego katalogu demo i pytania o poranną kawę:

[[figure:similarity]]

Dla wyszukiwarki, która porównuje znaczenia, kubek na szczoteczki jest tak samo bliski kawie jak kubki ceramiczne, bo to też kubek. Człowiek nigdy by ich nie pomylił. Dlatego kod ma listę rodzajów produktów, które należą do grupy „kawa”. Gdy model oznaczy wyszukiwanie jako „kawa”, przechodzą tylko produkty z tej listy.

Drugi przykład z tego samego pomiaru: na „zimowy płaszcz” sklep bez ubrań ma jedną odpowiedź powyżej minimum i jest nią wełniany koc.

## O koszyku decyduje kod

O tym, czy wiadomość jest poleceniem dodania do koszyka, decydują stałe reguły w kodzie. Jeśli klient pyta „a gdybym wziął dwa?”, nic się nie dodaje, nawet gdy model uzna to za zgodę. Tak samo nie zadziała polecenie w cudzysłowie ani prośba o produkt z innego sklepu.

Drugi problem to powtórzenia. Po zerwanym połączeniu przeglądarka może wysłać tę samą wiadomość drugi raz. Każde polecenie dodania dostaje więc własny numer, zależny od rozmowy i wiadomości, i ten numer zapisuje się razem z koszykiem. Gdy to samo polecenie wróci, kod rozpoznaje numer i niczego nie dokłada.

## Trzy błędy, które wyszły w rozmowach z prawdziwym modelem

**Zgubiona lista.** Klient prosił o coś do kawy, oglądał szczegóły pierwszego produktu, a potem pisał „porównaj te pięć”. Aplikacja nie przekazywała już modelowi poprzedniej listy, więc ten szukał jej od nowa, aż wyczerpał limit wywołań. Teraz ostatnio pokazaną grupę pamięta program, a nie model.

**Podmieniony produkt.** Przy porównaniu kubków i karafki model wstawił w miejsce jednego z tych produktów kubek termiczny. Kontrola to wykryła, ale klient nie dostał porównania. Dziś program sam rozpoznaje nazwy z katalogu w wiadomości klienta i nie pyta o nie modelu.

**Zaleta, której nie ma w opisie.** Model napisał, że listwy krzesła ogrodowego zapewniają dobrą wentylację. W katalogu jest tylko informacja, że siedzisko i oparcie są z listew. Teraz przy opisie jednego produktu model wybiera spośród zdań opartych na katalogu.

Wspólny wniosek: za każdym razem pomogło przeniesienie kolejnego kawałka pracy z modelu do kodu, a nie dłuższe polecenie.

## Asystent, który umie powiedzieć „nie wiem”

Na pytanie, czy do szklanej karafki można wlać wrzątek, łatwo odpowiedzieć „tak, to szkło”. W katalogu nie ma jednak ani słowa o temperaturze. Asystent odpowiada więc, że na podstawie opisu nie potrafi potwierdzić, jaką temperaturę karafka wytrzymuje. Dla klienta to lepsze niż stanowcza odpowiedź, która jest tylko zgadywaniem.

## Jak to testować bez płacenia za model

Skoro model tylko wybiera funkcje i pisze tekst, w testach można go zastąpić przygotowanymi odpowiedziami. Test podaje na przykład odpowiedź z nieistniejącym produktem i sprawdza, że aplikacja ją odrzuci. Takie testy są szybkie, dają zawsze ten sam wynik i nic nie kosztują.

Próby z prawdziwym modelem odpowiadają na inne pytanie: jak często model popełnia błędy. To one pokazały trzy błędy opisane wyżej, a każdy z nich ma dziś swój test z przygotowanymi odpowiedziami.

## Od czego zacząć w swoim sklepie

1. Wypisz informacje, które mogą zaszkodzić, gdy będą nieprawdziwe: cena, dostępność, termin dostawy, warunki zwrotu.
2. Dla każdej zdecyduj, z którego systemu ma pochodzić.
3. Ustal, co asystent powie, gdy tej informacji nie ma.
4. Dopiero potem wybieraj model.

Ta sama zasada działa poza sklepem. Asystent, który czyta faktury albo umowy, też powinien pokazywać kwoty, które program odczytał z konkretnego miejsca w dokumencie, a nie te, które przepisał model. O takich zastosowaniach piszę na stronie o [AI w pracy firmy](/software/ai-automation/), a o tym, ile kosztuje utrzymanie asystenta, w [osobnym artykule](/blog/how-much-an-ai-assistant-costs-to-run/).
