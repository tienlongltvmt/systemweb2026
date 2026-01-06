import React, { useEffect, useMemo, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import * as workActions from '@actions/work';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Typography, Box, FormHelperText } from '@material-ui/core';
import InputSearchComponent from '@helpers/InputSearchComponent';
import * as _ from 'lodash';
import StaffForm from './StaffForm';
import { actionCrudRequest } from '@services/actions/common';
import { commonApi } from '@services/apis/common';
import * as commonActions from '@actions/common';
import { toastFail, toastSuccess } from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import TextareaAutosizeCustom from '@commons/TextFieldArea';
import { useTranslation } from 'react-i18next';
import CommonDialog from '@newCommon/Dialog';
import TextField from '@newCommon/TextField';

const AddFollowerDialog = (props) => {
    const { t } = useTranslation();
    const classes = useStyles();
    const { typeDialog, openDialog, closeDialog, id, dataSource, setReload, control } = props;
    const dispatch = useDispatch();
    const userInfoAruze = getUserInfoAruze();
    const ref = useRef();
    const boxRef = useRef();
    const [selectUser, setSelectUser] = useState([]);
    const [note, setNote] = useState('');
    const [userList, setUserList] = useState([]);
    const [listUserDefault, setListDefaultUser] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [totalRecord, setTotalRecord] = useState();
    const [page, setPage] = useState(1);
    const [error, setError] = useState();
    // default params search
    const defaultValueSearch = {
        data: {
            login: userInfoAruze.login,
            id: +id,
            params: {
                limit: 20,
                page: 1,
            },
        },
        key: 'request.request',
        method: 'get_user_for_following_request',
    };

    const [dataSearch, setDataSearch] = useState();
    const handleAddFollower = () => {
        if (selectUser.length <= 0) {
            return setError(t('vui_long_chon_nguoi_theo_doi'));
        }
        setError('');
        const payload = {
            login: userInfoAruze.login,
            id: +id,
            params: {
                user_ids: selectUser.map((i) => parseInt(i.id)),
                note: note,
            },
        };
        setIsLoading && setIsLoading(true);
        commonApi({
            data: payload,
            key: 'request.request',
            method: 'action_add_followers',
        })
            .then((response) => {
                const { RESULT = '', MESSAGE = '', DATA = {} } = response?.data?.result;
                if (RESULT === 'SUCCESS') {
                    toastSuccess(DATA?.message || t('them_nguoi_theo_doi_thanh_cong'));
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_them_nguoi_theo_doi'));
                }
            })
            .catch((error) => {
                toastFail(t('da_co_loi_xay_ra_khi_them_nguoi_theo_doi'));
                console.error(error, '<<<<<----error');
            })
            .finally(() => {
                setReload(true);
                setIsLoading && setIsLoading(false);
                closeDialog();
                closeDialog(true);
            });
    };
    // call data // comment duplicate call
    // useEffect(() => {
    //     if (openDialog && typeDialog === 'invite_rating') {
    //         handleCallData(defaultValueSearch);
    //     }
    // }, [openDialog, typeDialog]);

    const handleCallData = (data) => {
        commonApi(data)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { RESULT = '', DATA = {} } = result;
                if (RESULT === 'SUCCESS' && DATA) {
                    setUserList((old) => {
                        if (dataSearch.data.params.page > 1) {
                            return _.uniqBy([...old, ...DATA?.records], 'id');
                        }
                        return DATA?.records;
                    });
                    setTotalRecord(DATA?.total_records);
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
                setIsSearching(false);
                setIsLoading(false);
            });
    };

    useEffect(() => {
        if (dataSearch) {
            const timeOutId = setTimeout(() => {
                handleCallData(dataSearch);
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearch]);
    const handleChooseUser = async (value) => {
        setError('');
        const isExist = selectUser?.map((i) => Number(i.id)).includes(Number(value));
        let list = await [...selectUser];

        if (isExist) {
            const postion = selectUser.findIndex((i) => +i.id === +value);
            list.splice(postion, 1);
        } else {
            const data = dataShow.find((i) => i.id === parseInt(value));
            list.push(data);
        }
        setSelectUser(list);
    };

    const hanldeSearchUser = (value) => {
        setError('');
        if (!_.isEmpty(String(value))) {
            setIsSearching(true);
            setDataSearch({
                ...defaultValueSearch,
                data: {
                    ...defaultValueSearch.data,
                    params: {
                        ...defaultValueSearch.data.params,
                        keyword: value,
                        page: 1,
                    },
                },
            });
        }
        if (_.isEmpty(String(value))) {
            setIsSearching(false);
            setDataSearch(null);
            setUserList([]);
            dispatch(commonActions.actionRestDataSearch());
        }
    };
    const dataShow = userList?.length > 0 ? userList : listUserDefault;
    const showNameUser = (data = []) => {
        const MAX_LENGTH = 4;
        if (data?.length <= 0) return '';
        if (data?.length <= MAX_LENGTH) {
            return data.map((i) => i?.name).join(', ');
        }
        if (data?.length > MAX_LENGTH) {
            return `${data
                .map((i) => i?.name)
                .splice(0, 4)
                .join(', ')}, (+${data.length - MAX_LENGTH})`;
        }
    };

    const handleScroll = (event) => {
        const MAX_HEIGHT = 400;
        const scrollHeight = parseInt(event.target.scrollHeight);
        const heightScrollRef = boxRef.current.scrollTop + MAX_HEIGHT;

        if (scrollHeight === heightScrollRef && !isLoading && dataShow?.length !== totalRecord) {
            setIsLoading(true);
            if (dataSearch) {
                const newDataSearch = { ...dataSearch };
                newDataSearch.data.params.page = newDataSearch.data.params.page + 1;
                return setDataSearch(newDataSearch);
            }
            setPage((page) => page + 1);
        }
    };

    useEffect(() => {
        if (page) {
            handleCallDataDefault(page);
        }
    }, [page]);

    const handleCallDataDefault = (page) => {
        setIsLoading(true);
        const payload = {
            data: {
                login: userInfoAruze.login,
                id: +id,
                params: {
                    limit: 20,
                    page,
                },
            },
            key: 'request.request',
            method: 'get_user_for_following_request',
        };
        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { RESULT = '', DATA = {}, MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && DATA) {
                    setListDefaultUser((old) => {
                        return _.uniqBy([...old, ...DATA?.records], 'id');
                    });
                    setTotalRecord(DATA?.total_records);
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
    return (
        <CommonDialog
            //     typeDialog={typeDialog}
            open={openDialog}
            onClose={closeDialog}
            //     showUpload={false}
            // handleAction={handleAddFollower}
            //     isNotSubmit={true}
            //     titleButtonLeft={t('huy_bo')}
            //     titleButtonRight={t('them_theo_doi')}
            nameDialog={'Thêm người theo dõi mới'}
            title={''}
            //     ref={ref}
            //     btnLeft={true}
            //     defaultWidthHeight={defaultWidthHeight}
            //     isNotScroll={true}
            //     showIconClose={false}
            paddingTitle={'40px 36px 30px 36px'}
            contentPadding={'0px'}
            primaryButton={{
                width: '180px',
                text: 'Thêm mới',
                variant: 'fill',
                size: 'large',
                onClick: handleAddFollower,
                disabled: false
            }}
            secondaryButton={{
                width: '180px',
                text: 'Đóng',
                variant: 'outline',
                size: 'large',
                onClick: closeDialog,
                disabled: false
            }}
            maxWidth={'md'}
        >
            <div className={classes.rootInvite}>
                <Box className={classes.boxMargin}>
                    {/* <InputSearchComponent
                        widthCustom={'100%'}
                        placeholder={t('nhap_noi_dung_tim_kiem')}
                        onChangeSearch={_.debounce(hanldeSearchUser, 100)}
                        handleSearch={(name, data) => {
                            setDataSearch({
                                ...defaultValueSearch,
                                data: {
                                    ...defaultValueSearch.data,
                                    params: {
                                        ...defaultValueSearch.data.params,
                                        keyword: data,
                                        page: 1,
                                    },
                                },
                            });
                        }}
                    /> */}
                    <TextField
                        label={''}
                        showSearchIcon={true}
                        placeholder={t('nhap_noi_dung_tim_kiem')}
                        onChange={_.debounce(hanldeSearchUser, 100)}
                        value={dataSearch?.data?.params?.keyword || ''}
                        customWidth={'100%'}
                        height={40}
                    />
                </Box>
                {/* <Box className={classes.boxUserChoose}>
                    <Typography className={classes.textLeft}>{t('toi')} :</Typography>
                    <Typography className={classes.textRight}>
                        {showNameUser(selectUser)}
                    </Typography>
                </Box> */}
                {dataSearch && dataSearch?.data?.params?.keyword !== '' && userList?.length <= 0 ? (
                    isSearching ?
                        <div className={classes.loadMore} style={{
                            margin: '24px 0'
                        }}>
                            <CircularProgress />
                        </div>
                        :
                        <Box className={classes.listStaffSearch}>{t('khong_tim_thay_ket_qua')}</Box>
                ) : (
                    <Box className={classes.listStaff} onScroll={handleScroll} ref={boxRef}>
                        {error && (
                            <Box style={{ textAlign: 'center' }}>
                                <FormHelperText className={classes.textErrorForm}>
                                    {error}
                                </FormHelperText>
                            </Box>
                        )}
                        {dataShow?.length > 0 && (
                            <Box style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 16
                            }}>
                                {dataShow.filter((item) => item.available).map((item) => {
                                    return (
                                        <StaffForm
                                            {...item}
                                            handleChooseUser={handleChooseUser}
                                            selectUser={selectUser.map((i) => String(i?.id))}
                                            onScroll={handleScroll}
                                        />
                                    );
                                })}
                            </Box>
                        )}
                        {isLoading && (
                            <div className={classes.loadMore}>
                                <CircularProgress />
                            </div>
                        )}
                    </Box>
                )}
                {/* <TextareaAutosizeCustom
                    name="type_work"
                    error=""
                    control={control}
                    title={t('ghi_chu')}
                    placeholder={t('ghi_chu')}
                    value={note}
                    setValue={setNote}
                    rows={3}
                    isCountLength
                    maxLength={256}
                /> */}
            </div>
        </CommonDialog>
        // <DialogActionComponent
        //     typeDialog={typeDialog}
        //     openDialog={openDialog}
        //     closeDialog={closeDialog}
        //     showUpload={false}
        //     handleAction={handleAddFollower}
        //     isNotSubmit={true}
        //     titleButtonLeft={t('huy_bo')}
        //     titleButtonRight={t('them_theo_doi')}
        //     title={t('them_nguoi_theo_doi')}
        //     ref={ref}
        //     btnLeft={true}
        //     defaultWidthHeight={defaultWidthHeight}
        //     isNotScroll={true}
        //     showIconClose={false}
        // >
        // </DialogActionComponent>
    );
};

export default AddFollowerDialog;

const defaultWidthHeight = {
    width: 640,
};
