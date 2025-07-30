import getDataNews from '@commons/getDataNews';
import { getUserInfoAruze } from '@commons/storage';
import ViewNewItem from '@components/News/ViewNewItem';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import { Typography } from '@material-ui/core';
import React from 'react';

const ListMostViewedNews = (props) => {
    const { title = 'TIN XEM NHIỀU' } = props;
    const userInfo = getUserInfoAruze();
    const payload = {
        data: {
            login: userInfo.login,
        },
        key: 'insider.news',
        method: 'get_sidebar_max_view_insider_news',
    };
    const { data = {}, loading = false, errors = {} } = getDataNews(payload);
    const { records = [] } = data;
    return (
        <div className="list-news">
            <div className="list-news__title">
                <Typography>{title}</Typography>
            </div>
            {loading ? (
                <LoadingPageComponent />
            ) : (
                <>
                    {records && records.length > 0 ? (
                        <div className="list-news__group">
                            {records.map((item) => {
                                return (
                                    <ViewNewItem
                                        small={true}
                                        {...item}
                                        isShowContent={false}
                                    />
                                );
                            })}
                        </div>
                    ) : null}
                </>
            )}
        </div>
    );
};

export default ListMostViewedNews;
