import React from 'react';
import './index.scss';
import CardContentVertical from '@newCommon/CardContentVertical';
import ContentCardHorizontal from '@newCommon/CardContentHorizontal';

const Sidebar = ({ data = [], configTopSide, configNormalSz }) => {
    return (
        <div className='sidebar'>
            <p className='sidebar-title' style={{marginBottom: '20px'}}>Bài viết nổi bật</p>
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
                                        customClassName='first-post'
                                    />
                                )}
                                {index !== 0 && (
                                    <ContentCardHorizontal
                                        data={item}
                                        isDisplaySummary={false}
                                        componentConfig={configNormalSz}
                                        key={item.id}
                                        appendStyle='appendStyle'
                                        customClassName='custom-style'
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
