import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import validate from './validate';
import { LoadingHelper, PageComponent, TextFieldDefault } from '@helpers/index';
import { useForm } from 'react-hook-form';
import Additional from './Additional';
import ProfileInfomation from './ProfileInfomation';
import ListInfo from './ListInfo';
import { yupResolver } from '@hookform/resolvers/yup';
import {
    Box,
    Button,
    Checkbox,
    Divider,
    FormControlLabel,
    Typography,
} from '@material-ui/core';
import useStyles from './styles';
import Submit from './Submit';
import GroupButton from '@helpers/GroupButton';
import { useHistory, useLocation, useParams } from 'react-router';
import iconChecked from '@assets/icon/iconChecked.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import * as searchActions from '@actions/search';
import { getTemplate, getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import * as uploadFileAction from '@actions/uploadFile';
import { setTemplate } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getModelName } from '@constants/shared';
import * as workActions from '@actions/work';
import DiaLogHandle from './DialogHandle';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import { renderButtonApproved, showStatusWork } from '@commons/utils';
import { colors } from '@constants/colors';
import { BoxHeader } from '@helpers/index';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import { renderButton } from '@commons/utils';
import ResultDoneComponent from './ResultDoneComponent';
import DialogActionComponent from '@helpers/DialogActionComponent';
import WorkRepeat from '../CreateNewWork/workRepeat';
import FooterRequest from '@components/Jobs/FooterRequest';
function NewCreateProFile(props) {
    const {
        typePage,
        onClickSave,
        handleCancelSchedule,
        handleChangeFilterProfile,
        dataCreateProfile,
        isLoading,
        setIsLoading,
        fileUpload,
        visibleDialog,
        typeDialog,
        closeDialog,
        handleActionsWork,
        onClickSaveRefuse,
        onClickSaveReAssignment,
        onSearchUser,
        deliverableItem,
        onClickUpdateWork,
        handleChangeFileUpdateWork,
        onClickWorkRate,
        submitChangeSLA,
        InfoSLA,
        handleValidationWork,
        handleRefuseDoneWork,
        handleRejectWork,
        setDepartment,
        department,
        convertDepartmentList,
        isVisibleDone,
        closeDoneDialog,
        handleCompleteWork,
        handleDoneWork,
        handleCloneWork,
        handleCancelWork,
        handleReceiveWork,
        handleActionsWorkAprroved,
        handleCancelWorkAprroved,
        handleRefreshData,
        dataComment,
        isReload,
        handleDataComment,
        handleDownloadFile,
        handleChangefileRejections,
        onClickUploadComment,
        handleCheckFileMax,
        handleCheckTypeSupported,
        handleShowChat,
        onClickSearchStaff,
        createGroupChat,
        dataItem,
        getWorkDetail,
        setFileUpload,
        errorElementId,
        setErrorElementId,
        currentId,
    } = props;
    const classes = useStyles();
    const userLogged = getUserInfoAruze()?.uid;
    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        register,
        reset,
        methods,
        getValues,
        setValue,
        clearErrors,
        setError,
        resetField,
    } = useForm({
        resolver: yupResolver(validate),
    });


    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const location = useLocation();
    const { state } = location;
    const { id } = useParams();
    const { ButtonOutLine, ButtonAccept, ButtonReject } = GroupButton;
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const statusWork = useSelector((state) => state.work.status);
    const errorWork = useSelector((state) => state.work.errors);
    const loadingWork = statusWork.isLoading;
    const [listActions, setListActions] = useState([]);
    const isReloadWork = useSelector((state) => state?.work?.status?.isReload);
    const dataDetailV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
    const dataCreateWork = useSelector((state) => state.work.dataCreateWork);
    const detailWork = useSelector((state) => state?.work?.dataWorkDetailContent);
    const processWork = useSelector((state) => state?.work?.dataWorkDetail);
    const statusUploadFile = useSelector((state) => state?.uploadFile?.status);
    const [isDisabled, setIsDisabled] = useState(false);
    const [type, setType] = useState('')
    const dataDetailApprovedInfo = useSelector(
        (state) => state?.work?.dataDetailApprovedInfo
    );
    const userInfoAruze = getUserInfoAruze();
    const isCalling = useSelector((state) => state?.work?.status?.isCalling);
    const dispatch = useDispatch();
    const statusSearch = useSelector((state) => state.search.status);
    const workStatus = useSelector((state) => state.work.status);
    const [isSearching, setIsSearching] = React.useState(false);
    const [paramsSearchListFundCode, setParamsSearchListFundCode] =
        React.useState({
            login: userInfoAruze?.login,
            page: 1,
            limit: 100,
            filter_condition: {},
        });
    const [paramsSearchListFundReason, setParamsSearchListFundReason] =
        React.useState({
            login: userInfoAruze?.login,
            page: 1,
            limit: 100,
            filter_condition: {},
        });

    let paramsSearchDefault = {
        login: userInfoAruze?.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: 'cms',
    };

    const handleSearchListFundCode = (val) => {
        dispatch(workActions.actionSearchListFundCode({ ...paramsSearchListFundCode, filter_condition: { key_word: val } }));
    }
    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
    // if (paramsSearchListFundCode) {
    //   const timeOutId = setTimeout(() => {
    //     dispatch(
    //       workActions.actionSearchListFundCode(paramsSearchListFundCode)
    //     );
    //   }, 700);
    //   return () => clearTimeout(timeOutId);
    // }
    // }, [paramsSearchListFundCode]);
    React.useEffect(() => {
        if (paramsSearchListFundReason && getValues().is_fund) {
            const timeOutId = setTimeout(() => {
                dispatch(
                    workActions.actionSearchingListFundSeason(paramsSearchListFundReason)
                );
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramsSearchListFundReason, getValues().is_fund]);

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);
    const onChangeSearch = useCallback(
        (params) => {
            const selected = getValues(params.fieldName);
            if (
                !_.isEmpty(String(params.inputValue)) &&
                !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
            ) {
                setIsSearching(true);
                let filterSearch = {
                    ...paramsSearch,
                    modelName: getModelName(params.fieldName),
                    key_word: _.trim(params?.inputValue),
                };
                setParamsSearch({ ...filterSearch });
                if (params.fieldName === 'type_id') {
                    setParamsSearch({
                        ...filterSearch,
                        filter_domain_service: Number(getValues('service_id').value),
                    });
                }
                if (params.fieldName === 'category_id') {
                    setParamsSearch({
                        ...filterSearch,
                        filter_domain_type: Number(getValues('type_id').value),
                    });
                }
                // if (params.fieldName === 'fund_info') {
                //   setParamsSearchListFundCode({
                //     ...paramsSearchListFundCode,
                //     filter_condition: {
                //       ...paramsSearchListFundCode.filter_condition,
                //       keyword: String(params.inputValue),
                //     },
                //   });
                // }
                if (params.fieldName === 'fund_reason_id') {
                    setParamsSearchListFundReason({
                        ...paramsSearchListFundReason,
                        filter_condition: {
                            ...paramsSearchListFundReason.filter_condition,
                            keyword: String(params.inputValue),
                        },
                    });
                }

                setSearchKey(_.trim(String(params.inputValue)));
            }
            if (_.isEmpty(String(params.inputValue))) {
                setIsSearching(false);
                dispatch(searchActions.resetSearch());
                // dispatch(workActions.actionResetListFundCode());
                dispatch(workActions.actionResetListFundReasonSearch())
            }
        }, [])
    React.useEffect(() => {
        if (isReloadWork) {
            setIsDisabled(false)
        }
    }, [isReloadWork])

    React.useEffect(() => {
        const isSearch = workStatus?.isLoadingSearchFundCode;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [workStatus]);

    React.useEffect(() => {
        const isSearch = workStatus?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [workStatus]);

    React.useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusSearch]);

    const styleCustom = {
        button: {
            background: 'rgb(255, 194, 14)',
        },
        title: {
            color: '#ffffff',
        },
    };
    const styleCustomSubmit = {
        background: '#FFFFFF',
        border: '1px solid #4C8BFF',
        color: '#4C8BFF',
        borderRadius: 50,
        fontSize: 16
    };
    const styleCustomUpdate = {
        border: '1px solid #4C8BFF',
        color: '#4C8BFF',
        backgroundColor: '#ffffff'
    };
    const styleCustomCancel = {
        border: '1px solid red',
        color: '#4C8BFF',
        backgroundColor: '#ffffff'
    };
    const styleButtonDisable = {
        border: '1px solid rgb(150 165 217)',
    }
    const styleCustomOutline = {
        button: {
            paddingRight: 4,
            width: "112px !important",
            border: '1px solid #EB5757',
        },
        title: {
            color: '#EB5757',
        },
    };
    const styleCustomValidation = {
        button: {
            paddingRight: 4,
            border: '1px solid #007FFF',
            background: 'white',
        },
        title: {
            color: '#007FFF',
        },
    };
    const dataParent = useSelector((state) => state?.work?.dataParentDetail);
    const dataDetail = useSelector(state => state?.scheduleRequest?.detailSchedule);
    // const isShowSendProfile =
    // id &&
    // processWork?.started &&
    // processWork?.type === 'cms' &&
    // !processWork?.parent_name_request &&
    // processWork?.created_by_id == userLogged &&
    // processWork?.user_id !== userLogged;



    // const isShowButtonEdit = id && !processWork?.closed && processWork?.started
    const isNotUserCreated = processWork?.created_by_id === userInfo?.uid

    useEffect(() => {
        if (processWork && dataDetailV2) {
            let dataTmp = [];
            if (processWork.flag_approved) {
                dataTmp = renderButtonApproved({
                    ...processWork,
                    userLogged: userInfo?.uid,
                });
            } else {
                dataTmp = renderButton({
                    ...processWork,
                    userLogged: userInfo?.uid,
                });
            }
            if (processWork.active_to_noti === false) {
                const listButtonRemove = ['receive', 'refuse', 'refuseApproved', 'confirmApproved', 'cancel', 'save']
                const listButtonDetail = dataTmp.length > 0 ? dataTmp.filter((i) => listButtonRemove.includes(i.key) === false) : [];
                return setListActions(listButtonDetail)
            }
            if (isParent === true) {
                const listButtonDetail = dataTmp.length > 0 ? dataTmp.filter((i) => i.key !== 'cancel' && i.key !== 'save' && i.key !== 'reassignment') : [];
                return setListActions(listButtonDetail)
            }
            const listButtonDetail = dataTmp.length > 0 ? dataTmp.filter((i) => i.key !== 'cancel' && i.key !== 'save') : [];
            return setListActions(listButtonDetail);
        }
    }, [processWork, dataDetailV2]);
    const isCMSParent = dataDetailV2?.parent_id && !dataDetailV2?.parent_id?.id ? true : false
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
    const data = dataParent && dataParent?.DATA ? dataParent.DATA : processWork;
    const dataTree = Object.keys(dataParent)?.length > 0 ? dataParent?.DATA : detailWorkV2;
    // check ẩn hiện button trình vượt cấp user yêu cầu
    const isCreateUser = data?.created_by_id === userLogged || data?.create_uid?.id === userLogged
    const isReject = Array.isArray(dataDetailV2.children) && dataDetailV2?.children?.length > 0 && dataDetailV2.children.some((ele) => {
        if (ele?.subtask?.length > 0) {
            const isHaveReject = ele?.subtask.some((item) => item?.flag_reject === true)
            return isHaveReject
        }
    })
    const isActive = listActions.some(i => i.key === 'processing')

    const checkStarted = (item) => {
        return item.started === true
    }

    const isNotChildStart = Array.isArray(dataDetailV2.children) && dataDetailV2?.children?.length > 0 ? dataDetailV2.children.every((ele) => {
        if (ele?.subtask?.length > 0) {
            const flag = ele?.subtask?.every(checkStarted)
            return flag === true
        }
    }) : true;

    const isHiddenBypassReject = isCreateUser && processWork.type === 'cms' && dataTree.children?.length > 0 && isActive && processWork?.next_state !== '' && isReject ? true : false
    const handleBypassRejection = () => {
        const { actionBypassRejection } = workActions;
        const payload = {
            login: userInfo?.login,
            request_id: id,
        };
        dispatch(actionBypassRejection(payload));
    };


    const styleCustomRejection = {
        button: {
            border: '1px solid  #4C8BFF',
        },
        title: {
            color: '#4C8BFF',
        },
    };

    const styleCustomStartRequest = {
        button: {
            border: '1px solid  #4C8BFF',
            width: '160px !important',
            background: '#fff',
            padding: 0
        },
        title: {
            color: '#4C8BFF',
        },
    }
    // check ẩn hiện button cancel
    const checkCancel = (item) => {
        return item.flag_cancel === true
    }
    const isParent = detailWorkV2?.parent_id && !detailWorkV2?.parent_id?.id ? true : false
    const isCancelAdvance = detailWorkV2?.children?.length > 0 && detailWorkV2.children?.find(i => i.department_name === 'Trình Hồ sơ tạm ứng')?.subtask.every(checkCancel)
    const isShowCancel = (isActive || data.started) && isCreateUser && (isNotChildStart || (isParent && isCancelAdvance)) ? true : false
    const handleCancel = () => {
        reset(dataItem)
        handleRefreshData()
        history.push(PATH_ROUTE.businessCompleted)
    }

    const handleEditSchedule = () => {
        let params = getValues();
        onClickSave(params);
    }
    const renderButtonEditSchedule = () => {
        return (dataDetail?.active && dataDetail?.create_user?.id === userInfoAruze.uid) && <>
            <ButtonOutLine
                title="Hủy chỉnh sửa"
                styleCustom={styleCustomOutline}
                onClick={handleCancelSchedule}
            />
            <Button
                style={styleCustomSubmit}
                onClick={handleEditSchedule}
            >
                Lưu
            </Button>
        </>
    }
    const renderGroupButton = () => {
        return (
            <>
                {(id && !processWork?.closed && processWork?.started && dataDetailV2.parent_id && !dataDetailV2?.parent_id?.id) && (
                    <>
                        {id && !isDisabled ? (
                            <Button
                                style={styleCustomSubmit}
                                onClick={() => setIsDisabled(!isDisabled)}
                            >
                                Chỉnh sửa
                            </Button>
                        ) : (
                            <ButtonAccept
                                title={'Lưu'}
                                styleCustom={styleCustom}
                                type="submit"
                            />
                        )}
                    </>
                )}
                {
                    id && isHiddenBypassReject && <ButtonOutLine title="Trình vượt cấp" styleCustom={styleCustomRejection} onClick={handleBypassRejection} />
                }
                {
                    !id ? <ButtonOutLine
                        title="Hủy Bỏ"
                        styleCustom={styleCustomOutline}
                        onClick={() => handleCancel()}
                    /> :
                        id && isShowCancel && (
                            <ButtonOutLine
                                title="Hủy Bỏ"
                                styleCustom={styleCustomOutline}
                                onClick={() => handleCancelWork()}
                            />
                        )}
                {
                    id && <Box>
                        {listActions &&
                            listActions.map((item, index) => {
                                return (
                                    <ButtonCustom
                                        titleButton={item?.title}
                                        styleButton={{
                                            ...styles?.buttonGray,
                                            backgroundColor: item?.isDisable
                                                ? colors?.borderGray
                                                : colors?.lightYellow,
                                            marginLeft: index === listActions.length - 1 ? 12 : 0,
                                            marginRight: 8,
                                            marginTop: 0,
                                            width: "160px !important",
                                            // opacity:isCalling?0.4 :1
                                        }}
                                        isDisable={item?.isDisable || isCalling}
                                        onClick={() =>
                                            processWork?.flag_approved
                                                ? handleActionsWorkAprroved(
                                                    item?.key,
                                                    dataDetailApprovedInfo?.started
                                                )
                                                : handleActionsWork(item?.key)
                                        }
                                    />
                                );
                            })}
                    </Box>
                }
                {
                    !id &&
                    <>
                        <ButtonAccept
                            title={'Lưu bản nháp'}
                            styleCustom={styleCustomStartRequest}
                            type="submit"
                        />
                        <ButtonAccept
                            title={'Tạo mới và gửi'}
                            styleCustom={styleCustom}
                            type="submit"
                            onClick={() => setType('startRequest')}
                        />
                    </>

                }
            </>
        );
    };

    const handleSaveTemplate = (e) => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };
    const [requestId, setRequestId] = useState(null)

    useEffect(() => {
        const { isCreateWork } = statusWork;
        if (errorWork && !isCreateWork) {
            setIsLoading(false);
        }
        if (isCreateWork) {
            setRequestId(dataCreateWork.request_id)
            if (isSaveTemplate) {
                setTemplate('cms', {
                    value: dataCreateWork.request_id,
                    label: getValues('name_clone'),
                });
            }
            if (fileUpload && fileUpload.length > 0) {
                const transactionObjId = dataCreateWork.request_id;
                const emailLogin = userInfoAruze?.login;
                const formDataUploadFile = new FormData();
                formDataUploadFile.append('request_id', transactionObjId);
                formDataUploadFile.append('login', emailLogin);

                for (let i = 0; i < fileUpload.length; i++) {
                    formDataUploadFile.append('file', fileUpload[i]);
                }
                dispatch(uploadFileAction.upLoadFile(formDataUploadFile));
            } else {
                setIsLoading(false);
                handleChangeRouter(dataCreateWork.request_id)
                if (type === 'startRequest') {
                    handleReceiveWork(dataCreateWork.request_id)
                }
            }
            handleRefreshData();
        }
    }, [statusWork]);

    const handleClose = () => {
        setIsLoading(false);
    };

    useEffect(() => {
        if (!statusWork.isLoading) {
            setIsLoading(false);
        }
    }, [statusWork]);

    useEffect(() => {
        if (statusWork.isEditProfileSuccess) {
            if (isSaveTemplate) {
                setTemplate('cms', {
                    value: +id,
                    label: getValues('name_clone'),
                });
            }
            if (fileUpload && fileUpload.length > 0) {
                const transactionObjId = +id;
                const emailLogin = userInfoAruze?.login;
                const formDataUploadFile = new FormData();
                formDataUploadFile.append('request_id', transactionObjId);
                formDataUploadFile.append('login', emailLogin);

                for (let i = 0; i < fileUpload.length; i++) {
                    formDataUploadFile.append('file', fileUpload[i]);
                }
                dispatch(uploadFileAction.upLoadFile(formDataUploadFile));

            }
            else {
                setIsLoading(false);
                getWorkDetail(+id)
            }
            setIsDisabled(false);
        }
    }, [statusWork]);

    useEffect(() => {
        const isUploadFileSuccess = statusUploadFile?.isUploadFile;
        if (isUploadFileSuccess && !id) {
            handleChangeRouter(requestId)
            setIsLoading(false);

            setFileUpload([])

            if (type === 'startRequest') {
                handleReceiveWork(requestId)
            }
        } else {
            if (isUploadFileSuccess && id) {
                getWorkDetail(+id)
                setIsLoading(false);
                setFileUpload([])
            }
        }
    }, [statusUploadFile])

    const handleChangeRouter = (request_id) => {
        if (typePage !== 'schedule') {
            history.push(`${PATH_ROUTE.detailRequestNew}/${request_id}`);
        }
    }
    const listTemplate = getTemplate('cms') || [];

    const dataOptions = _.isEmpty(listTemplate)
        ? []
        : listTemplate.map((temp) => {
            const newTemp = {
                id: temp.value,
                text: temp.label,
                icon: folderBoldIcon,
            };
            return newTemp;
        });

    useEffect(() => {
        reset(dataItem)
        clearErrors()
    }, [])
    useEffect(() => {
        if (errors && Object.keys(errors)?.length > 0) {
            const listElementOutsideTab = ['category_id', 'service_id', 'type_id']
            const firstErrorElementId = Object.keys(errors)[0]
            let elem = document.getElementById(firstErrorElementId)
            if (listElementOutsideTab.includes(firstErrorElementId)) {
                elem.scrollIntoView();
            } else {
                return setErrorElementId(firstErrorElementId)
            }
        }
    }, [errors])
    const isHaveChildren = detailWorkV2?.children?.length > 0 ? true : false
    const lastApproved = isHaveChildren ? detailWorkV2?.children?.find((item) => {
        if (item?.subtask?.length > 0) {
            const isLast = item?.subtask?.some((s) => s?.last_done === true)
            return isLast
        }
    })?.subtask?.find(s => {
        return s?.last_done === true
    }) : false;
    const isLastApproved = processWork?.flag_approved === true ? lastApproved?.id === detailWorkV2?.id : isParent && lastApproved ? true : false
    const isShowResultApproved = id && processWork && processWork?.closed && isLastApproved
    const labelStatus = showStatusWork({ ...detailWorkV2, userLogged })?.label;
    const bgColorStatus = showStatusWork({ ...detailWorkV2, userLogged })?.color;
    const isLoadingUpdateSchedule = useSelector(state => state?.scheduleRequest?.status?.isLoading);
    return (
        <PageComponent
            showAll
            onClickSave={onClickSave}
            handleSubmit={handleSubmit}
            showFotter={false}
            paddingX={'0 60px 132px 60px'}
        >
            <LoadingHelper
                onCloseDialog={handleClose}
                openDialog={loadingWork || isLoading || statusWork.isCalling || isLoadingUpdateSchedule}
            />
            <Box className={classes.root}>
                {/* <DialogActionComponent typeDialog={typeDialog} openDialog={visibleDialog} closeDialog={closeDialog}/> */}
                <Box style={{ background: '#FFFFFF', borderRadius: 10 }}>

                    <Box className={classes.rootHeader}>
                        <Box className={classes.rootTitleEdit}>
                            {typePage === 'schedule' ?
                                <Typography className={classes.heading}>
                                    {id ? (dataDetail && dataDetail?.request_name ? `${dataDetail.request_name} ` : '') : 'Tạo mới công việc'}
                                </Typography>
                                :
                                <Typography className={classes.heading}>
                                    {id ? (processWork && processWork?.name_request ? `${processWork.name_request} ` : '') : 'Tạo mới hồ sơ'}
                                </Typography>
                            }

                            <BoxHeader
                                eleType='linkPopOver'
                                eleLeft='Danh sách biểu mẫu'
                                noPaddingHorizontal
                                dataOptions={dataOptions}
                                onCLickLink={handleCloneWork} // todo clone
                                styleBox={{ marginLeft: 40 }}
                            />
                        </Box>
                        {
                            id && <Box>
                                {typePage === 'schedule' && dataDetail ?
                                    <Box className={classes.rootStatusEdit}>
                                        <Typography className={classes.headingStatus}
                                            style={{
                                                background: dataDetail?.active
                                                    ? '#C5FFE2'
                                                    : '#E0E0E0',
                                                color: dataDetail?.active
                                                    ? '#007E0F'
                                                    : '#3B4B5F',
                                            }}>
                                            {dataDetail?.active ? 'Hoạt động' : 'Đã đóng'}
                                        </Typography>
                                        <span
                                            className={`${classes.eLine} e-line`}
                                        ></span>
                                        <Typography className={classes.headingNameRequest}>
                                            {dataDetail?.code && (
                                                <>
                                                    Mã công việc:
                                                    <span style={{ fontWeight: '600', marginLeft: 10 }}>
                                                        {dataDetail.code}
                                                    </span>
                                                </>
                                            )}
                                        </Typography>
                                    </Box> :
                                    <Box className={classes.rootStatus}>
                                        <Typography className={classes.headingStatus} style={{ backgroundColor: bgColorStatus }}>
                                            {labelStatus}
                                        </Typography>
                                        <Typography className={classes.headingNameRequest}>
                                            {processWork && processWork?.name ? `Mã CV: ${processWork.name} ` : ''}
                                        </Typography>
                                    </Box>
                                }
                            </Box>
                        }
                    </Box>

                    <Box
                        className='wrap-content'
                        display='flex'
                        flexDirection={{ xs: 'column', md: 'row' }}
                        gap={2}
                    >
                        <Box
                            flex={{ xs: '1 1 100%', md: '0 0 68%' }}
                            className={`${classes.root} zone-content`}
                            style={{marginTop: 30}}
                        >
                            <CollapseTaskComponent
                                title="Thông tin chung"
                                defaultShow={true}
                                actionsRight
                            // titleActions='Tạo tác vụ'
                            >
                                <ProfileInfomation
                                    typePage='schedule'
                                    dataCreateProfile={dataCreateProfile}
                                    errors={errors}
                                    control={control}
                                    handleChangeFilterProfile={handleChangeFilterProfile}
                                    onChangeSearch={onChangeSearch}
                                    getValues={getValues}
                                    isSearching={isSearching}
                                    setValue={setValue}
                                    state={state}
                                    isDisabled={isDisabled}
                                    resetField={resetField}
                                    handleSearchListFundCode={handleSearchListFundCode}
                                    setError={setError}
                                    clearErrors={clearErrors}
                                    setErrorElementId={setErrorElementId}
                                    watch={watch}
                                />
                                {/* <Additional
                                    control={control}
                                    handleChangeFilterProfile={handleChangeFilterProfile}
                                    setValue={setValue}
                                    state={state}
                                /> */}
                                <Divider
                                    style={{ marginTop: '20px', marginBottom: '20px' }}
                                />
                            </CollapseTaskComponent>
                            {typePage === 'schedule' &&
                                <CollapseTaskComponent
                                    title="Công việc định kỳ"
                                    defaultShow={true}
                                    actionsRight
                                // titleActions='Tạo tác vụ'
                                >
                                    <WorkRepeat
                                        isCreateFrequence={true}
                                        control={control}
                                        errors={errors}
                                        getValues={getValues}
                                        setValue={setValue}
                                        setError={setError}
                                        hasInitValue={true}
                                        dataInit={dataDetail}
                                        showTitleOrCheckBox={false}
                                    />
                                </CollapseTaskComponent>
                            }
                            {
                                isShowResultApproved ?
                                    <ResultDoneComponent
                                        statusWork={statusWork}
                                        processWork={lastApproved}
                                        handleActionsWork={handleActionsWork}
                                        generalInfo={detailWork?.general_info}
                                        isParent={isParent}
                                    /> : null
                            }
                            <Box style={{ background: '#FFFFFF', borderRadius: 10, marginTop: 16, paddingTop: 0 }}>
                                <ListInfo
                                    typePage={typePage}
                                    setErrorElementId={setErrorElementId}
                                    errorElementId={errorElementId}
                                    handleActionsWorkAprroved={handleActionsWorkAprroved}
                                    handleActionsWork={handleActionsWork}
                                    errors={errors}
                                    control={control}
                                    handleChangeFilterProfile={handleChangeFilterProfile}
                                    onChangeSearch={onChangeSearch}
                                    getValues={getValues}
                                    clearErrors={clearErrors}
                                    setError={setError}
                                    setValue={setValue}
                                    dataCreateProfile={dataCreateProfile}
                                    state={state}
                                    isDisabled={isDisabled}
                                    isSearching={isSearching}
                                    dataComment={dataComment}
                                    isReload={isReload}
                                    handleDataComment={handleDataComment}
                                    onClickUploadComment={onClickUploadComment}
                                    handleCheckFileMax={handleCheckFileMax}
                                    handleCheckTypeSupported={handleCheckTypeSupported}
                                    handleChangefileRejections={handleChangefileRejections}
                                    handleDownloadFileComment={handleDownloadFile}
                                    userLogged={userLogged}
                                    handleShowChat={handleShowChat}
                                    onClickSearchStaff={onClickSearchStaff}
                                    createGroupChat={createGroupChat}
                                    watch={watch}
                                />

                            </Box>
                        </Box>
                        <Box
                            className='zone-sidebar'
                            flex={{ xs: '1 1 100%', md: '0 0 32%' }}
                            style={{
                                marginLeft: '20px',
                            }}
                        >
                            <Submit
                                control={control}
                                errors={errors}
                                handleChangeFilterProfile={handleChangeFilterProfile}
                                onChangeSearch={onChangeSearch}
                                getValues={getValues}
                                setValue={setValue}
                                state={state}
                                isDisabled={isDisabled}
                                id={id}
                                dataCreateProfile={typePage === 'schedule' ? dataDetail : dataCreateProfile}
                                typePage={typePage}
                                watch={watch}
                                hiddenDeadLineApproved={true}
                                hiddenVeryImportantImpact
                            />
                        </Box>
                    </Box>
                </Box>
            </Box>



            <FooterRequest
                control={control}
                isSaveTemplate={isSaveTemplate}
                // handleCancelWork={handleCancelSchedule}
                handleSaveTemplate={handleSaveTemplate}
                groupButton={
                    typePage === 'schedule'
                        ? renderButtonEditSchedule()
                        : renderGroupButton()
                }
            />
            {/* <div className={classes.footer}>
                <div className={classes.checkboxFooter}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        name='isSaveTemplate'
                        control={
                            <Checkbox
                                icon={<img src={borderCheckBox} alt="" />}
                                onClick={(e) => handleSaveTemplate(e)}
                                checked={isSaveTemplate}
                                checkedIcon={<img src={iconChecked} alt="" />}
                            />
                        }
                        label="Lưu lại làm biểu mẫu"
                    />
                    {
                        getValues().isSaveTemplate ?
                            <Box className={classes.boxMargin}>
                                <TextFieldDefault
                                    isNoLabel={false}
                                    placeholder="Tên biểu mẫu"
                                    control={control}
                                    name="name_clone"
                                    maxLength={50}
                                />
                            </Box> : null
                    }

                </div>
                <Box className={classes.groupButton}>{typePage === "schedule" ? renderButtonEditSchedule() : renderGroupButton()}</Box>
            </div> */}

            <DiaLogHandle
                handleCancelWorkAprroved={handleCancelWorkAprroved}
                visibleDialog={visibleDialog}
                typeDialog={typeDialog}
                closeDialog={closeDialog}
                onClickSaveRefuse={onClickSaveRefuse}
                onClickSaveReAssignment={onClickSaveReAssignment}
                onSearchUser={onSearchUser}
                deliverableItem={deliverableItem}
                onClickUpdateWork={onClickUpdateWork}
                handleChangeFileUpdateWork={handleChangeFileUpdateWork}
                onClickWorkRate={onClickWorkRate}
                submitChangeSLA={submitChangeSLA}
                handleValidationWork={handleValidationWork}
                handleRefuseDoneWork={handleRefuseDoneWork}
                handleRejectWork={handleRejectWork}
                setDepartment={setDepartment}
                department={department}
                convertDepartmentList={convertDepartmentList}
                isVisibleDone={isVisibleDone}
                closeDoneDialog={closeDoneDialog}
                handleCompleteWork={handleCompleteWork}
                handleDoneWork={handleDoneWork}
                fileUpload={fileUpload}
                InfoSLA={InfoSLA}
                currentId={currentId}
            />
        </PageComponent>
    );
}

NewCreateProFile.propTypes = {
    onClickSave: PropTypes.func,
};

export default NewCreateProFile;


const ButtonCustom = (props) => {
    const { titleButton, styleButton, onClick, isDisable } = props;

    return (
        <Button disabled={isDisable} onClick={onClick} style={styleButton}>
            <Box style={styles?.titleButton}>{titleButton}</Box>
        </Button>
    );
};

const styles = {
    buttonGray: {
        marginLeft: 10,
        marginTop: 10,
        height: 32,
        borderRadius: 5,
        backgroundColor: colors?.borderGray,
    },
    buttonYellow: {
        height: 32,
        borderRadius: 5,
        backgroundColor: colors?.lightYellow,
    },
    titleButton: {
        fontSize: 14,
        fontWeight: '400',
        color: colors?.white,
    },
    buttonActions: {
        width: "162px !important",
        height: 32,
        marginTop: 10,
        borderRadius: 5,
        backgroundColor: colors?.lightWhite,
        display: 'flex',
        alignItems: 'center',
    },
    iconBtn: {
        width: 10,
        height: 11,
    },
    titleBtnAct: {
        fontSize: 14,
        fontWeight: '400',
        color: colors?.black,
    },
};
