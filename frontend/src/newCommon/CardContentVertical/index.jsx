import React from 'react';
import './index.scss';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import clsx from 'clsx';
import ContentCardMeta from '@newCommon/ContentCardMeta';

export default function CardContentVertical({
    data,
    componentConfig,
    isDisplaySummary,
    appendStyle = '',
    isPosterNews, // thêm class isPosterNews để responsive case pc
}) {
    const { avatar, name, author, count_view, count_liked, count_comment, id, summary } = data;

    const history = useHistory();

    const handleClickNews = () => {
        history.push(`${PATH_ROUTE.newsDetail}/${id}`);
    };

    return (
        <div
            className='content-card-container-vertical'
            style={{
                width: componentConfig.componentSz.width,
                height: componentConfig.componentSz.height,
            }}
        >
            <div
                className={clsx('image-container-vertical', isPosterNews)}
                style={{
                    width: componentConfig.imageSz.width,
                    height: componentConfig.imageSz.height,
                }}
            >
                <img
                    className='content-card-image-vertical'
                    src={avatar}
                    alt={`${avatar} card-image-vertical`}
                    style={{ maxHeight: componentConfig.imageSz.height }}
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
                    appendStyle={appendStyle}
                />
            </div>
        </div>
    );
}
