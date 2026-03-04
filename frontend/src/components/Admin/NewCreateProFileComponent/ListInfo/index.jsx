import React, { memo, useEffect, useState, useMemo, useCallback } from 'react';
import { Box, Tabs, Tab, Typography } from '@material-ui/core';
import useStyles from './styles';
import Content from './Content';
import InfoMation from './InfoMation';
import UploadFileCustom from './UploadFile';
import { useDispatch, useSelector } from 'react-redux';
import { convertDataList, convertDataListDescription, handleDownLoadFile } from '@constants/shared';
import './style.css';
import ActionComponent from './ActionComponent';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useParams, useLocation } from 'react-router';
import TreeBusiness from './TreeBusiness';
import AddInfo from './AddInfo';
import * as workActions from '@actions/work';
import DialogComponent from '@helpers/DialogComponent';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import CommentAndAttachComponent from './CommentAndAttachment';
import GroupChannelRocketComponent from './GroupChannelRocket';
import DialogListFile from '@helpers/DialogListFile';
import TableRelatedFund from './TableRelatedFund';
import { useTranslation } from 'react-i18next';
import PreviewUploadFile from '@newCommon/PreviewUploadFile';
import icons from '@assets/icon';

const ListInfo = (props) => {
    const {
        typePage,
        errors,
        control,
        handleChangeFilterProfile,
        onChangeSearch,
        getValues,
        clearErrors,
        setError,
        setValue,
        dataCreateProfile,
        handleActionsWork,
        isDisabled,
        handleActionsWorkAprroved,
        isSearching,
        handleDataComment,
        dataComment,
        isReload,
        handleCheckTypeSupported,
        txtMaxFile,
        handleChangefileRejections,
        onClickUploadComment,
        handleDownloadFileComment,
        handleCheckFileMax,
        onClickSearchStaff,
        handleShowChat,
        createGroupChat,
        userLogged,
        errorElementId,
        setErrorElementId,
        watch,
        dataDetail,
    } = props;
    const { t } = useTranslation();
    const { id } = useParams();
    const location = useLocation();
    const { state } = location;
    const [tab, setTab] = useState(0);
    const dispatch = useDispatch();
    const classes = useStyles();
    const history = useHistory();
    const handleChange = (event, newValue) => {
        setTab(newValue);
    };

    const processWorkResponse = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    const processWork = processWorkResponse?.DATA?.DATA;
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
    //use selector
    const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
    const listFundConvert = listFundCenter && convertDataList(listFundCenter);
    const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];
    const listCommitmentConvert = listCommitment && convertDataList(listCommitment);
    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    const files = useSelector((state) => state?.work?.listFiles);
    // state
    const [isLoading, setIsLoading] = useState(false);
    const [isVisble, setIsVisible] = useState(false);

    React.useEffect(() => {
        if (dataCreateProfile?.budget_lines) {
            handleSetData(dataCreateProfile.budget_lines);
        }
    }, [dataCreateProfile?.budget_lines, listFundCenter, listCommitment, listDepartment]);

    // new loop
    React.useEffect(() => {
        if (dataCreateProfile?.budget_lines?.length === 0) {
            clearErrors('budget_lines');
            setValue('isAdvanceBudget', false);
        }
    }, [dataCreateProfile?.budget_lines?.length]);

    const checkAdvance = (item) => {
        return item.advance_amount > 0 && item.advance_amount - item.budget_amount > 0;
    };

    const handleSetData = (data) => {
        if (!_.isEmpty(data) && Array.isArray(data) && data?.length > 0) {
            const isHaveAdvance = data.every(checkAdvance);

            const isHaveOneAdvance = data.some((item) => item.advance_amount > 0);

            const isCreateWithAdvance =
                getValues().isAdvance && !isHaveAdvance && !isHaveOneAdvance;

            setValue('isAdvanceBudget', isCreateWithAdvance);

            setValue('budget_lines', data);
            data.map((item, index) => {
                if (item?.fund_center_id) {
                    const fundCenterDataSet = listFundConvert.find(
                        (ele) => ele.id == item.fund_center_id
                    );
                    setValue(`budget_lines.${index}.fund_center_id`, fundCenterDataSet);
                }
                if (item?.commitment_group_id) {
                    const fundCenterCommitment = listCommitmentConvert.find(
                        (ele) => ele.id === item.commitment_group_id
                    );
                    setValue(`budget_lines.${index}.commitment_group_id`, fundCenterCommitment);
                }
                if (item?.cost_department_id) {
                    const fundCenterDepartMent = listConvertDepartment.find(
                        (ele) => ele.id === item.cost_department_id
                    );
                    setValue(`budget_lines.${index}.cost_department_id`, fundCenterDepartMent);
                }
                setValue(`budget_lines.${index}.isAdvance`, isCreateWithAdvance);
                setValue(`budget_lines.${index}.is_fund`, getValues('is_fund'));
                setValue(`budget_lines.${index}.budget_amount`, item.budget_amount);
                setValue(
                    `budget_lines.${index}.advance_amount`,
                    item.advance_amount > 0 ? item.advance_amount : ''
                );
                if (dataCreateProfile?.related_fund_id) {
                    setValue(
                        `budget_lines.${index}.related_amount_advance`,
                        item?.related_amount_advance
                    );
                    setValue(
                        `budget_lines.${index}.related_amount_fund`,
                        item?.related_amount_fund
                    );
                }
                setValue(`budget_lines.${index}.isChecked`, item?.isChecked);
            });
        }
    };
    const handleOnChangeText = useCallback((fielName, content, contentLengt, editor) => {
        setValue('request_text', editor.getContent());
        setValue('request_text_validate', editor.getContent({ format: 'text' }));
        clearErrors('request_text');
    }, [setValue, clearErrors]);
    useEffect(() => {
        if (processWork) return handleSetValueDetail(processWork);
    }, [processWork?.id, processWork?.name_request, processWork?.request_text]);
    const handleSetValueDetail = (data) => {
        setValue('name_request', data?.name_request);
        setValue('request_text', data?.request_text);
        setValue('request_text_validate', data?.request_text || data?.request_text_validate);
        if (id) {
            setValue('partner_name', data?.partner_name ? data?.partner_name : '');
            setValue(
                'contract_department_sign',
                data?.contract_department_sign ? data?.contract_department_sign : ''
            );
        }
    };
    const handleChangeCreateSubtask = () => {
        history.push({ pathname: `${PATH_ROUTE.createSubrequest}/${id}` });
    };
    const handleChangeBudgetAdvance = () => {
        history.push({ pathname: `${PATH_ROUTE.createSubTaskCMS}/${id}` });
    };
    const listReason = useSelector((s) => s.work.fundReasons);

    useEffect(() => {
        if (id && dataCreateProfile?.short_name) {
            setValue(`short_name`, dataCreateProfile?.short_name);
        }

        if (dataCreateProfile?.note && dataCreateProfile?.note !== '') {
            setValue(`note`, dataCreateProfile?.note);
        }

        // Set expect_work_result từ dataCreateProfile
        if (dataCreateProfile?.expect_work_result) {
            setValue('expect_work_result', dataCreateProfile.expect_work_result);
        }
    }, [dataCreateProfile]);

    useEffect(() => {
        if (id && dataCreateProfile?.fund_reason_id && listReason) {
            const item =
                listReason && listReason.length > 0
                    ? listReason.find((i) => i.id === dataCreateProfile?.fund_reason_id)
                    : null;
            if (item && item?.id && item?.name !== '') {
                const itemOption = {
                    id: item.id,
                    label: item.name,
                    value: item?.id,
                };
                setValue(
                    `fund_reason_id`,
                    processWork && processWork?.type?.code === 'cms' ? itemOption : false
                );
            }
        }
    }, [dataCreateProfile, listReason, processWork]);

    const keyAddInfo = !id ? 3 : 4;
    const styleSubTask = {
        minWidth: '70px',
        marginRight: '3px',
        padding: 0,
        marginLeft: 2,
    };

    function arrayMin(arr) {
        return arr.reduce(function (p, v) {
            return p < v ? p : v;
        });
    }

    const dataParent = useSelector((state) => state?.work?.dataParentDetail);

    // const handleReverse = (data) => {
    //   if (Array.isArray(data) && data?.length > 0) {
    //     return _.reverse(data)
    //   }
    // };
    const dataTree = Object.keys(dataParent)?.length > 0 ? dataParent?.DATA : detailWorkV2;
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

    const onClose = () => {
        setIsVisible(false);
        dispatch(workActions.actionResetFile());
    };

    const handleClickFile = (item) => {
        handleDownLoadFile(item);
    };

    const renderContent = () => {
        return (
            <>
                <div className={classes.listFileModal}>
                    {Array.isArray(files) && files.length > 0 ? (
                        files.map((e) => {
                            return (
                                <div className={classes.list}>
                                    <div className={classes.groupList}>
                                        <img src={iconAttachActive} className={classes.iconFile} />
                                        <Typography noWrap className={classes.textFileModal}>
                                            {e?.file_name ? e.file_name : ''}
                                        </Typography>
                                    </div>
                                    <div className={classes.groupList}>
                                        <img
                                            src={iconDownloadFile}
                                            className={classes.iconFile}
                                            onClick={() => handleClickFile(e)}
                                        />
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div
                            style={{
                                marginTop: 24,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            Không có Tệp đính kèm
                        </div>
                    )}
                </div>
            </>
        );
    };
    const isFund = getValues()?.is_fund ? true : false;
    const isCreateNotFund = !id && !isFund;
    const isCreateHaveFund = !id && isFund;
    const isHaveInfoMationTable =
        dataCreateProfile?.budget_lines?.length > 0 && isFund ? true : false;

    const isTypeCms = id && processWork && processWork?.type?.code === 'cms';
    const isNotTypeCms = id && processWork?.type?.code !== 'cms';
    const isNewPage = !id && location.pathname === PATH_ROUTE.newCreateProfile;
    const handleChangeTab = (tab) => {
        setTab(tab);
        setErrorElementId('');
    };

    const checkRenderTab = (tab) => {
        if (errorElementId && errorElementId !== '') {
            if (errorElementId === 'name_request' || errorElementId === 'request_text_validate') {
                return 'isShowContent';
            }
            if (
                errorElementId === 'short_name' ||
                errorElementId === 'fund_reason_id' ||
                errorElementId === 'fund_lines' ||
                errorElementId === 'budget_lines'
            ) {
                return 'isShowInfoMation';
            }
        }
        if (isTypeCms) {
            if (processWork?.last_approval_request) {
                if (getValues()?.is_fund === true) {
                    switch (tab) {
                        case 0:
                            return 'isShowTree';
                        case 1:
                            return 'isShowInfoMation';
                        case 2:
                            return 'isShowFileUpload';
                        case 3:
                            return 'isShowComment';
                        case 4:
                            return 'isShowAddInfo';
                        case 5:
                            return 'isShowChat';
                        default:
                            return '';
                    }
                } else {
                    switch (tab) {
                        case 0:
                            return 'isShowTree';
                        case 1:
                            return 'isShowFileUpload';
                        case 2:
                            return 'isShowComment';
                        case 3:
                            return 'isShowAddInfo';
                        case 4:
                            return 'isShowChat';
                        default:
                            return '';
                    }
                }
            } else if (isHaveInfoMationTable) {
                switch (tab) {
                    case 0:
                        return 'isShowContent';
                    case 1:
                        return 'isShowInfoMation';
                    case 2:
                        return 'isShowTree';
                    case 3:
                        return 'isShowAction';
                    case 4:
                        return 'isShowFileUpload';
                    case 5:
                        return 'isShowComment';
                    case 6:
                        return 'isShowAddInfo';
                    case 7:
                        return 'isShowChat';
                    default:
                        return '';
                }
            } else {
                switch (tab) {
                    case 0:
                        return 'isShowContent';
                    case 1:
                        return 'isShowTree';
                    case 2:
                        return 'isShowAction';
                    case 3:
                        return 'isShowFileUpload';
                    case 4:
                        return 'isShowComment';
                    case 5:
                        return 'isShowAddInfo';
                    case 6:
                        return 'isShowChat';
                    default:
                        return '';
                }
            }
        } else if (typePage === 'schedule') {
            switch (tab) {
                case 0:
                    return 'isShowContent';
                case 1:
                    return 'isShowFileUpload';
                case 2:
                    return 'isShowComment';
                // case 3:
                //     return 'isShowChat';
                default:
                    return '';
            }
        } else {
            if (isNotTypeCms) {
                switch (tab) {
                    case 0:
                        return 'isShowContent';
                    case 1:
                        return 'isShowTree';
                    case 2:
                        return 'isShowAction';
                    case 3:
                        return 'isShowFileUpload';
                    case 4:
                        return 'isShowComment';
                    case 5:
                        return 'isShowChat';
                    default:
                        return '';
                }
            }
        }
        if (isCreateHaveFund) {
            switch (tab) {
                case 0:
                    return 'isShowContent';
                case 1:
                    return 'isShowInfoMation';
                case 2:
                    return 'isShowFileUpload';
                case 3:
                    return 'isShowAddInfo';
                case 4:
                    return 'isShowRelatedFund';
                default:
                    return '';
            }
        } else {
            switch (tab) {
                case 0:
                    return 'isShowContent';
                case 1:
                    return 'isShowFileUpload';
                case 2:
                    return 'isShowRelatedFund';
                default:
                    return '';
            }
        }
    };

    const isShowContent =
        checkRenderTab(tab) === 'isShowContent' || (tab === 0 && !id) ? 'block' : 'none';

    const isShowInfoMation =
        checkRenderTab(tab) === 'isShowInfoMation' || (isNewPage && tab === 1 && isFund)
            ? 'block'
            : 'none';

    const isShowTree = checkRenderTab(tab) === 'isShowTree' ? 'block' : 'none';

    const isShowAction = checkRenderTab(tab) === 'isShowAction' ? 'block' : 'none';

    const isShowComment = checkRenderTab(tab) === 'isShowComment' ? 'block' : 'none';

    const isShowFileUpload = checkRenderTab(tab) === 'isShowFileUpload' ? 'block' : 'none';

    const isShowAddInfo =
        checkRenderTab(tab) === 'isShowAddInfo'
            ? 'block'
            : isCreateNotFund && tab === 2 && isFund
            ? 'block'
            : 'none';

    const isShowRelatedFund = checkRenderTab(tab) === 'isShowRelatedFund' ? 'block' : 'none';

    const isShowChat = checkRenderTab(tab) === 'isShowChat' ? 'block' : 'none';
    let listTaskRender = [];

    if (typePage === 'schedule') {
        listTaskRender = listTabShowPageSchedule;
    } else {
        listTaskRender =
            id && processWork?.last_approval_request === true
                ? listLastApproved
                : id && processWork?.last_approval_request === true && isFund
                ? listLastApprovedHaveFund
                : isCreateHaveFund
                ? listDefault
                : isCreateNotFund
                ? listNotFund
                : isTypeCms && !isHaveInfoMationTable
                ? listNotFundDetail
                : isTypeCms && isHaveInfoMationTable
                ? listApprove
                : listTaskService;
    }
    
    // Khi edit mode, chỉ cho phép edit ở tab "Nội dung" và "Tệp đính kèm"
    // Các tab khác sẽ bị disabled
    const isEditMode = id || state?.id;
    const getIsDisabledForTab = (tabIndex) => {
        if (!isEditMode) {
            // Không phải edit mode, dùng isDisabled gốc
            return isDisabled;
        }
        
        // Edit mode: check tab hiện tại có phải "Nội dung" hoặc "Tệp đính kèm" không
        const currentTabName = listTaskRender[tabIndex];
        const editableTabs = ['noi_dung', 'file_dinh_kem'];
        
        if (currentTabName && editableTabs.includes(currentTabName)) {
            // Tab "Nội dung" hoặc "Tệp đính kèm": cho phép edit (dùng isDisabled gốc)
            return isDisabled;
        } else {
            // Các tab khác: luôn disabled
            return true;
        }
    };
    useEffect(() => {
        if (processWork?.last_approval_request) {
            setTab(0);
        }
    }, [processWork]);
    useEffect(() => {
        if (errorElementId && errorElementId !== '') {
            if (checkRenderTab() === 'isShowContent') {
                setTab(0);
            }
            if (checkRenderTab() === 'isShowInfoMation') {
                setTab(1);
            }
            let elem = document.getElementById(errorElementId);
            if (elem) {
                elem.scrollIntoView();
            }
        }
    }, [errorElementId]);

    const getListIdsReturn = (listIds) => {
        setValue(
            'returned_request_ids',
            listIds?.filter((i) => !i?.is_add).map((i) => i?.id)
        );
    };

    const hiddenIndexes = ['thong_tin_ngan_sach', 'thong_tin_bo_sung'];
    // const hiddenIndexes = [];

    return (
        <Box className={classes.root}>
            <nav className='left'>
                {Array.isArray(listTaskRender) &&
                    listTaskRender.map((item, originalIndex) => {
                        // Bỏ qua nếu nằm trong danh sách cần ẩn
                        if (hiddenIndexes.includes(item)) return null;

                        const isSelected = tab === originalIndex;
                        const isSubTask = item === t('tac_vu');
                        const isUploadFileBudget =
                            item === t('file_dinh_kem') && id && getValues().is_fund;

                        return (
                            <p
                                key={originalIndex}
                                className={`tab ${isSelected ? 'selected' : ''}`}
                                onClick={() => handleChangeTab(originalIndex)}
                                style={
                                    isSubTask
                                        ? styleSubTask
                                        : {
                                              minWidth: 'unset',
                                              marginLeft: isUploadFileBudget ? '-4px' : '-1px',
                                              zIndex: listTaskRender.length - originalIndex,
                                          }
                                }
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  {t(item)}
                                {
                                  (item === 'file_dinh_kem' && dataCreateProfile?.files?.length == 0)
                                  ? <img src={icons.dangerTriangle} width={20} height={20} /> 
                                  : null
                                }
                                </span>
                            </p>
                        );
                    })}
            </nav>
            <div style={{ display: isShowContent }}>
                <Content
                    key={`content-${id || 'create'}-${location.pathname}`}
                    typePage={typePage}
                    control={control}
                    errors={errors}
                    clearErrors={clearErrors}
                    setError={setError}
                    setValue={setValue}
                    dataCreateProfile={dataCreateProfile}
                    handleOnChangeText={handleOnChangeText}
                    getValues={getValues}
                    isDisabled={isDisabled}
                    handleChangeFilterProfile={handleChangeFilterProfile}
                />
            </div>
            {/* {
                <div style={{ display: isShowInfoMation }}>
                    <InfoMation
                        dataCreateProfile={dataCreateProfile}
                        handleChangeFilterProfile={handleChangeFilterProfile}
                        onChangeSearch={onChangeSearch}
                        getValues={getValues}
                        errors={errors}
                        control={control}
                        setValue={setValue}
                        isDisabled={isDisabled}
                        isSearching={isSearching}
                        watch={watch}
                    />
                </div>
            } */}
            <div style={{ display: isShowTree }}>
                <TreeBusiness
                    isDisabled={getIsDisabledForTab(tab)}
                    listSubTaskSort={list}
                    handleActionsWork={handleActionsWork}
                    handleActionsWorkAprroved={handleActionsWorkAprroved}
                    setIsVisible={setIsVisible}
                    setIsLoading={setIsLoading}
                    detailWorkV2={detailWorkV2}
                />{' '}
            </div>
            <div style={{ display: isShowAction }}>
                <ActionComponent
                    isDisabled={getIsDisabledForTab(tab)}
                    subTaskWork={processWork?.subtask}
                    listSubTaskSort={list}
                    handleChangeCreateSubtask={handleChangeCreateSubtask}
                    detailWorkV2={detailWorkV2}
                    handleActionsWork={handleActionsWork}
                />
            </div>

            <div style={{ display: isShowFileUpload }}>
                {typePage === 'schedule' ? (
                    <PreviewUploadFile title='Hồ sơ gốc' files={dataDetail?.attachments} />
                ) : (
                    <UploadFileCustom
                        isDisabled={isDisabled}
                        handleChangeFilterProfile={handleChangeFilterProfile}
                        dataCreateProfile={dataCreateProfile}
                        typePage={typePage}
                        errors={errors}
                        control={control}
                        setValue={setValue}
                        appendStyle={{ marginBottom: '150px' }}
                    />
                )}
            </div>
            {id && (
                <div
                    style={{
                        display: isShowComment,
                    }}
                >
                    <CommentAndAttachComponent
                        stateComment={dataComment}
                        isReload={isReload}
                        handleCheckFileMax={handleCheckFileMax}
                        handleCheckTypeSupported={handleCheckTypeSupported}
                        txtMaxFile={txtMaxFile}
                        handleChangefileRejections={handleChangefileRejections}
                        dataComment={processWork?.history || []}
                        handleDataComment={handleDataComment}
                        onClickUploadComment={onClickUploadComment}
                        handleDownloadFile={handleDownloadFileComment}
                        control={control}
                        setValue={setValue}
                        getValues={getValues}
                    />
                </div>
            )}

            <div
                style={{
                    display: isShowAddInfo,
                }}
            >
                <AddInfo isDisabled={getIsDisabledForTab(tab)} control={control} setValue={setValue} />{' '}
            </div>
            <div
                style={{
                    display: isShowChat,
                }}
            >
                <GroupChannelRocketComponent
                    user_id={userLogged}
                    handleShowChat={handleShowChat}
                    onClickSearchStaff={onClickSearchStaff}
                    createGroupChat={createGroupChat}
                />
            </div>
            <DialogListFile
                openDialog={isVisble}
                onCloseDialog={onClose}
                loading={isLoading}
                handleClickFile={handleClickFile}
                files={files}
                isPreview={true}
            />
            <div
                style={{
                    display: isShowRelatedFund,
                }}
            >
                <TableRelatedFund
                    control={control}
                    handleGetData={getListIdsReturn}
                    setValue={setValue}
                    isDisabled={getIsDisabledForTab(tab)}
                    style={{ marginBottom: '150px' }}
                />
            </div>
        </Box>
    );
};

ListInfo.propTypes = {};

export default ListInfo;
const listDefault = [
    'noi_dung',
    'thong_tin_ngan_sach',
    'file_dinh_kem',
    'thong_tin_bo_sung',
    'ho_so_lien_quan',
];
const listNotFund = ['noi_dung', 'file_dinh_kem', 'to_trinh_lien_quan'];

const listTabShowPageSchedule = ['noi_dung'];
const listNotFundDetail = [
    'noi_dung',
    'ket_qua_xu_ly',
    'tac_vu',
    'file_dinh_kem',
    'noi_dung_trao_doi',
    'thong_tin_bo_sung',
    'nhom_trao_doi',
];
const listApprove = [
    'noi_dung',
    'thong_tin_ngan_sach',
    'ket_qua_xu_ly',
    'tac_vu',
    'file_dinh_kem',
    'noi_dung_trao_doi',
    'thong_tin_bo_sung',
    'nhom_trao_doi',
];

const listTaskService = [
    'noi_dung xử lý',
    'ket_qua_xu_ly',
    'tac_vu',
    'file_dinh_kem',
    'noi_dung_trao_doi',
    'nhom_trao_doi',
];

const listLastApproved = [
    'ket_qua_xu_ly',
    'file_dinh_kem',
    'noi_dung_trao_doi',
    'thong_tin_bo_sung',
    'nhom_trao_doi',
];

const listLastApprovedHaveFund = [
    'ket_qua_xu_ly',
    'thong_tin_ngan_sach',
    'file_dinh_kem',
    'noi_dung_trao_doi',
    'thong_tin_bo_sung',
    'nhom_trao_doi',
];
