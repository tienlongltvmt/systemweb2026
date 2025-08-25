import ContentCard from '@newCommon/ContentCard';
import { SIZE, VARIANT_TYPE } from '@newCommon/ContentCard/constant';
import React from 'react';
import './index.scss';

const RelatedPost = ({ relatedPost }) => {
    return (
        <div className='related-post-container'>
            <span className='title-related'>Bài viết liên quan</span>
            {relatedPost.map((item) => (
                <div key={item.id} className='related-post-item'>
                    <ContentCard
                        variant={VARIANT_TYPE.HORIZONTAL}
                        data={item}
                        size={SIZE.MEDIUM}
                        isDisplaySummary={true}
                    />
                </div>
            ))}
        </div>
    );
};
export default RelatedPost;
