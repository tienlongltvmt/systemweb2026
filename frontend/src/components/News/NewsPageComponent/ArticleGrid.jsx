import React from 'react';
import './index.scss';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import CardContentVertical from '@newCommon/CardContentVertical';

const ArticleGrid = ({ data = [] }) => {
    const { isTablet } = useGetWindowSize();

    const componentConfig = {
        componentSz: {
            width: '264px',
            height: '284px',
        },
        imageSz: {
            width: '264px',
            height: '176px',
        },
        titleSz: '16px',
        summarySz: '14px',
    };

    const tabletConfig = {
        componentSz: {
            width: '200px',
            height: '254px',
        },
        imageSz: {
            width: '200px',
            height: '133px',
        },
        titleSz: '16px',
        summarySz: '14px',
    };
    return (
        <div className='article-grid'>
            {data.map((item) => (
                <div key={item.id} className='article-item'>
                    <CardContentVertical
                        data={item}
                        componentConfig={isTablet ? tabletConfig : componentConfig}
                        appendStyle='appendStyle'
                    />
                </div>
            ))}
        </div>
    );
};

export default ArticleGrid;
