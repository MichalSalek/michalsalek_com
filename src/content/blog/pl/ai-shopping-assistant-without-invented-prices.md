Model językowy potrafi podać cenę, której nie ma w katalogu, i poda ją tym samym pewnym tonem co prawdziwą. W zwykłej rozmowie to drobiazg. W sklepie klient zobaczy w czacie 18 euro, a w koszyku 22 i nie będzie wiedział, której kwocie wierzyć.

Zbudowałem [demo sklepu z asystentem zakupowym](https://ecommerce-agent.michalsalek.com/chat), w którym ten problem rozwiązuje podział pracy, a nie dokładniejsze polecenie dla modelu. Poniżej opisuję ten podział. Kod jest [publiczny](https://github.com/MichalSalek/ecommerce-agent-ai).

## Dlaczego polecenie „nie zmyślaj” nie wystarcza

Model układa odpowiedź z najbardziej prawdopodobnych słów. Jeśli w rozmowie padło kilka produktów i kilka cen, może połączyć nazwę jednego z ceną drugiego. Może też policzyć sumę i się pomylić. Polecenie „podawaj tylko prawdziwe ceny” zmniejsza liczbę takich błędów, ale nie daje sposobu, żeby pozostałe wykryć.

W sklepie cel jest inny: liczbę, którą widzi klient, ma wstawić program na podstawie katalogu. Najłatwiej się do tego zbliżyć, gdy model w ogóle nie pisze liczb.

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

Model może mimo polecenia wpisać kwotę cyframi. Aplikacja szuka w tekście także takich kwot i odrzuca te, których nie potrafi potwierdzić, ale traktuję to tylko jako dodatkowe zabezpieczenie. Taka kontrola nie rozpozna każdego zapisu i nie zawsze zauważy, że prawdziwa kwota została przypisana do niewłaściwego produktu. Pewniejsze są znaczniki, a najpewniejsze odpowiedzi, które w całości układa kod.

## Najpierw warunki, potem podobieństwo

Klient pisze: „coś do porannej kawy, do 40 euro”. W tym zdaniu jest potrzeba i twardy warunek. Wyszukiwanie wektorowe dobrze radzi sobie z potrzebą, bo porównuje znaczenie słów. Warunku ceny nie rozumie: produkt za 60 euro może być „podobny” do zapytania.

Dlatego warunki trafiają do zapytania jako zwykły filtr, a dopiero produkty, które go spełniają, są układane według podobieństwa. Ostatni krok odrzuca wyniki wyraźnie słabsze od najlepszego oraz te, których podobieństwo do pytania jest mniejsze niż ustalone minimum. Bez tego minimum wyszukiwarka zwracałaby coś zawsze, gdy jakikolwiek produkt spełnia warunki, nawet jeśli do pytania zupełnie nie pasuje.

## O koszyku decyduje kod

O tym, czy wiadomość jest poleceniem dodania do koszyka, decydują stałe reguły w kodzie. Jeśli klient pyta „a gdybym wziął dwa?”, nic się nie dodaje, nawet gdy model uzna to za zgodę.

Drugi problem to powtórzenia. Po zerwanym połączeniu przeglądarka może wysłać tę samą wiadomość drugi raz. Każde dodanie zlecone w rozmowie ma więc identyfikator wyliczony z rozmowy i wiadomości, zapisywany razem z koszykiem w jednej operacji. Gdy to samo polecenie wróci, kod widzi znany identyfikator i niczego nie dokłada.

## Jak to testować bez płacenia za model

Skoro model tylko wybiera funkcje i pisze tekst, w testach można go zastąpić przygotowanymi odpowiedziami. Test podaje na przykład odpowiedź z nieistniejącym produktem i sprawdza, że aplikacja ją odrzuci. Takie testy są szybkie, dają zawsze ten sam wynik i nic nie kosztują.

Nie zastąpią jednak prób z prawdziwym modelem. Pokazują, że kod dobrze reaguje na błędy, a nie to, jak często model je popełnia. Dlatego w repozytorium są oba rodzaje, a próby z prawdziwym modelem uruchamiam rzadziej, bo zużywają limit u dostawcy.

## Od czego zacząć w swoim sklepie

Wypisz, które informacje w odpowiedzi asystenta mogą zaszkodzić, gdy będą nieprawdziwe: cena, dostępność, termin dostawy, warunki zwrotu. Dla każdej zdecyduj, z którego systemu ma pochodzić. Dopiero potem wybieraj model.

Ta sama zasada działa poza sklepem. Asystent, który czyta faktury albo umowy, też powinien pokazywać kwoty, które program odczytał z konkretnego miejsca w dokumencie, a nie te, które przepisał model. O takich zastosowaniach piszę na stronie o [AI w pracy firmy](/software/ai-automation/).
