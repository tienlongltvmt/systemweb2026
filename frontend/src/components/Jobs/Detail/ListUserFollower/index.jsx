import React, { useEffect, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import { getUserInfoAruze } from '@commons/storage';
import { Box, FormHelperText } from '@material-ui/core';
import * as _ from 'lodash';
import StaffForm from './StaffForm';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import { useTranslation } from 'react-i18next';
import { colors } from '@constants/colors';
import Button from '@newCommon/Button';

const ListUserFollower = (props) => {
    const classes = useStyles();
    const { t } = useTranslation();
    const { typeDialog, openDialog, closeDialog, id, setReload, setTypeDialog, dataSource } = props;
    const userInfoAruze = getUserInfoAruze();
    const [selectUser, setSelectUser] = useState([]);
    const [userList, setUserList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState();
    const isCreatedByCurrentUser = dataSource?.create_uid?.id === userInfoAruze?.uid;
    // default params search
    const defaultValueSearch = {
        data: {
            login: userInfoAruze.login,
            id: +id,
            params: {
                limit: 200,
                page: 1,
            },
        },
        key: 'request.request',
        method: 'list_follower_request',
    };

    const [dataSearch, setDataSearch] = useState(defaultValueSearch);
    const dataShow = userList?.length > 0 ? userList : [];
    const isHasAccess = isCreatedByCurrentUser && dataShow.some((i) => i.access);

    const handleAddFollower = () => {
        if (!isHasAccess) {
            return;
        }
        if (selectUser.length <= 0) {
            return setError(t('vui_long_chon_nguoi_bo_theo_doi'));
        }
        setError('');
        const payload = {
            login: userInfoAruze.login,
            id: +id,
            params: {
                user_ids: selectUser.map((i) => parseInt(i.id)),
            },
        };
        setIsLoading(true);
        commonApi({ data: payload, key: 'request.request', method: 'action_remove_followers' })
            .then((response) => {
                const { RESULT = '', MESSAGE = '', DATA = {} } = response?.data?.result;
                if (RESULT === 'SUCCESS') {
                    toastSuccess(DATA?.message || t('bo_theo_doi_thanh_cong'));
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_bo_theo_doi'));
                }
            })
            .catch((error) => {
                toastFail(t('da_co_loi_xay_ra_khi_bo_theo_doi'));
                console.error(error, '<<<<<----error');
            })
            .finally(() => {
                setReload(true);
                setIsLoading(false);
                closeDialog(true);
            });
    };
    const ref = useRef();

    const handleCallData = (data) => {
        setIsLoading(true);
        commonApi(data)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { RESULT = '', DATA = {}, MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && DATA) {
                    setUserList(DATA?.records);
                } else {
                    toastFail(
                        MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_danh_sach_nhan_vien')
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error?.result?.MESSAGE
                        : t('da_co_loi_xay_ra_khi_lay_danh_sach_nhan_vien')
                );
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    useEffect(() => {
        if (dataSearch) {
            handleCallData(dataSearch);
        }
    }, [dataSearch]);
    const handleChooseUser = async (value) => {
        setError('');
        const isExist = selectUser?.map((i) => Number(i?.id)).includes(Number(value));
        let list = await [...selectUser];

        if (isExist) {
            const postion = selectUser.findIndex((i) => +i?.id === +value);
            list.splice(postion, 1);
        } else {
            const data = dataShow.find((i) => i?.id === parseInt(value));
            list.push(data);
        }
        setSelectUser(list);
    };

    const handleUnfollowAll = () => {
        setSelectUser(dataShow.filter((i) => i.access));
    };
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleAddFollower}
            isNotSubmit={true}
            titleButtonLeft={'Đóng'}
            titleButtonRight={t('luu')}
            title={`${t('danh_sach_nguoi_theo_doi')} (${dataShow?.length})`}
            ref={ref}
            btnLeft={true}
            defaultWidthHeight={defaultWidthHeight}
            showIconClose={false}
            headRight={
                isHasAccess && (
                    <p
                        className={classes.btnUnfollowAll}
                        style={{
                            fontWeight: '400',
                            fontSize: '16px',
                            lineHeight: '150%',
                            color: colors.brandSecondC1000,
                            cursor: 'pointer'
                        }}
                        onClick={handleUnfollowAll}
                    >
                        {t('bo_theo_doi_tat_ca')}
                    </p>
                )
            }
        >
            <div className={classes.rootInvite}>
                {isLoading ? (
                    <div className={classes.loadMore}>
                        <CircularProgress />
                    </div>
                ) : (
                    <Box className={classes.listStaff}>
                      <Button variant='outline' width={'100%'} onClick={() => setTypeDialog('add-follower')}>
                        + Thêm người
                      </Button>
                        {error && (
                            <Box style={{ textAlign: 'center' }}>
                                <FormHelperText className={classes.textErrorForm}>
                                    {error}
                                </FormHelperText>
                            </Box>
                        )}
                        {dataShow?.length > 0 &&
                            dataShow.map((item) => {
                              console.log(item, 'item')
                                return (
                                    <StaffForm
                                        {...item}
                                        access={
                                            (isCreatedByCurrentUser && item?.access) ||
                                            item?.id == userInfoAruze?.uid
                                        }
                                        handleChooseUser={handleChooseUser}
                                        selectUser={selectUser.map((i) => String(i?.id))}
                                    />
                                );
                            })}
                    </Box>
                )}
            </div>
        </DialogActionComponent>
    );
};

export default ListUserFollower;

const defaultWidthHeight = {
    width: 640,
};
