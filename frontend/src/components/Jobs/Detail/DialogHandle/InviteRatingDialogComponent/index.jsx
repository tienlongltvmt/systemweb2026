import React, { useEffect, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import * as workActions from '@actions/work';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Typography, Box, FormHelperText, CircularProgress } from '@material-ui/core';
import InputSearchComponent from '@helpers/InputSearchComponent';
import * as _ from 'lodash';
import StaffForm from './StaffForm';
import { actionCrudRequest } from '@services/actions/common';
import { commonApi } from '@services/apis/common';
import * as commonActions from '@actions/common';
import { toastFail, toastSuccess } from '@commons/utils';
import TextField from '@newCommon/TextField';
import CommonDialog from '@newCommon/Dialog';

const InviteRatingDialogComponent = (props) => {
    const classes = useStyles();
    const { typeDialog, openDialog, closeDialog, id, setIsLoading, isLoading } = props;
    const dispatch = useDispatch();
    const userInfoAruze = getUserInfoAruze();
    const statusCommon = useSelector((state) => state.common.status);
    const [selectUser, setSelectUser] = useState([]);
    const [userList, setUserList] = useState([]);
    const [listUserDefault, setListDefaultUser] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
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
        method: 'open_rating_invitation',
    };

    const [dataSearch, setDataSearch] = useState(defaultValueSearch);
    const handleInviteRating = () => {
        if (selectUser.length <= 0) {
            return setError('Vui lòng chọn người mời đánh giá');
        }
        setError('');
        const payload = {
            login: userInfoAruze.login,
            id: +id,
            params: {
                reviewer_ids: selectUser.map((i) => parseInt(i.id)),
            },
        };
        closeDialog();
        setIsLoading && setIsLoading(true);
        commonApi({
            data: payload,
            key: 'request.request',
            method: 'create_rating_invitation',
        }
        ).then(response => {
            const { RESULT = '', MESSAGE = '', DATA = {} } = response?.data?.result;
            if (RESULT === 'SUCCESS') {
                toastSuccess(DATA?.message || 'Mời đánh giá thành công');

            } else {
                toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi mời đánh giá');
            }
        }).catch(error => {
            toastFail('Đã có lỗi xảy ra khi mời đánh giá');
            console.error(error, '<<<<<----error');
        }).finally(() => {
            closeDialog(true);
            setIsLoading && setIsLoading(false);
        });
    };
    const ref = useRef();
    // call data // comment duplicate call
    // useEffect(() => {
    //     if (openDialog && typeDialog === 'invite_rating') {
    //         handleCallData(defaultValueSearch);
    //     }
    // }, [openDialog, typeDialog]);

    const handleCallData = (data) => {
        setIsLoading && setIsLoading(true);
        commonApi(data)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { RESULT = '', DATA = {} } = result;
                if (RESULT === 'SUCCESS' && DATA) {
                    setUserList(DATA?.users);
                    // đặt 1 list users làm default
                    if (listUserDefault?.length > 0) return;
                    setListDefaultUser(DATA?.users);
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error?.result?.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy danh sách người đánh giá'
                );
            })
            .finally(() => {
                setIsSearching(false);
                setIsLoading && setIsLoading(false);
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
        const isExist = selectUser?.map(i => Number(i.id)).includes(Number(value));
        let list = await [...selectUser];

        if (isExist) {
            const postion = selectUser.findIndex((i) => +i.id === +value);
            list.splice(postion, 1);
        } else {
            const data = dataShow.find(i => i.id === parseInt(value));
            list.push(data);
        }
        setSelectUser(list);
    };



    const hanldeSearchUser = (value) => {
        setError('');
        const trimmedValue = String(value).trim();
        if (!_.isEmpty(trimmedValue)) {
            setIsSearching(true);
            setDataSearch({
                ...dataSearch,
                data: {
                    ...dataSearch.data,
                    params: {
                        ...dataSearch.data.params,
                        keyword: trimmedValue,
                    },
                },
            });
        }
        if (_.isEmpty(trimmedValue)) {
            setIsSearching(false);
            setDataSearch(defaultValueSearch);
            setUserList([]);
            dispatch(commonActions.actionRestDataSearch());
        }
    };
    const dataShow = userList?.length > 0 ? userList : listUserDefault;

    const showNameUser = (data = []) => {
        const MAX_LENGTH = 4;
        if (data?.length <= 0) return '';
        if (data?.length <= MAX_LENGTH) {
            return data.map(i => i?.name).join(', ');
        }
        if (data?.length > MAX_LENGTH) {
            return `${data.map(i => i?.name).splice(0, 4).join(', ')}, (+${data.length - MAX_LENGTH})`;
        }
    };
    return (
        <CommonDialog
            open={openDialog}
            onClose={closeDialog}
            nameDialog='Mời đánh giá công việc'
            title=''
            maxWidth='sm'
            paddingTitle='24px 24px 16px 24px'
            contentPadding='16px 28px'
            actionsPadding='0 24px 20px 24px'
            primaryButton={{
                text: 'Mời đánh giá',
                variant: 'contained',
                onClick: handleInviteRating,
                width: '180px',
                disabled: selectUser.length <= 0 ? true : false,
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: closeDialog,
                width: '180px',
            }}
            appendDialogContentStyle={classes.cssContentDialog}
        >
            <div className={classes.rootInvite}>

                <Box className={classes.boxMargin}>
                    <TextField
                        label={''}
                        showSearchIcon={true}
                        placeholder="Tên hoặc email nhân viên"
                        onChange={_.debounce(hanldeSearchUser, 1000)}
                        value={dataSearch?.data?.params?.keyword || ''}
                        customWidth={'100%'}
                        height={44}
                        maxLength={255}
                    />
                </Box>
                {/* <Box className={classes.boxUserChoose}>
                    <Typography className={classes.textLeft}>Tới :</Typography>
                    <Typography className={classes.textRight}>
                        {
                            showNameUser(selectUser)
                        }
                    </Typography>
                </Box> */}
                {
                    isLoading ?
                        <Box className={classes.listStaffSearch}>
                            <CircularProgress />
                        </Box>
                        :
                        <>
                            {
                                dataSearch.data.params.keyword !== '' && userList.length <= 0 ?
                                    <Box className={classes.listStaffSearch}>
                                        Không tìm thấy kết quả
                                    </Box>
                                    :
                                    <Box className={classes.listStaff}>
                                        {error && (
                                            <Box style={{ textAlign: 'center' }}>
                                                <FormHelperText className={classes.textErrorForm}>
                                                    {error}
                                                </FormHelperText>
                                            </Box>
                                        )}
                                        {dataShow?.length > 0 &&
                                            dataShow.map((item) => {
                                                return (
                                                    <StaffForm
                                                        {...item}
                                                        handleChooseUser={handleChooseUser}
                                                        selectUser={selectUser.map(i => String(i?.id))}
                                                    />
                                                );
                                            })}
                                    </Box>
                            }
                        </>
                }
            </div>
        </CommonDialog>
        // <DialogActionComponent
        //     typeDialog={typeDialog}
        //     openDialog={openDialog}
        //     closeDialog={closeDialog}
        //     showUpload={false}
        //     handleAction={handleInviteRating}
        //     isNotSubmit={true}
        //     titleButtonRight="Mời đánh giá"
        //     title={'Mời đánh giá công việc'}
        //     ref={ref}
        //     btnLeft={false}
        //     defaultWidthHeight={defaultWidthHeight}
        // >

        // </DialogActionComponent>
    );
};

export default InviteRatingDialogComponent;

const defaultWidthHeight = {
    width: 640,
};
