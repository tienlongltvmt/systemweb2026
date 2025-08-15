import React from 'react';
import Stat from './Stat';
import IconUser from '@assets/icon/iconUser.svg';
import './index.scss';

export default function ContentCardMeta({ authorIcon, authorName, views, likes, comments }) {
    return (
        <div className='content-card-meta'>
            <img
                src={authorIcon || IconUser}
                alt={authorIcon ? 'author icon' : 'default user icon'}
                className='content-card-meta__avatar'
            />
            <span className='content-card-meta__author-name' title={authorName}>
                {authorName}
            </span>
            <Stat iconType='view' value={views} />
            <Stat iconType='like' value={likes} />
            <Stat iconType='comment' value={comments} />
        </div>
    );
}
