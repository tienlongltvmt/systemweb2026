import React, { memo, useEffect, useState } from 'react';
import { CONFIG_DOMPURIFY } from '@constants/shared';
import './index.scss';
import { Typography } from '@material-ui/core';
import CommentNews from './CommentNews';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { useHistory, useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import checkTimeNews from '../Common/checkTimeNews';
import DOMPurify from 'dompurify';
import { useDispatch, useSelector } from 'react-redux';
import { actionSaveHistory, actionScrollToTop } from '@services/actions/history';
import { t } from 'i18next';
const CardInfoCommentComponent = (props) => {
    const {
        date_submit = '',
        count_view = '',
        name = '',
        avatar = '',
        content = '',
        comments = [],
        count_comment = 0,
        count_liked = 0,
        liked,
        id,
        kind_of_news,
        summary = '',
        author = {},
        preview = false,
        listIconUsed,
        setListIconUsed,
    } = props;
    const location = useLocation();
    const { pathname } = location;
    const splitName = pathname.split('/');
    const [isLike, setIsLike] = useState(false);
    useEffect(() => {
        setIsLike(liked);
    }, [liked]);

    const [data, setData] = useState();
    const [loading, setLoading] = useState(false);
    const [isLoadMore, setIsLoadMore] = useState(false);
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    // selector , dispatch redux history
    const dispatch = useDispatch();
    const historyData = useSelector((s) => s.history.dataHistory);

    const fetchData = (id) => {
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
        setLoading(true);
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setData(DATA);
                    setIsLike(DATA?.DATA?.liked);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_chi_tiet_bai_dang'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('da_co_loi_xay_ra_khi_lay_chi_tiet_bai_dang')
                );
                console.error('err==>', error);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleFavoriteTimeline = async () => {
        try {
            const payload = {
                data: {
                    login: userInfo.login,
                    params: {
                        id: +id,
                    },
                },
                key: 'insider.news',
                method: isLike ? 'unlike_insider_news' : 'like_insider_news',
            };

            const res = await commonApi(payload);

            const { data = {} } = res;
            const { result = {} } = data;
            const { RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
            if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                fetchData(id);
            } else {
                toastFail(MESSAGE ? MESSAGE : t('loi_khi_tha_tim'));
            }
        } catch (error) {
            toastFail(error?.result?.MESSAGE ? error.result.MESSAGE : t('loi_khi_tha_tim'));
            console.error('err==>', error);
        }
    };

    const handleFocusComment = () => {
        document.getElementById(`timeline-${id}`).focus();
    };
    const handleChangePageDetail = () => {
        if (splitName[2] !== 'news-detail') {
            const newData = {
                ...historyData,
                news: {
                    ...historyData.news,
                    ids: historyData?.news?.ids.concat([+id]),
                },
            };
            dispatch(actionSaveHistory(newData));
        }

        history.push(`${PATH_ROUTE.newsDetail}/${id}`);
    };
    const handleChangeGroupNews = () => {
        if (splitName[2] !== 'news-detail') {
            const newData = {
                ...historyData,
                news: {
                    ...historyData.news,
                    ids: historyData?.news?.ids.concat([+id]),
                },
            };
            dispatch(actionSaveHistory(newData));
            dispatch(actionScrollToTop());
            history.push(`${PATH_ROUTE.newsBlock}/${kind_of_news?.id}`);
        }
    };
    const isDetail = splitName[2] === 'news-detail';
    return (
        <div className='card-comment' id={`div-timeline-${id}`}>
            <div className='card-comment__top'>
                <div className='top-info'>
                    <div className='timeline'>
                        {preview ? (
                            <>
                                <img src={icons.flag} alt='' />
                                <Typography className='text-preview'>
                                    {t('ban_xem_truoc')}
                                </Typography>
                            </>
                        ) : (
                            <>
                                {date_submit && (
                                    <Typography className='timeline__date'>
                                        {checkTimeNews(date_submit)}
                                    </Typography>
                                )}
                                {date_submit ? (
                                    <Typography className='timeline__date'>-</Typography>
                                ) : null}
                                <Typography className='timeline__view'>
                                    {count_view && t('property_luot_xem', { property: count_view })}
                                </Typography>
                            </>
                        )}
                    </div>
                    <div className='title-news' onClick={handleChangeGroupNews}>
                        <Typography>{kind_of_news?.name || ''}</Typography>
                    </div>
                </div>
                <div className='top-sub_title' onClick={() => handleChangePageDetail()}>
                    <Typography>{name}</Typography>
                </div>
                {!isDetail && (
                    <div className='top-image' onClick={() => handleChangePageDetail()}>
                        <img src={avatar} alt='' />
                    </div>
                )}
                <div className='top-content'>
                    {splitName[2] !== 'news-detail' && !preview && (
                        <Typography>
                            {summary}...
                            <span className='more-text' onClick={() => handleChangePageDetail()}>
                                {t('xem_chi_tiet')}
                            </span>
                        </Typography>
                    )}
                    {preview || (content && splitName[2] === 'news-detail') ? (
                        <div
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(content, CONFIG_DOMPURIFY),
                            }}
                            className='rich-text'
                        ></div>
                    ) : null}
                </div>
            </div>
            {!preview ? (
                <>
                    <div className='card-comment__main'>
                        <div className='favorite' onClick={() => handleFavoriteTimeline()}>
                            <img src={isLike ? icons.favorite : icons.notFavorite} alt='' />
                            {data?.DATA?.count_liked ? data?.DATA?.count_liked : count_liked}{' '}
                            {t('yeu_thich')}
                        </div>
                        <div className='comment' onClick={() => handleFocusComment()}>
                            <img src={icons.messageNews} alt='' />
                            {data?.DATA?.count_comment
                                ? data?.DATA?.count_comment
                                : count_comment}{' '}
                            {t('binh_luan')}
                        </div>
                    </div>
                    <div className='card-comment__footer'>
                        <CommentNews
                            data={comments}
                            count_comment={
                                data?.DATA?.count_comment
                                    ? data?.DATA?.count_comment
                                    : count_comment
                            }
                            {...props}
                            handleReloadTimeline={() => fetchData(id)}
                            avatarUser={author?.avatar}
                            listIconUsed={listIconUsed}
                            setListIconUsed={setListIconUsed}
                        />
                    </div>
                </>
            ) : null}
        </div>
    );
};

export default memo(CardInfoCommentComponent);
