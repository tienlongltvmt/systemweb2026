import React, { useEffect, useRef, useState } from 'react';
import './index.scss';
import SiderNewsComponent from '@components/News/SiderNewsComponent';
import CardInfoCommentComponent from '@components/News/CardInfoCommentComponent';
import { getListIconUsedStorage, getUserInfoAruze } from '@commons/storage';
import getDataNews from '@commons/getDataNews';
import { useParams } from 'react-router';
import ArrowButton from '../ArrowButton';
import { LoadingHelper } from '@helpers/';
import * as _ from 'lodash';
import { changeDocumentTitle } from '@constants/shared';
const NewsDetailComponent = (props) => {
  const { id } = useParams();
  const userInfo = getUserInfoAruze();
  const [listIconUsed, setListIconUsed] = React.useState(_.uniqBy(getListIconUsedStorage(), 'id'));

  const payload = {
    data: {
      login: userInfo.login,
      params: {
        id: +id,
      },
    },
    key: 'insider.news',
    method: 'get_insider_news_detail',
  };
  const { data = {}, loading = false, errors = {}, isSuccess } = getDataNews(payload, id);

  useEffect(() => {
    if (data) {
      handleScrollToTop();
      changeDocumentTitle(data?.DATA?.name || '');
    }
  }, [data]);

  const ref = useRef();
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
    <div className='detail-news' onScroll={handleScroll} ref={ref}>
      <LoadingHelper openDialog={loading} />
      <div className='detail-news__right'>
        <CardInfoCommentComponent
          {...data?.DATA}
          listIconUsed={listIconUsed}
          setListIconUsed={setListIconUsed}
        />
      </div>
      {isSuccess && (
        <div className='detail-news__left'>
          <SiderNewsComponent isReload={isSuccess} />
        </div>
      )}
      <ArrowButton handleClick={handleScrollToTop} />
    </div>
  );
};

export default NewsDetailComponent;
