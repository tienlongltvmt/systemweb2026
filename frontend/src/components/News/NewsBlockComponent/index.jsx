// created by vandao 18/05/2022
import React, { useEffect, useRef, useState } from 'react';
import Block from './Block';
import OtherNewsBlock from './OtherNewsBlock';
import './index.scss';
import { getUserInfoAruze } from '@commons/storage';
import getDataNews from '@commons/getDataNews';
import FooterNewsComponent from '../FooterNewsComponent';
import { useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { actionResetScrollToTop } from '@services/actions/history';

const NewsBlockComponent = () => {
    const userInfo = getUserInfoAruze();
    const { id } = useParams();

    const dispatch = useDispatch();

    const statusHistory = useSelector((s) => s.history.status);

    const [pageTimeLine, setPageTimeLine] = useState(1);
    const [isLastPage, setIsLastPage] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const payload = {
        data: {
            login: userInfo.login,
            params: {
                kind_of_news_id: +id,
            },
        },
        key: 'insider.news',
        method: 'get_data_insider_news_summary',
    };
    const { data = {}, loading = false, errors = {} } = getDataNews(payload, id);
    const { hot_news = [], other_news = [] } = data;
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

    useEffect(() => {
        if (statusHistory.isScrollTop) {
            handleScrollToTop();
            dispatch(actionResetScrollToTop());
        }
    }, [statusHistory]);

    useEffect(() => {
        if (id) {
            setPageTimeLine(1);
        }
    }, [id]);

    const nameBlock = hot_news.length > 0 ? hot_news[0]?.kind_of_news?.name : '';
    return (
        <div className='news-block' onScroll={handleScroll} ref={ref}>
            <Block data={hot_news} loading={loading} name={nameBlock} />
            <OtherNewsBlock
                data={other_news.map((i) => {
                    return { ...i, content: i.summary };
                })}
                loading={loading}
            />
            <div className='news-block__footer'>
                <FooterNewsComponent
                    kind_id={id}
                    page={pageTimeLine}
                    setIsLastPage={setIsLastPage}
                    handleScrollToTop={handleScrollToTop}
                    setIsLoadingMore={setIsLoadingMore}
                    setPage={setPageTimeLine}
                />
            </div>
        </div>
    );
};

export default NewsBlockComponent;
