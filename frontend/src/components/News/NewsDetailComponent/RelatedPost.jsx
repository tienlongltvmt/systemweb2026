import React from 'react';
import './index.scss';
import ContentCardHorizontal from '@newCommon/CardContentHorizontal';
import { useGetWindowSize } from '@hook/useGetWindowSize';

const RelatedPost = ({ relatedPost }) => {
    const { isTablet } = useGetWindowSize();

    const componentConfig = {
        componentSz: {
            width: '840px',
            height: '160px',
        },
        imageSz: {
            width: '240px',
            height: '160px',
        },
        titleSz: '18px',
        summarySz: '14px',
    };

    const tabletConfig = {
        componentSz: {
            width: '646px',
            height: '145px',
        },
        imageSz: {
            width: '200px',
            height: '145px',
        },
        titleSz: '18px',
        summarySz: '14px',
    };

    return (
        <div className='related-container'>
            <span className='related-container__title'>Bài viết liên quan</span>
            {relatedPost.map((item) => (
                <ContentCardHorizontal
                    data={item}
                    id={item.id}
                    isDisplaySummary={true}
                    componentConfig={isTablet ? tabletConfig : componentConfig}
                />
            ))}
        </div>
    );
};
export default RelatedPost;
