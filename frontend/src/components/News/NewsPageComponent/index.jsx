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
    // const payload = {
    //     data: {
    //         login: userInfo.login,
    //         params: {
    //             limit: 10,
    //             page: 1,
    //             filter_conditions: {
    //                 hot_news: true,
    //                 // video_news: true,
    //                 // kind_of_news_id: 1,
    //             },
    //         },
    //     },
    //     key: 'insider.news',
    //     method: 'get_news_list_data',
    // };
    // const { data = {}, loading = false } = getDataNewsPage(payload);

    const payload = {
        data: {
            login: userInfo.login,
        },
        key: 'insider.news',
        method: 'get_insider_news_dashboard',
    };
    const { data = {}, loading = false } = getDataNews(payload);

    const { hot_news = [], summary_insider_news_dashboard = [] } = data;

    console.log('data, ', data);

    const ref = useRef();
    const handleScroll = (event) => {
        // const scrollHeight = parseInt(event.target.scrollHeight);
        // const innerH = Math.floor(ref.current?.scrollTop + window.innerHeight) - 64;
        // const isLoadMore = scrollHeight <= innerH && innerH > scrollHeight - 50 ? true : false;
        // if (isLoadMore && !isLastPage) {
        //     if (isLoadingMore) return;
        //     setPageTimeLine((page) => page + 1);
        // }
        // const postionBirth = document.getElementsByClassName('position-birthday')[0];
        // const domBirth = document.getElementsByClassName('list-birthday')[0];
        // const distanceTop = postionBirth.getBoundingClientRect().top;
        // const domArrowScrollTop = document.getElementsByClassName('arrow-container')[0];
        // if (distanceTop < 64) {
        //     domBirth.classList.add('fixed-birth');
        // } else {
        //     domBirth.classList.remove('fixed-birth');
        // }
        // if (distanceTop < 520) {
        //     domArrowScrollTop.classList.add('arrow-block');
        // } else {
        //     domArrowScrollTop.classList.remove('arrow-block');
        // }
    };
    const handleScrollToTop = () => {
        ref.current.scrollTo(0, 0);
    };
    return (
        <div className='page-layout' onScroll={handleScroll} ref={ref}>
            {summary_insider_news_dashboard.length > 0 && (
                <div className='main-content'>
                    <ContentCard
                        variant={VARIANT_TYPE.VERTICAL}
                        data={summary_insider_news_dashboard[0]?.data_hot_news}
                        size={SIZE.LARGE}
                    />
                    <ArticleGrid data={summary_insider_news_dashboard[0]?.data_hot_news} />
                    <Divider />
                    <VideoCarousel />
                    <Divider />
                    <TabSection />
                </div>
            )}

            <Sidebar data={hot_news} />
        </div>
    );
};

export default NewsPageComponent;
