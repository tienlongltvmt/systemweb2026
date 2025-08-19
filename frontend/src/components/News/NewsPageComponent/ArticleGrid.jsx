import React from 'react';
import ContentCard from '../../../newCommon/ContentCard';
import { VARIANT_TYPE, SIZE } from '../../../newCommon/ContentCard/constant';
import './index.scss';

const ArticleGrid = ({ data }) => {
    return (
        <div className='article-grid'>
            {data[1]?.id && (
                <ContentCard variant={VARIANT_TYPE.VERTICAL} data={data[1]} size={SIZE.MEDIUM} />
            )}
            {data[2]?.id && (
                <ContentCard variant={VARIANT_TYPE.VERTICAL} data={data[2]} size={SIZE.MEDIUM} />
            )}
            {data[3]?.id && (
                <ContentCard variant={VARIANT_TYPE.VERTICAL} data={data[3]} size={SIZE.MEDIUM} />
            )}
        </div>
    );
};

export default ArticleGrid;
