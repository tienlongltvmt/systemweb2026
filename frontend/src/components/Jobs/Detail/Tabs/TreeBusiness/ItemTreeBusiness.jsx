import React from 'react';
import { Box, CircularProgress, Grid, Tooltip, Typography, Zoom } from '@material-ui/core';
import { icons, images } from '@assets';
import { convertDateStringToLocal, getAvatarUrl, getPerArtifactTime } from '@constants/shared';
import { Divider } from '@mui/material';
import useStyles from './styles';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import clsx from 'clsx';
import CustomizedCheckedLabel from '@commons/Checked/CustomizedCheckedLabel';
import AddIcon from '@material-ui/icons/Add';
import HistoryIcon from '@material-ui/icons/History';
import DOMPurify from 'dompurify';
import { useParams } from 'react-router';
import LockIcon from '@material-ui/icons/Lock';
import { useTranslation } from 'react-i18next';
import StateComponent from '../../StateComponent';

const ItemTreeBusiness = (props) => {
    const { checkedType, handleSelectedFileExport, dataSource } = props;
    const classes = useStyles();

    const isActive = props?.item?.request_active === true ? true : false;
    const unStepActive = props?.item?.request_active === false ? true : false;
    const unActive =
        props?.item?.state?.code === 'started' || props?.item?.state?.code === 'need_receive'
            ? true
            : false;
    const isHightLightText = isActive || unStepActive ? true : false;
    return (
        <Box display={'flex'} className='item-tree-business-2' style={{gap: '16px'}}>
            <Box width='30px' marginTop='-8px'>
                <Box display={'flex'} sx={{marginLeft: 12}}>
                    <CustomizedCheckedLabel
                        checked={
                            Array.isArray(checkedType)
                                ? checkedType?.includes(props?.item?.id)
                                : false
                        }
                        setChecked={() => handleSelectedFileExport(props?.item)}
                    />
                </Box>
            </Box>
            <Box
                className={clsx(
                    classes.rootElementTree,
                    { [classes.started]: isActive && !unStepActive },
                    { [classes.unStarted]: unActive && !unStepActive },
                    { [classes.unStepStarted]: unStepActive && !isActive }
                )}
            >
                <Item {...props} isActive={isHightLightText} />
                {props?.item?.additional_request?.length > 0 ? (
                    <Box className={`wrap ${classes.wrap}`}>
                        <CollapseTaskComponent
                            title={'CÔNG VIỆC BỔ SUNG'}
                            defaultShow={true}
                            actionsRight
                        >
                            {props?.item?.additional_request?.length > 0
                                ? props?.item?.additional_request?.map((data) => {
                                    const isActive = data?.request_active === true ? true : false;
                                    const unStepActive =
                                        data?.request_active === false ? true : false;
                                    const unActive =
                                        data?.state?.code === 'started' ||
                                            data.state?.code === 'need_receive'
                                            ? true
                                            : false;
                                    const isHightLightText =
                                        isActive || unStepActive ? true : false;
                                    return (
                                        <Box
                                            className={clsx(
                                                'addtional',
                                                classes.addtional,
                                                { [classes.started]: isActive && !unStepActive },
                                                {
                                                    [classes.unStarted]:
                                                        unActive && !unStepActive,
                                                },
                                                {
                                                    [classes.unStepStarted]:
                                                        unStepActive && !isActive,
                                                }
                                            )}
                                        >
                                            <Item
                                                {...props}
                                                addtional={true}
                                                item={data}
                                                isActive={isHightLightText}
                                                dataSource={dataSource}
                                            />
                                        </Box>
                                    );
                                })
                                : null}
                        </CollapseTaskComponent>
                    </Box>
                ) : null}
            </Box>
        </Box>
    );
};

export default ItemTreeBusiness;

