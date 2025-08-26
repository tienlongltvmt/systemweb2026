import React from 'react';
import Stat from './Stat';
import IconUser from '@assets/icon/iconUser.svg';
import './index.scss';
import { STAT_TYPE } from './constant';
import checkTimeNews from '@components/News/Common/checkTimeNews';

export default function ContentCardMeta({
    authorIcon,
    authorName,
    views,
    likes,
    comments,
    postTime,
}) {
    return (
        <div className='content-card-meta'>
            <img
                src={authorIcon || IconUser}
                alt={authorIcon ? 'author icon' : 'default user icon'}
                className='content-card-meta__avatar'
            />
            <span
                className='content-card-meta__author-name'
                style={{ maxWidth: postTime ? '100%' : '80px' }}
                title={authorName}
            >
                {authorName}
            </span>
            {postTime && <span>{checkTimeNews(postTime)}</span>}
            <Stat iconType={STAT_TYPE.VIEW} value={views} />
            <Stat iconType={STAT_TYPE.LIKE} value={likes} />
            <Stat iconType={STAT_TYPE.COMMENT} value={comments} />
        </div>
    );
}
