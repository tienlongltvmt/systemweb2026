import React, { memo } from 'react';
import { CONFIG_DOMPURIFY, getAvatarUrl } from '@constants/shared';
import { Avatar, Typography } from '@material-ui/core';
import images from '@assets/images';
import * as _ from 'lodash';
import FormCommentComponent from '../FormCommentComponent';
import { useHistory, useLocation, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import checkTimeNews from '@components/News/Common/checkTimeNews';
import DOMPurify from 'dompurify';
import { useTranslation } from 'react-i18next';

const ChildCommentComponent = (props) => {
    const {
        data = [],
        newsId,
        parent_id,
        avatarUser,
        handleReload,
        handleReloadTimeline,
        listIconUsed,
        setListIconUsed,
    } = props;
    const history = useHistory();
    const location = useLocation();
    const { id } = useParams();
    const { t } = useTranslation();
    const handleChangeRouterUser = (user_id) => {
        history.push({
            pathname: `${PATH_ROUTE.userContacts}/${user_id}`,
            state: {
                urlPrev: location.pathname,
                news_id: id ? +id : 'none',
            },
        });
    };
    const handleFocusComment = () => {
        document.getElementById(`timeline-child-${parent_id}`).focus();
    };
    return (
        <ul>
            {data.map((item) => {
                const { create_date = '', author = {}, name: content = '' } = item;
                const {
                    name = '',
                    avatar = '',
                    department = {},
                    email = '',
                    employee_id = [],
                } = author;
                return (
                    <>
                        <li>
                            <div className='level'>
                                <Avatar
                                    alt=''
                                    src={avatar ? getAvatarUrl(author) : images?.avatarDefault}
                                    className='avatar'
                                    size={48}
                                />
                                <div className='treeview__info'>
                                    <div className='paper-info' style={{ marginRight: 0 }}>
                                        <div
                                            className='info-head'
                                            onClick={() =>
                                                handleChangeRouterUser(author?.employee_id[0])
                                            }
                                        >
                                            <Typography className='title'>{name}</Typography>
                                            {/* {email && (
                                                <Typography className='position'>
                                                    {email || ''}
                                                </Typography>
                                            )} */}
                                            &nbsp;
                                            <Typography className='time-line'>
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
                                            {/* <Typography className='time-line'>
                                            {checkTimeNews(create_date)}
                                        </Typography> */}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </li>
                    </>
                );
            })}
            <li>
                <div className='level'>
                    <FormCommentComponent
                        parent_id={parent_id}
                        avatar={avatarUser}
                        id={newsId}
                        idFocus={`child-${parent_id}`}
                        style={{
                            padding: '0',
                        }}
                        handleReload={handleReload}
                        handleReloadTimeline={handleReloadTimeline}
                        listIconUsed={listIconUsed}
                        setListIconUsed={setListIconUsed}
                    />
                </div>
            </li>
        </ul>
    );
};

export default memo(ChildCommentComponent);
