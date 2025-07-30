// created by vandao 18/05/2022
import CardImageComponent from '@components/News/CardImageComponent';
import { Typography } from '@material-ui/core';
import React from 'react';
import './index.scss';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import ViewNewItem from '@components/News/ViewNewItem';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router';
import { useTranslation } from 'react-i18next';

const ViewNews = (props) => {
    const { name = '', data = [], loading, revertViewNews } = props;
    const { data_hot_news = [], data_summary = [], kind_of_news = [] } = data;
    const { id } = kind_of_news;
    const history = useHistory();
    const { t } = useTranslation();
    return (
        <div className='container-view-new__block'>
            <div className='sub-title'>
                <Typography>{name}</Typography>
            </div>

            <div className='block'>
                {loading ? (
                    <LoadingPageComponent />
                ) : revertViewNews ? (
                    <div className='sider-news'>
                        <div className='sider-news__right'>
                            <CardImageComponent
                                medium={false}
                                isContent={false}
                                {...data_hot_news}
                                isShowContent={false}
                                isBlock={true}
                            />
                        </div>
                        <div className='sider-news__left'>
                            {data_summary.map((item, index) => {
                                return <ViewNewItem small={true} {...item} isShowContent={false} />;
                            })}
                            <div className='sider-news__other'>
                                <div className='view-all'>
                                    <Typography
                                        onClick={() =>
                                            history.push(`${PATH_ROUTE.newsBlock}/${id}`)
                                        }
                                    >
                                        {t('xem_tat_ca')}
                                    </Typography>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className='sider-news'>
                        <div className='sider-news__left'>
                            {data_summary.map((item, index) => {
                                return <ViewNewItem small={true} {...item} isShowContent={false} />;
                            })}
                            <div className='sider-news__other'>
                                <div className='view-all'>
                                    <Typography
                                        onClick={() =>
                                            history.push(`${PATH_ROUTE.newsBlock}/${id}`)
                                        }
                                    >
                                        {t('xem_tat_ca')}
                                    </Typography>
                                </div>
                            </div>
                        </div>
                        <div className='sider-news__right'>
                            <CardImageComponent
                                medium={false}
                                isContent={false}
                                {...data_hot_news}
                                isShowContent={false}
                                isBlock={true}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ViewNews;
