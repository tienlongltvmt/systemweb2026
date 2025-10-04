import React from 'react';
import './index.scss';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import ContentCardMeta from '@newCommon/ContentCardMeta';
import { images } from '@assets/index';

export default function ContentCardHorizontal({
    data,
    componentConfig,
    isDisplaySummary,
    appendStyle = '',
    customClassName = '',
}) {
    const { avatar, name, author, count_view, count_liked, count_comment, id, summary } = data;

    const history = useHistory();

    const handleClickNews = () => {
        history.push(`${PATH_ROUTE.newsDetail}/${id}`);
    };

    return (
        <div
            className={`content-card-container ${customClassName}`}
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
                    alt={`${avatar} card-image`}
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = images.noImage;
                    }}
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
