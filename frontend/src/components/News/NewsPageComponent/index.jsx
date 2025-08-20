// created by vandao 18/05/2022
import React, { useEffect, useRef, useState } from 'react';
import './index.scss';
import { getUserInfoAruze } from '@commons/storage';
import ArticleGrid from './ArticleGrid';
import VideoCarousel from './VideoCarousel';
import Sidebar from './SideBar';
import TabSection from './TabSection';
import { VARIANT_TYPE, SIZE } from '@newCommon/ContentCard/constant';
import ContentCard from '@newCommon/ContentCard';
import Divider from '@newCommon/Divider';
import PageComponent from '@helpers/PageComponent';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import useGetNewsPage from './useGetNewsPage';

const NewsPageComponent = () => {
    const userInfo = getUserInfoAruze();
    const { isTablet } = useGetWindowSize();
    const ref = useRef();

    const payload = {
        data: {
            login: userInfo.login,
        },
        key: 'insider.news',
        method: 'get_news_homepage_data',
    };
    const { data = {}, loading = false } = useGetNewsPage(payload);
    const { hot_news = [], normal_news = [], video_news = [] } = data;

    const payload_kind_of_news = {
        data: {
            login: userInfo.login,
        },
        key: 'insider.news',
        method: 'get_kind_of_news',
    };
    const { data: dataTabSection = {} } = useGetNewsPage(payload_kind_of_news);

    return (
        <PageComponent showAll paddingX={isTablet ? '0 24px' : '0 159px 0 153px'}>
            <div className='page-layout' ref={ref}>
                <div className='main-content'>
                    {normal_news[0]?.id && (
                        <ContentCard
                            variant={VARIANT_TYPE.VERTICAL}
                            data={normal_news[0]}
                            size={SIZE.LARGE}
                        />
                    )}
                    <div className='article-grid'>
                        <ArticleGrid data={normal_news.slice(1, 4)} />
                    </div>
                    <Divider />
                    <VideoCarousel data={video_news} />
                    <Divider />
                    <TabSection tabInfo={dataTabSection.DATA} />
                </div>
                <Sidebar data={hot_news} />
            </div>
        </PageComponent>
    );
};

export default NewsPageComponent;
