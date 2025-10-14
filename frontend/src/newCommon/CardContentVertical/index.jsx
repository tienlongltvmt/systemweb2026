import React from 'react';
import './index.scss';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import clsx from 'clsx';
import ContentCardMeta from '@newCommon/ContentCardMeta';
import { images } from '@assets/index';

export default function CardContentVertical({
    data,
    componentConfig,
    isDisplaySummary,
    appendStyle = '',
    customClassName,
    isPosterNews, // thêm class isPosterNews để responsive case pc
}) {
    const { avatar, name, author, count_view, count_liked, count_comment, id, summary } = data;

    const history = useHistory();

    const handleClickNews = () => {
        history.push(`${PATH_ROUTE.newsDetail}/${id}`);
    };

    return (
        <div
            className={`content-card-container-vertical ${customClassName}`}
            style={{
                // maxWidth: componentConfig.componentSz.width,
                maxHeight: componentConfig.componentSz.height,
            }}
        >
            <div
                className={clsx('image-container-vertical', isPosterNews)}
                style={{
                    // maxWidth: componentConfig.imageSz.width,
                    maxHeight: componentConfig.imageSz.height,
                }}
            >
                <img
                    className='content-card-image-vertical'
                    src={avatar}
                    alt={`${avatar} card-image-vertical`}
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = images.noImage;
                    }}
                    // style={{ height: componentConfig.imageSz.height }}
                    onClick={handleClickNews}
                />
            </div>
            <div
                className='content-container'
                style={{ maxHeight: componentConfig.imageSz.height }}
            >
                <span
                    className={clsx('line-clamp-2', appendStyle)}
                    style={{ fontSize: componentConfig.titleSz, fontWeight: 'bold' }}
                    title={name}
                    onClick={handleClickNews}
                >
                    {name}
                </span>

                {summary && isDisplaySummary && (
                    <span className='line-clamp-3' style={{ fontSize: componentConfig.summarySz }}>
                        {summary}
                    </span>
                )}

                <ContentCardMeta
                    authorIcon={author?.avatar}
                    authorName={author?.name}
                    views={count_view}
                    likes={count_liked}
                    comments={count_comment}
                    appendStyle={appendStyle}
                />
            </div>
        </div>
    );
}
