import React, { useEffect, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Typography, Box, FormHelperText } from '@material-ui/core';
import InputSearchComponent from '@helpers/InputSearchComponent';
import * as _ from 'lodash';
import StaffForm from './StaffForm';
import { commonApi } from '@services/apis/common';
import * as commonActions from '@actions/common';
import { toastFail } from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import TextField from '@newCommon/TextField';
const AddTagDialog = (props) => {
    const classes = useStyles();
    const { typeDialog, openDialog, closeDialog, setSelectUserShow, selectUserShow, id } = props;
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const userInfoAruze = getUserInfoAruze();
    const ref = useRef();
    const boxRef = useRef();
    const [selectUser, setSelectUser] = useState(selectUserShow);
    const [userList, setUserList] = useState([]);
    const [listUserDefault, setListDefaultUser] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [totalRecord, setTotalRecord] = useState();
    const [page, setPage] = useState(1);
    const [error, setError] = useState();
    // default params search
    const defaultValueSearch = {
        data: {
            login: userInfoAruze.login,
            params: {
                request_id: +id,
                limit: 20,
                page: 1,
            },
        },
        key: 'request.request',
        method: 'get_list_users_hashtag',
    };

    const [dataSearch, setDataSearch] = useState();
    const handleAddTag = () => {
        if (selectUser.length <= 0) {
            return setError(t('vui_long_chon_nguoi_bo_gan_the'));
        }
        setError('');
        setSelectUserShow(selectUser);
        closeDialog();
    };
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
                        : t('da_co_loi_xay_ra_khi_lay_danh_sach_nguoi_gan_the')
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
                        page: 1,
                        filter_condition: {
                            keyword: value,
                        },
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
        const MAX_HEIGHT = 300;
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
                params: {
                    request_id: +id,
                    limit: 20,
                    page,
                    filter_condition: {},
                },
            },
            key: 'request.request',
            method: 'get_list_users_hashtag',
        };
        commonApi(payload)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    setListDefaultUser((old) => {
                        return _.uniqBy([...old, ...res?.data?.result?.DATA?.records], 'id');
                    });
                    setTotalRecord(res?.data?.result?.DATA?.total_records);
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error?.result?.MESSAGE
                        : t('da_co_loi_xay_ra_khi_lay_danh_sach_nguoi_gan_the')
                );
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleAddTag}
            isNotSubmit={true}
            titleButtonLeft={'Đóng'}
            titleButtonRight={t('luu')}
            title={t('gan_the')}
            ref={ref}
            btnLeft={true}
            defaultWidthHeight={defaultWidthHeight}
            isNotScroll={true}
        >
            <div className={classes.rootInvite}>
                <Box className={classes.boxMargin}>
                <TextField
                        label={''}
                        showSearchIcon={true}
                        placeholder={'Nhập tên người theo dõi'}
                        onChange={_.debounce(hanldeSearchUser, 100)}
                        value={dataSearch?.data?.params?.keyword || ''}
                        customWidth={'100%'}
                        height={40}
                    />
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
                </Box>
                <Box className={classes.boxUserChoose}>
                    <Typography className={classes.textLeft}>{t('toi')} :</Typography>
                    <Typography className={classes.textRight}>
                        {showNameUser(selectUser)}
                    </Typography>
                </Box>
                {dataSearch && dataSearch?.data?.params?.keyword !== '' && userList?.length <= 0 ? (
                    isSearching ? (
                        <Box className={classes.listStaffSearch} style={{ textAlign: 'center' }}>
                            <CircularProgress size={30} />
                        </Box>
                    ) : (
                        <Box className={classes.listStaffSearch}>{t('khong_tim_thay_ket_qua')}</Box>
                    )
                ) : (
                    !dataSearch && isLoading && (listUserDefault?.length <= 0 && userList?.length <= 0) ? (
                        <Box className={classes.listStaffSearch} style={{ textAlign: 'center' }}>
                            <CircularProgress size={30} />
                        </Box>
                    ) : (
                    <Box className={classes.listStaff} onScroll={handleScroll} ref={boxRef}>
                        {error && (
                            <Box style={{ textAlign: 'center' }}>
                                <FormHelperText className={classes.textErrorForm}>
                                    {error}
                                </FormHelperText>
                            </Box>
                        )}
                        {dataShow?.length > 0 ? (
                            <Box paddingRight={1}>
                                {dataShow.map((item) => {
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
                        ) : <Box className={classes.listStaffSearch}>{t('khong_tim_thay_ket_qua')}</Box>}
                        {isLoading && (
                            <div className={classes.loadMore}>
                                <CircularProgress />
                            </div>
                        )}
                    </Box>
                    )
                )}
            </div>
        </DialogActionComponent>
    );
};

export default AddTagDialog;

const defaultWidthHeight = {
    width: 640,
};
