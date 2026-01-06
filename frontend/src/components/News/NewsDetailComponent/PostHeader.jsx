import ContentCardMeta from '@newCommon/ContentCardMeta';
import React from 'react';
import './index.scss';

const PostHeader = ({ data }) => {
    const { name, author, count_view, count_liked, count_comment, create_date } = data;
    return (
        <div style={{ width: '100%' }}>
            <div className="title">
                <p>{name}</p>
            </div>
            <div>
                <ContentCardMeta
                    authorIcon={author?.avatar}
                    authorName={author?.name}
                    views={count_view}
                    likes={count_liked}
                    comments={count_comment}
                    postTime={create_date}
                />
            </div>
        </div>
    );
};
export default PostHeader;
