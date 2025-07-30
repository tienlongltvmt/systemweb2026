import React, { useEffect, useMemo, useRef, useState, memo } from 'react';
import './index.scss';
import SiderNewsComponent from '@components/News/SiderNewsComponent';
import CardInfoCommentComponent from '@components/News/CardInfoCommentComponent';
import { getListIconUsedStorage, getUserInfoAruze } from '@commons/storage';
import getDataNews from '@commons/getDataNews';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import ArrowButton from '../ArrowButton';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import * as _ from 'lodash';
import { useDispatch, useSelector } from 'react-redux';
import { actionResetBackHistory, actionSaveHistory } from '@services/actions/history';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

const FooterNewsComponent = (props) => {
  const {t} = useTranslation();
  const { kind_id, page, setIsLastPage, handleScrollToTop, setIsLoadingMore, setPage } = props;
  const [dataTimeLine, setDataTimeLine] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listIconUsed, setListIconUsed] = React.useState(_.uniqBy(getListIconUsedStorage(), 'id'));

  const userInfo = getUserInfoAruze();
  const location = useLocation();
  const dispatch = useDispatch();

  const historyStatus = useSelector((s) => s.history.status);
  const historyData = useSelector((s) => s.history.dataHistory);

  const useDataTime = (dataTimeline) => {
    const splitPathName = location?.pathname.split('/');
    const data =
      splitPathName[2] === 'block' ? dataTimeline?.news?.dataBlock : dataTimeline?.news?.data ?? [];
    const count_page = Math.ceil(data.length / 5);

    return { count_page, data };
  };

  const { data: dataT, count_page } = useDataTime(historyData);

  useEffect(() => {
    if (dataTimeLine && historyStatus?.isBackHistory) {
      const id = historyData?.news?.ids[historyData?.news?.ids?.length - 1];
      const ele = document.getElementById(`div-timeline-${id}`);
      if (ele) {
        ele.scrollIntoView();
        dispatch(actionResetBackHistory());
      }
    }
  }, [dataTimeLine]);

  useEffect(() => {
    if (historyStatus?.isBackHistory) {
      if (page <= count_page) {
        setPage(count_page);
      }
      setDataTimeLine(dataT);
    }
  }, [historyStatus]);
  useEffect(() => {
    const timeOutId = setTimeout(() => {
      if (page) {
        fetchData(page);
      }
    }, 100);
    return () => clearTimeout(timeOutId);
  }, [kind_id, page]);
  const fetchData = (page) => {
    const payload = {
      data: {
        login: userInfo.login,
        params: {
          limit: 5,
          page: page,
          filter_conditions: {
            date_submit: [],
            create_date: [],
            keyword: '',
            kind_of_news_id: kind_id ? +kind_id : false,
          },
        },
      },
      key: 'insider.news',
      method: 'search_insider_news',
    };
    setIsLoadingMore && setIsLoadingMore(true);
    setLoading(true);
    commonApi(payload)
      .then((response) => {
        const { data = {} } = response;
        const { result = {} } = data;
        const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
        if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
          const { records = [], last_page } = DATA;
          setIsLastPage && setIsLastPage(last_page);
          if (records) {
            if (kind_id) {
              const newDataTimeLine =
                Array.isArray(dataTimeLine) && dataTimeLine?.length > 0
                  ? dataTimeLine?.filter(
                      (item) => Number(item?.kind_of_news?.id) === Number(kind_id)
                    )
                  : [];
              const dataBlock = _.uniqBy([...newDataTimeLine, ...records], 'id');
              dispatch(
                actionSaveHistory({
                  ...historyData,
                  news: {
                    ...historyData.news,
                    dataBlock: dataBlock,
                  },
                })
              );
              return setDataTimeLine(dataBlock);
            }
            const newData = _.uniqBy([...dataTimeLine, ...records], 'id');
            setDataTimeLine(newData);
            dispatch(
              actionSaveHistory({
                ...historyData,
                news: {
                  ...historyData.news,
                  data: newData,
                },
              })
            );
          }
        } else {
          toastFail(MESSAGE ? MESSAGE : t('loi_xay_ra_khi_lay_danh_sach_bai_dang'));
        }
      })
      .catch((error) => {
        toastFail(
          error?.result?.MESSAGE
            ? error.result.MESSAGE
            : t('loi_xay_ra_khi_lay_danh_sach_bai_dang')
        );
        console.log(error, '<<<------error');
      })
      .finally(() => {
        setLoading(false);
        setIsLoadingMore && setIsLoadingMore(false);
      });
  };
  return (
    <>
      <div className="footer-news">
        <div className="footer-news__right">
          {dataTimeLine.length > 0 &&
            dataTimeLine.map((record) => {
              return (
                <CardInfoCommentComponent
                  {...record}
                  listIconUsed={listIconUsed}
                  setListIconUsed={setListIconUsed}
                />
              );
            })}
        </div>
        <div className="footer-news__left">
          <SiderNewsComponent />
        </div>
      </div>
      {loading && <LoadingPageComponent width={50} height={50} />}
      <ArrowButton handleClick={handleScrollToTop} />
    </>
  );
};

export default memo(FooterNewsComponent);
