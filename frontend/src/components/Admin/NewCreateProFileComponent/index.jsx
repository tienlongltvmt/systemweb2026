/* eslint-disable no-undef */
import PropTypes from 'prop-types';
import React, { useCallback, useEffect, useState, useMemo } from 'react';
import validate from './validate';
import { LoadingHelper, PageComponent, TextFieldDefault } from '@helpers/index';
import { useForm } from 'react-hook-form';
import Additional from './Additional';
import ProfileInfomation from './ProfileInfomation';
import ListInfo from './ListInfo';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, Checkbox, FormControlLabel, Typography, Grid } from '@material-ui/core';
import ButtonCommon from '@newCommon/Button';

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
import {
    actionSaveTemplate,
    convertDateStringLocalToISOUTC,
    convertTimeStampLocalToUTC,
    formatDateTimeToUTCCustomFormat,
    getModelName,
} from '@constants/shared';
import * as workActions from '@actions/work';
import * as workFlowActions from '@actions/workflow';
import DiaLogHandle from './DialogHandle';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import { renderButtonApproved, showStatusWork } from '@commons/utils';
import { colors } from '@constants/colors';
import { BoxHeader } from '@helpers/index';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import { renderButton } from '@commons/utils';
import ResultDoneComponent from './ResultDoneComponent';
import ExportPdfComponent from '@components/Admin/DetailBusiness/ExportPdf';
import * as commonActions from '@actions/common';
import DialogActionComponent from '@helpers/DialogActionComponent';
import WorkRepeat from '../CreateNewWork/workRepeat';
import ItemRichText from './ResultDoneComponent/ItemRichText';
import * as themeActions from '@actions/theme';
import * as getCategoryAction from '@actions/category';
import { getWorkStartApi } from '@services/apis/work';
import { toastSuccess, toastFail } from '@commons/utils';
import { getDeadline } from '@services/actions/config';
import moment from 'moment';
import { commonApi } from '@services/apis/common';
import { uploadFileApi } from '@services/apis/uploadFile';
import FooterRequest from '@components/Jobs/FooterRequest';
import { useTranslation } from 'react-i18next';
import OtherInformation from './OtherInformation';
import * as settingCommonAction from '@actions/settingCommon';
import TypographyCustom from './TypographyCustom';
import { listTimeDuration } from './constant';
import Divider from '@newCommon/Divider';
import icons from '@assets/icon';
import SideBarSchedule from './SideBarSchedule';
import { getDocumentTypeListAction } from '@services/actions/department';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';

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
        serviceChangeID,
        setTypeDialog,
        setVisibleDialog,
        isLoadingBindingClone,
        setIsLoadingBindingClone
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
    const { t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const location = useLocation();
    const { state } = location;

    const { id } = useParams();
    const { ButtonOutLine, ButtonAccept, ButtonReject } = GroupButton;
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [isTrueWL, setIsTrueWL] = useState(true);

    const statusCommon = useSelector((state) => state.common.status);
    const statusTheme = useSelector((state) => state.theme.status);
    const statusCategory = useSelector((state) => state.category.status);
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
    const errorsFile = useSelector((state) => state?.uploadFile?.errors);
    const [isDisabled, setIsDisabled] = useState(typePage === 'schedule' ? true : false);
    const [type, setType] = useState('');
    const dataDetailApprovedInfo = useSelector((state) => state?.work?.dataDetailApprovedInfo);
    const dataDetail = useSelector((state) => state?.scheduleRequest?.detailSchedule);
    const userInfoAruze = getUserInfoAruze();
    const isCalling = useSelector((state) => state?.work?.status?.isCalling);
    const dispatch = useDispatch();
    const statusSearch = useSelector((state) => state.search.status);
    const workStatus = useSelector((state) => state.work.status);
    const [isSearching, setIsSearching] = React.useState(false);
    const [dataListSearchProfile, setDataListSearchProfile] = useState([]);
    const [listProfile, setListProfile] = useState([]);
    const [checkProcessWorkFlow, setCheckProcessWorkFlow] = useState(false);
    const [dataPayload, setDataPayload] = useState(null);
    const [paramsSearchUser, setParamsSearchUser] = useState(null);
    const [isSearchingUser, setIsSearchingUser] = useState(false);
    const [serviceId, setServiceId] = useState(null);
    const [typeId, setTypeId] = useState(null);
    const [categoryId, setCategoryId] = useState(null);
    const [checkTypeNotWF, setCheckTypeNotWF] = useState(false);
    const idPlanConfig = new URLSearchParams(location?.search || '').get('idPlanConfig');
    const taskId = new URLSearchParams(location?.search || '').get('taskId');

    const [paramsSearchListFundCode, setParamsSearchListFundCode] = React.useState({
        login: userInfoAruze?.login,
        page: 1,
        limit: 100,
        filter_condition: {},
    });
    const [paramsSearchListFundReason, setParamsSearchListFundReason] = React.useState({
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
        dispatch(
            workActions.actionSearchListFundCode({
                ...paramsSearchListFundCode,
                filter_condition: { key_word: val },
            })
        );
    };
    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);

    const detailWorkNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2);

    const isParent = id && detailWorkV2?.root_request_id?.id === detailWorkV2?.id ? true : false;
    const isHaveChildren = detailWorkV2?.children?.length > 0 ? true : false;
    const lastApproved = isHaveChildren
        ? detailWorkV2?.children
            ?.find((item) => {
                if (item?.subtask?.length > 0) {
                    const isLast = item?.subtask?.some((s) => s?.last_done === true);
                    return isLast;
                }
            })
            ?.subtask?.find((s) => {
                return s?.last_done === true;
            })
        : {};

    React.useEffect(() => {
        if (paramsSearchListFundReason && getValues().is_fund) {
            const timeOutId = setTimeout(() => {
                dispatch(workActions.actionSearchingListFundSeason(paramsSearchListFundReason));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramsSearchListFundReason, getValues().is_fund]);

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                if (paramsSearch.modelName === 'topic') {
                    const { getListSearchThemeGroupBy } = themeActions;
                    setDataListSearchProfile([]);
                    return dispatch(
                        getListSearchThemeGroupBy({
                            keyword: paramsSearch?.key_word,
                            service_ids: [parseInt(serviceChangeID)],
                            limit: 100, // todo next page select
                            page: 1,
                            type_menu: 'cms',
                        })
                    );
                }
                if (paramsSearch.modelName === 'typeWork') {
                    const { getListSearchCategory } = getCategoryAction;
                    const payload = {
                        login: userInfo?.login,
                        limit: 100,
                        page: 1,
                        type_menu: 'cms',
                        request_type: 'cms',
                        type_id: Number(getValues('type_id').value),
                        keyword: paramsSearch?.key_word,
                    };
                    return dispatch(getListSearchCategory(payload));
                }
                if (paramsSearch.modelName === 'profile_id') {
                    const payload = {
                        data: {
                            login: userInfo.login,
                            params: {
                                filter_conditions: {
                                    keyword: paramsSearch?.key_word,
                                },
                            },
                            limit: 20,
                            page: 1,
                        },
                        key: 'request.request',
                        method: 'get_returned_requests',
                    };
                    commonApi(payload)
                        .then((res) => {
                            const { data = {} } = res;
                            const { result = {} } = data;
                            const { DATA } = result;
                            if (res.status === 200 && result.RESULT === 'SUCCESS') {
                                setListProfile(DATA?.records);
                            }
                        })
                        .finally(() => {
                            setIsSearching(false);
                        });
                    return;
                }
                return dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);
    const onChangeSearch = useCallback((params) => {

        if (params.fieldName === 'document_type_id'){
            dispatch(getDocumentTypeListAction({
                login: userInfoAruze?.login,
                params: {
                    limit: 20,
                    keyword: _.trim(String(params.inputValue)),
                    page: 1,
                },
            }));
        }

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
            if (params.fieldName === 'user_id') {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_ad: Number(getValues()?.department_id?.id),
                });
            }
            if (params.fieldName === 'department_id') {
                setParamsSearch({
                    ...filterSearch,
                    request_type_id: getValues('type_id')?.value
                        ? Number(getValues('type_id')?.value)
                        : false,
                });
            }

            //loai ho so
            if (params.fieldName === 'document_type_id') {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_type: Number(getValues('type_id').value),
                });
            }

            if (params.fieldName === 'profile_id') {
                setParamsSearch({
                    ...filterSearch,
                    modelName: params.fieldName,
                });
            }

            if (params.fieldName === 'fund_reason_id1') {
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
            dispatch(themeActions.resetSearchThemeGroupBy());
            // dispatch(workActions.actionResetListFundCode());
            dispatch(workActions.actionResetListFundReasonSearch());
            dispatch(commonActions.actionRestDataSearch());
            dispatch(getCategoryAction.resetSearchCategory());
            setListProfile([]);
            setSearchKey('');
        }
    }, []);
    React.useEffect(() => {
        if (isReloadWork) {
            setIsDisabled(false);
        }
    }, [isReloadWork]);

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

    React.useEffect(() => {
        const isSearch = statusCommon?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusCommon]);

    React.useEffect(() => {
        const isSearchThemeProfile = statusTheme?.isLoading;
        if (!isSearchThemeProfile) {
            setIsSearching(false);
        }
    }, [statusTheme]);

    React.useEffect(() => {
        const isSearchCategory = statusCategory?.isLoading;
        if (!isSearchCategory) {
            setIsSearching(false);
        }
    }, [statusCategory]);

    // useEffect(() => {
    //     dispatch(getDocumentTypeListAction(paramsSearchDocumentType));
    // }, [paramsSearchDocumentType]);
    const styleCustom = {
        button: {
            padding: '10px 16px !important',
            border: 'none',
            outline: 'none',
            width: 120,
            height: 36,
            marginLeft: 0,
            background: '#007FFF',
            borderRadius: '10px',
        },
        title: {
            color: '#343434',
            fontWeight: 500,
            fontSize: 14,
            lineHeight: '20px',
        },
    };
    const styleCustomSubmit = {
        background: '#FFFFFF',
        border: '1px solid #4C8BFF',
        color: '#4C8BFF',
        width: 'auto',
        minWidth: 'auto',
        height: 36,
        borderRadius: 50,
        fontSize: 16
    };
    const styleCustomOutline = {
        button: {
            padding: '10px 16px !important',
            border: '1px solid #EB5757',
            width: 131,
            height: 36,
            marginLeft: 0,
        },
        title: {
            color: '#EB5757',
        },
    };
    const styleCustomOutlineNoId = {
        button: {
            border: 'none',
            outline: 'none',
            width: 'auto',
            minWidth: 'auto',
            height: 36,
            marginLeft: 0,
        },
        title: {
            color: '#005FAF',
            fontWeight: 600,
            fontSize: 14,
            lineHeight: '24px',
        },
    };
    const dataParent = useSelector((state) => state?.work?.dataParentDetail);

    const dataView = useSelector((state) => state.work.dataViewDetail);
    useEffect(() => {
        if (dataView) {
            const listBtn =
                dataView.buttons?.length > 0
                    ? dataView.buttons.sort((a, b) => b.sequence - a.sequence)
                    : [];
            setListActions(listBtn);
        }
    }, [dataView]);

    const data = dataParent && dataParent?.DATA ? dataParent.DATA : processWork;
    const dataTree = Object.keys(dataParent)?.length > 0 ? dataParent?.DATA : detailWorkV2;
    // check ẩn hiện button trình vượt cấp user yêu cầu
    const isCreateUser = data?.created_by_id === userLogged || data?.create_uid?.id === userLogged;
    const isReject =
        Array.isArray(dataDetailV2.children) &&
        dataDetailV2?.children?.length > 0 &&
        dataDetailV2.children.some((ele) => {
            if (ele?.subtask?.length > 0) {
                const isHaveReject = ele?.subtask.some((item) => item?.flag_reject === true);
                return isHaveReject;
            }
        });
    const isActive = id && userLogged == detailWorkV2?.created_by_id?.id ? true : false;

    const checkStarted = (item) => {
        return item.started === true;
    };

    const isNotChildStart =
        Array.isArray(dataDetailV2.children) && dataDetailV2?.children?.length > 0
            ? dataDetailV2.children.every((ele) => {
                if (ele?.subtask?.length > 0) {
                    const flag = ele?.subtask?.every(checkStarted);
                    return flag === true;
                }
            })
            : true;

    const isHiddenBypassReject =
        isParent && isCreateUser && processWork.type === 'cms' && isActive && isReject
            ? true
            : false;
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
            width: 162,
            height: 36,
            border: '1px solid  #4C8BFF',
        },
        title: {
            color: '#4C8BFF',
        },
    };

    const styleCustomStartRequest = {
        button: {
            padding: '8px 28px 8px 28px !important',
            border: '1px solid #005FAF',
            outline: 'none',
            maxWidth: 124,
            height: 36,
            marginLeft: 0,
            background: '#FFF',
            borderRadius: '50px',
        },
        title: {
            color: '#005FAF',
            fontWeight: 500,
            fontSize: 14,
            lineHeight: '24px',
        },
    };

    const styleCustomSaveAndSend = {
        button: {
            padding: '8px 28px 8px 28px !important',
            border: '1px solid #005FAF',
            outline: 'none',
            maxWidth: 124,
            height: 36,
            marginLeft: 0,
            background: '#005FAF',
            borderRadius: '50px',
        },
        title: {
            color: '#FFF;',
            fontWeight: 500,
            fontSize: 14,
            lineHeight: '24px',
        },
    };
    // check ẩn hiện button cancel
    const checkCancel = (item) => {
        return item.flag_cancel === true;
    };

    const isCancelAdvance =
        detailWorkV2?.children?.length > 0 &&
        detailWorkV2.children
            ?.find((i) => i.department_name === 'Trình Hồ sơ tạm ứng')
            ?.subtask.every(checkCancel);
    const isShowCancel =
        ((isParent ||
            (detailWorkV2.children?.length < 0 &&
                detailWorkV2.parent_id &&
                !detailWorkV2?.parent_id?.id)) &&
            isCreateUser &&
            data.started) ||
            ((isNotChildStart || isCancelAdvance) &&
                processWork?.flag_cancel === false &&
                processWork?.closed === false)
            ? true
            : false;
    const handleCancel = () => {
        reset(dataItem);
        handleRefreshData();
        history.push(PATH_ROUTE.businessCompleted);
    };

    function arrayMin(arr) {
        return arr.reduce(function (p, v) {
            return p < v ? p : v;
        });
    }

    const handleClickUpdate = () => {
        let params = getValues();

        if (!params.frequency) {
            setError('frequency', {
                type: 'manual',
                message: 'Chọn tần suất',
            });
        } else if (!params.start_date) {
            setError('start_date', {
                type: 'manual',
                message: 'Chọn thời gian bắt đầu hiệu lực',
            });
        } else if (
            params.frequency?.value === 'week' &&
            (!('selected_week_day' in params) || params?.selected_week_day.length < 1)
        ) {
            setError('isAllWeek', {
                type: 'manual',
                message: 'Chọn ngày',
            });
        } else if (
            params.frequency?.value === 'month' &&
            (!('selected_month' in params) || params?.selected_month.length < 1)
        ) {
            setError('selected_month', {
                type: 'manual',
                message: 'Chọn tháng',
            });
        } else if (
            params.frequency?.value === 'month' &&
            params?.typeDateStart?.value === 'calender' &&
            params?.selected_day_in_month?.length < 1
        ) {
            setError('typeDateStart', {
                type: 'manual',
                message: 'Chọn ngày trong tháng',
            });
        } else if (params.frequency?.value === 'month' && !params?.typeDateStart) {
            setError('typeDateStart', {
                type: 'manual',
                message: 'Chọn ngày',
            });
        } else {
            onClickSave(params);
        }
    };

    const handleRedirectUpdateSchedule = () => {
        if (id) {
            history.push(`${PATH_ROUTE.editSchedule}/${id}`);
        }
    };

    const renderButtonEditSchedule = () => {
        return dataDetail?.active && dataDetail?.create_user?.id === userInfoAruze.uid ? (
            <>
                <ButtonOutLine
                    title='Hủy Bỏ'
                    styleCustom={styleCustomOutline}
                    onClick={handleCancelSchedule}
                />
                <Button
                    style={styleCustomSubmit}
                    // type="submit"
                    onClick={handleRedirectUpdateSchedule}
                >
                    Chỉnh sửa
                </Button>
            </>
        ) : (
            <></>
        );
    };
    const list = useMemo(() => {
        const listChildren = dataTree?.children?.length > 0 ? dataTree.children : [];
        //   const listChildren = listChildren?.length > 0 ? listChildren.filter((child) => child.org_level === 4) : [];
        // bỏ reserve theo ý kiến của BA và BE
        const listSubTask = Array.isArray(listChildren)
            ? listChildren?.map((item) => {
                return {
                    name: item.department_name ? item.department_name : 'Hồ sơ trình tạm ứng',
                    listSubTask: item.subtask,
                    step: arrayMin(item.subtask)?.step,
                };
            })
            : listChildren
                ? Object.keys(listChildren).map((key) => {
                    return { name: key, listSubTask: listChildren[key] };
                })
                : [];
        const taskFundLine = listSubTask
            .filter((i) => i.name === 'Hồ sơ trình tạm ứng')
            .map((item) => {
                return {
                    ...item,
                    listSubTask: item.listSubTask,
                };
            });
        const result = _.uniqBy([...taskFundLine, ...listSubTask], 'name');
        return result;
    }, [dataTree]);

    const handleButtonCancel = () => {
        handleClear();
    };

    const handleClear = () => {
        reset(dataItem);
        getWorkDetail(+id);
        setIsDisabled(false);
    };

    const handleChangeCreateSubtask = () => {
        history.push({ pathname: `${PATH_ROUTE.createSubrequest}/${id}` });
    };

    const checkRenderStyle = (key) => {
        if (key === 'action_reassign') {
            return styles.btnAssignment;
        }
        if (
            key === 'start_request_receipt' ||
            key === 'action_wait_done' ||
            key === 'completed10' ||
            key === 'start_request' ||
            key === 'action_done' ||
            key === 'cancel' ||
            key === 'edit'
        ) {
            return styles.btnReceive;
        }
        if (key === 'action_validation') {
            return styles.btnBack;
        }
        if (key === 'refuseApproved' || key === 'action_reject') {
            return styles.btnReject;
        }
        if (key === 'reject_done') {
            return styles.btnRefuseCompleted;
        }
        if (key === 'confirm_done') {
            return styles.btnConfirmCompleted;
        }
        if (
            key === 'invite_reviews' ||
            key === 'waittingRate' ||
            key === 'waitingApprove' ||
            key === 'personal_reviews'
        ) {
            return styles.btnWaiting;
        }
        return styleButton;
    };
    const renderGroupButton = () => {
        return (
            <>
                <ButtonOutLine
                    title={t('huy_bo')}
                    styleCustom={styleCustomOutlineNoId}
                    onClick={() => handleCancel()}
                />
                <ButtonAccept
                    title={t('luu_nhap')}
                    styleCustom={styleCustomStartRequest}
                    type='submit'
                />
                <ButtonAccept
                    title={t('luu_va_gui')}
                    styleCustom={styleCustomSaveAndSend}
                    type='submit'
                    onClick={() => setValue('start', 'start')}
                />
                {/* <ButtonCommon children={t('luu_va_gui')}  /> */}
            </>
        );
    };
    const handleSaveTemplate = (e) => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };
    const [requestId, setRequestId] = useState(null);

    const handleStart = (id) => {
        const payload = {
            login: userInfo?.login,
            request_ids: [+id],
        };
        getWorkStartApi(payload)
            .then((res) => {
                if (res.data.result.RESULT === 'SUCCESS') {
                    const { DATA } = res.data.result;
                    if (DATA?.notify_to_create_subtask) {
                        dispatch(workFlowActions.actionNotifyCreateSubTask());
                    }
                    toastSuccess(res?.data?.result?.MESSAGE);
                } else {
                    toastFail(res?.data?.result?.MESSAGE || t('gui_ho_so_khong_thanh_cong'));
                }
            })
            .catch((err) => {
                toastFail(err?.result?.MESSAGE || t('da_co_loi_xay_ra_khi_gui_ho_so'));
            })
            .finally(() => {
                setIsLoading(false);
                handleChangeRouter(id);
            });
    };
    useEffect(() => {
        const { isCreateWork } = statusWork;
        if (errorWork && !isCreateWork) {
            setIsLoading(false);
        }
        if (isCreateWork) {
            setRequestId(dataCreateWork.request_id);
            if (isSaveTemplate) {
                actionSaveTemplate({
                    login: userInfoAruze.login,
                    params: {
                        request_id: +dataCreateWork.request_id,
                        name: getValues('name_clone'),
                    },
                });
            }
            if (fileUpload && fileUpload.length > 0) {
                const transactionObjId = dataCreateWork.request_id;
                const emailLogin = userInfoAruze?.login;
                const formDataUploadFile = new FormData();
                formDataUploadFile.append('request_id', transactionObjId);
                formDataUploadFile.append('login', emailLogin);
                formDataUploadFile.append('request_action', 'original');
                for (let i = 0; i < fileUpload.length; i++) {
                    formDataUploadFile.append('file', fileUpload[i]);
                }
                // dispatch(uploadFileAction.upLoadFile(formDataUploadFile));
                handleUploadFile(formDataUploadFile, dataCreateWork.request_id);
            } else {
                if (getValues().start === 'start' && !idPlanConfig && !taskId) {
                    handleStart(dataCreateWork.request_id);
                } else {
                    setIsLoading(false);
                    handleChangeRouter(dataCreateWork.request_id);
                }
            }
            handleRefreshData();
        }
    }, [statusWork]);

    const handleClose = () => {
        setIsLoading(false);
    };

    useEffect(() => {
        if (!statusWork.isLoading && getValues().start !== 'start') {
            setIsLoading(false);
        }
    }, [statusWork]);

    const handleUploadFile = (payload, id) => {
        uploadFileApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { RESULT, MESSAGE } = result;
                if (RESULT === 'SUCCESS') {
                    if (getValues().start === 'start' && !idPlanConfig && !taskId) {
                        handleStart(id);
                    } else {
                        handleChangeRouter(id);
                        setIsLoading(false);
                    }
                    setFileUpload([]);
                    toastSuccess(MESSAGE ?? t('ban_da_tai_file_len_thanh_cong'));
                } else {
                    handleChangeRouter(id);
                    setIsLoading(false);
                    toastFail(MESSAGE ?? t('tai_tep_dinh_kem_that_bai'));
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? t('tai_tep_dinh_kem_that_bai'));
            });
    };
    const handleChangeRouter = (request_id) => {
        if (typePage !== 'schedule') {
            if (!idPlanConfig && !taskId) {
                history.push(`${PATH_ROUTE.detailRequestNew}/${request_id}`);
            }
        }
    };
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
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: PATH_ROUTE.homePage },
                { label: 'Công việc', path: PATH_ROUTE.listScheduleRequest },
                { label: 'Tạo mới tờ trình', path: PATH_ROUTE.newCreateProfile },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    useEffect(() => {
        reset(dataItem);
        clearErrors();
    }, []);
    useEffect(() => {
        if (errors && Object.keys(errors)?.length > 0) {
            setCheckProcessWorkFlow(false);
            const listElementOutsideTab = ['category_id', 'service_id', 'type_id'];
            const firstErrorElementId = Object.keys(errors)[0];
            let elem = document.getElementById(firstErrorElementId);
            if (listElementOutsideTab.includes(firstErrorElementId)) {
                elem?.scrollIntoView();
            } else {
                return setErrorElementId(firstErrorElementId);
            }
        }
    }, [errors]);

    const isLastApproved =
        processWork?.flag_approved === true
            ? lastApproved?.id === detailWorkV2?.id
            : isParent && lastApproved
                ? true
                : false;
    const isShowResultApproved = id && processWork && processWork?.closed && isLastApproved;
    const labelStatus = showStatusWork({
        ...detailWorkV2,
        userLogged,
        isParent,
    })?.label;
    const dataViewStage = dataView?.state_style?.light_mode;
    const bgColorStatus = dataViewStage?.bg_color ? dataViewStage?.bg_color : '';
    const borderStatus =
        dataViewStage?.border_color && dataViewStage?.border_color !== ''
            ? `1px solid ${dataViewStage.border_color}`
            : '';

    const colorTextStatus = dataViewStage?.label_color ? dataViewStage?.label_color : '';

    const listCheckType = [
        'personal_reviews',
        'invite_reviews',
        'approveSLA',
        'changeTimeComplete',
        'department_reviews',
    ];
    const isShowPopup = listCheckType.includes(typeDialog);

    const isNotPreviewDetailWork =
        !_.isEmpty(processWork) && !_.isEmpty(dataDetailV2) && !_.isEmpty(detailWork)
            ? true
            : false;
    const isShowDetail =
        (id && isNotPreviewDetailWork && userLogged === processWork.created_by_id) ||
            userLogged === processWork.user_id
            ? true
            : false;
    const openLoading =
        statusWork.isWorkDetailContent ||
            statusWork.isGetWorkDetail ||
            loadingWork ||
            isLoading ||
            statusWork.isCalling ||
            statusUploadFile.isUploading
            ? true
            : false;
    // check  phân quyền xem detail page
    const [isCheckRole, setIsCheckRole] = useState(true);
    useEffect(() => {
        if (id && !processWork && !dataDetailV2 && !detailWork) {
            if (userLogged !== processWork.created_by_id || userLogged !== processWork.user_id) {
                setIsCheckRole(false);
            }
        }
    }, [processWork, dataDetailV2, detailWork]);
    const isLoadingUpdateSchedule = useSelector(
        (state) => state?.scheduleRequest?.status?.isLoading
    );

    const renderTitleCollapse = () => {
        if (typePage === 'schedule') {
            return t('thong_tin_chung');
        }
        if (!id) {
            return t('thong_tin_chung');
        }
        if (processWork.type === 'cms') {
            return t('thong_tin_chung');
        }
        if (processWork.type === 'task') {
            return t('thong_tin_cong_viec');
        }

        return t('thong_tin_cong_viec');
    };

    const onSubmit = (values) => {
        if (values?.errorsFile?.length > 0) {
            setError('filesError', { type: 'manual', message: t('vui_long_xoa_file_loi') });
            return;
        }
        if (checkProcessWorkFlow) {
            setTypeDialog('viewFlow');
            setVisibleDialog(true);
            setCheckProcessWorkFlow(false);
            const fundLines =
                dataCreateProfile?.budget_lines?.length > 0
                    ? dataCreateProfile?.budget_lines
                        .map((item) => {
                            return {
                                fund_center_id: item.fund_center_id?.id,
                                commitment_group_id: item.commitment_group_id?.id,
                                amount_fund: item.amount_fund || 0,
                                residual_amount: item.residual_amount,
                                amount_advance: item.advance_amount || 0,
                                commitment_department_id: item.cost_department_id,
                                excluded: item?.isChecked,
                                related_amount_fund: item?.related_amount_fund || 0,
                                related_amount_advance: item?.related_amount_advance || 0,
                            };
                        })
                        .filter((item) => item.fund_center_id !== null)
                    : [];
            const payload = {
                ...values,
                attributes: values?.attributes.map((i) => {
                    return {
                        attribute_id: {
                            id: i.value,
                            value: i.value,
                        },
                        attribute_value_id: {
                            id: i?.attribute?.id,
                            value: i?.attribute?.id,
                        },
                    };
                }),
                fund_lines: fundLines,
                default_urgency: {
                    value: dataCreateProfile?.default_urgency || '1',
                },
                default_impact: {
                    value: dataCreateProfile?.default_impact || '1',
                },
                date_assigned: values?.deadline_date,
                report_period_id: values.reportPeriod?.id || values.reportPeriod?.value,
                monthly_period_id: values.planPeriod?.id || values.planPeriod?.value,
                yearly_period_id: values.yearPeriod?.id || values.yearPeriod?.value,
                kpi_id: values.kpi_id?.id || values.kpi_id?.value,
            };
            setDataPayload(payload);
            return;
        }
        onClickSave({
            ...values,
            report_period_id: values.reportPeriod?.id || values.reportPeriod?.value,
            monthly_period_id: values.planPeriod?.id || values.planPeriod?.value,
            yearly_period_id: values.yearPeriod?.id || values.yearPeriod?.value,
            kpi_id: values.kpi_id?.id || values.kpi_id?.value,
        });
    };
    const attributesList = useSelector((state) => state.configTopic.listAttributes);
    const listNewAttribute =
        Array.isArray(attributesList.attribute) && attributesList.attribute.length > 0
            ? attributesList.attribute
            : [];

    const getDeadLineRequest = (params) => {
        const { department_id, default_urgency, attribute_value_ids } = params;
        const listValuesIdAtt =
            attribute_value_ids || dataCreateProfile?.list_attribute_value_id || [];
        dispatch(
            getDeadline({
                login: userInfoAruze?.login,
                category_id: +getValues()?.category_id?.id,
                type_id: +getValues()?.type_id?.id,
                default_urgency: default_urgency ? default_urgency : '1',
                assign_department: +department_id,
                attribute_ids:
                    listNewAttribute?.length > 0 ? listNewAttribute.map((i) => i.attribute_id) : [],
                attribute_value_ids: listValuesIdAtt?.filter((i) => i),
                date_created: convertDateStringLocalToISOUTC(
                    moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                ),
            })
        );
    };

    const closeDialogProcess = () => {
        closeDialog();
        setDataPayload(null);
    };

    function convertWeekDays(weekDays) {
        if (!Array.isArray(weekDays)) return '';
        const map = {
            monday: 'Thứ 2',
            tuesday: 'Thứ 3',
            wednesday: 'Thứ 4',
            thursday: 'Thứ 5',
            friday: 'Thứ 6',
            saturday: 'Thứ 7',
            sunday: 'Chủ nhật'
        };
        return weekDays.map(day => map[day] || day).join('   ');
    }

    function convertMonths(months) {
        if (!Array.isArray(months)) return '';

        return months.map(m => `Tháng ${m}`).join('   ');
    }

    function getDayOfMonth() {
        if (dataDetail?.last_working_day_of_month) {
            return 'Ngày làm việc cuối tháng';
        }
        if (dataDetail?.last_month_day) {
            return 'Ngày cuối tháng';
        }
        if (dataDetail?.selected_month?.length > 0) {
            return dataDetail?.selected_day_in_month?.join(', ');
        }
        return '';
    }

    return (
        <PageComponent
            showAll
            onClickSave={onSubmit}
            showFotter={false}
            handleSubmit={handleSubmit}
        >
            <LoadingHelper
                onCloseDialog={handleClose}
                openDialog={openLoading | isLoadingUpdateSchedule | statusWork.isLoadingClone | isLoadingBindingClone}
            />
            {isCheckRole ? (
                <>
                    <Box className={`${classes.wrapElm} wrap-elm`}>
                        <Box className={`${classes.wLeft} w-left`}>
                            <Box className='r-header'>
                                <Box className={`root-title ${classes.rootTitle}`}>
                                    {typePage === 'schedule' ? (
                                        <Typography className={classes.heading}>
                                            {id
                                                ? dataDetail && dataDetail?.request_name
                                                    ? `${dataDetail.request_name}`
                                                    : ''
                                                : t('giao_viec')}
                                        </Typography>
                                    ) : (
                                        <Typography className={classes.heading}>
                                            {id
                                                ? processWork && processWork?.name_request
                                                    ? `${processWork.name_request}`
                                                    : ''
                                                : t('trinh_ho_so')}
                                        </Typography>
                                    )}

                                    {typePage !== 'schedule' && (
                                        <Box
                                            // display={'flex'}
                                            width='210px'
                                        // justifyContent={'flex-start'}
                                        // alignItems={'center'}
                                        >
                                            {!id && (
                                                <BoxHeader
                                                    eleType='linkPopOver'
                                                    eleLeft='Sử dụng biểu mẫu'
                                                    noPaddingHorizontal
                                                    dataOptions={dataOptions}
                                                    onCLickLink={handleCloneWork} // todo clone
                                                />
                                            )}
                                            {/* {!id && (
                                        <Box marginLeft={2}>
                                            <ButtonAccept
                                                title={t('luong_xu_ly')}
                                                styleCustom={styleCustom}
                                                type='submit'
                                                onClick={() =>
                                                    setCheckProcessWorkFlow(true)
                                                }
                                            />
                                        </Box>
                                    )} */}
                                        </Box>
                                    )}

                                    {id && (
                                        <Box>
                                            {typePage === 'schedule' && dataDetail ? (
                                                <Box className={`${classes.rootStatus} r-status`}>
                                                    <Typography
                                                        className={classes.headingStatus}
                                                        style={{
                                                            background: dataDetail?.active
                                                                ? '#C5FFE2'
                                                                : '#E0E0E0',
                                                            color: dataDetail?.active
                                                                ? '#007E0F'
                                                                : '#3B4B5F',
                                                        }}
                                                    >
                                                        {dataDetail?.active
                                                            ? 'Hoạt động'
                                                            : 'Đã đóng'}
                                                    </Typography>
                                                    <span
                                                        className={`${classes.eLine} e-line`}
                                                    ></span>
                                                    <Typography
                                                        className={classes.headingNameRequest}
                                                    >
                                                        {dataDetail?.code && (
                                                            <>
                                                                Mã công việc:
                                                                <span style={{ fontWeight: '600', marginLeft: 10 }}>
                                                                    {dataDetail.code}
                                                                </span>
                                                            </>
                                                        )}
                                                    </Typography>
                                                    {/* <span
                                                        className={`${classes.eLine} e-line`}
                                                    ></span>
                                                    <Box
                                                        className={`${classes.wrapLollower} wrap-follower`}
                                                    >
                                                        <Box
                                                            className={`${classes.wrapAvatar} wrap-avatar`}
                                                        > coding</Box>
                                                        <Typography
                                                            className={classes.textFollower}
                                                        >
                                                            5 người theo dõi
                                                        </Typography>
                                                    </Box> */}
                                                </Box>
                                            ) : (
                                                <Box className={classes.rootStatus}>
                                                    <Typography
                                                        className={classes.headingStatus}
                                                        style={{
                                                            backgroundColor: bgColorStatus,
                                                            color: colorTextStatus,
                                                            border: borderStatus,
                                                        }}
                                                    >
                                                        {dataView?.state_style?.name || ''}
                                                    </Typography>
                                                    <Typography
                                                        className={classes.headingNameRequest}
                                                    >
                                                        {processWork && processWork?.name
                                                            ? `Mã CV: ${processWork.name} `
                                                            : ''}
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                        </Box>
                        {/* đẻ tạm đây có khả năng lại phải dùng */}
                        {/* <Box
                            className={`${classes.wRight} w-righteft`}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                            }}
                        >
                            <ButtonCommon
                                style={{
                                    backgroundColor: '#ffff',
                                    borderRadius: '50px',
                                    border: '1px solid var(--Brand-Second-C1000, #005FAF)',
                                }}
                                textColor='#005FAF'
                                icon={icons.iconPrinter}
                                children='In tờ trình'
                            />
                            <ButtonCommon
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    border: '1px solid var(--Brand-Second-C1000, #005FAF)',
                                }}
                                textColor='#ffff'
                                children='Luồng xử lý'
                            />
                        </Box> */}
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
                        >
                            <Box style={{ background: '#FFFFFF', borderRadius: 10, marginTop: 30 }}>
                                <CollapseTaskComponent
                                    title={renderTitleCollapse()}
                                    defaultShow={true}
                                    // actionsRight
                                    newCmsFunc={true}
                                // titleActions='Tạo tác vụ'
                                >
                                    <ProfileInfomation
                                        typePage={typePage}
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
                                        dataListSearchProfile={dataListSearchProfile}
                                        paramsSearch={paramsSearch}
                                        serviceChangeID={serviceChangeID}
                                        getDeadLineRequest={getDeadLineRequest}
                                        listProfile={listProfile}
                                        watch={watch}
                                        setIsTrueWL={setIsTrueWL}
                                        paramsSearchUser={paramsSearchUser}
                                        setParamsSearchUser={setParamsSearchUser}
                                        setIsSearchingUser={setIsSearchingUser}
                                        setServiceId={setServiceId}
                                        setTypeId={setTypeId}
                                        setCategoryId={setCategoryId}
                                        setCheckTypeNotWF={setCheckTypeNotWF}
                                        setIsLoadingBindingClone={setIsLoadingBindingClone}
                                        typeId={typeId}
                                        categoryId={categoryId}
                                        checkTypeNotWF={checkTypeNotWF}
                                        serviceId={serviceId}
                                    />
                                    {/* <Additional
                                        control={control}
                                        handleChangeFilterProfile={handleChangeFilterProfile}
                                        setValue={setValue}
                                        state={state}
                                    /> */}
                                    {/* max */}

                                    {/* {typePage === 'schedule' && (
                                        <WorkRepeat
                                            isCreateFrequence={true}
                                            control={control}
                                            errors={errors}
                                            getValues={getValues}
                                            setValue={setValue}
                                            setError={setError}
                                            hasInitValue={true}
                                            dataInit={dataDetail}
                                            isDisable={isDisabled}
                                        />
                                    )} */}
                                </CollapseTaskComponent>

                                {/* Kế hoạch */}
                                <Divider
                                    style={{ marginTop: '20px', marginBottom: '10px' }}
                                />
                                <CollapseTaskComponent
                                    title='Kế hoạch'
                                    defaultShow
                                    newCmsFunc={true}
                                    style={{marginBottom: '16px'}}
                                >
                                    <Box>
                                        <Grid container spacing={2}>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={watch('yearPeriod')?.id || 'no-year-selected'}
                                                    id='yearPeriod'
                                                    label='Kỳ năm'
                                                    placeholder='Chọn kỳ năm'
                                                    control={control}
                                                    handleChange={() => {
                                                        setValue('planPeriod', null);
                                                        setValue('reportPeriod', null);
                                                    }}
                                                    name='yearPeriod'
                                                    value={watch('yearPeriod')}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'kpi.masterdata.yearly.period',
                                                        method: 'get_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.records || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.description || item.name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: (page, limit, search) => ({
                                                            limit,
                                                            page,
                                                            filter_conditions: {
                                                                keyword: search || '',
                                                                get_past: false,
                                                            },
                                                        }),
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={watch('yearPeriod')?.value || watch('yearPeriod')?.id || 'no-year-selected'}
                                                    id='planPeriod'
                                                    label='Kỳ kế hoạch'
                                                    placeholder='Chọn kỳ kế hoạch'
                                                    control={control}
                                                    handleChange={() => {
                                                        setValue('reportPeriod', null);
                                                    }}
                                                    name='planPeriod'
                                                    value={watch('planPeriod')}
                                                    disabled={!watch('yearPeriod')}
                                                    immediate={false}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'kpi.masterdata.monthly.period',
                                                        method: 'get_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.records || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.description || item.name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: (page, limit, search) => {
                                                            const yearlyPeriodId = watch('yearPeriod')?.value || watch('yearPeriod')?.id;
                                                            if (!yearlyPeriodId) return null;
                                                            return {
                                                                yearly_period_id: yearlyPeriodId,
                                                            };
                                                        },
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ kế hoạch'
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={watch('planPeriod')?.value || watch('planPeriod')?.id || 'no-plan-selected'}
                                                    id='reportPeriod'
                                                    label='Kỳ báo cáo'
                                                    placeholder='Chọn kỳ báo cáo'
                                                    control={control}
                                                    handleChange={() => {}}
                                                    name='reportPeriod'
                                                    value={watch('reportPeriod')}
                                                    disabled={!watch('planPeriod')}
                                                    immediate={false}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'kpi.masterdata.report.period',
                                                        method: 'get_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.records || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.description || item.name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: (page, limit, search) => {
                                                            const monthlyPeriodId = watch('planPeriod')?.value || watch('planPeriod')?.id;
                                                            if (!monthlyPeriodId) return null;
                                                            return {
                                                                monthly_period_id: monthlyPeriodId,
                                                            };
                                                        },
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ báo cáo'
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                        <Grid container spacing={2}>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={`${watch('planPeriod')?.id || 'no-plan'}-${watch('department_id')?.id || 'no-dept'}-${watch('user_id')?.id || 'no-user'}`}
                                                    id='kpi_id'
                                                    label='Chỉ tiêu (KPI)'
                                                    placeholder='Chọn chỉ tiêu (KPI)'
                                                    control={control}
                                                    handleChange={() => {}}
                                                    name='kpi_id'
                                                    value={watch('kpi_id')}
                                                    disabled={!watch('planPeriod') || !watch('department_id')?.id || !watch('user_id')?.id}
                                                    immediate={false}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'request.request',
                                                        method: 'get_request_kpi_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.kpi_name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: (page, limit, search) => {
                                                            const monthlyPeriodId = watch('planPeriod')?.value || watch('planPeriod')?.id;
                                                            const departmentId = watch('department_id')?.id || watch('department_id')?.value;
                                                            const userId = watch('user_id')?.id || watch('user_id')?.value;
                                                            if (!monthlyPeriodId || !departmentId || !userId) {
                                                                return null;
                                                            }
                                                            return {
                                                                filter_conditions: {
                                                                    department_id: departmentId,
                                                                    monthly_period_id: monthlyPeriodId,
                                                                    user_id: userId,
                                                                },
                                                            };
                                                        },
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách chỉ tiêu KPI'
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </CollapseTaskComponent>
                                <Divider
                                    style={{ marginTop: '25px', marginBottom: '20px' }}
                                />

                                {typePage === 'schedule' && (
                                    <>
                                        <Divider
                                            style={{ marginTop: '20px', marginBottom: '10px' }}
                                        />

                                        <CollapseTaskComponent
                                            title={t('cong_viec_dinh_ky')}
                                            defaultShow={true}
                                            newCmsFunc={true}
                                            style={{ marginTop: '35px' }}
                                        >
                                            <Grid item container style={{ marginTop: '16px' }}>
                                                <Grid md={4} xs={12}>
                                                    <Box className={classes.boxSelect}>
                                                        <TypographyCustom
                                                            title={t('tan_suat')}
                                                            content={dataDetail?.is_daily ? t('hang_ngay') : t(
                                                                listTimeDuration[
                                                                getValues('frequency')
                                                                ]
                                                            )}
                                                        />
                                                    </Box>
                                                </Grid>
                                                <Grid md={4} xs={12}>
                                                    <Box className={classes.boxSelect}>
                                                        <TypographyCustom
                                                            title={t('hieu_luc')}
                                                            content={`${convertTimeStampLocalToUTC(
                                                                getValues('start_date'),
                                                                'DD/MM/YYYY'
                                                            )} - ${convertTimeStampLocalToUTC(
                                                                getValues('end_date'),
                                                                'DD/MM/YYYY'
                                                            )}`}
                                                        />
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                            {
                                                ['week', 'month'].includes(getValues('frequency'))
                                                && !dataDetail?.is_daily &&
                                                <Grid item container style={{ marginTop: '16px' }}>
                                                    <Grid md={getValues('frequency') == 'week' ? 8 : 4} xs={12}>
                                                        <Box className={classes.boxSelect}>
                                                            <TypographyCustom
                                                                maxRow={3}
                                                                title={getValues('frequency') == 'week' ?
                                                                    'Các ngày trong tuần'
                                                                    : 'Các tháng'
                                                                }
                                                                content={getValues('frequency') == 'week' ?
                                                                    convertWeekDays(dataDetail?.selected_week_day) :
                                                                    convertMonths(dataDetail?.selected_month) || ''}
                                                                styleContent={{
                                                                    whiteSpace: 'pre-wrap'
                                                                }}
                                                            />
                                                        </Box>
                                                    </Grid>
                                                    {
                                                        getValues('frequency') == 'month' &&
                                                        <Grid md={4} xs={12}>
                                                            <Box className={classes.boxSelect}>
                                                                <TypographyCustom
                                                                    title={'Các ngày trong tháng'}
                                                                    content={getDayOfMonth()}
                                                                />
                                                            </Box>
                                                        </Grid>
                                                    }
                                                </Grid>
                                            }
                                        </CollapseTaskComponent>

                                        <Divider
                                            style={{ marginTop: '25px', marginBottom: '20px' }}
                                        />
                                    </>
                                )}
                                {/* thông tin khác */}
                                {typePage !== 'schedule' && (
                                    <CollapseTaskComponent
                                        title={t('Thông tin khác')}
                                        newCmsFunc={true}
                                        defaultShow
                                        style={{
                                            fontWeight: '600',
                                            fontSize: '20px',
                                            lineHeight: '140%',
                                            letterSpacing: '0px',
                                            color: '#151515',
                                            marginTop: '40px',
                                            marginBottom: '-24px',
                                        }}
                                    >
                                        <OtherInformation
                                            id={id}
                                            isDisabled={isDisabled}
                                            control={control}
                                            errors={errors}
                                            setValue={setValue}
                                            getValues={getValues}
                                            watch={watch}
                                            register={register}
                                            handleChangeFilterProfile={handleChangeFilterProfile}
                                            clearErrors={clearErrors}
                                        />
                                    </CollapseTaskComponent>
                                )}

                                {id && processWork && processWork.last_approval_request && (
                                    <div style={{ padding: '16px 0' }}>
                                        <ItemRichText text={processWork.request_text} />
                                    </div>
                                )}
                                {isShowResultApproved && processWork?.flag_workflow === true ? (
                                    <ResultDoneComponent
                                        statusWork={statusWork}
                                        processWork={lastApproved}
                                        handleActionsWork={handleActionsWork}
                                        generalInfo={detailWork?.general_info}
                                        isParent={isParent}
                                        userAvatar={processWork.created_by_avatar_url || ''}
                                    />
                                ) : null}
                            </Box>
                            <Box
                                style={{
                                    background: '#FFFFFF',
                                    borderRadius: 10,
                                    padding: 0,
                                    marginTop: 40,
                                    paddingTop: 0,
                                }}
                            >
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
                                    dataDetail={dataDetail}
                                />
                            </Box>
                        </Box>

                        <Box
                            className='zone-sidebar'
                            flex={{ xs: '1 1 100%', md: '0 0 32%' }}
                            style={{
                                marginTop: '30px',
                                marginLeft: '20px',
                            }}
                        >
                            {/* sidebar */}
                            {typePage === 'schedule' ? (
                                <SideBarSchedule dataDetail={dataDetail} />
                            ) : (
                                <Submit
                                    control={control}
                                    isTrueWL={isTrueWL}
                                    setIsTrueWL={setIsTrueWL}
                                    errors={errors}
                                    handleChangeFilterProfile={handleChangeFilterProfile}
                                    onChangeSearch={onChangeSearch}
                                    getValues={getValues}
                                    setValue={setValue}
                                    watch={watch}
                                    clearErrors={clearErrors}
                                    handleSearchListFundCode={handleSearchListFundCode}
                                    state={state}
                                    isDisabled={isDisabled}
                                    id={id}
                                    dataCreateProfile={
                                        typePage === 'schedule' ? dataDetail : dataCreateProfile
                                    }
                                    typePage={typePage}
                                    getDeadLineRequest={getDeadLineRequest}
                                    setParamsSearchUser={setParamsSearchUser}
                                    isSearchingUser={isSearchingUser}
                                    setIsSearchingUser={setIsSearchingUser}
                                    setServiceId={setServiceId}
                                    setTypeId={setTypeId}
                                    setCategoryId={setCategoryId}
                                    serviceId={serviceId}
                                    typeId={typeId}
                                    categoryId={categoryId}
                                    checkTypeNotWF={checkTypeNotWF}
                                />
                            )}
                        </Box>
                    </Box>

                    <FooterRequest
                        control={control}
                        isSaveTemplate={isSaveTemplate}
                        handleCancelWork={handleCancelWork}
                        handleSaveTemplate={handleSaveTemplate}
                        groupButton={
                            typePage === 'schedule'
                                ? renderButtonEditSchedule()
                                : renderGroupButton()
                        }
                    />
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
                        dataPayload={dataPayload}
                        closeDialogProcess={closeDialogProcess}
                    />
                </>
            ) : (
                <>
                    {!statusWork.isWorkDetailContent && !isShowDetail && (
                        <div className={classes.divNoData}>
                            t('ban_khong_co_quyen_xem_chi_tiet_cong_viec')
                        </div>
                    )}
                </>
            )}
        </PageComponent>
    );
}

NewCreateProFile.propTypes = {
    onClickSave: PropTypes.func,
};

export default NewCreateProFile;

const ButtonCustom = (props) => {
    const { titleButton, style, onClick, isDisable } = props;

    return (
        <Button disabled={isDisable} onClick={onClick} style={style}>
            {titleButton}
        </Button>
    );
};

const styleButton = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px 16px',
    fontStyle: 'normal',
    fontWeight: 'normal',
    fontSize: 14,
    lineHeight: '16px',
    minWidth: 70,
    height: 36,
    borderRadius: 4,
};

const styles = {
    btnAssignment: {
        ...styleButton,
        width: 120,
    },
    btnReceive: {
        ...styleButton,
        width: 120,
        outline: 'none',
        border: 'none',
    },
    btnReject: {
        ...styleButton,
        width: 120,
    },
    btnBack: {
        ...styleButton,
        width: 120,
    },
    btnRefuseCompleted: {
        ...styleButton,
        color: '#EB5757',
        width: 162,
    },
    btnConfirmCompleted: {
        ...styleButton,
        outline: 'none',
        bordwidth: 120,
    },
    btnWaiting: {
        ...styleButton,
        width: 162,
        outline: 'none',
        border: 'none',
    },
};
