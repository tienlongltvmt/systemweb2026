import React from 'react';
import ContentCardImage from './ContentCardImage';
import ContentCardText from './ContentCardText';
import ContentCardMeta from './ContentCardMeta';
import { variantConfig } from './config';
import './index.scss';
import { useMediaQuery, useTheme } from '@material-ui/core';

export default function ContentCardHorizontal({ data, size = 'small', isDisplaySummary }) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const { avatar, name, summary, author, views, likes, comments } = data;
    const cfg = variantConfig.horizontal[size];

    return (
        <div className='content-card-horizontal'>
            <ContentCardImage
                src={avatar}
                alt={avatar}
                // width={isMobile ? '100%' : cfg.image.width}
                height={isMobile ? 'auto' : cfg.image.height}
            />
            <div className='content-card-horizontal__body'>
                <ContentCardText
                    title={name}
                    summary={summary}
                    titleConfig={cfg.title}
                    summaryConfig={cfg.summary}
                    isDisplaySummary={isDisplaySummary}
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
