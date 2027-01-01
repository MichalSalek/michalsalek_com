import {useEffect, useRef, useState} from 'react';
import {addSuggestion, clearContactDraft, CONTACT_SUGGESTION_EVENT, emptyContactDraft, readContactDraft, saveContactDraft, type ContactDraft} from '@/src/layers/application/contact-draft';
import {deliveryStatus} from '@/src/layers/application/contact-delivery';
import type {ContactContext} from '@/src/layers/application/contact-context';

export function useContactDraft(context: ContactContext, ready: boolean) {
    const {topicId, autoSubject, sourcePath, legacySubject} = context;
    const [draft, setDraft] = useState<ContactDraft>(() => emptyContactDraft(topicId));
    const current = useRef(draft);
    useEffect(() => {
        if (!ready) return;
        const restored = readContactDraft() ?? current.current;
        const next: ContactDraft = {...restored, ...(restored.subjectMode === 'auto' ? {topicId, subject: autoSubject, ...(legacySubject ? {subjectMode: 'manual' as const, subject: legacySubject} : {})} : {})};
        current.current = next;
        setDraft(next);
        if (deliveryStatus() !== 'sent') saveContactDraft(next);
    }, [topicId, autoSubject, sourcePath, legacySubject, ready]);
    useEffect(() => {
        const suggest = (event: Event) => {
            const {detail} = event as CustomEvent<string>;
            const next = {...current.current, text: addSuggestion(current.current.text, detail)};
            current.current = next;
            saveContactDraft(next);
            setDraft(next);
        };
        window.addEventListener(CONTACT_SUGGESTION_EVENT, suggest);
        return () => window.removeEventListener(CONTACT_SUGGESTION_EVENT, suggest);
    }, []);
    function update(patch: Partial<Pick<ContactDraft, 'subject' | 'text' | 'email' | 'name'>>) {
        const next: ContactDraft = {...current.current, ...patch, ...(Object.hasOwn(patch, 'subject') ? {subjectMode: 'manual' as const} : {})};
        current.current = next;
        saveContactDraft(next);
        setDraft(next);
    }
    function clear() {
        clearContactDraft();
        const empty = {...emptyContactDraft(topicId), subject: autoSubject};
        current.current = empty;
        setDraft(empty);
    }
    return {draft, update, clear};
}
