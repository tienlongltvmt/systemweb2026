// create by vandao 17/05/2022;
import React, { memo } from 'react';
import { Typography } from '@material-ui/core';
import './index.scss';
import { CONFIG_DOMPURIFY } from '@constants/shared';
import checkTimeNews from '@components/News/Common/checkTimeNews';
import DOMPurify from 'dompurify';
import { useTranslation } from 'react-i18next';

const InfoViewNews = (props) => {
    const {
        name = '',
        content = '',
        date_submit = false,
        count_view,
        isShowContent = true,
        isShowTimeLine = true,
        isShowHead = true,
        last = false,
    } = props;
    const { t } = useTranslation();
    return (
        <div className='view-news__info'>
            {isShowHead && (
                <div className='info-head'>
                    <Typography className='info-head__title'>{name}</Typography>
                </div>
            )}
            {isShowContent && !last && (
                <div className='info-main'>
                    <div
                        className='info-main__description'
                        dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(content, CONFIG_DOMPURIFY),
                        }}
                    ></div>
                </div>
            )}
            {isShowTimeLine && (
                <div className='info-timeline'>
                    {date_submit && (
                        <Typography className='info-timeline__date'>
                            {checkTimeNews(date_submit)}
                        </Typography>
                    )}
                    {date_submit ? (
                        <Typography className='info-timeline__date'>-</Typography>
                    ) : null}
                    <Typography className='info-timeline__view'>
                        {count_view && t('property_luot_xem', { property: count_view })}
                    </Typography>
                </div>
            )}
            {isShowContent && last && (
                <div className='info-main'>
                    <div
                        className='info-main__description'
                        dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(content, CONFIG_DOMPURIFY),
                        }}
                    ></div>
                </div>
            )}
        </div>
    );
};

export default memo(InfoViewNews);
