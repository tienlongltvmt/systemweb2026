import React, { useEffect, useRef, useState } from 'react';
import './index.scss';
import CardInfoCommentComponent from '@components/News/CardInfoCommentComponent';
import { getListIconUsedStorage, getUserInfoAruze } from '@commons/storage';
import { useParams } from 'react-router';
import { LoadingHelper } from '@helpers/';
import * as _ from 'lodash';
import PageComponent from '@helpers/PageComponent';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import PostHeader from './PostHeader';
import PostImage from './PostImage';
import RelatedPost from './RelatedPost';
import Sidebar from '@newCommon/SideBar';
import { useDispatch, useSelector } from 'react-redux';
import { actionNewsDetailData } from '@services/actions/newsDetail';
import { actionNewsHomePageData } from '@services/actions/news';
import Divider from '@newCommon/Divider';
import {
    configNormalSz,
    configNormalTablet,
    configTopSideBar,
    configTopSideBarTablet,
} from './config';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { images } from '@assets/index';

const NewsDetailComponent = () => {
    const { id } = useParams();
    const ref = useRef();
    const userInfo = getUserInfoAruze();
    const [listIconUsed, setListIconUsed] = useState(_.uniqBy(getListIconUsedStorage(), 'id'));
    const { isTablet } = useGetWindowSize();
    const hotNews = useSelector((store) => store.news.hotNews);
    const detailData = useSelector((store) => store.newsDetail.detailData);
    const relateData = useSelector((store) => store.newsDetail.relateData);
    const loading = useSelector((store) => store.newsDetail.status.isLoading);
    const dispatch = useDispatch();


    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWG', path: PATH_ROUTE.homePage },
            { label: 'Tin tức', path: `${PATH_ROUTE.newsDetail}/${id}` }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    useEffect(() => {
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    id: +id,
                },
            },
        };
        dispatch(actionNewsDetailData(payload));

        if (hotNews?.length <= 0) {
            const payload_news = {
                data: {
                    login: userInfo.login,
                },
            };
            dispatch(actionNewsHomePageData(payload_news));
        }
    }, [id]);

    useEffect(() => {
        if (detailData) {
            console.log('detailData', detailData);
            handleScrollToTop();
        }
    }, [id]);

    const handleScrollToTop = () => {
        ref.current.scrollTo(0, 0);
    };

    return (
        <>
            {detailData && (
                <PageComponent ref={ref} showAll paddingX={isTablet ? '0 24px' : '0 159px 0 153px'}>
                    <LoadingHelper openDialog={loading} />
                    <div className='post-layout'>
                        <PostHeader data={detailData} />
                        {detailData?.slideshow?.length > 0 ? (
                            <PostImage data={detailData?.slideshow} />
                        ) : (
                            <div className="post-avatar">
                                <img
                                    src={detailData?.avatar}
                                    alt="#"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = images.noImage;
                                    }}
                                />
                            </div>
                        )}
                        
                        <div className='post-content-layout'>
                            <main className='post-main'>
                                <CardInfoCommentComponent
                                    {...detailData}
                                    listIconUsed={listIconUsed}
                                    setListIconUsed={setListIconUsed}
                                />
                                <Divider />
                                <RelatedPost relatedPost={relateData} />
                            </main>
                            <Sidebar
                                data={hotNews}
                                configTopSide={isTablet ? configTopSideBarTablet : configTopSideBar}
                                configNormalSz={isTablet ? configNormalTablet : configNormalSz}
                            />
                        </div>
                    </div>
                </PageComponent>
            )}
        </>
    );
};

export default NewsDetailComponent;
