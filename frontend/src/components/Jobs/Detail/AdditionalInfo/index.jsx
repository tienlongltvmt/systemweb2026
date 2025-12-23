import { Box, Grid, Typography } from '@material-ui/core';
  import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import useStyles from './styles';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import CommonDialog from '@newCommon/Dialog';
import TextField from '@newCommon/TextField';
import { INPUT_TYPE } from '@newCommon/TextField/constants';
import { commonApi } from '@services/apis/common';
import { showIconImpact, toastFail, toastSuccess } from '@commons/utils';
import { convertDateStringToLocal } from '@constants/shared';

const AdditionalInfo = (props) => {
    const { dataSource, setDataSource, handleUpdateProgress, requestProgress } = props;
    const classes = useStyles();
    const { id } = useParams();
    const { t } = useTranslation();
    const [openDialog, setOpenDialog] = useState(false);
    const [isCreator, setIsCreator] = useState(false);
    const [newPassword, setNewPassword] = useState({
        value: '',
        error: ''
    });
    const [confirmPassword, setConfirmPassword] = useState({
        value: '',
        error: ''
    });
    const objImpact = showIconImpact(dataSource?.default_impact?.find((item) => item?.active)?.code);

    const getProgressColor = (progress) => {
        if (progress <= 10) return '#EE0000';
        if (progress <= 20) return '#F52901';
        if (progress <= 30) return '#F04301';
        if (progress <= 40) return '#EB5C00';
        if (progress <= 50) return '#B75E26';
        if (progress <= 60) return '#785E55';
        if (progress <= 70) return '#425F7E';
        if (progress <= 80) return '#065FAA';
        if (progress <= 90) return '#007E95';
        return '#00CD66';
    };

    const progressColor = getProgressColor(requestProgress || 0);
    const circumference = 2 * Math.PI * 28;
    const strokeDashoffset = circumference - (circumference * (requestProgress || 0)) / 100;

    useEffect(() => {
        const payload = {
            data: {
                id: id,
            },
            key: 'request.request',
            method: 'check_request_creator',
        };
        commonApi(payload)
            .then((res) => {
                const { DATA = false, RESULT = '', STATUS_CODE = '' } = res?.data?.result || {};
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setIsCreator(Boolean(DATA));
                } else {
                    setIsCreator(false);
                }
            })
            .catch(() => setIsCreator(false));
    }, [id]);

    const changePassword = () => {
        const payload = {
            data: {
                id: id,
                params: {
                    new_password: newPassword.value.trim()
                }
            },
            key: 'request.request',
            method: 'reset_request_password',
        };
        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { MESSAGE } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    toastSuccess(MESSAGE ? MESSAGE : 'Cập nhật mật khẩu thành công');
                    setOpenDialog(false);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Cập nhật mật khẩu thất bại');
                }
            })
            .catch((err) => {
                toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : 'Cập nhật mật khẩu thất bại');
            });
    };

    const handleChangePassword = () => {
        const tempNewPassword = newPassword.value.trim();
        const tempConfirmPassword = confirmPassword.value.trim();
        if (tempNewPassword == '' || tempConfirmPassword == '') {
            if (tempNewPassword == '') {
                setNewPassword({ ...newPassword, error: 'Mật khẩu mới không được để trống' });
            }
            if (tempConfirmPassword == '') {
                setConfirmPassword({ ...confirmPassword, error: 'Mật khẩu mới không được để trống' });
            }
            return;
        }
        if (tempNewPassword == tempConfirmPassword) {
            changePassword();
        } else {
            setNewPassword({ ...newPassword, error: 'Mật khẩu mới không khớp' });
            setConfirmPassword({ ...confirmPassword, error: 'Mật khẩu mới không khớp' });
        }
    };
    const onCloseDialog = () => {
        setOpenDialog(false);
    };
    return (
        <>
            <Box className={classes.root}>
                {/* Tiến độ công việc */}
                <Box className={classes.progressContainer}>
                    <Box className={classes.progressContent}>
                        <Box className={classes.progressInfo}>
                            <Typography className={classes.progressTitle}>Tiến độ công việc</Typography>
                            <Typography className={classes.progressLastUpdate}>Lần cập nhật cuối: 20:30 - 21/12/2025</Typography>
                        </Box>
                        <Box onClick={handleUpdateProgress} className={classes.progressButton}>
                            <Typography className={classes.progressButtonText}>Cập nhật tiến độ</Typography>
                        </Box>
                    </Box>
                    <Box className={classes.progressCircle}>
                        <svg width="60" height="60" style={{ position: 'absolute' }}>
                            <circle cx="30" cy="30" r="28" fill="none" stroke="#B3CFE7" strokeWidth="2.5" />
                            <circle cx="30" cy="30" r="28" fill="none" stroke={progressColor} strokeWidth="3.75" 
                                strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} 
                                transform="rotate(-90 30 30)" strokeLinecap="round" />
                        </svg>
                        <Typography className={classes.progressPercentage}>{requestProgress || 0}%</Typography>
                    </Box>
                </Box>

                <p className={classes.titleContainer}>Thông tin bổ sung</p>
                <Box className={classes.boxContainer} style={{
                  gap: 0
                }}>
                    <Typography className={classes.titleItem}>
                        Phân loại thông tin
                    </Typography>
                    <Typography classNames={classes.valueItem} style={{fontSize: 16}}>
                      <img src={icons[objImpact?.icon]}></img>
                    </Typography>
                </Box>
                {
                    dataSource?.default_impact?.[2].active && (
                        <Box className={classes.boxContainer}>
                            <Typography classNames={classes.valueItem}>
                                <p>Mật khẩu mở file</p>
                            </Typography>
                            <Typography className={classes.titleItem} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                <p>********</p>
                                {isCreator && (
                                    <Button onClick={() => setOpenDialog(true)} size='small' variant='outline'>Đổi mật khẩu</Button>
                                )}
                            </Typography>
                        </Box>
                    )
                }
                <hr className={classes.divider} />
                {
                  dataSource?.display_type !== 'cms' && 
                  dataSource?.type_undefined && (
                    <>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('don_vi_phe_duyet')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {`[${dataSource?.assign_department_id?.code}]-${dataSource?.assign_department_id?.name}` ||
                                        false}
                                </p>
                            </Box>
                        </Grid>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('nguoi_phe_duyet')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {dataSource?.user_id?.name || false}
                                </p>
                            </Box>
                        </Grid>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('deadline_yeu_cau')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {dataSource?.deadline_date
                                        ? convertDateStringToLocal(dataSource?.deadline_date)
                                        : ''}
                                </p>
                            </Box>
                        </Grid>
                    </>
                )}

                {dataSource?.milestone_id?.name && (
                    <Grid item md={12} xs={12}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('cot_moc')}:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.milestone_id?.name || false}
                            </p>
                        </Box>
                    </Grid>
                )}
                {dataSource?.project_id?.name && dataSource?.user_id?.name && (
                    <>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('nguoi_thuc_hien')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {dataSource?.user_id?.name || false}
                                </p>
                            </Box>
                        </Grid>
                    </>
                )}
                {dataSource?.attribute_value_ids &&
                    dataSource?.attribute_value_ids.map((item, index) => {
                        return (
                            <Grid item md={12} xs={12}>
                                <Box className={classes.containerItem}>
                                    <Typography className={classes.titleItem}>
                                        {item?.attribute?.name || item?.name}:
                                    </Typography>
                                    <p className={classes.valueItem}>
                                        {item?.code && item?.name
                                            ? `[${item?.code}] - ${item.name}`
                                            : item.name}
                                    </p>
                                </Box>
                            </Grid>
                        );
                    })}
                {dataSource &&
                    dataSource.related_fund_id &&
                    dataSource?.related_fund_id.id !== 0 && (
                        <Grid item md={12} xs={12} className={classes.GridFiled}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('ho_so_ngan_sach_lien_quan')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {dataSource?.related_fund_id?.name}
                                </p>
                            </Box>
                        </Grid>
                    )}
                {dataSource?.process_date && (
                    <Grid item md={12} xs={12} className={classes.GridFiled}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                {t('ngay_hoan_thanh')}:
                            </Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.process_date
                                    ? convertDateStringToLocal(dataSource?.process_date)
                                    : ''}
                            </p>
                        </Box>
                    </Grid>
                )}

                {dataSource?.po_code && (
                    <Grid item md={12} xs={12}>
                        <Box style={{ display: 'flex' }}>
                            <Typography className={classes.titleItem}>
                                {t('Mã PO')}:
                            </Typography>
                            <p classNames={classes.valueItem}>
                                {dataSource?.po_code}
                            </p>
                        </Box>
                    </Grid>
                )}
            </Box>
            <CommonDialog
                open={openDialog}
                onClose={onCloseDialog}
                maxWidth='sm'
                title={''}
                primaryButton={{
                    text: 'Đổi',
                    variant: 'fill',
                    onClick: handleChangePassword,
                    disabled: false,
                    width: 160
                }}
                secondaryButton={{
                    text: t('huy'),
                    variant: 'outline',
                    onClick: onCloseDialog,
                    disabled: false,
                    width: 160
                }}
                contentPadding='0px 24px 10px 24px'
                showCloseButton={false}
            >
                <div className={classes.changePassword}>
                    <img src={icons.iconChangePassword} width={104} height={104} />
                    <p className='titleChangePassword'>Đổi mật khẩu</p>
                    <p className='subTitleChangePassword'>Đổi mật khẩu mở task</p>
                    <TextField
                        type={INPUT_TYPE.PASSWORD}
                        showClear={false}
                        label={''}
                        placeholder="Mật khẩu mới"
                        onChange={(val) => {
                            setNewPassword({ ...newPassword, value: val });
                        }}
                        value={newPassword.value || ''}
                        customWidth={'100%'}
                        height={44}
                        iconLeft={icons.key}
                        iconRight={icons.eyeClosed}
                        error={newPassword.error}
                    />
                    <TextField
                        type={INPUT_TYPE.PASSWORD}
                        showClear={false}
                        label={''}
                        placeholder="Nhập lại mật khẩu mới"
                        onChange={(val) => {
                            setConfirmPassword({ ...confirmPassword, value: val });
                        }}
                        value={confirmPassword.value || ''}
                        customWidth={'100%'}
                        height={44}
                        iconLeft={icons.key}
                        iconRight={icons.eyeClosed}
                        error={confirmPassword.error}
                    />
                </div>

            </CommonDialog>
        </>
    );
};
export default AdditionalInfo;
