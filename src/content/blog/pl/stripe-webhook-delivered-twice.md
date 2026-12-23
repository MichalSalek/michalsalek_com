Stripe powiadamia aplikację o płatności, wysyłając do niej zdarzenie, czyli webhook. Jeśli nie dostanie potwierdzenia, wysyła je ponownie, [nawet przez trzy dni](https://docs.stripe.com/webhooks). To rozsądne, bo sieć bywa zawodna. Oznacza jednak, że aplikacja prędzej czy później dostanie to samo zdarzenie dwa razy i musi sobie z tym poradzić.

Pokazuję, jak rozwiązałem to w [Nailfolio](/portfolio/service-business-platform/): subskrypcja zmienia się raz, a e-mail o płatności nie ginie i nie wychodzi podwójnie.

## Dlaczego nie wystarczy sprawdzić, czy zdarzenie już było

Pierwszy pomysł to tabela z identyfikatorami obsłużonych zdarzeń. Przychodzi zdarzenie, program sprawdza tabelę, a jeśli identyfikatora nie ma, obsługuje je i dopisuje.

Między sprawdzeniem a dopisaniem mija jednak chwila. Jeżeli w tej chwili nadejdzie drugie, identyczne zdarzenie, też nie znajdzie wpisu i obsłuży je ponownie. Sprawdzenie i zapis muszą być jedną operacją.

## Zdarzenie zajmuje ten, kto pierwszy je oznaczy

Zdarzenie dostaje wiersz w bazie z informacją, że nie zostało jeszcze obsłużone. Obsługa zaczyna się od próby zmiany tej informacji. To uproszczony fragment [prawdziwego kodu](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/application/stripe/webhooks/stripe-webhook-claim.ts):

```ts
const claimed = await tx.stripeEvent.updateMany({
  where: { event_id: eventId, processed: false },
  data: { processed: true, processed_at: new Date() },
});
if (claimed.count === 0) throw new StripeEventAlreadyClaimedSignal();
```

Baza zmieni wiersz tylko wtedy, gdy nadal ma on `processed: false`. Drugi proces dostanie zero zmienionych wierszy i wycofa się, a Stripe otrzyma zwykłe potwierdzenie, więc przestanie ponawiać.

Zajęcie zdarzenia i zmiana subskrypcji są w jednej transakcji. Gdy coś się nie uda, cofają się obie: zdarzenie znów jest nieobsłużone i można je bezpiecznie powtórzyć. Gdyby oznaczenie zapisało się osobno, po błędzie zostałoby zdarzenie „obsłużone” bez zmiany subskrypcji.

## Gdzie ginie e-mail

Po płatności trzeba jeszcze wysłać wiadomość. Obie oczywiste kolejności są złe:

- E-mail przed zapisem w bazie: zapis się nie uda, a klientka dostała potwierdzenie czegoś, co się nie wydarzyło.
- E-mail po zapisie: program padnie pomiędzy, płatność jest zapisana, a wiadomość nie wyjdzie nigdy.

Bazy danych i serwera poczty nie da się objąć jedną transakcją. Można za to zapisać w bazie zamiar wysłania wiadomości.

## Zamiar zapisany razem ze zmianą

W tej samej transakcji, która zmienia subskrypcję, powstaje wiersz „do wysłania”. Albo zapisze się jedno i drugie, albo nic. Ten wzorzec nazywa się transactional outbox.

1. Transakcja zapisuje zmianę i zamiar wysłania e-maila.
2. Zaraz po jej zatwierdzeniu aplikacja próbuje wysłać wiadomość.
3. Jeśli padnie wcześniej, zadanie uruchamiane co minutę znajdzie niewysłany wiersz i dokończy pracę.

Wiersz ma też własny klucz: konto, rodzaj wiadomości i konkretne zdarzenie, na przykład próba pobrania danej faktury. Drugi taki sam zamiar nie zostanie zapisany.

## Najtrudniejszy moment: wysłane czy nie

Zostaje jeden przypadek. Dostawca poczty przyjął wiadomość, a program padł, zanim zdążył to zapisać. Po ponownym uruchomieniu widzi wiersz „w trakcie wysyłania” i nie wie, co się stało.

| Dostawca poczty | Co można zrobić |
|---|---|
| Przyjmuje klucz idempotencji | wysłać ponownie z tym samym kluczem, a dostawca rozpozna powtórkę |
| Nie przyjmuje takiego klucza | nie wysyłać ponownie, oznaczyć wiadomość do wyjaśnienia |

W drugim przypadku trzeba wybrać, co jest gorsze: brak wiadomości czy dwie takie same. Przy płatnościach uznałem, że lepiej nie ryzykować drugiej, a sprawę zgłosić do sprawdzenia. Klucz też nie działa wiecznie, bo dostawca pamięta go przez ograniczony czas, więc ponowienia mają termin.

## Sprawdzenie, które trzeba zrobić naprawdę

Tego kodu nie da się uczciwie sprawdzić, udając bazę danych. [Test](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/tests/postgres/email-outbox.crash.test.ts) uruchamia prawdziwego PostgreSQL i osobny proces, po czym zabija go sygnałem SIGKILL zaraz po zapisie. Następny proces musi znaleźć zamiar i wysłać wiadomość dokładnie raz. Drugi test zabija proces już po przyjęciu wiadomości przez dostawcę.

## Lista do sprawdzenia we własnym sklepie

- Czy to samo zdarzenie przesłane dwa razy zmienia stan tylko raz?
- Czy po błędzie zdarzenie wraca do obsługi, czy zostaje oznaczone jako gotowe?
- Co się stanie z wiadomością, jeśli serwer padnie zaraz po zapisaniu płatności?
- Kto dowie się o zdarzeniu, którego nie udało się obsłużyć mimo kilku prób?

Jeśli na któreś pytanie nie ma odpowiedzi, warto ją ustalić przed pierwszą dużą sprzedażą. Podobne zasady dotyczą każdej [integracji między systemami](/software/integrations/), nie tylko płatności.
