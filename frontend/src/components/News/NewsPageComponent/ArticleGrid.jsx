import React from 'react';
import ContentCard from '../../../newCommon/ContentCard';
import { VARIANT_TYPE, SIZE } from '../../../newCommon/ContentCard/constant';
import './index.scss';

const ArticleGrid = ({ data = [] }) => {
    return (
        <div className='article-grid'>
            {data.map((item) => (
                <div key={item.id} className='article-item'>
                    <ContentCard variant={VARIANT_TYPE.VERTICAL} data={item} size={SIZE.MEDIUM} />
                </div>
            ))}
        </div>
    );
};

export default ArticleGrid;
