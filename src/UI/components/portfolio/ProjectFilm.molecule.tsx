import {useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {filmPath, portfolioMessages, type ProjectFilm as Film} from '@/src/content/portfolio.mjs';
import type {VisualAsset} from '@/src/content/visuals.mjs';
import {useLocale} from '@/src/i18n/context';
import {ArtworkPicture} from './ProjectParts.molecule';
import styles from './ProjectFilm.module.css';

/**
 * The player from the Nailfolio home page: a blurred screenshot under a dark cover with one large button.
 * DECISION: No length, size or "no sound" note beside the film (owner): readers need the button and its title.
 * DECISION: The film is requested only after a click, so other readers never download it.
 * The cover is a button, because Cloudflare prefetches the address of every link that is pressed. Without JavaScript a link opens the file.
 */
export function ProjectFilm({asset, film, sizes, cover = false}: {asset: VisualAsset; film: Film; sizes: string; cover?: boolean}) {
    const {locale} = useLocale();
    const labels = portfolioMessages[locale];
    const frame = useRef<HTMLElement>(null);
    const video = useRef<HTMLVideoElement>(null);
    const [shape, setShape] = useState<'wide' | 'narrow' | null>(null);
    const [failed, setFailed] = useState(false);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            setInView(entry.isIntersecting);
            if (!entry.isIntersecting && document.fullscreenElement !== video.current && document.pictureInPictureElement !== video.current) video.current?.pause();
        });
        observer.observe(frame.current!);
        return () => observer.disconnect();
    }, []);

    const start = () => {
        // The video must exist within the same click, or the browser may refuse to play it.
        flushSync(() => { setFailed(false); setShape(window.matchMedia('(max-width: 699px)').matches ? 'narrow' : 'wide'); });
        video.current?.focus({preventScroll: true});
        // A refused start leaves the native controls on screen; a broken file is reported by onError.
        void video.current?.play().catch(() => undefined);
    };

    return <figure ref={frame} className={styles.frame} data-asset={asset.id} data-asset-kind={asset.kind} data-editorial-cover={cover ? 'true' : undefined} data-active={shape ? '' : undefined} data-in-view={inView ? '' : undefined}>
        <div className={styles.stage}>
            <ArtworkPicture asset={asset} sizes={sizes} priority={cover}/>
            {shape && !failed && <video ref={video} src={filmPath(film, locale, shape)} aria-label={film[locale]} controls controlsList="nodownload noplaybackrate" muted playsInline preload="auto" tabIndex={0}
                onError={() => setFailed(true)}/>}
            {failed && <div className={styles.error} role="alert"><p>{labels.filmError}</p><button type="button" onClick={start}>{labels.filmRetry}</button></div>}
        </div>
        <span className={styles.beam} aria-hidden="true"><span/></span>
        <button type="button" className={styles.cover} onClick={start} inert={shape !== null}>
            <span className={styles.play} aria-hidden="true"/>
            <span className={styles.title}><span className="visually-hidden">{labels.film}: </span>{film[locale]}</span>
        </button>
        <noscript><a className={styles.file} href={filmPath(film, locale, 'wide')} aria-label={`${labels.film}: ${film[locale]}`}/></noscript>
    </figure>;
}
