import React from 'react';
import ContentCardImage from './ContentCardImage';
import ContentCardText from './ContentCardText';
import ContentCardMeta from './ContentCardMeta';
import { variantConfig } from './config';
import './index.scss';
import { useMediaQuery, useTheme } from '@material-ui/core';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function ContentCardHorizontal({ data, size = 'small', isDisplaySummary }) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const { avatar, name, summary, author, views, likes, comments, id } = data;
    const cfg = variantConfig.horizontal[size];

    const history = useHistory();

    const handleClickNews = () => {
        history.push(`${PATH_ROUTE.newsDetail}/${id}`);
    };

    return (
        <div className='content-card-horizontal'>
            <ContentCardImage
                src={avatar}
                alt={avatar}
                width={isMobile ? '100%' : cfg.image.width}
                height={isMobile ? 'auto' : cfg.image.height}
                onClick={handleClickNews}
            />
            <div className='content-card-horizontal__body'>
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
        </div>
    );
}
