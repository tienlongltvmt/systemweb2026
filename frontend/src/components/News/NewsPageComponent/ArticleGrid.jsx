import React from 'react';
import ContentCard from '../../../newCommon/ContentCard';
import { VARIANT_TYPE, SIZE } from '../../../newCommon/ContentCard/constant';
import './index.scss';

const ArticleGrid = ({ data }) => {
    return (
        <div className='article-grid'>
            <ContentCard variant={VARIANT_TYPE.VERTICAL} data={data} size={SIZE.MEDIUM} />
            <ContentCard variant={VARIANT_TYPE.VERTICAL} data={data} size={SIZE.MEDIUM} />
            <ContentCard variant={VARIANT_TYPE.VERTICAL} data={data} size={SIZE.MEDIUM} />
        </div>
    );
};

export default ArticleGrid;
