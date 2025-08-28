import React from 'react';
import IconUser from '@assets/icon/iconUser.svg';
import checkTimeNews from '@components/News/Common/checkTimeNews';
import './index.scss';
import Stat from '@newCommon/Stat';
import { useGetWindowSize } from '@hook/useGetWindowSize';

const ContentCardMeta = ({
    authorIcon,
    authorName,
    views,
    likes,
    comments,
    postTime,
    appendStyle,
}) => {
    const STAT_TYPE = {
        VIEW: 'view',
        LIKE: 'like',
        COMMENT: 'comment',
    };
    const { isTablet } = useGetWindowSize();

    return (
        <div className='content-card-meta'>
            <img
                src={authorIcon || IconUser}
                alt={authorIcon ? 'author icon' : 'default user icon'}
                className='content-card-meta__avatar'
                style={{ width: '24px', height: '24px' }}
            />
            <span
                className='content-card-meta__author-name'
                style={{ maxWidth: appendStyle ? (isTablet ? '80px' : '100px') : '150px' }}
                title={authorName}
            >
                {authorName}
            </span>
            {postTime && <span>{checkTimeNews(postTime)}</span>}
            <Stat iconType={STAT_TYPE.VIEW} value={views} appendStyle={appendStyle} />
            <Stat iconType={STAT_TYPE.LIKE} value={likes} appendStyle={appendStyle} />
            <Stat iconType={STAT_TYPE.COMMENT} value={comments} appendStyle={appendStyle} />
        </div>
    );
};

export default ContentCardMeta;
