import iconReport from '@assets/iconReport';
import React from 'react';
import { useTranslation } from 'react-i18next';
import CardInfoReportRating from '../CardInfoReportRating';
import useStyles from './styles';

const ListReportRating = (props) => {
    const classes = useStyles();
    const { request, progress, attitude, quality } = props;
    const { t } = useTranslation();
    return (
        <div className={classes.root}>
            <CardInfoReportRating
                icon={iconReport.iconRequest}
                title={t('tong_so_cong_viec')}
                value={request}
            />
            <CardInfoReportRating
                icon={iconReport.iconProgress}
                title={t('tien_do')}
                value={progress}
            />
            <CardInfoReportRating
                icon={iconReport.iconAttitude}
                title={t('thai_do')}
                value={attitude}
            />
            <CardInfoReportRating
                icon={iconReport.iconQuality}
                title={t('chat_luong')}
                value={quality}
            />
        </div>
    );
};

export default ListReportRating;
