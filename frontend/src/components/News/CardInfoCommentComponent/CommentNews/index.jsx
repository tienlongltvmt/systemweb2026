import React, { useState, memo, useEffect, forwardRef } from 'react';
import './index.scss';
import { Typography } from '@material-ui/core';
import * as _ from 'lodash';
import FormCommentComponent from '../FormCommentComponent';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import TreeCommentComponent from '../TreeCommentComponent';
import { useTranslation } from 'react-i18next';

const CommentNews = forwardRef((props, ref) => {
    const {
        data = [],
        id,
        avatarUser,
        count_comment = 0,
        handleReloadTimeline,
        count_comment_parent = 0,
        comments = [],
        listIconUsed,
        setListIconUsed,
    } = props;
    const { t } = useTranslation();

    const userInfo = getUserInfoAruze();
    const [listComment, setListComment] = useState([]);
    const [limit, setLimit] = useState(1);
    const [isLastPage, setIsLastPage] = useState(false);
    const [isLoadingPage, setIsLoadingPage] = useState(false);
    useEffect(() => {
        if (data) {
            setListComment(data);
        }
    }, [data]);

    useEffect(() => {
        if (comments?.length > 0) {
            setLimit(comments?.length);
        }
    }, [comments]);

    const handleLoadComment = (limit = 1) => {
        setLimit(() => limit);
        setIsLoadingPage(true);
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    limit: limit,
                    page: 1,
                    id: +id,
                },
            },
            key: 'insider.news',
            method: 'get_data_news_comment',
        };

        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                const { records = [], last_page } = DATA;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setListComment(() => records);
                    if (last_page) {
                        setIsLastPage(last_page);
                    }
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('loi_xay_ra_khi_lay_danh_sach_binh_luan'));
                }
            })
            .catch((err) => {
                toastFail(
                    err?.result?.MESSAGE
                        ? err?.result?.MESSAGE
                        : t('loi_xay_ra_khi_lay_danh_sach_binh_luan')
                );
            })
            .finally(() => {
                setIsLoadingPage(false);
            });
    };
    return (
        <div className='news-comment'>
            {!isLastPage && (
                <>
                    {isLoadingPage ? (
                        <LoadingPageComponent width={50} height={50} />
                    ) : (
                        <>
                            {count_comment &&
                            data &&
                            count_comment_parent &&
                            count_comment - data[0]?.count_childs > 1 &&
                            count_comment_parent - limit > 0 ? (
                                <Typography
                                    className='more-comments'
                                    onClick={() => handleLoadComment(limit + 5)}
                                >
                                    {t('xem_property_binh_luan_truoc', {
                                        property: count_comment_parent - limit,
                                    })}
                                </Typography>
                            ) : null}
                        </>
                    )}
                </>
            )}

            <FormCommentComponent
                id={id}
                ref={ref}
                avatar={avatarUser}
                handleReload={() => handleLoadComment(limit + 1)}
                handleReloadTimeline={handleReloadTimeline}
                idFocus={id}
                listIconUsed={listIconUsed}
                setListIconUsed={setListIconUsed}
            />

            {listComment && listComment?.length > 0 && (
                <div className='tree-comment'>
                    <TreeCommentComponent
                        data={listComment}
                        avatarUser={avatarUser}
                        newsId={id}
                        handleReloadTimeline={handleReloadTimeline}
                        listIconUsed={listIconUsed}
                        setListIconUsed={setListIconUsed}
                    />
                </div>
            )}
        </div>
    );
});
export default memo(CommentNews);
