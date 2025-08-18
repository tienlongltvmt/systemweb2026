import React from 'react';
import ContentCardImage from './ContentCardImage';
import ContentCardText from './ContentCardText';
import ContentCardMeta from './ContentCardMeta';
import { variantConfig } from './config';
import './index.scss';

export default function ContentCardVertical({ data, size = 'small', isDisplaySummary }) {
    const { avatar, name, summary, author, views, likes, comments } = data;
    const cfg = variantConfig.vertical[size];

    return (
        <div className='content-card-vertical'>
            <ContentCardImage
                src={avatar}
                alt={avatar}
                // width={cfg.image.width}
                height={cfg.image.height}
            />
            <ContentCardText
                title={name}
                summary={summary}
                titleConfig={{ width: cfg.image.width, height: 40, fontSize: cfg.fontSize }}
                summaryConfig={{ width: cfg.image.width, height: 30 }}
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
    );
}
