Stripe to usługa, która przyjmuje płatności kartą w imieniu sklepów i aplikacji. Gdy klient zapłaci, Stripe wysyła aplikacji powiadomienie, a aplikacja włącza na przykład opłacony abonament. Czasem to samo powiadomienie przychodzi dwa razy. Programiści, którzy łączą swoją aplikację ze Stripe, dowiedzą się z tego artykułu, co zrobić, żeby powtórzone powiadomienie niczego już nie zmieniło.

> **W skrócie:** to samo zdarzenie ze Stripe może przyjść dwa razy, także w tej samej chwili. Bezpieczna obsługa zaczyna się od oznaczenia zdarzenia w bazie, w tej samej transakcji co zmiana subskrypcji. E-mail zapisuje się obok jako wiersz do wysłania, dzięki czemu przetrwa awarię serwera.

Stripe powiadamia aplikację o płatności webhookiem, czyli żądaniem HTTP z opisem zdarzenia. Jeśli nie dostanie potwierdzenia, wysyła je ponownie, [nawet przez trzy dni](https://docs.stripe.com/webhooks). To rozsądne, bo sieć bywa zawodna. Oznacza jednak, że aplikacja prędzej czy później dostanie to samo zdarzenie dwa razy i musi sobie z tym poradzić.

Pokazuję, jak rozwiązałem to w [Nailfolio](/portfolio/service-business-platform/): subskrypcja zmienia się raz, a e-mail o płatności nie wychodzi podwójnie i nie przepada bez śladu.

## Skąd bierze się powtórka

Aplikacja mogła obsłużyć zdarzenie, ale potwierdzenie nie dotarło: zerwało się połączenie, trwało wdrożenie nowej wersji aplikacji albo odpowiedź przyszła za późno. Z punktu widzenia Stripe nic się nie stało, więc próbuje znowu.

[[figure:causes]]

Drugą sytuację łatwo przeoczyć, a dokumentacja mówi wprost, że kolejność zdarzeń nie jest gwarantowana. Dlatego przy logowaniu Nailfolio porównuje status subskrypcji w bazie ze statusem w Stripe i wyrównuje różnice.

## Dlaczego nie wystarczy sprawdzić, czy zdarzenie już było

Pierwszy pomysł to tabela z identyfikatorami obsłużonych zdarzeń. Przychodzi zdarzenie, program sprawdza tabelę, a jeśli identyfikatora nie ma, obsługuje zdarzenie i dopisuje identyfikator.

[[figure:race]]

Między sprawdzeniem a dopisaniem mija chwila. Jeżeli w tym czasie nadejdzie drugie, identyczne zdarzenie, program też nie znajdzie wpisu i obsłuży je ponownie. Sprawdzenie i zapis muszą być jedną operacją.

## Zdarzenie obsługuje proces, który pierwszy je oznaczy

Zdarzenie dostaje wiersz w bazie z informacją, że nie zostało jeszcze obsłużone. Obsługa zaczyna się od próby zmiany tej informacji. To uproszczony fragment [prawdziwego kodu](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/web-1/src/application/stripe/webhooks/stripe-webhook-claim.ts):

```ts
const claimed = await tx.stripeEvent.updateMany({
  where: { event_id: eventId, processed: false },
  data: { processed: true, processed_at: new Date() },
});
if (claimed.count === 0) throw new StripeEventAlreadyClaimedSignal();
```

Baza zmieni wiersz tylko wtedy, gdy nadal ma on `processed: false`. Drugi proces dostanie zero zmienionych wierszy i wycofa się.

[[figure:claim]]

Oznaczenie zdarzenia i zmiana subskrypcji są w jednej transakcji. Gdy coś się nie uda, cofają się obie operacje: zdarzenie znów jest nieobsłużone i można je bezpiecznie powtórzyć. Gdyby oznaczenie zapisało się osobno, po błędzie zostałoby zdarzenie „obsłużone” bez zmiany subskrypcji.

[[figure:together]]

### Zapytania do Stripe poza transakcją

Obsługa części zdarzeń wymaga dopytania Stripe, na przykład o plan przypisany do ceny. Takie zapytanie idzie przed otwarciem transakcji. W przeciwnym razie wolna odpowiedź z zewnątrz trzymałaby otwarte połączenie z bazą i blokadę wiersza, a inne żądania czekałyby w kolejce.

[[figure:lock-time]]

## Co odpowiedzieć Stripe

Odpowiedź decyduje o tym, czy zdarzenie wróci.

| Co się stało | Odpowiedź | Co dalej |
|---|---|---|
| Zdarzenie obsłużone | 200 | nic |
| Zdarzenie było już obsłużone albo właśnie zajmuje się nim drugi proces | 200 | Stripe przestaje je wysyłać |
| Błąd podczas obsługi | 500 | zmiany się cofają, a zdarzenie wraca |

W drugim wierszu kryje się pułapka. Gdy oba doręczenia przyjdą dokładnie w tej samej chwili, drugie może odpaść wcześniej niż na ilustracji: już przy dodawaniu wiersza zdarzenia, bo identyfikator jest unikalny. Dostaje wtedy 200, zanim pierwszy proces skończy pracę. Jeśli pierwszy zakończy się potem błędem, Stripe ma już jedno potwierdzenie i może nie wysłać zdarzenia ponownie. Dlatego aplikacja ma własne zadanie, które wyszukuje zdarzenia nieobsłużone od kilku minut i próbuje jeszcze raz.

### Stripe próbuje dalej, gdy aplikacja już zrezygnowała

Gdy własne próby aplikacji się wyczerpią, zdarzenie zostaje oznaczone do sprawdzenia przez człowieka. Stripe może je jednak dostarczyć jeszcze raz, a jeśli wtedy obsługa się uda, aplikacja sama usuwa to oznaczenie. Bez tego ktoś szukałby awarii, która dawno minęła.

[[figure:giving-up]]

## Gdzie ginie e-mail

Po płatności trzeba jeszcze wysłać wiadomość. Można najpierw zapisać zmianę w bazie albo najpierw wysłać e-mail, ale obie kolejności zawodzą, gdy program padnie między tymi krokami. Bazy danych i serwera poczty nie da się objąć jedną transakcją, ale można zapisać w bazie, że wiadomość trzeba wysłać.

[[figure:lost-mail]]

## E-mail do wysłania zapisany razem ze zmianą

W tej samej transakcji, która zmienia subskrypcję, powstaje wiersz „do wysłania”. Albo zapisze się jedno i drugie, albo nic. Ten wzorzec nazywa się transactional outbox.

1. Transakcja zapisuje zmianę i wiersz z e-mailem do wysłania.
2. Zaraz po jej zatwierdzeniu aplikacja próbuje wysłać wiadomość.
3. Jeśli padnie wcześniej, zadanie w tle znajdzie niewysłany wiersz i dokończy pracę. Przy zwykłym ruchu działa co minutę.

Wiersz ma też własny klucz: konto, rodzaj wiadomości i konkretne zdarzenie, na przykład próba pobrania płatności za daną fakturę. Drugi wiersz z tym samym kluczem nie zostanie zapisany.

[[figure:outbox-row]]

## Cztery momenty, w których serwer może paść

Taki układ najłatwiej sprawdzić, pytając przy każdym kroku, co się stanie, jeśli właśnie teraz zabraknie prądu.

[[figure:crash-map]]

Najtrudniejsze są dwa ostatnie. Po ponownym uruchomieniu program widzi wiersz „w trakcie wysyłania” i nie wie, czy dostawca przyjął wiadomość. Wynik zależy od tego, co dostawca potrafi:

| Dostawca poczty | Co można zrobić |
|---|---|
| Przyjmuje klucz idempotencji, czyli stały identyfikator wysyłki | wysłać ponownie z tym samym kluczem, a dostawca rozpozna powtórkę |
| Nie przyjmuje takiego klucza | nie wysyłać ponownie, oznaczyć wiadomość do wyjaśnienia |

W drugim przypadku trzeba wybrać, co jest gorsze: brak wiadomości czy dwie takie same. Przy płatnościach uznałem, że lepiej nie ryzykować drugiej, a sprawę zgłosić do sprawdzenia.

### Skąd wzięły się limity

| Ustawienie | Wartość | Powód |
|---|---|---|
| Liczba prób | 4 | potem sprawę przejmuje człowiek |
| Przerwa między próbami | 5, 10 i 20 minut | chwilowa awaria dostawcy zdąży minąć |
| Ponawianie z tym samym kluczem | do 20 godzin | dostawca [pamięta klucz przez 24 godziny](https://resend.com/docs/dashboard/emails/idempotency-keys) |
| Wiadomość, której nigdy nie wysłano | wygasa po 72 godzinach | po trzech dniach informacja jest nieaktualna |

Dwadzieścia godzin zamiast dwudziestu czterech to zapas. Aplikacja liczy czas od powstania wiersza, a dostawca od pierwszego żądania, które wychodzi trochę później.

### Wiadomość, która przestała być prawdziwa

Ponawianie ma jeszcze jeden skutek. Stylistka mogłaby dostać e-mail „płatność się nie powiodła”, choć kwadrans wcześniej zapłaciła inną kartą. Tuż przed wysłaniem aplikacja sprawdza więc, czy treść nadal jest prawdziwa. Jeśli płatność w tym czasie przeszła, wiadomość zostaje w bazie z adnotacją, że straciła sens.

[[figure:outdated]]

## Test z prawdziwą bazą i zabitym procesem

Atrapa bazy danych nie wystarczy, żeby sprawdzić ten kod. [Test](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/9b90e27560cc632db946ac5f047378594adc72f3/web-1/tests/postgres/email-outbox.crash.test.ts) łączy się z prawdziwym PostgreSQL, uruchamia osobny proces i zabija go sygnałem SIGKILL zaraz po zapisie. Następny przebieg wysyłki musi znaleźć niewysłany wiersz i wysłać wiadomość dokładnie raz. Drugi test odtwarza najtrudniejszy przypadek: proces ginie już po tym, jak testowy dostawca poczty przyjął wiadomość.

[[figure:kill-tests]]

SIGKILL ma tu znaczenie. Zwykłe zamknięcie programu daje mu czas na posprzątanie, a ten sygnał nie daje żadnego, tak samo jak zanik zasilania.

## Co sprawdzić we własnej aplikacji

- Czy to samo zdarzenie przesłane dwa razy zmienia stan tylko raz?
- Czy po błędzie zdarzenie wraca do obsługi, czy zostaje oznaczone jako gotowe?
- Co się stanie z wiadomością, jeśli serwer padnie zaraz po zapisaniu płatności?
- Czy ponowiona wiadomość nadal mówi prawdę?
- Kto dowie się o zdarzeniu, którego nie udało się obsłużyć mimo kilku prób?

Jeśli na któreś pytanie nie ma odpowiedzi, warto ją ustalić, zanim płatności będzie dużo. Podobne zasady dotyczą każdej [integracji między systemami](/software/integrations/), nie tylko płatności.
