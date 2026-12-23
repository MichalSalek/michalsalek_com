Stripe powiadamia aplikację o płatności webhookiem, czyli żądaniem HTTP z opisem zdarzenia. Jeśli nie dostanie potwierdzenia, wysyła je ponownie, [nawet przez trzy dni](https://docs.stripe.com/webhooks). To rozsądne, bo sieć bywa zawodna. Oznacza jednak, że aplikacja prędzej czy później dostanie to samo zdarzenie dwa razy i musi sobie z tym poradzić.

Pokazuję, jak rozwiązałem to w [Nailfolio](/portfolio/service-business-platform/): subskrypcja zmienia się raz, a e-mail o płatności nie wychodzi podwójnie i nie przepada bez śladu.

## Dlaczego nie wystarczy sprawdzić, czy zdarzenie już było

Pierwszy pomysł to tabela z identyfikatorami obsłużonych zdarzeń. Przychodzi zdarzenie, program sprawdza tabelę, a jeśli identyfikatora nie ma, obsługuje zdarzenie i dopisuje identyfikator.

Między sprawdzeniem a dopisaniem mija jednak chwila. Jeżeli w tej chwili nadejdzie drugie, identyczne zdarzenie, też nie znajdzie wpisu i obsłuży je ponownie. Sprawdzenie i zapis muszą być jedną operacją.

## Zdarzenie obsługuje proces, który pierwszy je oznaczy

Zdarzenie dostaje wiersz w bazie z informacją, że nie zostało jeszcze obsłużone. Obsługa zaczyna się od próby zmiany tej informacji. To uproszczony fragment [prawdziwego kodu](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/src/application/stripe/webhooks/stripe-webhook-claim.ts):

```ts
const claimed = await tx.stripeEvent.updateMany({
  where: { event_id: eventId, processed: false },
  data: { processed: true, processed_at: new Date() },
});
if (claimed.count === 0) throw new StripeEventAlreadyClaimedSignal();
```

Baza zmieni wiersz tylko wtedy, gdy nadal ma on `processed: false`. Drugi proces dostanie zero zmienionych wierszy i wycofa się, a Stripe otrzyma zwykłe potwierdzenie, więc przestanie ponawiać.

Oznaczenie zdarzenia i zmiana subskrypcji są w jednej transakcji. Gdy coś się nie uda, cofają się obie operacje: zdarzenie znów jest nieobsłużone i można je bezpiecznie powtórzyć. Gdyby oznaczenie zapisało się osobno, po błędzie zostałoby zdarzenie „obsłużone” bez zmiany subskrypcji.

## Gdzie ginie e-mail

Po płatności trzeba jeszcze wysłać wiadomość. Obie oczywiste kolejności są złe:

- E-mail przed zapisem w bazie: jeśli zapis się nie uda, odbiorca ma już potwierdzenie zmiany, której nie ma w bazie.
- E-mail po zapisie: jeśli program padnie między tymi krokami, płatność będzie zapisana, ale wiadomość nigdy nie wyjdzie.

Bazy danych i serwera poczty nie da się objąć jedną transakcją. Można za to zapisać w bazie, że wiadomość trzeba wysłać.

## E-mail do wysłania zapisany razem ze zmianą

W tej samej transakcji, która zmienia subskrypcję, powstaje wiersz „do wysłania”. Albo zapisze się jedno i drugie, albo nic. Ten wzorzec nazywa się transactional outbox.

1. Transakcja zapisuje zmianę i wiersz z e-mailem do wysłania.
2. Zaraz po jej zatwierdzeniu aplikacja próbuje wysłać wiadomość.
3. Jeśli padnie wcześniej, zadanie w tle znajdzie niewysłany wiersz i dokończy pracę. Przy zwykłym ruchu działa co minutę, a gdy baza jest uśpiona, czeka na jej wybudzenie.

Wiersz ma też własny klucz: konto, rodzaj wiadomości i konkretne zdarzenie, na przykład próba pobrania płatności za daną fakturę. Drugi wiersz z tym samym kluczem nie zostanie zapisany.

## Najtrudniejszy moment: wysłane czy nie

Zostaje jeden przypadek. Dostawca poczty przyjął wiadomość, a program padł, zanim zdążył to zapisać. Po ponownym uruchomieniu widzi wiersz „w trakcie wysyłania” i nie wie, co się stało.

| Dostawca poczty | Co można zrobić |
|---|---|
| Przyjmuje klucz idempotencji, czyli stały identyfikator wysyłki | wysłać ponownie z tym samym kluczem, a dostawca rozpozna powtórkę |
| Nie przyjmuje takiego klucza | nie wysyłać ponownie, oznaczyć wiadomość do wyjaśnienia |

W drugim przypadku trzeba wybrać, co jest gorsze: brak wiadomości czy dwie takie same. Przy płatnościach uznałem, że lepiej nie ryzykować drugiej, a sprawę zgłosić do sprawdzenia. Klucz idempotencji też nie działa wiecznie, bo dostawca pamięta go przez ograniczony czas. Ponawiać wysyłkę można tylko do chwili, gdy klucz wygaśnie.

## Test z prawdziwą bazą i zabitym procesem

Atrapa bazy danych nie wystarczy, żeby sprawdzić ten kod. [Test](https://github.com/MichalSalek/SaaS-FRAMEWORK-public/blob/220129c9449bc27802cf7ca3cf3f179d44413755/web-1/tests/postgres/email-outbox.crash.test.ts) łączy się z prawdziwym PostgreSQL, uruchamia osobny proces i zabija go sygnałem SIGKILL zaraz po zapisie. Następny przebieg wysyłki musi znaleźć niewysłany wiersz i wysłać wiadomość dokładnie raz. Drugi test zabija proces już po przyjęciu wiadomości przez dostawcę, czyli odtwarza najtrudniejszy przypadek, i sprawdza, że nie powstała druga wiadomość. W obu testach dostawcę poczty zastępuje atrapa, która rozpoznaje klucz.

## Co sprawdzić we własnej aplikacji

- Czy to samo zdarzenie przesłane dwa razy zmienia stan tylko raz?
- Czy po błędzie zdarzenie wraca do obsługi, czy zostaje oznaczone jako gotowe?
- Co się stanie z wiadomością, jeśli serwer padnie zaraz po zapisaniu płatności?
- Kto dowie się o zdarzeniu, którego nie udało się obsłużyć mimo kilku prób?

Jeśli na któreś pytanie nie ma odpowiedzi, warto ją ustalić, zanim płatności będzie dużo. Podobne zasady dotyczą każdej [integracji między systemami](/software/integrations/), nie tylko płatności.
