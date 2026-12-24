import {useEffect, useId, useRef, useState} from 'react';
import {money, monthlyCost, type CalculatorFigure, type CostInputs, type Localized} from '@/src/content/figures.mjs';
import {keepShortWords} from '@/src/content/typography.mjs';
import type {Locale} from '@/src/content/site.mjs';
import {useLocale} from '@/src/i18n/context';
import {suggestContactText} from '@/src/layers/application/contact-draft';
import {ContactIntentLink} from '../ContactIntentLink.molecule';
import styles from './costCalculator.module.css';

const fields: {name: keyof CostInputs; max: number; label: Record<Locale, string>}[] = [
    {name: 'conversations', max: 10_000_000, label: {pl: 'Rozmowy w miesiącu', en: 'Conversations per month'}},
    {name: 'messages', max: 1_000, label: {pl: 'Wiadomości klienta w rozmowie', en: 'Customer messages per conversation'}},
    {name: 'calls', max: 100, label: {pl: 'Wywołania modelu na wiadomość', en: 'Model calls per message'}},
    {name: 'inputTokens', max: 1_000_000, label: {pl: 'Tokeny wejściowe na wywołanie', en: 'Input tokens per call'}},
    {name: 'outputTokens', max: 1_000_000, label: {pl: 'Tokeny wyjściowe na wywołanie', en: 'Output tokens per call'}},
];
const headings: Record<Locale, [string, string]> = {pl: ['Model', 'Koszt miesięczny'], en: ['Model', 'Cost per month']};
const enquiry: Record<Locale, {link: string; opening: string; cost: (from: string, to: string) => string; closing: string}> = {
    pl: {link: 'Wstaw te liczby do formularza kontaktowego', opening: 'Myślę o asystencie AI. Moje założenia z kalkulatora:', cost: (from, to) => `Koszt samego modelu: od ${from} do ${to} miesięcznie.`, closing: 'O co pytają klienci: '},
    en: {link: 'Copy these numbers to the contact form', opening: 'I am thinking about an AI assistant. My assumptions from the calculator:', cost: (from, to) => `Cost of the model alone: from ${from} to ${to} a month.`, closing: 'What customers ask about: '},
};
const text = (locale: Locale, value: Localized) => keepShortWords(locale, typeof value === 'string' ? value : value[locale]);

/** The formula from the article with the reader's own numbers. Without JavaScript the example values stay readable. */
export function CostCalculator({figure}: {figure: CalculatorFigure}) {
    const {locale} = useLocale();
    const id = useId();
    const [values, setValues] = useState<Record<keyof CostInputs, string>>(() => Object.fromEntries(Object.entries(figure.defaults).map(([name, value]) => [name, String(value)])) as Record<keyof CostInputs, string>);
    const inputs = Object.fromEntries(fields.map(({name, max}) => [name, Math.min(max, Math.max(0, Number(values[name]) || 0))])) as CostInputs;
    const costs = figure.models.map(model => monthlyCost(inputs, model));
    const range = enquiry[locale].cost(money(locale, Math.min(...costs)), money(locale, Math.max(...costs)));
    // A screen reader hears one sentence after the visitor stops typing, not every cell after every key.
    const [announced, setAnnounced] = useState('');
    const initial = useRef(range);
    useEffect(() => {
        if (range === initial.current) return;
        initial.current = '';
        const timer = setTimeout(() => setAnnounced(range), 900);
        return () => clearTimeout(timer);
    }, [range]);
    function suggest() {
        const {opening, closing} = enquiry[locale];
        suggestContactText([opening, ...fields.map(({name, label}) => `- ${label[locale]}: ${inputs[name]}`), range, '', closing].join('\n'));
    }
    return <figure className={styles.calculator} data-figure="calculator">
        <figcaption><strong>{text(locale, figure.title)}</strong>{figure.caption && <p>{text(locale, figure.caption)}</p>}</figcaption>
        <div className={styles.fields}>
            {fields.map(({name, max, label}) => <div key={name}>
                <label htmlFor={`${id}-${name}`}>{label[locale]}</label>
                <input id={`${id}-${name}`} type="number" inputMode="numeric" min={0} max={max} value={values[name]} onChange={event => setValues(current => ({...current, [name]: event.target.value}))}/>
            </div>)}
        </div>
        <p role="status" className="visually-hidden">{announced}</p>
        <table>
            <thead><tr>{headings[locale].map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
            <tbody>{figure.models.map(model => <tr key={model.name}><td>{model.name}</td><td>{money(locale, monthlyCost(inputs, model))}</td></tr>)}</tbody>
        </table>
        <ContactIntentLink placement="blog" onIntent={suggest}>{enquiry[locale].link}</ContactIntentLink>
    </figure>;
}
