import React from 'react';
import ContentCardImage from './ContentCardImage';
import ContentCardText from './ContentCardText';
import ContentCardMeta from './ContentCardMeta';
import { variantConfig } from './config';
import './index.scss';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function ContentCardVertical({ data, size = 'small', isDisplaySummary }) {
    const { avatar, name, summary, author, views, likes, comments, id } = data;
    const cfg = variantConfig.vertical[size];
    const history = useHistory();

    const handleClickNews = () => {
        history.push(`${PATH_ROUTE.newsDetail}/${id}`);
    };

    return (
        <div className='content-card-vertical'>
            <ContentCardImage
                src={avatar}
                alt={avatar}
                width={cfg.image.width}
                height={cfg.image.height}
                onClick={handleClickNews}
            />
            <ContentCardText
                title={name}
                summary={summary}
                isDisplaySummary={isDisplaySummary}
                onClick={handleClickNews}
            />
            <ContentCardMeta
                authorIcon={author.avatar}
                authorName={author.name || 'author'}
                views={views || 0}
                likes={likes || 0}
                comments={comments || 0}
            />
        </div>
    );
}
