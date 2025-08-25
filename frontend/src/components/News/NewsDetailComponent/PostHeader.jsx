import ContentCardMeta from '@newCommon/ContentCard/ContentCardMeta';
import React from 'react';

const PostHeader = ({ data }) => {
    const { name, author, count_view, count_liked, count_comment, create_date } = data;
    return (
        <div style={{ width: '100%' }}>
            <h1>{name}</h1>
            <ContentCardMeta
                authorIcon={author?.avatar}
                authorName={author?.name}
                views={count_view}
                likes={count_liked}
                comments={count_comment}
                postTime={create_date}
            />
        </div>
    );
};
export default PostHeader;