const Item = (props) => {
    const { t } = useTranslation();
    const {
        item,
        changePageSubTask,
        showListUser,
        onClickShowListFile,
        ids,
        handleLoadMore,
        isActive,
        handleShowPopupAction,
        loadingDetail,
        dataSource,
    } = props;
    const { id, name, attachments, reason = '', state = {}, user_id = {} } = item;

    const classes = useStyles();
    const isLoadMore = ids.includes(id);
    const dataViewStage = state?.light_mode;
    const borderStatus =
        dataViewStage?.border_color && dataViewStage?.border_color !== ''
            ? `1px solid ${dataViewStage.border_color}`
            : '';
    const typeWorkEnum = {
        task: 'Công việc',
        cms: `${t('ma_hs')}:`,
        service_desk: `${t('ma_dv')}:`,
    };

    const param = useParams();
    const isCurrentRequest = item?.id === +param?.id ? true : false;

    const typeWork =
        item && item?.display_type ? typeWorkEnum[item?.display_type] : typeWorkEnum['task'];

    const concatStringByTags = (string, tags) => {
        const tagLowCase = tags.toLowerCase();
        switch (tagLowCase) {
            case 'p':
            case 'strong':
            case 'em':
            case 'li':
            case 'ul':
            case 'pre':
                return `${string}</${tagLowCase}>`;

            default:
                return string;
        }
    };

    const createMarkup = (string, maxLength) => {
        if (string && typeof string === 'string' && string.length > maxLength) {
            let stringTmp = string.toString().slice(0, maxLength) + '...';
            var temp = document.createElement('div');
            temp.innerHTML = stringTmp;
            let all = temp.getElementsByTagName('*');
            let tags = [];
            for (var i = 0, max = all.length; i < max; i++) {
                let tagName = all[i].tagName;
                const indexTags = tags.findIndex((item) => item?.tags == tagName);
                if (indexTags == -1) {
                    tags.unshift({
                        tags: tagName,
                        count: 1,
                    });
                } else {
                    tags[indexTags].count += 1;
                }
            }
            tags &&
                tags.length > 0 &&
                tags.map((item) => {
                    if (Math.floor(item?.count % 2) !== 0) {
                        return (stringTmp = concatStringByTags(stringTmp, item?.tags));
                    }
                });
            return {
                __html: stringTmp,
            };
        }
        return {
            __html: string,
        };
    };

    // moved to shared helpers

    return (
        <Box className='item-tree-business'>
            <Grid className={classes.rootHeaderTree}>
                <Grid item xs={12} md={12} lg={12} className={classes.headerGroup}>
                    <Box className={classes?.boxIconValue}>
                        {item?.user_id?.name && (
                            <img className={classes?.avatarStyle} src={getAvatarUrl(user_id)} />
                        )}
                        <div className={classes.divUser}>
                            <Box style={{ display: 'flex' }} title={item?.user_id?.email}>
                                <div>
                                    <Typography className={classes?.txtUsername}>
                                        {item?.user_id?.name || ''}
                                    </Typography>
                                </div>
                                &nbsp;
                                <Typography className={classes?.txtUsername}>
                                    {item?.assign_department?.name}
                                </Typography>
                            </Box>

                            {item?.user_id &&
                                item?.user_id?.name &&
                                item?.user_id?.position?.name && (
                                    <Box>
                                        <Typography className={classes?.departmentName}>
                                            {item?.user_id?.position?.name}
                                        </Typography>
                                    </Box>
                                )}

                            <Box style={{ display: 'flex', alignItems: 'center', gap: 38 }}>
                                <Typography
                                    style={{ fontSize: 12, cursor: 'pointer' }}
                                    onClick={() => changePageSubTask(id, false, name)}
                                >
                                    {name ? `${typeWork} ` : ''}
                                    <span className={classes?.nameOfTask}>${name ? name : ''}</span>
                                </Typography>
                                {/* <Box className={classes.roundch}></Box>
                                <Typography className={classes.categoryName}>
                                    {item.category_id?.name || ''}
                                </Typography> */}
                                {attachments &&
                                    Array.isArray(attachments) &&
                                    attachments.length > 0 && (
                                        <>
                                            <Box className={classes.roundch}></Box>
                                            <Box className={classes.groupBox}>
                                                <img
                                                    src={icons.iconFileModal}
                                                    alt=''
                                                    className={classes.uploadFileImage}
                                                />
                                                <Typography
                                                    className={classes.textFile}
                                                    onClick={() => onClickShowListFile(attachments)}
                                                >
                                                    Xem Tệp đính kèm
                                                </Typography>
                                            </Box>
                                        </>
                                    )}
                            </Box>
                            <Box style={{ display: 'flex' }}>
                                {/* <Box className={classes.roundch}></Box> */}
                                {/* <Typography className={classes?.txtClock}>
                                    {t('ngay_hoan_thanh')}:{' '}
                                    {item?.date_modified
                                        ? convertDateStringToLocal(item?.date_modified)
                                        : ''}
                                </Typography> */}
                            </Box>
                            {/* <Box style={{ display: 'flex' }}>
                                <Typography className={classes?.txtClock}>
                                    {t('ngay_bat_dau_thuc_te')}:{' '}
                                    {item?.actual_start_date
                                        ? convertDateStringToLocal(item?.actual_start_date)
                                        : ''}
                                </Typography>
                            </Box>
                            <Box style={{ display: 'flex' }}>
                                <Typography className={classes?.txtClock}>
                                    {t('ngay_ket_thuc_thuc_te')}:{' '}
                                    {item?.actual_completion_date
                                        ? convertDateStringToLocal(item?.actual_completion_date)
                                        : ''}
                                </Typography>
                            </Box> */}
                        </div>
                    </Box>
                    <Box display={'flex'} flexDirection='column' alignItems={'flex-end'} style={{gap: '5px'}}>
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}
                        >
                            <Box style={{ display: 'flex', alignItems: 'center' }}>
                                <img src={icons.eyeBlack} width={24} height={24} />
                                <Typography className={classes.TextDropList}>
                                    {item?.follower_ids?.length || 0}
                                </Typography>

                            </Box>
                            <Typography
                                className={classes?.statusWork}
                                style={{ border: borderStatus }}
                            >
                                <div style={{
                                    backgroundColor: state?.light_mode?.bg_color,
                                    color: state?.light_mode?.label_color,
                                    borderRadius: 8,
                                    padding: '6px 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <p style={{
                                        fontSize: 14,
                                        lineHeight: '150%'
                                    }}>{state?.name}</p>
                                </div>
                            </Typography>
                            {/* SUAP-1069 Tại tab Quá trình xử lý, ẩn trường Định mức thời hạn với những công việc KHÔNG có quy tắc giao việc */}
                            {dataSource?.counter_unit?.id !== 0 && 
                                <Box 
                                    className={classes?.styleSLA} 
                                    style={{ width: 48 }}
                                    title="Định mức thời hạn"
                                >
                                    <img className={classes?.iconClock} src={icons?.iconClock} />
                                    <Typography className={classes?.txtClockSLA}>
                                        {getPerArtifactTime(item?.bas_limit_time, item?.number_of_artifacts)}111
                                    </Typography>
                                </Box>
                            }
                        </Box>

                        <Typography className={classes?.txtClock}>
                            {t('deadline')}{' '}
                            {item?.deadline_date
                                ? convertDateStringToLocal(item?.deadline_date)
                                : ''}
                        </Typography>
                    </Box>
                </Grid>
            </Grid>
            {/* <hr className={classes?.dividerTask} /> */}
            <Box className={`content-tree ${classes.content}`}>
                <Box className={classes.contentTree}>
                    <Box
                        className={classes.groupItem}
                        style={{ borderBottom: item?.parent ? 'none' : '' }}
                    >
                        <Box
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                // paddingTop: 4,
                                gap: '16px'
                            }}
                        >   
                            <Box display={'flex'} style={{gap: 8}}>
                                {String(reason) && reason !== '' && !item?.protected_reason && !loadingDetail && (
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{flexShrink: 0}}>
                                        <path d="M10.8788 4.40445C7.92629 6.29495 6.45004 8.5717 6.45004 11.2347C6.45004 12.0632 6.59429 12.4775 6.88279 12.4775L7.17979 12.3972C7.41329 12.3072 7.60229 12.2622 7.74679 12.2622C8.59279 12.2622 9.29904 12.5697 9.86554 13.1847C10.432 13.7997 10.7155 14.5587 10.716 15.4617C10.7155 16.3297 10.4093 17.0665 9.79729 17.672C9.18529 18.277 8.44729 18.5795 7.58329 18.5795C6.37729 18.5795 5.38229 18.0837 4.59829 17.0922C3.81629 16.1022 3.42529 14.858 3.42529 13.3595C3.42479 11.6645 3.75729 10.1137 4.42279 8.7072C5.08979 7.3012 6.10679 6.02995 7.47379 4.89345C8.84179 3.75795 9.71479 3.18995 10.0928 3.18945C10.3448 3.18945 10.5518 3.31095 10.7138 3.55395C10.8758 3.79645 10.9568 4.0077 10.9568 4.1877L10.8765 4.4037L10.8788 4.40445ZM20.5988 4.40445C17.6463 6.29445 16.1703 8.57145 16.1708 11.2355C16.1708 12.064 16.315 12.4782 16.6035 12.4782L16.9005 12.398C17.134 12.308 17.323 12.263 17.4675 12.263C18.2955 12.263 18.9973 12.5705 19.5728 13.1855C20.1493 13.7995 20.4373 14.5585 20.4368 15.4625C20.4363 16.3305 20.13 17.0672 19.518 17.6727C18.906 18.2777 18.168 18.5802 17.304 18.5802C16.098 18.5802 15.103 18.0845 14.319 17.093C13.537 16.103 13.146 14.8587 13.146 13.3602C13.145 11.6472 13.4825 10.0832 14.1585 8.6682C14.8335 7.2527 15.8503 5.98595 17.2088 4.86795C18.5698 3.74945 19.4385 3.1902 19.815 3.1902C20.0675 3.1902 20.275 3.3117 20.4375 3.5547C20.599 3.7977 20.6798 4.0092 20.6798 4.1892L20.5988 4.40445Z" fill="#005FAF"/>
                                    </svg>
                                )}

                                <Box className='reason-content' style={{wordBreak: 'break-word'}}>
                                    {loadingDetail ? (
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <CircularProgress size={24} />
                                            <Typography
                                                style={{ fontSize: 14, color: '#ccccb3', marginLeft: 8 }}
                                            >
                                                {`${t('dang_tai_du_lieu')}...`}
                                            </Typography>
                                        </div>
                                    ) : item?.protected_reason ? (
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <LockIcon style={{ width: '18px' }}></LockIcon>
                                            <Typography style={{ fontSize: 14, color: '#ccccb3' }}>
                                                {t('noi_dung_bao_mat')}
                                            </Typography>
                                        </div>
                                    ) : (
                                        <>
                                            {String(reason) && reason?.length > 500 && !isLoadMore ? (
                                                <>
                                                    <div
                                                        className={classes?.richText}
                                                        dangerouslySetInnerHTML={createMarkup(
                                                            DOMPurify.sanitize(reason),
                                                            500
                                                        )}
                                                    />
                                                    <span
                                                        className={classes.oneMore}
                                                        onClick={() => handleLoadMore(id)}
                                                    >
                                                        {t('xem_them')}
                                                    </span>
                                                </>
                                            ) : isLoadMore && reason?.length > 500 ? (
                                                <Typography className={classes.subText}>
                                                    <div
                                                        className={classes?.richText}
                                                        dangerouslySetInnerHTML={{
                                                            __html: DOMPurify.sanitize(reason),
                                                        }}
                                                        style={{ marginBottom: 10 }}
                                                    ></div>
                                                    <span
                                                        className={classes.oneMore}
                                                        onClick={() => handleLoadMore(id)}
                                                    >
                                                        {t('thu_gon')}
                                                    </span>
                                                </Typography>
                                            ) : String(reason) !== '' ? (
                                                <div
                                                    className={classes?.richText}
                                                    dangerouslySetInnerHTML={{
                                                        __html: DOMPurify.sanitize(reason),
                                                    }}
                                                />
                                            ) : null}
                                        </>
                                    )}
                                </Box>
                            </Box>

                            <Box
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                {item?.is_action_reason && (
                                        <Box className={classes.boxIconAction}>
                                            <AddIcon
                                                className={classes.iconAction}
                                                onClick={() =>
                                                    handleShowPopupAction('add-reason', item)
                                                }
                                                titleAccess={t('bo_sung_y_kien')}
                                            />
                                        </Box>
                                )}
                               
                                <Box className={`view-history ${classes.boxIconAction}`}>
                                    <HistoryIcon
                                        className={classes.iconAction}
                                        onClick={() =>
                                            handleShowPopupAction('show-history', item)
                                        }
                                        titleAccess={t('xem_lich_su')}
                                    />
                                </Box>
                            </Box>
                        </Box>
                        
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};
export const ShowToolTipInfo = (props) => {
    const classes = useStyles();
    const { name, phone, email, departmentName } = props;
    return (
        <Box className={classes?.boxTooltips}>
            <Box className={classes?.boxPhone}>
                <Typography className={classes?.subTitleTooltips}>{name}</Typography>
            </Box>
            <Box className={classes?.boxPhone}>
                {departmentName && (
                    <>
                        <img className={classes?.iconTooltips} src={icons?.departmentIcon} />
                        <Typography className={classes?.tooltipsTitle}>{departmentName}</Typography>
                    </>
                )}
            </Box>
            <Box className={classes?.boxPhone}>
                {email && (
                    <>
                        <img className={classes?.iconTooltips} src={icons?.mailIcon} />
                        <Typography className={classes?.tooltipsTitle}>{email}</Typography>
                    </>
                )}
            </Box>
        </Box>
    );
};
