import React from 'react';
import './index.scss';
import CardContentVertical from '@newCommon/CardContentVertical';
import ContentCardHorizontal from '@newCommon/CardContentHorizontal';

const Sidebar = ({ data = [], configTopSide, configNormalSz }) => {
    return (
        <div className='sidebar'>
            <span className='sidebar-title'>Bài viết nổi bật</span>
            <ul className='sidebar-post-list'>
                {data?.length > 0 &&
                    data.map((item, index) => {
                        return (
                            <li key={item.id || index} className='sidebar-post-item'>
                                {index === 0 && (
                                    <CardContentVertical
                                        data={item}
                                        isDisplaySummary={false}
                                        key={item.id}
                                        componentConfig={configTopSide}
                                    />
                                )}
                                {index !== 0 && (
                                    <ContentCardHorizontal
                                        data={item}
                                        isDisplaySummary={false}
                                        componentConfig={configNormalSz}
                                        key={item.id}
                                        appendStyle='appendStyle'
                                    />
                                )}
                                <div className='divider' />
                            </li>
                        );
                    })}
            </ul>
        </div>
    );
};

export default Sidebar;
