import checkTimeNews from '@components/News/Common/checkTimeNews';
import React from 'react';
import './index.scss';
import Stat from '@newCommon/Stat';

const PostInfo = ({
    authorIcon,
    authorName,
    postTime,
    views,
    likes,
    comments,
    postTitle,
    postContent,
}) => {
    const STAT_TYPE = {
        VIEW: 'view',
        LIKE: 'like',
        COMMENT: 'comment',
    };

    const stripHtml = (html) => {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    };

    return (
        <>
            {/* header */}
            <div className='post-container'>
                <div style={{ width: '46px', height: '46px' }}>
                    <img
                        src={authorIcon}
                        alt={authorIcon ? 'author icon' : 'default user icon'}
                        style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            objectFit: 'cover',
                        }}
                    />
                </div>
                <div className='post-name-info'>
                    <span className='post-name'>{authorName}</span>
                    <div className='post-time-info'>
                        {postTime && <span className='post-time'>{checkTimeNews(postTime)}</span>}
                        <Stat iconType={STAT_TYPE.VIEW} value={views} />
                        <Stat iconType={STAT_TYPE.LIKE} value={likes} />
                        <Stat iconType={STAT_TYPE.COMMENT} value={comments} />
                    </div>
                </div>
            </div>

            {/* title */}
            <div className='post-title' title={postTitle}>{postTitle}</div>
            <div className='post-summary' title={stripHtml(postContent || '')} dangerouslySetInnerHTML={{ __html: postContent }} />
        </>
    );
};

export default PostInfo;
