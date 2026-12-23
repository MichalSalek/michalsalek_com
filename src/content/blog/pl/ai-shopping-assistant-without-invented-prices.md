Model językowy potrafi podać cenę, której nie ma w katalogu, i zrobi to tym samym pewnym tonem co cenę prawdziwą. W zwykłej rozmowie to drobiazg. W sklepie klient zobaczy 18 euro, w koszyku 22 i straci zaufanie do jednego i drugiego.

Zbudowałem [demo sklepu z asystentem zakupowym](https://ecommerce-agent.michalsalek.com/chat), w którym ten problem rozwiązuje podział pracy, a nie dokładniejsze polecenie dla modelu. Poniżej opisuję ten podział. Kod jest [publiczny](https://github.com/MichalSalek/ecommerce-agent-ai).

## Dlaczego polecenie „nie zmyślaj” nie wystarcza

Model układa odpowiedź z najbardziej prawdopodobnych słów. Jeśli w rozmowie padło kilka produktów i kilka cen, może połączyć nazwę jednego z ceną drugiego. Może też policzyć sumę i się pomylić. Polecenie „podawaj tylko prawdziwe ceny” zmniejsza liczbę takich błędów, ale nie daje sposobu, żeby pozostałe wykryć.

W sklepie potrzebna jest inna gwarancja: jeśli liczba trafia na ekran, to program wziął ją z katalogu. Da się to osiągnąć, gdy model w ogóle nie pisze liczb.

## Co robi model, a co robi kod

| Zadanie | Kto je wykonuje |
|---|---|
| Zrozumienie, czego klient szuka | model |
| Wybór funkcji sklepu: szukaj, porównaj, pokaż zasady dostawy | model |
| Sprawdzenie argumentów tej funkcji | kod |
| Wyszukiwanie w katalogu | kod |
| Treść odpowiedzi | model |
| Ceny, sumy, różnice cen, liczba wyników | kod |
| Decyzja, czy dodać produkt do koszyka | kod |

Model dostaje listę funkcji sklepu i może poprosić o ich wywołanie. Każda ma opisane argumenty, a schemat Zod sprawdza je przed uruchomieniem. Gdy model poda ujemną cenę albo kategorię, której nie ma, funkcja się nie uruchomi, a model dostanie jedną szansę na poprawkę.

## Znaczniki zamiast liczb

Najważniejsza część jest prosta. Model kończy odpowiedź tekstem, w którym zamiast liczb wstawia znaczniki:

```text
Zaparzacz kosztuje [[price:dripper]] i jest o [[difference:dripper]] tańszy od karafki.
```

Aplikacja zamienia każdy znacznik na wartość z katalogu. Zanim to zrobi, sprawdza, czy produkt o tym identyfikatorze pojawił się w wynikach wyszukiwania z tej rozmowy. To skrócony fragment [prawdziwego kodu](https://github.com/MichalSalek/ecommerce-agent-ai/blob/1a07b51af827c3f643f296209356388589b3ae67/src/application/chat/presentation-validation.ts):

```ts
text.replace(/\[\[(price|name):([^\]]+)\]\]/g, (_match, kind, id) => {
  if (!evidence.some(e => e.productIds.includes(id)))
    throw new Error("Unverified product reference.");
  const product = products.find(p => p.id === id)!;
  return kind === "price" ? `${product.price.toFixed(2)} EUR` : product.name;
});
```

Jeżeli model wymyśli produkt, kod nie znajdzie go w wynikach i odrzuci odpowiedź. Klient nie zobaczy ani zmyślonej nazwy, ani zmyślonej ceny. Tak samo powstają suma koszyka, różnica cen i liczba znalezionych produktów: liczy je program, na centach, a nie model.

## Najpierw warunki, potem podobieństwo

Klient pisze: „coś do porannej kawy, do 40 euro”. W tym zdaniu jest potrzeba i twardy warunek. Wyszukiwanie wektorowe dobrze radzi sobie z potrzebą, bo porównuje znaczenie słów. Warunku ceny nie rozumie: produkt za 60 euro może być „podobny” do zapytania.

Dlatego warunki trafiają do zapytania jako zwykły filtr, a dopiero produkty, które go spełniają, są układane według podobieństwa. Ostatni krok odrzuca wyniki zbyt odległe od najlepszego. Bez niego asystent zawsze coś znajdzie, nawet gdy w sklepie nie ma nic pasującego.

## Koszyk nie słucha modelu

O tym, czy wiadomość jest poleceniem dodania do koszyka, decydują stałe reguły w kodzie. Jeśli klient pyta „a gdybym wziął dwa?”, nic się nie dodaje, nawet gdy model uzna to za zgodę.

Drugi problem to powtórzenia. Przeglądarka może ponowić wiadomość po zerwanym połączeniu. Każde dodanie zlecone w rozmowie ma więc identyfikator wyliczony z rozmowy i wiadomości, zapisywany razem z koszykiem w jednej operacji. Gdy to samo polecenie wróci, kod widzi znany identyfikator i niczego nie dokłada.

## Jak to testować bez płacenia za model

Skoro model tylko wybiera funkcje i pisze tekst, w testach można go zastąpić przygotowanymi odpowiedziami. Test podaje na przykład odpowiedź z nieistniejącym produktem i sprawdza, że aplikacja ją odrzuci. Takie testy są szybkie, dają zawsze ten sam wynik i nic nie kosztują.

Nie zastąpią jednak prób z prawdziwym modelem. Pokazują, że kod dobrze reaguje na błędy, a nie to, jak często model je popełnia. Dlatego w repozytorium są oba rodzaje, a próby z prawdziwym modelem uruchamiam rzadziej, bo zużywają limit u dostawcy.

## Od czego zacząć w swoim sklepie

Wypisz, które informacje w odpowiedzi asystenta mogą zaszkodzić, gdy będą nieprawdziwe: cena, dostępność, termin dostawy, warunki zwrotu. Dla każdej zdecyduj, z którego systemu ma pochodzić. Dopiero potem wybieraj model.

Ta sama zasada działa poza sklepem. Asystent, który czyta faktury albo umowy, też powinien pokazywać kwoty odczytane przez program ze wskazanego miejsca, a nie przepisane przez model z pamięci. O takich zastosowaniach piszę na stronie o [AI w pracy firmy](/software/ai-automation/).
