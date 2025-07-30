import images from '@assets/images';
import ViewNewItem from '@components/News/ViewNewItem';
import { Typography } from '@material-ui/core';
import React from 'react';
import './index.scss';
import { useTranslation } from 'react-i18next';

const ListItemNews = (props) => {
    const { t } = useTranslation();
    const {
        url = images.viewDemo,
        title = t('sz_trong_toi'),
        other = true,
        data = [],
    } = props;
    return (
        <div className='list-news'>
            <div className='list-news__title'>
                <Typography>{title}</Typography>
            </div>
            {url && (
                <div className='list-news__image'>
                    <img src={url} alt='' />
                </div>
            )}
            {data && data.length > 0 ? (
                <div className='list-news__group'>
                    {data.map((item) => {
                        return <ViewNewItem small={true} {...item} />;
                    })}
                </div>
            ) : null}
            {other && (
                <div className='list-news__other'>
                    <div className='view-all'>
                        <Typography>{t('xem_tat_ca')}</Typography>
                    </div>
                    <div className='view-bar'>|</div>
                    <div className='view-link'>
                        <Typography>{t('link_lien_ket')}</Typography>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListItemNews;
