// created by vandao 18/05/2022
import React, { useRef, useState } from 'react';
import './index.scss';
import { getUserInfoAruze } from '@commons/storage';
import ArticleGrid from './ArticleGrid';
import VideoCarousel from './VideoCarousel';
import Sidebar from './SideBar';
import TabSection from './TabSection';
import { VARIANT_TYPE, SIZE } from '../../../newCommon/ContentCard/constant';
import ContentCard from '../../../newCommon/ContentCard';
import Divider from '../../../newCommon/Divider';
import getDataNewsPage from './getDataNewsPage';
import getDataNews from '@commons/getDataNews';

const NewsPageComponent = () => {
    const userInfo = getUserInfoAruze();
    const [pageTimeLine, setPageTimeLine] = useState(1);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isLastPage, setIsLastPage] = useState(false);
    const payload = {
        data: {
            login: userInfo.login,
            // params: {
            //     limit: 10,
            //     page: 1,
            //     filter_conditions: {
            //         hot_news: true,
            //         // video_news: true,
            //         // kind_of_news_id: 1,
            //     },
            // },
        },
        key: 'insider.news',
        method: 'get_news_homepage_data',
    };
    const { data = {}, loading = false } = getDataNewsPage(payload);

    // const payload = {
    //     data: {
    //         login: userInfo.login,
    //     },
    //     key: 'insider.news',
    //     method: 'get_insider_news_dashboard',
    // };
    // const { data = {}, loading = false } = getDataNews(payload);

    const { hot_news = [], normal_news = [], video_news = [] } = data;

    console.log('data, ', data);

    const ref = useRef();

    return (
        <div className='page-layout' ref={ref}>
            <div className='main-content'>
                {normal_news[0]?.id && (
                    <ContentCard
                        variant={VARIANT_TYPE.VERTICAL}
                        data={normal_news[0]}
                        size={SIZE.LARGE}
                    />
                )}
                <ArticleGrid data={normal_news} />
                <Divider />
                <VideoCarousel data={video_news} />
                <Divider />
                <TabSection />
            </div>

            <Sidebar data={hot_news} />
        </div>
    );
};

export default NewsPageComponent;
