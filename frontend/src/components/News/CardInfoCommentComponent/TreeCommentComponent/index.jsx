import React, { useState, memo } from 'react';
import {
    CONFIG_DOMPURIFY,
    convertDateStringToLocal,
    createMarkup,
    getAvatarUrl,
} from '@constants/shared';
import { Avatar, Typography } from '@material-ui/core';
import images from '@assets/images';
import * as _ from 'lodash';
import ChildCommentComponent from '../ChildCommentComponent';
import ReplyComponent from '../ReplyCommentComponent';
import FormCommentComponent from '../FormCommentComponent';
import { getUserInfoAruze } from '@commons/storage';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import checkTimeNews from '@components/News/Common/checkTimeNews';
import { useHistory, useLocation, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import DOMPurify from 'dompurify';
import { useTranslation } from 'react-i18next';

const TreeCommentComponent = (props) => {
    const { data, avatarUser, newsId, handleReloadTimeline, listIconUsed, setListIconUsed } = props;
    const { t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const [dataChildComment, setDataChildComment] = useState([]);
    const history = useHistory();
    const { id: news_ids } = useParams();
    const handleLoadComment = (limit = 5, id) => {
        // setIsLoading(true);
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    limit: limit,
                    page: 1,
                    id: +newsId,
                    cmt_id: +id,
                },
            },
            key: 'insider.news',
            method: 'get_childs_comment',
        };

        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                const { records = [], last_page } = DATA;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    handleDataChildComment(records, id, limit, last_page);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_xem_them_binh_luan'));
                }
            })
            .catch((err) => {
                toastFail(
                    err?.result?.MESSAGE
                        ? err?.result?.MESSAGE
                        : t('da_co_loi_xay_ra_khi_xem_them_binh_luan')
                );
                console.error('error--->', err);
            })
            .finally(() => {
                // setIsLoading(false);
            });
    };
    const handleDataChildComment = (data = [], id, limit = 5, last_page) => {
        const cloneData = [...dataChildComment];

        const value = { id, data: data.reverse(), limit, last_page };

        const idExist = cloneData.findIndex((item) => item?.id === id);

        if (idExist !== -1) {
            cloneData[idExist] = value;
            setDataChildComment(cloneData);
        } else {
            cloneData.push(value);
            setDataChildComment(() => cloneData);
            focusInput(id);
        }
    };

    const focusInput = (id) => {
        const formParent = document.getElementById(`timeline-parent-${id}`);
        const formChild = document.getElementById(`timeline-child-${id}`);
        if (formChild) {
            formChild.focus();
        }
        if (formParent) {
            formParent?.focus();
        }
    };
    return (
        <>
            {Array.isArray(data) &&
                data?.length > 0 &&
                data.map((item) => {
                    const {
                        create_date = '',
                        author = {},
                        name: content = '',
                        id,
                        count_childs = 0,
                    } = item;
                    const { name = '', avatar = '', department = {}, email = '' } = author;
                    const isShowReply =
                        dataChildComment?.length > 0
                            ? dataChildComment.map((i) => i.id).includes(id)
                            : false;
                    const dataChild =
                        dataChildComment?.length > 0
                            ? dataChildComment.find((i) => i.id === id)
                            : {};
                    const isShowMoreComment = dataChild?.last_page;
                    const checkTypeReply = () => {
                        if (isShowReply && !isShowMoreComment) return t('xem_cac_phan_hoi_truoc');
                        if (count_childs > 0)
                            return t('xem_them_property_phan_hoi', { property: count_childs });
                        return t('phan_hoi');
                    };

                    const location = useLocation();
                    const handleChangeRouterUser = (user_id) => {
                        history.push({
                            pathname: `${PATH_ROUTE.userContacts}/${user_id}`,
                            state: {
                                urlPrev: location.pathname,
                                news_id: news_ids ? +news_ids : 'none',
                            },
                        });
                    };

                    const handleFocusComment = () => {
                        if (!dataChild?.data || (dataChild?.data?.length <= 0 && !isShowReply)) {
                            return handleLoadComment(
                                dataChild?.limit ? dataChild?.limit + 5 : 5,
                                item?.id
                            );
                        }
                        focusInput(item?.id);
                    };
                    return (
                        <ul>
                            <li>
                                <div className='level'>
                                    <Avatar
                                        alt=''
                                        src={avatar ? getAvatarUrl(author) : images?.avatarDefault}
                                        className='avatar'
                                        size={48}
                                    />
                                    <div className='treeview__info'>
                                        <div className='paper-info'>
                                            <div
                                                className='info-head'
                                                onClick={() =>
                                                    handleChangeRouterUser(author?.employee_id[0])
                                                }
                                            >
                                                <Typography className='titleComment'>
                                                    {name}
                                                </Typography>
                                                {/* {email && (
                                                    <Typography className='position'>
                                                        {email || ''}
                                                    </Typography>
                                                )} */}
                                                &nbsp;
                                                <Typography className='titleTimeLine'>
                                                    {checkTimeNews(create_date)}
                                                </Typography>
                                            </div>
                                            <div className='info-main'>
                                                <div
                                                    className='text-comment'
                                                    dangerouslySetInnerHTML={{
                                                        __html: DOMPurify.sanitize(
                                                            content,
                                                            CONFIG_DOMPURIFY
                                                        ),
                                                    }}
                                                />
                                            </div>
                                            <div className='info-footer'>
                                                <Typography
                                                    className='reply'
                                                    onClick={() => handleFocusComment()}
                                                >
                                                    {t('phan_hoi')}
                                                </Typography>
                                            </div>
                                        </div>
                                        {/* <div className='info-footer'>
                                            <Typography
                                                className='reply'
                                                onClick={() => handleFocusComment()}
                                            >
                                                {t('phan_hoi')}
                                            </Typography>
                                        </div> */}
                                        {(count_childs > 0 && !isShowReply) ||
                                        (isShowReply && !isShowMoreComment) ? (
                                            <ReplyComponent
                                                text={checkTypeReply()}
                                                onClick={() =>
                                                    handleLoadComment(
                                                        dataChild?.limit ? dataChild?.limit + 5 : 5,
                                                        id
                                                    )
                                                }
                                            />
                                        ) : null}
                                        {isShowReply && dataChild?.data?.length <= 0 && (
                                            <div style={{ marginRight: 12 }}>
                                                <FormCommentComponent
                                                    parent_id={id}
                                                    avatar={avatarUser}
                                                    id={newsId}
                                                    idFocus={`parent-${item?.id}`}
                                                    style={{
                                                        padding: '24px 0',
                                                    }}
                                                    handleReload={() =>
                                                        handleLoadComment(dataChild.limit + 1, id)
                                                    }
                                                    handleReloadTimeline={handleReloadTimeline}
                                                    setListIconUsed={setListIconUsed}
                                                    listIconUsed={listIconUsed}
                                                />
                                            </div>
                                        )}
                                        {dataChild?.data?.length > 0 ? (
                                            <ChildCommentComponent
                                                isShowReply={isShowReply}
                                                newsId={newsId}
                                                parent_id={id}
                                                avatarUser={avatarUser}
                                                data={dataChild?.data || []}
                                                handleReload={() =>
                                                    handleLoadComment(dataChild.limit + 1, id)
                                                }
                                                handleReloadTimeline={handleReloadTimeline}
                                                listIconUsed={listIconUsed}
                                                setListIconUsed={setListIconUsed}
                                            />
                                        ) : null}
                                    </div>
                                </div>
                            </li>
                        </ul>
                    );
                })}
        </>
    );
};

export default memo(TreeCommentComponent);
