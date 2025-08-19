import React, { useEffect, useRef } from 'react';
import './index.scss';

export default function ContentCardText({ title, summary, isDisplaySummary, onClick }) {
    const titleRef = useRef(null);

    useEffect(() => {
        const el = titleRef.current;
        if (!el) return;

        const isOverflowing = el.scrollHeight > el.clientHeight;

        if (isOverflowing) {
            el.classList.add('line-clamp-2');
        } else {
            el.classList.remove('line-clamp-2');
        }
    }, [title]);

    return (
        <div className='content-card-text' onClick={onClick}>
            <h6 className='content-card-text__title line-clamp-2'>{title}</h6>

            {summary && isDisplaySummary && (
                <p className='content-card-text__summary line-clamp-2'>{summary}</p>
            )}
        </div>
    );
}
