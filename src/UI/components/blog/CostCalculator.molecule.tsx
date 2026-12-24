import {useId, useState} from 'react';
import {money, monthlyCost, type CalculatorFigure, type CostInputs, type Localized} from '@/src/content/figures.mjs';
import {keepShortWords} from '@/src/content/typography.mjs';
import type {Locale} from '@/src/content/site.mjs';
import {useLocale} from '@/src/i18n/context';
import styles from './costCalculator.module.css';

const fields: {name: keyof CostInputs; max: number; label: Record<Locale, string>}[] = [
    {name: 'conversations', max: 10_000_000, label: {pl: 'Rozmowy w miesiącu', en: 'Conversations per month'}},
    {name: 'messages', max: 1_000, label: {pl: 'Wiadomości klienta w rozmowie', en: 'Customer messages per conversation'}},
    {name: 'calls', max: 100, label: {pl: 'Wywołania modelu na wiadomość', en: 'Model calls per message'}},
    {name: 'inputTokens', max: 1_000_000, label: {pl: 'Tokeny wejściowe na wywołanie', en: 'Input tokens per call'}},
    {name: 'outputTokens', max: 1_000_000, label: {pl: 'Tokeny wyjściowe na wywołanie', en: 'Output tokens per call'}},
];
const headings: Record<Locale, [string, string]> = {pl: ['Model', 'Koszt miesięczny'], en: ['Model', 'Cost per month']};
const text = (locale: Locale, value: Localized) => keepShortWords(locale, typeof value === 'string' ? value : value[locale]);

/** The formula from the article with the reader's own numbers. Without JavaScript the example values stay readable. */
export function CostCalculator({figure}: {figure: CalculatorFigure}) {
    const {locale} = useLocale();
    const id = useId();
    const [values, setValues] = useState<Record<keyof CostInputs, string>>(() => Object.fromEntries(Object.entries(figure.defaults).map(([name, value]) => [name, String(value)])) as Record<keyof CostInputs, string>);
    const inputs = Object.fromEntries(fields.map(({name, max}) => [name, Math.min(max, Math.max(0, Number(values[name]) || 0))])) as CostInputs;
    return <figure className={styles.calculator} data-figure="calculator">
        <figcaption><strong>{text(locale, figure.title)}</strong>{figure.caption && <p>{text(locale, figure.caption)}</p>}</figcaption>
        <div className={styles.fields}>
            {fields.map(({name, max, label}) => <div key={name}>
                <label htmlFor={`${id}-${name}`}>{label[locale]}</label>
                <input id={`${id}-${name}`} type="number" inputMode="numeric" min={0} max={max} value={values[name]} onChange={event => setValues(current => ({...current, [name]: event.target.value}))}/>
            </div>)}
        </div>
        <table aria-live="polite">
            <thead><tr>{headings[locale].map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
            <tbody>{figure.models.map(model => <tr key={model.name}><td>{model.name}</td><td>{money(locale, monthlyCost(inputs, model))}</td></tr>)}</tbody>
        </table>
    </figure>;
}
