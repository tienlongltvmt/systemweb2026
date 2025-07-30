import images from '@assets/images';
import getDataNews from '@commons/getDataNews';
import { getUserInfoAruze } from '@commons/storage';
import ViewNewItem from '@components/News/ViewNewItem';
import { getAvatarUrl } from '@constants/shared';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import { Typography } from '@material-ui/core';
import moment from 'moment';
import React, { useState, memo, useRef } from 'react';
import './index.scss';
import ArrowBackIosIcon from '@material-ui/icons/ArrowBackIos';
import ArrowForwardIosIcon from '@material-ui/icons/ArrowForwardIos';
import clsx from 'clsx';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useLocation, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';

const ListBirthDayUser = (props) => {
    const { t } = useTranslation();
    const { title = t('CHUC_MUNG_SINH_NHAT'), fixed = false } = props;
    const [page, setPage] = useState(1);
    const timeoutRef = useRef();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const location = useLocation();
    const { id } = useParams();
    const payload = {
        data: {
            login: userInfo.login,
            params: {
                limit: 200,
                page: 1,
                filter_conditions: {
                    birthday: moment(new Date()).format('YYYY-MM-DD'),
                },
            },
        },
        key: 'hr.employee',
        method: 'get_contact_list',
    };
    const { data = {}, loading = false, errors = {} } = getDataNews(payload);
    const { records = [], total_record = 0 } = data;
    const handleTotalPage = (totalRecord, rowsPerPage) => {
        let newTotalPage = Math.floor(totalRecord / rowsPerPage);
        if (Math.floor(totalRecord % rowsPerPage) > 0) {
            newTotalPage += 1;
        }
        return newTotalPage !== 0 ? newTotalPage : 1;
    };
    const total = handleTotalPage(total_record, 5);

    const handleArrowBack = () => {
        setPage((page) => {
            if (page === 1) return page;
            return page - 1;
        });
    };
    const handleArrowNext = () => {
        setPage((page) => {
            if (page === total) return page;
            return page + 1;
        });
    };
    const isActionArrowBack = page === 1 ? true : false;
    const isActionArrowNext = page === total ? true : false;

    const handleChangeRouterUser = (user_id) => {
        history.push({
            pathname: `${PATH_ROUTE.userContacts}/${user_id}`,
            state: {
                urlPrev: location.pathname,
                news_id: id ? +id : 'none',
            },
        });
    };
    const PERPAGE = 5;

    function resetTimeout() {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    }

    React.useEffect(() => {
        resetTimeout();
        timeoutRef.current = setTimeout(() => {
            setPage((prevIndex) => (page === total ? 1 : prevIndex + 1));
        }, 3000);

        return () => {
            resetTimeout();
        };
    }, [page, data]);

    return (
        <>
            <div className='position-birthday'></div>
            <div className={clsx('list-birthday', { [fixed]: 'fixed' })}>
                <div className='list-birthday__title'>
                    <Typography>{title}</Typography>
                </div>
                {loading ? (
                    <LoadingPageComponent />
                ) : (
                    <>
                        {records && records.length > 0 ? (
                            <>
                                <div
                                    className='list-news__group'
                                    style={
                                        {
                                            // height:280,
                                            // transform: `translate3d(${-page}%, 0, 0)`,
                                            // whiteSpace: "nowrap",
                                            // transition: "ease 1000ms",
                                        }
                                    }
                                >
                                    {records
                                        .slice((page - 1) * PERPAGE, (page - 1) * PERPAGE + PERPAGE)
                                        .map((item) => {
                                            const { avatar, department = {}, job = {} } = item;
                                            const content =
                                                Array.isArray(item?.list_parent_department_dict) &&
                                                item?.list_parent_department_dict.length > 0
                                                    ? item?.list_parent_department_dict
                                                          .map((d, key) => d?.name)
                                                          .join(' / ')
                                                    : '';
                                            return (
                                                <div
                                                    onClick={() => handleChangeRouterUser(item?.id)}
                                                >
                                                    <ViewNewItem
                                                        small={true}
                                                        {...item}
                                                        isShowTimeLine={false}
                                                        avatar={
                                                            avatar
                                                                ? `${getAvatarUrl(item)}?`
                                                                : images.avatarDefault
                                                        }
                                                        radius='50%'
                                                        content={content}
                                                    />
                                                </div>
                                            );
                                        })}
                                </div>
                                <div className='paginate'>
                                    <ArrowBackIosIcon
                                        fontSize='small'
                                        className={clsx('arrow-back', {
                                            ['disabled']: isActionArrowBack,
                                        })}
                                        onClick={handleArrowBack}
                                    />
                                    <Typography className='text-paginate'>
                                        {`${page} / ${total}`}
                                    </Typography>
                                    <ArrowForwardIosIcon
                                        fontSize='small'
                                        className={clsx('arrow-up', {
                                            ['disabled']: isActionArrowNext,
                                        })}
                                        onClick={handleArrowNext}
                                    />
                                </div>
                            </>
                        ) : null}
                    </>
                )}
            </div>
        </>
    );
};

export default memo(ListBirthDayUser);
