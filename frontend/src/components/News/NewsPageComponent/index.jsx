// created by vandao 18/05/2022
import React, { useEffect, useRef, useState } from 'react';
import './index.scss';
import { getUserInfoAruze } from '@commons/storage';
import ArticleGrid from './ArticleGrid';
import VideoCarousel from './VideoCarousel';
import TabSection from './TabSection';
import Divider from '@newCommon/Divider';
import PageComponent from '@helpers/PageComponent';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import useGetNewsPage from './useGetNewsPage';
import Sidebar from '@newCommon/SideBar';
import { useDispatch, useSelector } from 'react-redux';
import { actionNewsHomePageData } from '@services/actions/news';
import { LoadingHelper } from '@helpers/index';
import CardContentVertical from '@newCommon/CardContentVertical';
import {
    configNormalSz,
    configNormalTablet,
    configTopSide,
    configTopSideBar,
    configTopSideBarTablet,
    configTopSideTablet,
} from './config';
import { Box } from '@material-ui/core';

const NewsPageComponent = () => {
    const userInfo = getUserInfoAruze();
    const { isTablet } = useGetWindowSize();
    const ref = useRef();
    const dispatch = useDispatch();
    const hotNews = useSelector((store) => store.news.hotNews);
    const normalNews = useSelector((store) => store.news.normalNews);
    const videoNews = useSelector((store) => store.news.videoNews);
    const loading = useSelector((store) => store.news.status.isLoading);

    const payload_kind_of_news = {
        data: {
            login: userInfo.login,
        },
        key: 'insider.news',
        method: 'get_kind_of_news',
    };
    const { data: dataTabSection = {} } = useGetNewsPage(payload_kind_of_news);

    useEffect(() => {
        const payload = {
            data: {
                login: userInfo.login,
            },
        };
        dispatch(actionNewsHomePageData(payload));
    }, []);

    return (
        <PageComponent showAll paddingX={isTablet ? '0 24px' : '0 159px 0 153px'}>
            <LoadingHelper openDialog={loading} />
            <div className='page-layout' ref={ref}>
                <div className='main-content'>
                    {normalNews[0]?.id && (
                        <Box mb={5}>
                            <CardContentVertical
                                data={normalNews[0]}
                                componentConfig={isTablet ? configTopSideTablet : configTopSide}
                                isPosterNews='isPosterNews'
                            />
                        </Box>
                    )}

                    <Box mb={5}>
                        <ArticleGrid data={normalNews.slice(1, 4)} />
                    </Box>

                   <Divider />
                    {videoNews?.length > 0 &&
                        <>
                            <Box mt={5} mb={5}>
                                <VideoCarousel data={videoNews} />
                            </Box>
                            <Divider />
                        </>
                    }
                   
                    <Box mt={5}>
                        <TabSection tabInfo={dataTabSection.DATA} />
                    </Box>
                </div>
                <Sidebar
                    data={hotNews}
                    configTopSide={isTablet ? configTopSideBarTablet : configTopSideBar}
                    configNormalSz={isTablet ? configNormalTablet : configNormalSz}
                />
            </div>
        </PageComponent>
    );
};

export default NewsPageComponent;
