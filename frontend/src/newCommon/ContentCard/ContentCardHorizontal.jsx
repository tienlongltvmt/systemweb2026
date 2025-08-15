import React from 'react';
import ContentCardImage from './ContentCardImage';
import ContentCardText from './ContentCardText';
import ContentCardMeta from './ContentCardMeta';
import { variantConfig } from './config';
import './index.scss';

export default function ContentCardHorizontal({ data, size }) {
    const { avatar, name, summary, author, count_view, likes, comments } = data;
    const cfg = variantConfig.horizontal[size];

    return (
        <div className='content-card-horizontal'>
            <ContentCardImage
                src={avatar}
                alt={avatar}
                width={cfg.image.width}
                height={cfg.image.height}
            />
            <div className='content-card-horizontal__body'>
                <ContentCardText
                    title={name}
                    summary={summary}
                    titleConfig={cfg.title}
                    summaryConfig={cfg.summary}
                />
                <ContentCardMeta
                    authorIcon={author.avatar}
                    authorName={author.name || 'author'}
                    views={count_view}
                    likes={likes || 234}
                    comments={comments || 456}
                />
            </div>
        </div>
    );
}
