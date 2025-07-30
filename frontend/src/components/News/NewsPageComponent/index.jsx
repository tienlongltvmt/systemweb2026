// created by vandao 18/05/2022
import PageComponent from '@helpers/PageComponent';
import React, { useRef, useState } from 'react';
import './index.scss';
import SliderNewsComponent from '@components/News/SliderNewsComponent';
import { getUserInfoAruze } from '@commons/storage';
import getDataNews from '@commons/getDataNews';
import ViewNews from './ViewNews';
import FooterNewsComponent from '../FooterNewsComponent';
import { useSelector } from 'react-redux';

const NewsPageComponent = () => {
    const userInfo = getUserInfoAruze();
    const [pageTimeLine, setPageTimeLine] = useState(1);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isLastPage, setIsLastPage] = useState(false);
    const payload = {
        data: {
            login: userInfo.login,
        },
        key: 'insider.news',
        method: 'get_insider_news_dashboard',
    };
    const { data = {}, loading = false, errors = {} } = getDataNews(payload);
    const { hot_news = [], summary_insider_news_dashboard = [] } = data;
    const ref = useRef();
    const handleScroll = (event) => {
        const scrollHeight = parseInt(event.target.scrollHeight);
        const innerH = Math.floor(ref.current?.scrollTop + window.innerHeight) - 64;
        const isLoadMore = scrollHeight <= innerH && innerH > scrollHeight - 50 ? true : false;
        if (isLoadMore && !isLastPage) {
            if (isLoadingMore) return;
            setPageTimeLine((page) => page + 1);
        }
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
        <div className='news' onScroll={handleScroll} ref={ref}>
            <div className='container-news'>
                <div className='slider'>
                    <div className='slider__right'>
                        <SliderNewsComponent data={hot_news} loading={loading} />
                        {summary_insider_news_dashboard.map((item, index) => {
                            return (
                                <ViewNews
                                    data={item}
                                    loading={loading}
                                    name={item?.kind_of_news?.name}
                                    revertViewNews={index % 2 == 0 ? true : false}
                                />
                            );
                        })}
                        <div className='news-footer'>
                            <FooterNewsComponent
                                page={pageTimeLine}
                                setIsLastPage={setIsLastPage}
                                handleScrollToTop={handleScrollToTop}
                                setIsLoadingMore={setIsLoadingMore}
                                setPage={setPageTimeLine}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewsPageComponent;
