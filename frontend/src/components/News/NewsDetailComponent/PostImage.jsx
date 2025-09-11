import CommonCarousel from '@newCommon/Carousel';
import React from 'react';

const PostImage = ({ data = [] }) => {
    console.log('data', data);
    return <>{data.length > 0 && <CommonCarousel data={data} slidesPerView={1} />}</>;
};
export default PostImage;
