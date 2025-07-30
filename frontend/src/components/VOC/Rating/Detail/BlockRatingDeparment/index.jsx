import useStyles from './styles';
import { Box, Tooltip, Typography } from '@material-ui/core';
import React, { useMemo } from 'react';
import icons from '@assets/icon';
import clsx from 'clsx';
import IconEmojiRating from '@assets/IconEmojiRating';
import { useTranslation } from 'react-i18next';
import { checkEmptyService, checkRangeScoreError } from '../validate';

export const handleCheckRated = (dataDepartment) => {
    // phiếu trắng đã đánh giá
    const isAbstention =
        dataDepartment?.ignore && !_.isEmpty(dataDepartment?.comment) ? true : false;
    // phiếu đã được đánh giá với điểm thấp từ 1 > 4
    const isRatingWithLowPoint =
        !checkRangeScoreError(dataDepartment) && !dataDepartment?.ignore ? true : false;
    // phiếu thông thường đã đánh giá
    const isEvaluated =
        dataDepartment?.score_quality >= 4 &&
        dataDepartment?.score_attitude >= 4 &&
        dataDepartment?.score_performance >= 4 &&
        !dataDepartment?.ignore;
    const isEmptyService = !checkEmptyService(dataDepartment) && !dataDepartment?.ignore;
    const isBoxRated =
        (isRatingWithLowPoint && isEmptyService) || (isEvaluated && isEmptyService) || isAbstention
            ? true
            : false;

    return isBoxRated;
};

const BlockRatingDeparment = (props) => {
    const { dataDepartment, setIdDepartment, idDepartment, dataView } = props;
    const { t } = useTranslation();

    const classes = useStyles();
    const handleSelect = (item) => {
        setIdDepartment(item);
        const dom = document.getElementsByClassName('view-top');
        dom[0].scrollIntoView();
    };
    //  check show icon rated/ingore/error
    const isBoxRated = useMemo(() => {
        return handleCheckRated(dataView);
    }, [dataView]);

    const showSrc = () => {
        if (dataDepartment?.error) {
            return IconEmojiRating.NotRate;
        }
        if (isBoxRated) {
            return icons.logoVocRated;
        }
        if (!dataDepartment?.locked) {
            return icons.logoRatingVoc;
        }
        return icons.logoVocRated;
    };
    // show điểm đánh giá
    const showScore = () => {
        if (dataDepartment.ignore) {
            return ` ${t('chat_luong')}: --, ${t('toc_do')}: --, ${t('thai_do')}: --`;
        }
        return ` ${t('chat_luong')}: ${
            dataDepartment?.score_quality !== 0 ? dataDepartment?.score_quality : '--'
        }, ${t('toc_do')}: ${
            dataDepartment?.score_performance !== 0 ? dataDepartment?.score_performance : '--'
        }, ${t('thai_do')}: ${
            dataDepartment?.score_attitude !== 0 ? dataDepartment?.score_attitude : '--'
        }`;
    };
    const showAvgPointRating = (item) => {
        const point = (item?.score_attitude + item?.score_performance + item?.score_quality) / 3;
        return point != 0 ? point.toFixed(1) : 0;
    };
    return (
        <Box
            display={'flex'}
            alignItems={'center'}
            className={clsx(classes?.boxDefaultDepartment, {
                [classes?.isBoxRated]: isBoxRated,
                [classes?.boxSelectDepartment]: dataDepartment?.id === idDepartment,
                [classes?.boxError]: dataDepartment?.error,
            })}
            onClick={() => handleSelect(dataDepartment?.id)}
            id={`box-department-${dataDepartment?.id}`}
        >
            <Box>
                <img src={showSrc()} alt='' className={classes.avatarStyle} />
            </Box>
            <Box>
                <Box className={classes.head}>
                    <Tooltip
                        title={`${t('ma_phong_ban')}: ${
                            dataDepartment?.target_department_id?.code
                        }`}
                        placement='top'
                    >
                        <Typography
                            className={clsx(classes?.fontStyle, {
                                [classes?.titleError]: dataDepartment?.error,
                            })}
                        >
                            {dataDepartment?.target_department_id?.name}
                        </Typography>
                    </Tooltip>

                    {dataDepartment.ignore && <StatusAssessment title={t('phieu_trang')} />}
                    {isBoxRated && (
                        <StatusAssessment title={t('hoan_thanh')} className={classes.rated} />
                    )}
                    {!isBoxRated && !dataDepartment.ignore && (
                        <StatusAssessment title={t('chua_hoan_thanh')} className={classes.unrate} />
                    )}
                </Box>
                {/* <Typography style={{ paddingBottom: 8 }}>Mã đơn vị: {dataDepartment?.target_department_id?.code}</Typography> */}
                <Tooltip
                    title={`${t('ma_phong_ban')}:${
                        dataDepartment?.target_department_id?.parent_code
                    }`}
                    placement='top'
                >
                    <Typography style={{ paddingBottom: 8 }}>
                        {t('don_vi_cap_tren')}: {dataDepartment?.target_department_id?.parent_name}
                        {/* {dataDepartment?.target_department_id?.parent_code && dataDepartment?.target_department_id?.parent_name
                        ? `[${dataDepartment?.target_department_id?.parent_code}] - ${dataDepartment?.target_department_id?.parent_name}`
                        : dataDepartment?.target_department_id?.parent_name} */}
                    </Typography>
                </Tooltip>

                <Typography>{showScore()}</Typography>
                <Typography style={{ paddingBottom: 8 }}>
                    {t('diem_trung_binh')}:{' '}
                    <span style={{ fontWeight: 400 }}>{showAvgPointRating(dataDepartment)}</span>
                </Typography>
            </Box>
        </Box>
    );
};

export default BlockRatingDeparment;

const StatusAssessment = ({ title, className }) => {
    const classes = useStyles();
    return <div className={clsx(classes.whiteRating, { [className]: !!className })}>{title}</div>;
};
