import React from 'react';
import './index.scss';
import CardContentVertical from '@newCommon/CardContentVertical';
import ContentCardHorizontal from '@newCommon/CardContentHorizontal';

const Sidebar = ({ data = [], configTopSide, configNormalSz }) => {
    const dummy = [
        {
            id: 7190,
            name: 'Hơn 3.300 m2 cửa và vách kính Eurowindow lắp đặt tại trường Đại học Công nghệ Đông Á',
            hot_news: true,
            video_news: false,
            summary: 'RẺ',
            video_link: '',
            avatar: 'https://systemz-media.azureedge.net/systemzmedia/1755489942151.jpg',
            author: {
                id: 1019,
                name: 'Phan Nam 1019 e3476',
                email: 'partner-dev03@eurowindow-holding.com',
                avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1019',
            },
            count_view: 42,
            count_liked: 1,
            count_comment: 1,
        },
        {
            id: 7191,
            name: 'Hơn 3.300 m2 cửa và vách kính Eurowindow lắp đặt tại trường Đại học Công nghệ Đông Á',
            hot_news: true,
            video_news: false,
            summary: 'RẺ',
            video_link: '',
            avatar: 'https://systemz-media.azureedge.net/systemzmedia/1755489942151.jpg',
            author: {
                id: 1019,
                name: 'Phan Nam 1019 e3476',
                email: 'partner-dev03@eurowindow-holding.com',
                avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1019',
            },
            count_view: 42,
            count_liked: 1,
            count_comment: 1,
        },
        {
            id: 7192,
            name: 'Hơn 3.300 m2 cửa và vách kính Eurowindow lắp đặt tại trường Đại học Công nghệ Đông Á',
            hot_news: true,
            video_news: false,
            summary: 'RẺ',
            video_link: '',
            avatar: 'https://systemz-media.azureedge.net/systemzmedia/1755489942151.jpg',
            author: {
                id: 1019,
                name: 'Phan Nam 1019 e3476',
                email: 'partner-dev03@eurowindow-holding.com',
                avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1019',
            },
            count_view: 42,
            count_liked: 1,
            count_comment: 1,
        },
    ];

    return (
        <div className='sidebar'>
            <span className='sidebar-title'>Bài viết nổi bật</span>
            <ul className='sidebar-post-list'>
                {data?.length > 0 &&
                    dummy.map((item, index) => {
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
