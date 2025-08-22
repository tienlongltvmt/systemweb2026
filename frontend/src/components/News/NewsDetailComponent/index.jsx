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
            handleScrollToTop();
        }
    }, [id]);

    const handleScroll = (event) => {
        const postionBirth = document.getElementsByClassName('position-birthday')[0];
        const domBirth = document.getElementsByClassName('list-birthday')[0];
        const distanceTop = postionBirth.getBoundingClientRect().top;
        const domArrowScrollTop = document.getElementsByClassName('arrow-container')[0];
        if (distanceTop < 64) {
            domBirth.classList.add('fixed-birth');
        } else {
            domBirth.classList.remove('fixed-birth');
        }
        if (distanceTop < 520) {
            domArrowScrollTop.classList.add('arrow-block');
        } else {
            domArrowScrollTop.classList.remove('arrow-block');
        }
    };

    const handleScrollToTop = () => {
        ref.current.scrollTo(0, 0);
    };

    return (
        // <div className='detail-news' onScroll={handleScroll} ref={ref}>
        //   <LoadingHelper openDialog={loading} />
        //   <div className='detail-news__right'>
        //     <CardInfoCommentComponent
        //       {...data?.DATA}
        //       listIconUsed={listIconUsed}
        //       setListIconUsed={setListIconUsed}
        //     />
        //   </div>
        //   {isSuccess && (
        //     <div className='detail-news__left'>
        //       <SiderNewsComponent isReload={isSuccess} />
        //     </div>
        //   )}
        //   <ArrowButton handleClick={handleScrollToTop} />
        // </div>
        <>
            {detailData && (
                <PageComponent ref={ref} showAll paddingX={isTablet ? '0 24px' : '0 159px 0 153px'}>
                    <LoadingHelper openDialog={loading} />
                    <div className='post-layout'>
                        <PostHeader data={detailData} />
                        <PostImage data={detailData?.slideshow || [{ avata: 'khanh', id: 1 }]} />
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
                            <Sidebar data={hotNews} />
                        </div>
                    </div>
                </PageComponent>
            )}
        </>
    );
};

export default NewsDetailComponent;
