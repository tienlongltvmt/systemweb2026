import React, { useEffect, useRef } from 'react';
import './index.scss';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import ContentCardMeta from '@newCommon/ContentCardMeta';

export default function ContentCardHorizontal({
    data,
    componentConfig,
    postTime,
    isDisplaySummary,
}) {
    const { avatar, name, author, count_view, count_liked, count_comment, id, summary } = data;
    const titleRef = useRef(null);

    const history = useHistory();

    const handleClickNews = () => {
        history.push(`${PATH_ROUTE.newsDetail}/${id}`);
    };

    useEffect(() => {
        const el = titleRef.current;
        if (!el) return;

        const isOverflowing = el.scrollHeight > el.clientHeight;

        if (isOverflowing) {
            el.classList.add('line-clamp-2');
            el.classList.add('line-clamp-3');
        } else {
            el.classList.remove('line-clamp-2');
            el.classList.remove('line-clamp-3');
        }
    }, [name, summary]);

    return (
        <div
            className='content-card-container'
            style={{
                width: componentConfig.componentSz.width,
                height: componentConfig.componentSz.height,
                gap: componentConfig.gap ? componentConfig.gap : '24px',
            }}
        >
            <div
                className='image-container'
                style={{
                    width: componentConfig.imageSz.width,
                    height: componentConfig.imageSz.height,
                    minHeight: componentConfig.imageSz.height,
                    minWidth: componentConfig.imageSz.width,
                }}
            >
                <img
                    className='content-card-image'
                    src={avatar}
                    alt={avatar}
                    style={{ maxHeight: componentConfig.imageSz.height }}
                    onClick={handleClickNews}
                />
            </div>
            <div
                className='content-container'
                style={{ maxHeight: componentConfig.imageSz.height }}
            >
                <span
                    className='line-clamp-2'
                    style={{ fontSize: componentConfig.titleSz, fontWeight: 'bold' }}
                    title={name}
                >
                    {name}
                </span>

                {summary && isDisplaySummary && (
                    <span
                        className='line-clamp-3'
                        style={{ fontSize: componentConfig.summarySz }}
                        title={summary}
                    >
                        {summary}
                    </span>
                )}

                <ContentCardMeta
                    authorIcon={author?.avatar}
                    authorName={author?.name}
                    views={count_view}
                    likes={count_liked}
                    comments={count_comment}
                />
            </div>
        </div>
    );
}
