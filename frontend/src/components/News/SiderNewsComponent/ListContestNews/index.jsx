import images from '@assets/images';
import getDataNews from '@commons/getDataNews';
import { getUserInfoAruze } from '@commons/storage';
import ViewNewItem from '@components/News/ViewNewItem';
import { Typography } from '@material-ui/core';
import React from 'react';
import './index.scss';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

const ListContestNews = (props) => {
    const history = useHistory();
    const location = useLocation();
    const { t } = useTranslation();
    const { pathname } = location;
    const userInfo = getUserInfoAruze();
    const payload = {
        data: {
            login: userInfo.login,
        },
        key: 'insider.news',
        method: 'sidebar_competition_dashboard',
    };
    const { data = {}, loading = false, errors = {} } = getDataNews(payload);
    const { records = [] } = data;

    const handleClickLink = (url) => {
        window.open(url);
    };

    const handleGoToBlock = (id) => {
        const splitName = pathname.split('/');
        history.push(`${PATH_ROUTE.newsBlock}/${id}`);
        const routeName = '/' + splitName[1];
        if (routeName === PATH_ROUTE.newsBlock) {
            const doc = document.getElementsByClassName('news-block')[0];
            doc.scrollTo(0, 0);
        }
    };
    return (
        <>
            {records.map((record, key) => {
                const { kind_of_news = {} } = record;
                const { banner = '', name = '', links_url = '', id } = kind_of_news;
                return (
                    <div className='list-news'>
                        <div className='list-news__title'>
                            <Typography>{name}</Typography>
                        </div>
                        {banner && (
                            <div className='list-news__image'>
                                <img src={banner} alt='' />
                            </div>
                        )}
                        {record[key + 1]?.data && record[key + 1]?.data?.length > 0 ? (
                            <div className='list-news__group'>
                                {record[key + 1]?.data.map((item) => {
                                    return (
                                        <ViewNewItem small={true} {...item} isShowContent={false} />
                                    );
                                })}
                            </div>
                        ) : null}
                        <div className='list-news__other'>
                            <div className='view-all'>
                                <Typography onClick={() => handleGoToBlock(id)}>
                                    {t('xem_tat_ca')}
                                </Typography>
                            </div>
                            <div className='view-bar'>|</div>
                            <div className='view-link'>
                                <Typography onClick={() => handleClickLink(links_url)}>
                                    {t('link_lien_ket')}
                                </Typography>
                            </div>
                        </div>
                    </div>
                );
            })}
        </>
    );
};

export default ListContestNews;
