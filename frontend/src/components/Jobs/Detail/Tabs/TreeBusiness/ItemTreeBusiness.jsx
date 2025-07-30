import React from 'react';
import { Box, CircularProgress, Grid, Tooltip, Typography, Zoom } from '@material-ui/core';
import { icons, images } from '@assets';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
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
    const { checkedType = [], handleSelectedFileExport } = props;
    const classes = useStyles();

    const isActive = props?.item?.request_active === true ? true : false;
    const unStepActive = props?.item?.request_active === false ? true : false;
    const unActive =
        props?.item?.state?.code === 'started' || props?.item?.state?.code === 'need_receive'
            ? true
            : false;
    const isHightLightText = isActive || unStepActive ? true : false;
    return (
        <Box display={'flex'}>
            <Box width='30px' marginTop='-8px'>
                <Box display={'flex'}>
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
                    <Box className={classes.wrap}>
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
        task: `${t('ma_cv')}:`,
        cms: `${t('ma_hs')}:`,
        service_desk: `${'ma_dv'}:`,
    };

    const param = useParams();
    const isCurrentRequest = item?.id === +param?.id ? true : false;

    const typeWork =
        item && item?.display_type ? typeWorkEnum[item?.display_type] : typeWorkEnum['task'];

    const isShowStateComponent = [
        'approved_request_request',
        'approved_request_request',
        'refuse_request_request',
        'save_request_request',
        'refuse_after_approved_request_request',
        'pending',
        'continue',
        'stopped',
    ].includes(state?.code);

    const concatStringByTags = (string, tags) => {
        const tagLowCase = tags.toLowerCase();
        switch (tagLowCase) {
            case 'p':
            case 'strong':
            case 'em':
            case 'li':
            case 'ul':
            case 'p':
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

    return (
        <Box>
            <Grid className={classes.rootHeaderTree}>
                <Grid item xs={12} md={12} lg={12} className={classes.headerGroup}>
                    <Box className={classes?.boxIconValue}>
                        {item?.user_id?.name && (
                            <img className={classes?.avatarStyle} src={getAvatarUrl(user_id)} />
                        )}
                        <div className={classes.divUser}>
                            <Box style={{ display: 'flex' }}>
                                <Tooltip
                                    title={
                                        <Box className={classes?.boxTooltips}>
                                            <Box className={classes?.boxPhone}>
                                                <img
                                                    className={classes?.iconTooltips}
                                                    src={icons?.EmailTooltip}
                                                />
                                                {item?.user_id?.email && (
                                                    <>
                                                        <Typography
                                                            className={classes?.tooltipsTitle}
                                                        >
                                                            {item?.user_id?.email}
                                                        </Typography>
                                                    </>
                                                )}
                                            </Box>
                                        </Box>
                                    }
                                    arrow
                                    placement='top'
                                    TransitionComponent={Zoom}
                                >
                                    <Typography
                                        style={{
                                            fontWeight: 500,
                                            color: isActive ? '#A96E2D' : '',
                                        }}
                                        className={classes?.txtUsername}
                                    >
                                        {item?.user_id?.name || ''}
                                    </Typography>
                                </Tooltip>
                                &nbsp;
                                <Typography style={{ fontWeight: 500 }}>
                                    {' '}
                                    - {item?.assign_department?.name}
                                </Typography>
                            </Box>

                            {item?.user_id &&
                                item?.user_id?.name &&
                                item?.user_id?.position?.name && (
                                    <Box>
                                        <Typography
                                            className={classes?.txtUsername}
                                            style={{
                                                fontWeight: 400,
                                                fontSize: 12,
                                                color: '#7E7E7E',
                                            }}
                                        >
                                            {item?.user_id?.position?.name}
                                        </Typography>
                                    </Box>
                                )}

                            <Box style={{ display: 'flex' }}>
                                <Typography
                                    style={{ fontSize: 12, cursor: 'pointer' }}
                                    onClick={() => changePageSubTask(id, false, name)}
                                >
                                    {name ? `${typeWork} ${name} ` : ''}
                                </Typography>
                                <Box className={classes.roundch}></Box>
                                <Typography className={classes.categoryName}>
                                    {item.category_id?.name || ''}
                                </Typography>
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
                                                    Xem file đính kèm
                                                </Typography>
                                            </Box>
                                        </>
                                    )}
                            </Box>
                            <Box style={{ display: 'flex' }}>
                                <Typography className={classes?.txtClock}>
                                    {t('deadline')}:{' '}
                                    {item?.deadline_date
                                        ? convertDateStringToLocal(item?.deadline_date)
                                        : ''}
                                </Typography>
                                <Box className={classes.roundch}></Box>
                                <Typography className={classes?.txtClock}>
                                    {t('ngay_hoan_thanh')}:{' '}
                                    {item?.date_modified
                                        ? convertDateStringToLocal(item?.date_modified)
                                        : ''}
                                </Typography>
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
                    <Box display={'flex'} flexDirection='column' alignItems={'flex-end'}>
                        <Box>
                            {isCurrentRequest && (
                                <img
                                    src={icons.MarkStar}
                                    style={{
                                        marginRight: '8px',
                                        cursor: 'pointer',
                                        width: '25px',
                                        height: '25px',
                                    }}
                                />
                            )}
                        </Box>
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}
                        >
                            <Box style={{ display: 'flex', alignItems: 'center' }}>
                                <Typography className={classes.TextDropList}>
                                    {t('so_nguoi_theo_doi')}:
                                </Typography>
                                <div className={classes.groupAvatarFollower}>
                                    {item?.follower_ids?.map((i, index) => {
                                        const right = `${10 + index * 10}px`;
                                        return (
                                            <>
                                                {index < 3 && (
                                                    <Tooltip
                                                        title={
                                                            <ShowToolTipInfo
                                                                name={i.name}
                                                                departmentName={
                                                                    i?.main_department?.name
                                                                }
                                                            />
                                                        }
                                                        arrow
                                                        placement='top-start'
                                                        TransitionComponent={Zoom}
                                                    >
                                                        <div
                                                            className={classes.userFollower}
                                                            style={{ zIndex: 2 + index, right }}
                                                        >
                                                            <img
                                                                src={
                                                                    i?.avatar
                                                                        ? i?.avatar
                                                                        : images?.avatarDefault
                                                                }
                                                                width={24}
                                                                height={24}
                                                                className={classes.avatarFollower}
                                                            />
                                                        </div>
                                                    </Tooltip>
                                                )}
                                            </>
                                        );
                                    })}
                                    {item?.follower_ids?.length > 3 && (
                                        <div
                                            className={classes.userFollowerFisrt}
                                            style={{ zIndex: 10, right: 40 }}
                                            onClick={() => showListUser()}
                                        >
                                            <Typography className={classes.textCount}>
                                                +{item?.follower_ids?.length - 3}
                                            </Typography>
                                        </div>
                                    )}
                                </div>
                            </Box>
                            <Typography
                                className={classes?.statusWork}
                                style={{ border: borderStatus }}
                            >
                                {isShowStateComponent ? (
                                    <StateComponent state={state} />
                                ) : (
                                    <img src={icons[state?.code]}></img>
                                )}
                            </Typography>
                            <Tooltip
                                title={'SLA'}
                                arrow
                                placement='top-start'
                                TransitionComponent={Zoom}
                            >
                                <Box className={classes?.styleSLA} style={{ width: 48 }}>
                                    <img className={classes?.iconClock} src={icons?.iconClock} />
                                    <Typography className={classes?.txtClockSLA}>
                                        {item?.bas_limit_time}
                                    </Typography>
                                </Box>
                            </Tooltip>
                        </Box>
                    </Box>
                </Grid>
            </Grid>
            <Divider></Divider>
            <Box className={classes.content}>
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
                                paddingTop: 4,
                            }}
                        >
                            <Box
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                <Typography style={{ fontSize: 12, color: '#F29D41' }}>
                                    {t('y_kien_nguoi_thuc_hien')}
                                </Typography>

                                <Typography style={{ fontSize: 12 }}>
                                    {item?.action_date
                                        ? convertDateStringToLocal(item?.action_date)
                                        : ''}
                                </Typography>
                            </Box>
                            <Box
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                {item?.is_action_reason && (
                                    <Tooltip
                                        title={t('bo_sung_y_kien')}
                                        placement='top'
                                        TransitionComponent={Zoom}
                                        arrow
                                    >
                                        <Box className={classes.boxIconAction}>
                                            <AddIcon
                                                className={classes.iconAction}
                                                onClick={() =>
                                                    handleShowPopupAction('add-reason', item)
                                                }
                                            />
                                        </Box>
                                    </Tooltip>
                                )}

                                <Tooltip
                                    title={t('xem_lich_su')}
                                    placement='top'
                                    TransitionComponent={Zoom}
                                    arrow
                                >
                                    <Box className={classes.boxIconAction}>
                                        <HistoryIcon
                                            className={classes.iconAction}
                                            onClick={() =>
                                                handleShowPopupAction('show-history', item)
                                            }
                                        />
                                    </Box>
                                </Tooltip>
                            </Box>
                        </Box>
                        <div>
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
                        </div>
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
