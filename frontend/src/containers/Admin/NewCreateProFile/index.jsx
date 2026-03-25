import * as React from 'react';
import { bindActionCreators, compose } from 'redux';
import { connect, useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation, useParams, withRouter } from 'react-router';
import { useState, useEffect, useCallback, useRef } from 'react';
import * as _ from 'lodash';
import * as getThemeAction from '@actions/theme';
import * as getReasonAction from '@actions/reason';
import * as getCategoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as getfundCenterAction from '@actions/fundCenter';
import * as getCommitmentAction from '@actions/commitment';
import * as workAction from '@actions/work';
import * as uploadFileAction from '@actions/uploadFile';
import * as taskAction from '@actions/task';
import { getUserInfoAruze, setBubbleChatSession } from '@commons/storage';
import * as personnelActions from '@actions/personnel';
import NewCreateProFile from '@components/Admin/NewCreateProFileComponent/index';
import EditSchedule from '@components/Admin/NewCreateProFileComponent/editSchedule';
import { dataDefaultCreateProfile } from './constants';
import {
    convertTimeStampLocalToUTC,
    convertDateStringLocalToISOUTC,
    convertObjectValue,
} from '@constants/shared';
import moment from 'moment';
import * as getListRequestAction from '@actions/configurationTopic';
import * as chatActions from '@actions/chat';
import * as commentActions from '@actions/comment';
import * as slaActions from '@actions/SLA';
import * as searchActions from '@actions/search';
import * as commonActions from '@actions/common';
import { makeId } from '@commons/utils';
import { convertNameGroup, isTop3TimeStamp, toastFail, toastSuccess } from '@commons/utils';
import { downloadFileRequest, getWorkStartApi } from '@services/apis/work';
import { getDetailScheduleRequest } from '@actions/scheduleRequest';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { commonApi } from '@services/apis/common';
import { SIDEBAR_TYPE, PAGE_ROOT, COMPONENT_TYPE } from '@components/PlanManagement/constant';
import * as settingCommonAction from '@services/actions/settingCommon';

const NewCreateProFileContainer = (props) => {
    const {
        handleUpdateSchedule,
        handleCancelSchedule,
        getConfigInfoActionCreators,
        getThemeActionCreators,
        getCategoryActionCreators,
        getReasonActionCreators,
        getfundCenterActionCreators,
        getCommitmentActionCeators,
        departmentActionCreators,
        workActionCreators,
        topicActionsCreators,
        UploadFileActionCreators,
        taskActionCreators,
        personnelActionsCreators,
        commentActionCreators,
        searchActionCreators,
        chatActionCreators,
        slaActionCreators,
        commonActionCreators,
        typePage,
        isEditPage,
    } = props;
    const history = useHistory();
    const dispatch = useDispatch();
    // account hiện tại
    const {
        formState: { errors },
        control,
        getValues,
        setValue,
    } = useForm({
        resolver: yupResolver(),
    });
    const currentUser = getUserInfoAruze()?.login;
    const userInfoAruze = getUserInfoAruze();
    const userProfile = getUserInfoAruze();
    const [serviceId, setServiceId] = useState(null);
    const [biddingRequest, setBiddingRequest] = useState(undefined);
    const [typeId, setTypeId] = useState(null);
    const [categoryId, setCategoryId] = useState(null);
    const [partnerDepartmentId, setPartnerDepartmentId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
    const processWorkResponse = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    const processWork = processWorkResponse?.DATA?.DATA;
    // add group chat
    const dataGroupChat = useSelector((state) => state?.chat?.dataListChatChannel);
    const dataDetailApprovedInfo = useSelector((state) => state?.work?.dataDetailApprovedInfo);
    const attributesList = useSelector((state) => state.configTopic.listAttributes);
    const InfoSLA = useSelector((state) => state.SLA.dataInfoSLA);
    const dataCreateChannel = useSelector((state) => state?.chat?.dataCreateChannel);

    const listChannelsSelected = useSelector((state) => state?.chat?.listChannelsSelected);
    const [listFundAll, setListFundAll] = React.useState({
        page: 1,
        listData: [],
        hasMore: true,
    });
    const [listCommitmentAll, setListCommitmentAll] = React.useState({
        page: 1,
        listData: [],
        hasMore: true,
    });
    const [dataSearchAll, setDataSearchAll] = React.useState({
        page: 1,
        listData: [],
        hasMore: true,
    });
    const listDepartment = useSelector((s) => s.work.dataRequestListDeparment);
    const isStatusSuccessReject = useSelector((state) => state.work.status.isRejectWork);

    const dataListTaskByRequestId = useSelector((state) => state.task.dataListTaskByRequestId);
    const dataListTask = useSelector((state) => state.task.dataListTask) || [];
    const isReloadComment = useSelector((state) => state?.comment?.status?.isReload);
    const isCreateChannelRocket = useSelector((state) => state?.chat?.status?.isCreatedChannel);
    const listMemberRocket = useSelector((state) => state?.chat?.listMemberRocket);
    const listTheme = useSelector((state) => state.theme.dataListTheme);
    const [processWorkFlow, setProcessWorkFlow] = useState(false);
    const [idClone, setIdClone] = useState(null);
    const [statusWork, setStatusWork] = useState(false);
    const [savedDataCloneWork, setSavedDataCloneWork] = useState(null);
    const [channelIDs, setChannelIds] = useState([]);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [txtMaxFile, setTxtMaxFile] = useState('');
    const [deliverableItem, setDeliverableItem] = useState(null);
    const [dataRequire, setDataRequire] = useState([]);
    const [dataUpdateWorkList, setDataUpdateWorkList] = useState([]);
    const [isWorkStartSuccess, setIsWorkStartSuccess] = useState(false);
    const [department, setDepartment] = React.useState([]);
    const [isVisibleDone, setIsVisibleDone] = useState(false);
    const [currentId, setCurrentId] = useState('');
    const [serviceChangeID, setServiceChangeID] = useState('');
    const [duplicateTypeID, setDuplicateTypeID] = useState(null);
    const [dataComment, setDataComment] = useState({
        comment: '',
        files: [],
        errorFiles: [],
        fileRejections: [],
        isCheckfileMax: true,
        isCheckTypeFileNotSupported: true,
    });
    const [listAcceptFiles, setlistAcceptFiles] = useState([]);
    const [listErrorFiles, setlistErrorFiles] = useState([]);
    const [listfileRejections, setlistfileRejections] = useState([]);
    const [errorElementId, setErrorElementId] = useState('');
    const [isLoadingBindingClone, setIsLoadingBindingClone] = React.useState(false);

        // Set Breadcrumb
        useEffect(() => {
          // Set breadcrumb for news list page
          dispatch(
              settingCommonAction.setBreadcrumb([
                  { label: 'EWG', path: '/home-page' },
                  { label: 'Công việc', path: PATH_ROUTE.dashboard },
                  { label: isEditPage ? 'Chỉnh sửa công việc định kỳ' : typePage === 'schedule' ? 'Chi tiết công việc định kỳ' : 'Tạo mới tờ trình' },
              ])
          );
          return () => {
              dispatch(settingCommonAction.clearBreadcrumb());
          };
      }, [isEditPage]);

    const listNewAttribute =
        Array.isArray(attributesList.attribute) && attributesList.attribute.length > 0
            ? attributesList.attribute
            : [];
    const listConvertAttribute =
        listNewAttribute.length > 0
            ? listNewAttribute.map((item) => {
                  return {
                      id: item?.attribute_id,
                      label: item?.attribute,
                      value: item?.attribute_id,
                      value_ids:
                          Array.isArray(item?.value_ids) &&
                          item?.value_ids?.length > 0 &&
                          item?.value_ids.map((v) => {
                              return convertObjectValue(v);
                          }),
                  };
              })
            : [];
    const budgetRecods = useSelector((s) => s.work.listFundCode);
    const listBudgetRecords = budgetRecods?.DATA;
    const { id } = useParams();
    let request_id = +id;
    const [dataCreateProfile, setDataCreateProfile] = useState(dataDefaultCreateProfile);
    const [isFund, setIsFund] = useState(false);

    const location = useLocation();
    const { state } = location;

    const idPlanConfig = new URLSearchParams(location.search).get('idPlanConfig') || state?.planId;
    const targetId = new URLSearchParams(location.search).get('targetId'); // Lấy targetId từ URL query params
    const taskId = new URLSearchParams(location.search).get('taskId') || state?.taskId;
    const requestAssignState = useSelector((state) => state.requestAssign?.requestAssignState);

    useEffect(() => {
        if (id) {
            getWorkDetail(+id);
        }
    },[id]);


    useEffect(() => {
        dispatch(getThemeAction.resetThemeGroupBy());
    }, []);

    useEffect(() => {
        if (
            detailWorkV2 &&
            Object.keys(detailWorkV2)?.length > 0 &&
            detailWorkV2?.flag_approved === true
        ) {
            getDetailApproved(+id);
        }
    }, [detailWorkV2]);
    const getDetailApproved = (request_id) => {
        const { getDetailApprovedInfo } = workActionCreators;
        getDetailApprovedInfo({ request_id });
    };


    const getDetailFrequencyWork = (id) => {
        dispatch(
            getDetailScheduleRequest({
                login: userInfoAruze.login,
                schedule_id: parseInt(id),
            })
        );
    };

    const getWorkDetail = (request_id) => {
        const {
            workDetailContent,
            getWorkDetail,
            getWorkDetailV2,
            getDetailApprovedInfo,
            getWorkDetailNewV2,
        } = workActionCreators;
        const { getUrgencyConfig, getImpactConfig } = getConfigInfoActionCreators;

        if (typePage === 'schedule') {
            const payload = {
                login: currentUser,
                limit: 100,
                page: 1,
                type_menu: 'cms',
                request_type: 'cms',
                type_id: request_id,
            };
            getDetailFrequencyWork(request_id);
            getUrgencyConfig({ ...payload, config_type: 'urgency', check_config_request_rule: true });
            getImpactConfig({ ...payload, config_type: 'impact', check_config_request_rule: true });
        } else {
            getWorkDetailNewV2({
                login: currentUser,
                id: +request_id,
                org_level: 4, // level phòng ban để group
            });
        }
    };

    // useEffect(() => {
    //   if (detailWorkV2 && detailWorkV2?.parent_id && detailWorkV2?.parent_id?.id)
    //     return handleGetDataParent(detailWorkV2?.parent_id?.id);
    // }, [detailWorkV2]);

    // const handleGetDataParent = (id) => {
    //   const { actionGetParent } = workActionCreators;
    //   actionGetParent({ login: currentUser, id:+id, org_level: 4 });
    // };
    const workStatus = useSelector((state) => state.work.status);
    const dataCloneWork = useSelector((s) => s.work.dataCloneWork);
    const workErrors = useSelector((state) => state.work.errors);
    const prevIsLoadingCloneRef = useRef(false);
    /** Sau clone thành công: đang chờ get_data_for_detail_api; tắt loading khi có processWork hoặc lỗi detail. */
    const awaitingDetailAfterCloneRef = useRef(false);
    const errorsSnapshotBeforeDetailRef = useRef(null);

    /**
     * Chỉ tắt loading khi clone_request thất bại.
     * Khi clone thành công: giữ loading cho đến khi get_data_for_detail_api xong (ProfileInfomation set false khi có processWork).
     */
    useEffect(() => {
        const loading = workStatus?.isLoadingClone;
        if (prevIsLoadingCloneRef.current === true && loading === false) {
            if (!workStatus.isCloneWork) {
                setIsLoadingBindingClone(false);
            }
        }
        prevIsLoadingCloneRef.current = loading;
    }, [workStatus?.isLoadingClone, workStatus?.isCloneWork]);

    useEffect(() => {
        // get data clone TODO
        const { isCloneWork } = workStatus;
        if (isCloneWork) {
            // Lưu dataCloneWork vào state local trước khi reset
            if (dataCloneWork && Object.keys(dataCloneWork).length > 0) {
                setSavedDataCloneWork(dataCloneWork);
            }
            setBiddingRequest(dataCloneWork?.bid_forwarding_request_id);
            errorsSnapshotBeforeDetailRef.current = workErrors;
            awaitingDetailAfterCloneRef.current = true;
            getWorkDetail(state && state?.id ? state?.id : idClone ? +idClone : null);
            workActionCreators.resetWork();
        }
    }, [workStatus]);

    /** Clone thành công + get_data_for_detail_api lỗi: tắt loading (không có processWork). */
    useEffect(() => {
        if (!awaitingDetailAfterCloneRef.current || !isLoadingBindingClone) {
            return;
        }
        if (workErrors && workErrors !== errorsSnapshotBeforeDetailRef.current) {
            setIsLoadingBindingClone(false);
            awaitingDetailAfterCloneRef.current = false;
        }
    }, [workErrors, isLoadingBindingClone]);

    /** Đồng bộ ref khi đã có chi tiết (ProfileInfomation cũng gọi setIsLoadingBindingClone(false)). */
    useEffect(() => {
        if (!idClone || !processWork) {
            return;
        }
        const pid = processWork?.id ?? processWork?.request_id;
        if (pid != null && +pid === +idClone) {
            awaitingDetailAfterCloneRef.current = false;
        }
    }, [processWork, idClone]);

    useEffect(() => {
        if (id && processWork) {
            const listFileUploaded =
                processWork?.list_attachment_url && processWork?.list_attachment_url?.length > 0
                    ? processWork?.list_attachment_url?.map((i) => {

                return {
                    name: i.file_name,
                    url: i.attachment_url,
                    user: i.user_name,
                    date: i.write_date,
                    id: i.attachment_id,
                };

            })
            : [];
            setDataCreateProfile({ ...dataCreateProfile, files: listFileUploaded });
        }
    }, [processWork]);

    useEffect(() => {
        if (processWork && attributesList) {
            const { attribute_value_ids } = processWork;
            if (Array.isArray(attribute_value_ids) && attribute_value_ids.length > 0) {
                const listIdAttributesDetail =
                    listConvertAttribute?.length > 0 ? listConvertAttribute?.map((e) => e.id) : [];

                // Fix bug list attribute trả ra bị lệch vị trí so với attribute_value_ids
                const temp = [];
                listIdAttributesDetail.forEach((attId) => {
                    const item = attribute_value_ids.find((att) => att.attribute?.id === attId);
                    if (item) temp.push(item);
                });
                const list_attribute_value_id =
                    Array.isArray(temp) && temp?.length > 0 ? temp.map((item) => item?.id) : [];
                setDataCreateProfile({
                    ...dataCreateProfile,
                    list_attribute_id: listIdAttributesDetail,
                    list_attribute_value_id: list_attribute_value_id,
                });
            }
        }
    }, [processWork, attributesList]);

    useEffect(() => {
        if (processWork && Object.keys(processWork).length > 0){
            return convertDataDetail(processWork);
        }
    }, [processWork]);

    // Set expect_work_result từ savedDataCloneWork khi có dữ liệu clone
    useEffect(() => {
        if (savedDataCloneWork?.expect_work_result) {
            const expectWorkResult = savedDataCloneWork.expect_work_result;
            // Cập nhật dataCreateProfile nếu chưa có expect_work_result
            if (dataCreateProfile && (!dataCreateProfile.expect_work_result || dataCreateProfile.expect_work_result === '')) {
                setDataCreateProfile((prev) => ({
                    ...prev,
                    expect_work_result: expectWorkResult,
                }));
            }
            // Set vào form
            setValue('expect_work_result', expectWorkResult);
        }
    }, [savedDataCloneWork]);
    const convertDataDetail = (data) => {
        setServiceId(data?.service_id?.id);
        setTypeId(data?.request_type?.id);
        setCategoryId(data?.category_id?.id);
        const impact =
            data?.default_impact?.length > 0
                ? data?.default_impact?.find((i) => i.active)?.code
                : '1';
        const urgency =
            data?.default_urgency?.length > 0
                ? data?.default_urgency?.find((i) => i.active)?.code
                : '1';
        // Lấy expect_work_result từ processWork, nếu không có thì lấy từ savedDataCloneWork (đã lưu trước khi reset)
        // Sử dụng savedDataCloneWork thay vì dataCloneWork vì dataCloneWork đã bị reset thành {}
        const cloneData = savedDataCloneWork || dataCloneWork;
        const expectWorkResult = data?.expect_work_result 
            || cloneData?.expect_work_result 
            || '';
        setDataCreateProfile({
            ...dataCreateProfile,
            service_id: data?.service_id.id,
            type_id: data?.request_type.id,
            category_id: data?.category_id.id,
            default_impact: impact,
            default_urgency: urgency,
            short_name: data?.short_name,
            fund_reason: data?.fund_reason,
            urgency_reason: data?.urgency_reason || '',
            expect_work_result: expectWorkResult,
        });
        // Set giá trị vào form để hiển thị trong input
        if (expectWorkResult) {
            setValue('expect_work_result', expectWorkResult);
        }
    };

    // set isFund

    useEffect(() => {
        if (listTheme && processWork && Object.keys(processWork)?.length > 0) {
            const { request_type } = processWork;
            const { id } = request_type;
            const is_fund =
                Array.isArray(listTheme) &&
                listTheme?.length > 0 &&
                listTheme.find((i) => i.id === id)?.is_fund;
            setIsFund(is_fund);
        }
    }, [listTheme, processWork]);

    useEffect(() => {
        if (processWork && listBudgetRecords) {
            const { fund_lines } = processWork;
            if (Array.isArray(fund_lines) && fund_lines?.length > 0) {
                if (fund_lines[0]?.name) {
                    const list =
                        listBudgetRecords?.length > 0
                            ? listBudgetRecords.find(
                                  (item) => item?.code === fund_lines[0]?.fund_id?.name
                              )?.fund_lines
                            : [];

                    const totalAmoutFund =
                        list?.length > 0
                            ? list.map((i) => i.amount_fund).reduce((p, c) => p + c)
                            : 0;
                    const totalAdvanceFund =
                        list?.length > 0
                            ? list.map((i) => i.amount_advance).reduce((p, c) => p + c)
                            : 0;
                    setDataCreateProfile({
                        ...dataCreateProfile,
                        related_amount_fund: totalAmoutFund,
                        related_amount_advance: totalAdvanceFund,
                    });
                }
            }
        }
    }, [processWork, budgetRecods]);
    // Effect các list không điều kiện

    // useEffect(() => {
    //     getListDataService();
    // }, []);
    // refactor call api
    useEffect(() => {
        if (isFund) {
            getListDataUnConditioned();
            getListReason();
        }
    }, [isFund]);
    const getListDataUnConditioned = () => {
        const { getListFundCenter } = getfundCenterActionCreators;
        const { getListDepartment } = departmentActionCreators;
        const { getListReason } = getReasonActionCreators;
        const { getListCommitment } = getCommitmentActionCeators;
        const payload = {
            login: currentUser,
            limit: 100, // todo next page select
            page: 1,
        };
        getListFundCenter(payload);
        getListReason(payload);
        getListCommitment(payload);
        getListDepartment(payload);
    };

    // func lấy nhóm chức năng
    const getListDataService = () => {
        const { getConfigInfo } = getConfigInfoActionCreators;
        const payload = {
            login: currentUser,
            type_menu: 'cms',
            config_type: 'service', // cms => ho so, service desk => dich vu ho tro, task => giao việc
            limit: 100, // todo next page select
            page: 1,
            check_config_request_rule: true,
        };
        getConfigInfo(payload);
    };

    useEffect(() => {
        dispatch(
            departmentAction.getDocumentTypeListAction({
                login: userInfoAruze?.login,
                params: {
                    limit: 100,
                    keyword: '',
                    page: 1,
                },
            })
        );
    }, []);

    // effect get list chức năng nhiệm vụ
    // useEffect(() => {
    //   if (serviceId) {
    //     const payloadTest = {
    //       login: currentUser,
    //       type_menu: 'cms',
    //       service_ids: [parseInt(serviceId)],
    //       limit: 100, // todo next page select
    //       page: 1,
    //     }
    //     getListDataTheme(payloadTest);
    //   }
    // }, [serviceId]);
    // const getListDataTheme = (payload) => {
    //   const { getListThemeGroupBy } = getThemeActionCreators;
    //   getListThemeGroupBy(payload);
    // };
    // effect get list lcv , thuộc tính

    useEffect(() => {
        if (typeId) {
            handleGetListDataByTypeId(typeId);
        }
    }, [typeId]);

    useEffect(() => {
        if (typeId && categoryId) {
            getListAttributes(typeId, categoryId);
        }
    }, [typeId, categoryId]);
    const handleGetListDataByTypeId = (id) => {
        // action dispatch get value
        const { getUrgencyConfig, getImpactConfig, getAttributeConfig } =
            getConfigInfoActionCreators;

        const { getListCategory } = getCategoryActionCreators;
        const payload = {
            login: currentUser,
            limit: 100,
            page: 1,
            type_menu: 'cms',
            request_type: 'cms',
            type_id: +id,
            check_config_request_rule: true,
        };

        // call dispatch
        getListCategory(payload);
        getUrgencyConfig({ ...payload, config_type: 'urgency' });
        getImpactConfig({ ...payload, config_type: 'impact' });
        // getListAttributes(+id);
    };
    // effect get list người chủ trì
    useEffect(() => {
        if (partnerDepartmentId) {
            handleGetListUserByDepartmentId(partnerDepartmentId);
        }
    }, [partnerDepartmentId]);

    const handleGetListUserByDepartmentId = (id) => {
        const { getUserDepartment } = departmentActionCreators;
        const payload = {
            login: currentUser,
            limit: 50,
            partner_department_id: Number(id),
            page: 1,
        };
        getUserDepartment(payload);
    };
    const handleChangeFilterProfile = (key, value) => {
        if (key === 'request_text') {
            const currentData = { ...dataCreateProfile };
            setDataCreateProfile({ ...currentData, request_text: value });
        }
        if (key === 'name_request') {
            const currentData = { ...dataCreateProfile };
            setDataCreateProfile({ ...currentData, name_request: value });
        }
        if (key === 'expect_work_result') {
            const currentData = { ...dataCreateProfile };
            setDataCreateProfile({ ...currentData, expect_work_result: value });
        }
        if (key === 'refreshAdvance') {
            const currentData = { ...dataCreateProfile };
            currentData.budget_lines =
                currentData?.budget_lines?.length > 0
                    ? currentData?.budget_lines.map((bud) => {
                          let advance_amount = '';
                          if (bud?.is_fund_related) {
                              advance_amount = bud?.related_amount_advance;
                          }
                          return { ...bud, advance_amount };
                      })
                    : [];
            setDataCreateProfile({ ...currentData });
        }
        if (key === 'service_id') {
            setServiceId(value?.value);
            setServiceChangeID(value?.value);
            setTypeId(null);
            setCategoryId(null);
            setDataCreateProfile({
                ...dataCreateProfile,
                type_id: null,
                category_id: null,
                service_id: value?.value ? +value?.value : null,
                attributes: [],
                author_department_id: userProfile?.department_id,
            });
        }
        if (key === 'type_id') {
            setTypeId(value?.value);
            setIsFund(value?.is_fund);
            setCategoryId(null);
            //check chọn lại chức năng nhiệm vụ đã chọn trước
            if (duplicateTypeID !== value?.data?.id) {
                setDataCreateProfile({
                    ...dataCreateProfile,
                    type_id: value?.value ? +value?.value : null,
                    category_id: null,
                    budget_lines: [],
                    list_attribute_value_id: [],
                });
            }
            setDuplicateTypeID(value?.data?.id);
        }
        if (key === 'category_id') {
            setCategoryId(value?.value);
            setDataCreateProfile({
                ...dataCreateProfile,
                category_id: value?.value ? +value?.value : null,
                list_attribute_value_id: [],
            });
        }

        if (key === 'document_type_id') {
            setCategoryId(value?.value);
            setDataCreateProfile({
                ...dataCreateProfile,
                document_type_id: value?.value ? +value?.value : null,
            });
        }
        if (key === 'partner_department_id') {
            setPartnerDepartmentId(value?.value);
            setDataCreateProfile({
                ...dataCreateProfile,
                partner_department_id: value?.value ? +value?.value : null,
            });
        }
        if (key === 's_user_id') {
            setDataCreateProfile({
                ...dataCreateProfile,
                s_user_id: value?.value ? +value?.value : null,
            });
        }
        if (key === 'attributes') {
            const currentData = { ...dataCreateProfile };
            currentData.list_attribute_value_id[value?.position] =
                value?.value_id && value?.value_id?.id ? +value.value_id.id : null;
            setDataCreateProfile(currentData);
        }
        if (key === 'default_impact') {
            const currentData = { ...dataCreateProfile };

            (currentData.default_impact = value && value?.value ? String(value?.value) : null),
                setDataCreateProfile(currentData);
        }
        if (key === 'default_urgency') {
            const currentData = { ...dataCreateProfile };

            (currentData.default_urgency = value && value?.value ? String(value?.value) : null),
                setDataCreateProfile(currentData);
        }
        if (key === 'fund_center_id') {
            const currentData = { ...dataCreateProfile };

            const { position, item } = value;

            currentData.budget_lines[position].fund_center_id = item;

            return setDataCreateProfile(currentData);
        }
        if (key === 'commitment_group_id') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;
            currentData.budget_lines[position].commitment_group_id = item;

            setDataCreateProfile(currentData);
        }
        if (key === 'cost_department_id') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;

            currentData.budget_lines[position].cost_department_id = +item?.id;

            setDataCreateProfile(currentData);
        }
        if (key === 'newFileds') {
            const currentData = { ...dataCreateProfile };
            const payload = {
                fund_center_id: value?.fund_center_id,
                commitment_group_id: value?.commitment_group_id,
                budget_amount: value?.budget_amount,
                advance_amount: value?.advance_amount,
                isChecked: value?.isChecked,
                residual_amount: '',
                related_amount_advance: value?.related_amount_advance,
                related_amount_fund: value?.related_amount_fund,
                cost_department_id: null,
            };
            if (Array.isArray(currentData?.budget_lines) && currentData?.budget_lines?.length > 0) {
                currentData?.budget_lines?.push(payload);
                setDataCreateProfile(currentData);
            } else {
                const array = [];
                array.push(payload);
                setDataCreateProfile({ ...currentData, budget_lines: array });
            }
        }
        if (key === 'deleteFileds') {
            const currentData = { ...dataCreateProfile };
            currentData.budget_lines.splice(value, 1);

            setDataCreateProfile({ ...currentData });
        }
        if (key === 'advance_amount') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;
            currentData.budget_lines[position].advance_amount = item;
            setDataCreateProfile(currentData);
        }
        if (key === 'budget_amount') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;

            currentData.budget_lines[position].budget_amount = item;
            setDataCreateProfile(currentData);
        }
        if (key === 'checked') {
            const currentData = { ...dataCreateProfile };

            const { position, item } = value;

            currentData.budget_lines[position].isChecked = item.target.checked;

            setDataCreateProfile(currentData);
        }
        if (key === 'files') {
            setFileUpload(value);

            setDataCreateProfile({ ...dataCreateProfile, files: value });
        }
        if (key === 'short_name') {
            setDataCreateProfile({ ...dataCreateProfile, short_name: value });
        }
        if (key === 'fund_info') {
            const list =
                Array.isArray(value?.fund_lines) && value?.fund_lines?.length > 0
                    ? value?.fund_lines
                    : [];
            const listConvert =
                list?.length > 0
                    ? list.map((item) => {
                          return {
                              // xoa check value de default cho gia tri ns va tam ung
                              fund_center_id:
                                  item?.fund_center_id && item?.fund_center_id?.id
                                      ? convertObjectValue(item?.fund_center_id)
                                      : [],
                              commitment_group_id:
                                  item?.commitment_group_id && item?.commitment_group_id?.id
                                      ? convertObjectValue(item?.commitment_group_id)
                                      : null,
                              budget_amount: item?.amount_fund,
                              advance_amount: item?.amount_advance,
                              cost_department_id:
                                  item?.commitment_department_id &&
                                  item?.commitment_department_id?.id
                                      ? item?.commitment_department_id?.id
                                      : null,
                              related_amount_advance: item?.amount_advance,
                              related_amount_fund: item?.amount_fund,
                              isChecked: item?.excluded,
                              is_fund_related: true,
                          };
                      })
                    : [];
            const cloneData = { ...dataCreateProfile };
            cloneData.budget_lines = [...listConvert];
            cloneData.related_fund_id = value && value?.id ? value?.id : null;
            setDataCreateProfile(cloneData);
        }
        if (key === 'fund_reason_id1') {
            const payload = {
                ...dataCreateProfile,
                fund_reason_id1: value && value?.id ? value?.id : null,
            };
            setDataCreateProfile(payload);
        }
    };

    const buildCreateProfilePayload = useCallback(
        (params) => {
            const profileCopy = { ...dataCreateProfile };
            delete profileCopy.fund_lines;
            const fundLines =
                profileCopy?.budget_lines?.length > 0
                    ? profileCopy?.budget_lines
                          .map((item) => {
                              return {
                                  fund_center_id: item.fund_center_id?.id,
                                  commitment_group_id: item.commitment_group_id?.id,
                                  amount_fund: item.budget_amount || 0,
                                  residual_amount: item.residual_amount,
                                  amount_advance: item.advance_amount || 0,
                                  commitment_department_id: item.cost_department_id,
                                  excluded: item?.isChecked,
                                  related_amount_fund: item?.related_amount_fund || 0,
                                  related_amount_advance: item?.related_amount_advance || 0,
                              };
                          })
                          .filter((item) => item.fund_center_id !== null && item.amount_fund !== 0)
                    : [];

            const otherFundLines =
                params?.budget_lines?.length > 0
                    ? params?.budget_lines.map((item) => {
                          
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
                              cost_department_id: item?.cost_department_id?.id,
                          };
                      })
                    : [];

            // if(isFund){
            //   if(fundLines.length <= 0){
            //     setErrorElementId('fund_lines')
            //   }
            // if(fundLines.length > 0 || params?.short_name !== '' || dataCreateProfile?.fund_reason_id1) {
            //     const isBoolean =  fundLines.some( e => {
            //       const total = e.amount_fund - e.amount_advance
            //       return total < 0
            //     });
            //     if(isBoolean){
            //       return   setErrorElementId('fund_lines')
            //     }
            //   }
            // }

            if (params.isSaveTemplate) {
                if (!params.name_clone || params.name_clone.trim() === '') {
                    return null;
                }
            }
            const listFundLinseRequest =
                fundLines?.length > 0
                    ? fundLines.map((item) => {
                          return {
                              ...item,
                              fund_center_id: item.fund_center_id,
                              commitment_group_id: item.commitment_group_id,
                              amount_fund: item.amount_fund,
                              residual_amount: item.residual_amount,
                              amount_advance: item.amount_advance - item?.related_amount_advance,
                              commitment_department_id: item.cost_department_id,
                          };
                      })
                    : [];

            const listOtherFundLinseRequest =
                otherFundLines?.length > 0
                    ? otherFundLines.map((item) => {
                          return {
                            //   ...item,
                            fund_center_id: item.fund_center_id,
                            commitment_group_id: item.commitment_group_id,
                            amount_fund: Number(String(item.amount_fund).replace(/,/g, '')) || 0,
                            residual_amount: item.residual_amount,
                            amount_advance:
                                Number(String(item.amount_advance).replace(/,/g, '')) || 0,
                            // trong ngan sach = 1 => return true
                            isChecked: item.cost_department_id === '1' ? true : false,

                          };
                      })
                    : [];

            const payload = {
                data: {
                    ...profileCopy,
                    po_code: params?.po_code,
                    type: id ? processWork.type : 'cms',
                    name_request: params?.name_request,
                    expect_work_result: params?.expect_work_result,
                    request_text: params?.request_text,
                    short_name: params?.short_name,
                    reason_id: params.reason_id?.value || false,
                    note: params?.note || '',
                    created_by_id: userProfile.uid,
                    date_created: convertTimeStampLocalToUTC(
                        moment().format('YYYY-MM-DD HH:mm:ss'),
                        'YYYY-MM-DD HH:mm:ss'
                    ),
                    partner_name: params.partner_name,
                    contract_department_sign: params.contract_department_sign,
                    fund_reason: params.fund_reason,
                    fund_lines: params?.collapseNganSach
                        ? listFundLinseRequest?.length > 0
                            ? listFundLinseRequest
                            : listOtherFundLinseRequest
                        : [],
                    assign_department_id: params?.department_id?.value
                        ? Number(params?.department_id?.value)
                        : false,
                    user_id: params?.user_id?.value ? Number(params?.user_id?.value) : false,
                    deadline_date: convertDateStringLocalToISOUTC(params?.deadline_date), // deadline 'YYYY-MM-DD HH:mm:ss',
                    list_attribute_id:
                        listNewAttribute?.length > 0
                            ? listNewAttribute.map((i) => i.attribute_id)
                            : [],
                    returned_request_ids: params?.returned_request_ids || [],
                    urgency_reason: params?.urgency_reason || '',
                    bid_forwarding_request_id: biddingRequest,
                    project_id: params?.project_id?.id ? +params?.project_id?.id : undefined,
                    pre_tax_value: params?.pre_tax_value,
                    after_tax_value: params?.after_tax_value,
                    //phong ban chu tri
                    partner_department_id: params?.phong_ban_chu_tri?.id,
                    personal_responsible_id: params?.nguoi_chu_tri?.id,
                    document_type_id: params?.document_type_id?.id,
                    fund_reason_id: params?.fund_reason_id1?.id,
                    number_of_artifacts: params?.number_of_artifacts 
                        ? Number(params.number_of_artifacts.toString().replace(/,/g, ''))
                        : undefined,
                },
                request_id: id ? id : null,
                login: currentUser,
                start: params?.start,
            };
            if (!params?.department_id?.value) {
                delete payload.data.assign_department_id;
            }
            if (!params?.user_id?.value) {
                delete payload.data.user_id;
            }
            if (!params?.deadline_date || params?.deadline_date === 'Invalid date') {
                delete payload.data.deadline_date;
            }
            if (!params?.collapseTrinhHo) {
                delete payload.data.partner_department_id;
                delete payload.data.personal_responsible_id;
            }
            if (!params?.collapseVuotcap) {
                // hiện tại chưa define
            }
            if (!params?.collapseGiaTri) {
                delete payload.data.pre_tax_value;
                delete payload.data.after_tax_value;
            }
            if (!params?.collapseNganSach) {
                delete payload.data.fund_reason_id;
                delete payload.data.short_name;
                delete payload.data.fund_lines;
            }

            delete payload.data.fund_reason_id1;
            delete payload.data.budget_lines;

            if (profileCopy.type === 'cms') {
                payload.data.s_user_id = params?.nguoi_chu_tri?.id;
            }
            if (profileCopy?.default_impact === '3') {
                payload.data.request_password = params?.password_document;
            }

            return payload;
        },
        [
            dataCreateProfile,
            id,
            processWork,
            userProfile,
            currentUser,
            listNewAttribute,
            biddingRequest,
        ]
    );

    const saveDraftTemplate = useCallback(
        async (rawParams) => {
            if (typeDialog !== '' || visibleDialog) {
                return false;
            }
            const { name_template, ...formParams } = rawParams || {};
            const payload = buildCreateProfilePayload({ ...formParams, isSaveTemplate: false });
            if (!payload) {
                toastFail('Không thể tạo dữ liệu lưu nháp');
                return false;
            }
            delete payload.start;
            const dataContent = { ...payload.data };
            if (name_template != null && String(name_template).trim() !== '') {
                dataContent.name_template = String(name_template).trim();
            }
            const body = {
                login: currentUser,
                params: {
                    data: dataContent,
                },
            };
            setIsLoading(true);
            try {
                const res = await commonApi({
                    data: body,
                    key: 'request.template',
                    method: 'create_draft_template',
                });
                const { data = {} } = res;
                const { result = {} } = data;
                if (result.RESULT === 'SUCCESS') {
                    toastSuccess(result.MESSAGE || 'Lưu nháp thành công');
                    return true;
                }
                toastFail(
                    Array.isArray(result.MESSAGE)
                        ? result.MESSAGE.join(', ')
                        : result.MESSAGE || 'Lưu nháp không thành công'
                );
                return false;
            } catch (e) {
                toastFail('Lưu nháp không thành công');
                return false;
            } finally {
                setIsLoading(false);
            }
        },
        [buildCreateProfilePayload, typeDialog, visibleDialog, setIsLoading, currentUser]
    );

    const onClickSave = (params) => {
        if (typeDialog !== '' || visibleDialog) {
            return;
        }
        const payload = buildCreateProfilePayload(params);
        if (!payload) {
            if (params.isSaveTemplate) {
                toastFail('Chưa nhập tên biểu mẫu');
            }
            return;
        }
        setIsLoading(false);

        if (id) {
            workActionCreators.actionUpdateProfile(payload);
        } else {
            setIsLoading(true);
            const callback = (id) => {
                if (id && id !== '') {
                    setIsLoading(true);
                    const payload = {
                        login: userInfoAruze?.login,
                        request_ids: [+id],
                    };
                    getWorkStartApi(payload)
                        .then((res) => {
                            if (res?.data?.result?.RESULT === 'SUCCESS') {
                                const searchParams = new URLSearchParams();
                                if (id) {
                                    searchParams.set('jobId', id);
                                }
                                const targetIdToPass = targetId || state?.monthItemId;
                                if (targetIdToPass) {
                                    searchParams.set('targetId', targetIdToPass);
                                }
                                if (idPlanConfig) {
                                    history.push({
                                        pathname: `${PATH_ROUTE.createPlanConfig}/${idPlanConfig}`,
                                        search: searchParams.toString(),
                                        state: {
                                            componentType: state.componentType,
                                            pageRoot: state.pageRoot,
                                            planId: idPlanConfig,
                                            monthItemId: targetIdToPass || state.monthItemId,
                                            typeOfSideBar: SIDEBAR_TYPE.SECOND_FLOOR,
                                        },
                                    });
                                } else if (taskId) {
                                    history.push({
                                        pathname: requestAssignState.mode === 'create'
                                            ? `${PATH_ROUTE.createRequestAssign}`
                                            : `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                                        search: requestAssignState.mode === 'create' ? '?mode=create' : '?mode=edit',
                                        state: requestAssignState,
                                    });
                                } else if (state?.pageRoot === 'create-request-assign') {
                                    history.push({
                                        pathname: requestAssignState.mode === 'create'
                                            ? `${PATH_ROUTE.createRequestAssign}`
                                            : `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                                        search: requestAssignState.mode === 'create' ? '?mode=create' : '?mode=edit',
                                        state: requestAssignState,
                                    });
                                } else if (state?.pageRoot === PAGE_ROOT.PLAN) {
                                    const originalParams = new URLSearchParams();
                                    if (state?.originalQueryParams) {
                                        Object.entries(state.originalQueryParams).forEach(([key, value]) => {
                                            originalParams.set(key, value);
                                        });
                                    }
                                    if (id) {
                                        originalParams.set('jobId', id);
                                    }
                                    if (targetIdToPass) {
                                        originalParams.set('targetId', targetIdToPass);
                                    }

                                    history.push({
                                        pathname: PATH_ROUTE.createPlanConfig,
                                        search: originalParams.toString(),
                                        state: {
                                            componentType: state.componentType || COMPONENT_TYPE.CREATE,
                                            pageRoot: state.pageRoot,
                                            monthItemId: targetIdToPass || state.monthItemId,
                                            typeOfSideBar: SIDEBAR_TYPE.SECOND_FLOOR,
                                        },
                                    });
                                }
                            } else {
                                toastFail(res?.data?.result?.reason);
                            }
                        })
                        .catch((err) => toastFail('Gửi hồ sơ không thành công'))
                        .finally(() => {
                            setIsLoading(false);
                        });
                }
            };
            if (
                idPlanConfig ||
                taskId ||
                state?.pageRoot === 'create-request-assign' ||
                state?.pageRoot === PAGE_ROOT.PLAN
            ) {
                payload.callback = callback;
            }
            workActionCreators.creatWork(payload);
        }
    };
    // useEffect(() => {
    //    getListFundCode({
    //     login: currentUser,
    //     page: 1,
    //     limit: 100,
    //     filter_condition: {},
    //   });

    // }, []);
    // const getListFundCode = (payload) => {
    //   const { actionGetListFundCode } = workActionCreators;
    //   actionGetListFundCode(payload);
    // };
    // useEffect(() => {
    //   if (dataCreateProfile.budget_lines.length <= 0) {
    //     handleChangeFilterProfile('newFileds')
    //   }
    // }, [dataCreateProfile])
    const getListReason = () => {
        const { actionGetListFundReason } = workActionCreators;
        const payload = {
            login: currentUser,
            page: 1,
            limit: 100,
            filter_condition: {},
        };
        actionGetListFundReason(payload);
    };
    const getListAttributes = (data, category_id) => {
        const { getAllListAttributes } = topicActionsCreators;

        const payload = {
            login: currentUser,
            type_id: data ? +data : undefined,
            page: 1,
            limit: 100,
            type: 'cms',
            category_id: category_id ? +category_id : undefined,
        };
        getAllListAttributes(payload);
    };
    useEffect(() => {
        handleRefreshData();
    }, []);

    useEffect(() => {
        if (taskId) {
            handleCloneWorkWithTaskId({ id: taskId });
        }
    }, [taskId]);
    const handleRefreshData = () => {
        // data trong contant dang thay doi theo connect --> can tu set lai data default cho page
        const dataReset = {
            category_id: null, // loai cong viec
            default_impact: '1', // muc do quan trong
            default_urgency: '1', // muc do uu tien
            security_level: false, // muc do bao mat
            service_id: null, // nhom chuc nang
            type_id: null, // chu de
            total_budget: 0,
            total_budget_out: 0,
            related_fund_id: null,
            budget_lines: [],
            list_attribute_id: [],
            list_attribute_value_id: [],
            attributes: [
                // {
                //     attribute: '',
                //     attribute_value: ''
                // }
            ],
            is_allow_pass: false,
            name_request: '', //tieu de
            expect_work_result: '', // ket qua can dat duoc
            request_text: '', // mo ta cong viec
            date_created: '',
            short_name: '',
            reason_id: null,
            type: 'cms',
            user_id: false,
            note: '',
            allow_level_pass: false, // vượt cấp
            assign_department_id: false,
            date_assigned: false,
            author_department_id: false,
            chanel_ids: [],
            deliverables_line: [],
            fund_type: false,
            partner_department_id: false,
            personal_responsible_id: false,
            project_id: false,
            s_user_id: false,
            valid_date: false,
            files: [],
        };
        setDataCreateProfile(dataReset);
        const { resetWork, actionResetContentProfile } = workActionCreators;
        const { resetListAttributes } = topicActionsCreators;
        const { actionResetDefaultImpactUrgency } = getConfigInfoActionCreators;
        const { actionResetFundCenter } = getfundCenterActionCreators;
        const { actionResetCommitment } = getCommitmentActionCeators;
        actionResetFundCenter();
        actionResetCommitment();
        actionResetDefaultImpactUrgency();
        actionResetContentProfile();
        resetWork();
        resetListAttributes();
        setServiceId(null);
        setTypeId(null);
        setCategoryId(null);
        setFileUpload([]);
        setPartnerDepartmentId(null);
        // setIsLoading(false);
        setIdClone(null);
        setCurrentId(null);
        setIdClone(null);
    };
    //update Worklist
    const handleUpdateWorkList = () => {
        const dataTmp = dataUpdateWorkList;
        const { updateWorkList } = workActionCreators;
        let worklist_ids = [];
        if (dataTmp && Array.isArray(dataTmp) && dataTmp.length > 0) {
            dataTmp.map((item) => {
                worklist_ids.push({
                    worklist_id: item?.id,
                    completed: item?.completed ? 1 : 0,
                });
            });
            updateWorkList({
                worklist_ids,
            });
        }
    };

    //action validation
    const handleValidationWork = (data) => {
        const { actionValidationWork } = workActionCreators;
        actionValidationWork({
            request_id: currentId && currentId !== ' ' ? +currentId : request_id,
            reason: data?.reason,
            flag_ok: data?.flag_ok,
        });
    };

    //action refuse done
    const handleRefuseDoneWork = (data) => {
        const { actionRefuseDoneWork } = workActionCreators;
        actionRefuseDoneWork({
            request_id: currentId && currentId !== ' ' ? +currentId : +request_id,
            comment: data?.comment,
        });
    };

    //action done
    const handleDoneWork = (reason) => {
        const { actionDoneWork } = workActionCreators;
        actionDoneWork({
            personal_attitude: '0',
            quality_of_work: '0',
            comment: '',
            request_id: currentId && currentId !== ' ' ? +currentId : +request_id,
            done_reason: reason,
            action_type: typeDialog === 'action_done' ? 'approval' : null,
        });
    };

    //action continue
    const handleContinueWork = (id) => {
        const { actionContinueWork } = workActionCreators;
        if (id) {
            actionContinueWork({ request_id: +id });
        } else {
            actionContinueWork({ request_id: +request_id });
        }
    };
    //action active
    const handleActiveWork = (id) => {
        const { actionActiveWork } = workActionCreators;
        let payload = {};
        if (id && id !== '') {
            payload = {
                request_id: +id,
            };
        } else {
            payload = {
                request_id: +request_id,
            };
        }
        actionActiveWork(payload);
    };
    //
    // const handleCloneWork = () => {
    //   const { cloneWork } = workActionCreators;
    //   cloneWork({ request_id });
    //   const request_type = _.get(processWork, 'type', '');
    //   request_type === 'task' && history.push(PATH_ROUTE.createBusiness);
    //   request_type === 'cms' && history.push(PATH_ROUTE.createProfile);
    //   request_type === 'service_desk' && history.push(PATH_ROUTE.createServices);
    // };

    const handleReceiveWork = (id) => {
        const { workStart } = workActionCreators;
        let payload = {};
        if (id && id !== '') {
            payload = {
                login: userInfoAruze?.login,
                request_ids: [+id],
            };
        } else {
            payload = {
                login: userInfoAruze?.login,
                request_ids: [+request_id],
            };
        }
        workStart(payload);
        setIsWorkStartSuccess(true);
    };

    const handleCancelWork = (id) => {};

    const handleRejectWork = (data) => {
        const { comment } = data;
        const { rejectWorkAction } = workActionCreators;
        const payload = {
            login: userInfoAruze.login,
            request_id: currentId && currentId !== ' ' ? +currentId : request_id,
            reason: comment,
        };

        rejectWorkAction(payload);
    };
    const handleCompleteWork = (wait_done_reason) => {
        const { waitRate } = workActionCreators;
        if (processWork?.deliverables) {
            const currentIndex = processWork?.deliverables.findIndex(
                (item) => item?.completed === false
            );
            if (currentIndex !== -1) {
                toastFail('Bạn chưa cập nhật đủ các Kết quả');
            } else {
                const payload = {
                    request_id: currentId && currentId !== ' ' ? +currentId : request_id,
                    wait_done_reason,
                    login: userInfoAruze.login,
                };
                waitRate(payload);
            }
        }
    };
    //odoo chat
    const handleShowChat = (channel) => {
        const listTmp = [...listChannelsSelected];
        const timeShow = new Date().getTime();
        const checkUnique = listTmp.findIndex((item) => item?.channel_id === channel?.channel_id);
        if (checkUnique === -1) {
            return handleSaveChannelSelected([
                ...listTmp,
                { ...channel, isHidden: false, showAt: timeShow },
            ]);
        } else {
            if (
                !isTop3TimeStamp(
                    listTmp[checkUnique].showAt,
                    listTmp,
                    listTmp[checkUnique]?.isHidden
                )
            ) {
                listTmp[checkUnique].showAt = timeShow;
                listTmp[checkUnique].isHidden = false;
                return handleSaveChannelSelected(listTmp);
            }
        }
    };
    // phân công lại
    const onClickSaveReAssignment = (data) => {
        workActionCreators.workReassign({
            login: userInfoAruze?.login,
            user_id: parseInt(data.user_id?.value),
            request_id: currentId && currentId !== ' ' ? +currentId : request_id,
            assign_department: parseInt(data?.assign_department.value),
            comment: data.comment,
        });
    };
    const onClickSaveRefuse = (data) => {
        handleRejectWork(data);
    };
    //rocket chat
    const handleSaveChannelSelected = (data) => {
        const { updateChannelSelectedLocal } = chatActionCreators;
        updateChannelSelectedLocal(data);
        //rocket chat
        // if(paramSrc?.type =='rocketchat'){
        setBubbleChatSession(data);
        // }
    };

    const onClickUpdateWork = (data) => {
        // eslint-disable-next-line no-undef
        const formDataUpdate = new FormData();
        formDataUpdate.append('login', userInfoAruze?.login);
        formDataUpdate.append('deliverables_id', deliverableItem.id);
        formDataUpdate.append('result', data.result);
        formDataUpdate.append('completed', data.completed);

        if (!_.isEmpty(fileUpload)) {
            for (let i = 0; i < fileUpload.length; i++) {
                formDataUpdate.append('file', fileUpload[i]);
            }
        }

        workActionCreators.updateWorkResult(formDataUpdate);
    };

    const openDialog = (key, id) => {
        setVisibleDialog(true);
        setTypeDialog(key);
        setCurrentId(id);
        if (key === 'personal_reviews' || key === 'confirm_done' || key === 'department_reviews') {
            getListRequestDeparment();
        }
        if (key === 'approveSLA' || key === 'changeTimeComplete') {
            getInfoSLA(id);
        }
    };

    const closeDialog = () => {
        setVisibleDialog(false);
        setTypeDialog('');
        setCurrentId('');
    };

    const handleCallPopupDone = (key, id) => {
        setIsVisibleDone(true);
        setTypeDialog(key);
        setCurrentId(id);
    };
    const handleActionsWork = (key, id) => {
        switch (key) {
            case 'action_refuse':
            case 'action_wait_done':
            case 'action_reassign':
            case 'action_reject':
            case 'confirm_done':
            case 'reject_done':
            case 'invite_rating':
            case 'personal_reviews':
            case 'department_reviews':
            case 'personal_reviews':
            case 'approveSLA':
            case 'changeTimeComplete':
            case 'updateResult':
            case 'expertise':
            case 'action_cancel':
            case 'completed10':
            case 'department_reviews':
            case 'action_done':
            case 'action_execute_done':
                return openDialog(key, id);

            //       case 'start_request_receipt':
            case 'start_request_receipt':
            case 'start_request':
                return handleReceiveWork(id);

            case 'cloneWork':
                return handleCloneWork(id);

            case 'save':
                return handleActiveWork(id);

            case 'continue':
                return handleContinueWork(id);
            default:
                break;
        }
    };

    const getDataDeliverable = (dataDeliverable) => {
        setDeliverableItem(dataDeliverable);
    };
    // duyet sla
    const getInfoSLA = (id) => {
        slaActionCreators.infoSLA({
            login: userInfoAruze?.login,
            request_id: +id,
        });
    };
    const submitChangeSLA = (data, reason_reject = '') => {
        slaActionCreators.approveSLA({
            login: userInfoAruze?.login,
            request_id: +id,
            flag_action: data, // approve || refuse
            reason_reject: reason_reject,
        });
    };
    const handleChangefileRejections = (item) => {
        setlistfileRejections([...listfileRejections, ...item]);
    };

    var listFiles = [];
    const handleDataComment = (key, value, remove) => {
        let listAgree = [];
        let listError = [];

        if (key === 'files') {
            if (!_.isEmpty(value)) {
                value.map((item) => {
                    if (item.size > 104857600) {
                        listError = [...listError, item];
                        setTxtMaxFile('File sẽ không được gửi do vượt quá 100MB');
                    } else {
                        listAgree = [...listAgree, item];
                        listFiles = [...listFiles, item];
                    }
                });
                if (remove) {
                    setlistErrorFiles([]);
                    setlistAcceptFiles([...listAgree]);
                    setlistfileRejections([]);
                    setDataComment({
                        ...dataComment,
                        isCheckfileMax: false,
                        isCheckTypeFileNotSupported: false,
                    });
                } else {
                    // const data = {
                    //   ...dataComment
                    // }
                    // data.files = [...dataComment.files, ...listAgree]
                    // setDataComment(data)
                    setlistErrorFiles([...listErrorFiles, ...listError]);
                    setlistAcceptFiles([...listAcceptFiles, ...listAgree]);
                }
            } else {
                setDataComment({
                    ...dataComment,
                    files: value,
                    errorFiles: [],
                    isCheckfileMax: false,
                });
            }
        }
        if (key === 'comment') {
            setDataComment({
                ...dataComment,
                comment: value,
            });
        }
    };

    useEffect(() => {
        setDataComment({
            ...dataComment,
            files: listAcceptFiles,
            errorFiles: listErrorFiles,
            fileRejections: listfileRejections,
            isCheckfileMax: listErrorFiles?.length > 0,
        });
    }, [listAcceptFiles, listErrorFiles, listfileRejections]);

    const onClickUploadComment = () => {
        const { createComment } = commentActionCreators;
        if (dataComment?.comment || dataComment?.files.length > 0) {
            const params = {
                login: userInfoAruze?.login,
                request_id,
                ...dataComment,
            };
            setDataComment({
                comment: '',
                files: [],
                errorFiles: [],
                fileRejections: [],
                isCheckfileMax: false,
                isCheckTypeFileNotSupported: false,
            });
            setlistAcceptFiles([]);
            setlistErrorFiles([]);
            setlistfileRejections([]);
            createComment(params);
        }
    };
    const handleCheckFileMax = (bool, check) => {
        setDataComment({
            ...dataComment,
            isCheckfileMax: bool,
        });
        if (check) {
            setlistErrorFiles([]);
        }
    };
    const handleCheckTypeSupported = (bool, check) => {
        setDataComment({
            ...dataComment,
            isCheckTypeFileNotSupported: bool,
        });
        if (check) {
            setlistfileRejections([]);
        }
    };

    const fetchListMember = (channel_id) => {
        const { getListChatMember } = chatActionCreators;
        getListChatMember({
            limit: 100,
            page: 1,
            channel_id,
        });
    };
    const fetchListFileShared = (channel_id) => {
        const { getFileShared } = chatActionCreators;
        getFileShared({
            limit: 100,
            page: 1,
            channel_id,
        });
    };

    const inviteMember = ({ channel_ids, member_ids }) => {
        const { inviteMember } = chatActionCreators;
        if (channel_ids && channel_ids.length > 0 && member_ids && member_ids.length > 0) {
            inviteMember({ member_ids, channel_ids });
        }
    };
    useEffect(() => {
        if (processWork?.name) {
            getListChannelByTopic(); //rocket chat
        }
    }, [processWork?.name]);

    useEffect(() => {
        if (listMemberRocket && listMemberRocket.length > 0 && isCreateChannelRocket) {
            inviteMemberJoinChannel();
        }
    }, [listMemberRocket, isCreateChannelRocket]);
    //rocket chat
    useEffect(() => {
        if (isCreateChannelRocket) {
            getListChannelByTopic();
        }
    }, [isCreateChannelRocket]);
    //ROCKET CHAT
    const getListChannelByTopic = () => {
        if (processWork?.name && request_id) {
            const topic = `REQ_${request_id}_${processWork?.name}`;
            const { getListChannelRocket } = chatActionCreators;
            getListChannelRocket({
                query: {
                    topic: { $regex: topic },
                },
                count: 5,
                offset: 0,
            });
        }
    };

    const inviteMemberJoinChannel = () => {
        const { inviteMemberChannelRocket } = chatActionCreators;
        const listMember = [];
        if (listMemberRocket && listMemberRocket.length > 0 && dataCreateChannel?._id) {
            listMemberRocket.map((item) => {
                listMember.push(item?._id);
            });
            inviteMemberChannelRocket({
                roomId: dataCreateChannel?._id,
                userIds: listMember,
            });
        }
    };

    const handleListMemberByEmail = (list_user) => {
        const { getAllMemberRocket } = chatActionCreators;
        return getAllMemberRocket({
            fields: {
                active: false,
                name: false,
                roles: false,
                avatarETag: false,
            },
            query: {
                'emails.address': {
                    $in: list_user,
                },
            },
        });
    };
    const createChannelRocket = ({ name, list_user }) => {
        if (
            Array.isArray(dataGroupChat) &&
            dataGroupChat?.length < 5 &&
            processWork?.name &&
            request_id
        ) {
            const { fetchCreateChannelRocket } = chatActionCreators;
            const topic = `REQ_${request_id}_${processWork?.name}`;
            handleListMemberByEmail(list_user);
            const uniqueId = makeId(5);
            return fetchCreateChannelRocket({
                name: name + '_' + uniqueId,
                description: name,
                members: [],
                readOnly: false,
                extraData: {
                    broadcast: false,
                    encrypted: false,
                    description: name,
                    topic,
                },
            });
        }
    };

    //getlist member rocketchat
    const searchMemberRocket = (key, value) => {
        const { searchMemberRocket } = chatActionCreators;
        searchMemberRocket({
            selector: {
                term: value,
            },
        });
    };

    const handleChangeDataWorkList = (key) => {
        let dataTmp = [...dataRequire];
        dataTmp[key].completed = !dataTmp[key].completed;
        setDataUpdateWorkList(dataTmp);
        return setDataRequire(dataTmp);
    };

    const handleChangeCreateSubtask = () => {
        history.push({
            pathname: `${PATH_ROUTE.createSubrequest}/${request_id}`,
            state: { type: detailWorkV2 && detailWorkV2?.type },
        });
    };
    const handleChangeBudgetAdvance = () => {
        history.push({
            pathname: `${PATH_ROUTE.createSubTaskCMS}/${request_id}`,
            state: { type: detailWorkV2 && detailWorkV2?.type },
        });
    };

    async function handleDownloadFile(attachmentID) {
        const data = await downloadFileRequest({
            request_id,
            attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (result?.RESULT == 'SUCCESS' && result?.list_file && result?.list_file.length > 0) {
            result?.list_file.map((item) => {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click(); // IE: "Access is denied"; see: https://connect.microsoft.com/IE/feedback/details/797361/ie-10-treats-blob-url-as-cross-origin-and-denies-access
            });
        }
    }
    const handleUpdatePage = (page, name, onSearch) => {
        if (name.includes('fund_center_id')) {
            if (dataSearchAll.hasMore && onSearch) {
                handleDataSearch(page);
            }
            if (listFundAll.hasMore && !onSearch) {
                setListFundAll({
                    page: page,
                    listData: listFundAll.listData,
                    hasMore: listFundAll.hasMore,
                });
                getFundCenter(page);
            }
        }
        if (name.includes('commitment_group_id')) {
            if (dataSearchAll.hasMore && onSearch) {
                handleDataSearch(page);
            }
            if (listCommitmentAll.hasMore && !onSearch) {
                setListCommitmentAll({
                    page: page,
                    listData: listCommitmentAll.listData,
                    hasMore: listCommitmentAll.hasMore,
                });
                getCommitment(page);
            }
        }
    };

    const resetDataSearch = () => {
        setDataSearchAll(DEFAULT_DATA_SCROLL);
    };

    const closeDoneDialog = () => {
        setIsVisibleDone(false);
    };
    const handleChangeFileUpdateWork = (listFile) => {
        setFileUpload(listFile);
    };

    const onClickSearchStaff = (key, value, type) => {
        setTypeDialog(type);
        if (key == 'key_word') {
            const { searchStaff } = searchActionCreators;
            searchStaff({
                limit: 100,
                page: 1,
                key_word: value,
            });
        }
    };

    const getListRequestDeparment = () => {
        const { getRequestDeparmentAction } = workActionCreators;
        getRequestDeparmentAction({ login: userInfoAruze.login, request_id: id ? +id : null });
    };

    useEffect(() => {
        if (Array.isArray(department) && department.length > 0) {
            handleGetDetail(department);
        }
    }, [department]);

    const handleGetDetail = (data) => {
        const { actionGetEvalutionByDepartment } = workActionCreators;
        const convertDepartment = convertDepartmentList
            .filter((item) => data.indexOf(item.label) !== -1)
            .map((item) => item.id);
        //todo
        const payload = {
            login: userInfoAruze.login,
            request_id: +id,
            departments: convertDepartment,
        };
        actionGetEvalutionByDepartment(payload);
    };

    const convertDepartmentList =
        Array.isArray(listDepartment?.department_list) &&
        listDepartment?.department_list?.length > 0
            ? listDepartment?.department_list?.map((item) => {
                  return {
                      id: item.id,
                      value: item.id,
                      label: item.name,
                  };
              })
            : [];

    useEffect(() => {
        if (
            convertDepartmentList &&
            Array.isArray(convertDepartmentList) &&
            convertDepartmentList.length === 1
        ) {
            const item = convertDepartmentList.map((i) => i.label);
            if (department.length > 0) return;
            return setDepartment(item);
        }
    }, [convertDepartmentList]);

    const handleCloneWork = async (event) => {
        const rawId = event?.id ?? event?.request_id ?? event?.value;
        const request_id = Number(rawId);
        if (!Number.isFinite(request_id) || request_id <= 0) {
            toastFail('Không xác định được mã biểu mẫu (request_id).');
            return false;
        }
        const { cloneWork } = workActionCreators;
        history.push({ pathname: PATH_ROUTE.newCreateProfile, state: { id } });
        setIdClone(request_id);
        cloneWork({ request_id });
        setIsLoadingBindingClone(true);
        return true;
    };

    const handleCloneWorkWithTaskId = async (event) => {
        const rawId = event?.id ?? event?.request_id ?? event?.value;
        const request_id = Number(rawId);
        if (!Number.isFinite(request_id) || request_id <= 0) {
            toastFail('Không xác định được mã biểu mẫu (request_id).');
            return false;
        }
        const { cloneWork } = workActionCreators;
        history.push({
            pathname: PATH_ROUTE.newCreateProfile,
            search: `?taskId=${request_id}`,
            state: { id } });
        setIdClone(request_id);
        cloneWork({ request_id });
        setIsLoadingBindingClone(true);
        return true;
    };

    const paramsForm = (data) => {
        setDataItem(data);
    };

    useEffect(() => {
        handleRefreshListAttribute();
    }, []);

    const handleRefreshListAttribute = () => {
        const { resetListAllAttribute } = topicActionsCreators;
        resetListAllAttribute();
    };

    const isWorkReassign = useSelector((state) => state?.work?.status?.isWorkReassign);
    const isReloadWork = useSelector((state) => state?.work?.status?.isReload);
    useEffect(() => {
        if (isWorkReassign) {
            getWorkDetail(+id);
            setCurrentId('');
        }
    }, [isWorkReassign]);

    useEffect(() => {
        if (isReloadWork) {
            getWorkDetail(+id);
            setCurrentId('');
        }
    }, [isReloadWork]);

    useEffect(() => {
        if (statusWork.isActionDoneSuccess) {
            setVisibleDialog(false);
            setCurrentId('');
            getWorkDetail(+id);
        }
    }, [statusWork]);

    useEffect(() => {
        if (isStatusSuccessReject) {
            setVisibleDialog(false);
            setCurrentId('');
            getWorkDetail(+id);
        }
    }, [isStatusSuccessReject]);

    const handleActionsWorkAprroved = (key, started, id) => {
        setCurrentId(id);
        if (key == 'action_done') {
            openDialog('action_done');
        }
        if (key === 'reassignment') {
        }
        return openDialog(key);
    };

    const handleCancelWorkAprroved = (reason) => {
        const { workCancel } = workActionCreators;
        workCancel({
            request_id,
            reason,
        });
    };
    const { user, active_to_noti, flag_approved, started } = detailWorkV2;
    const isCallStart =
        id && started && flag_approved && active_to_noti && userInfoAruze?.uid === user?.id;

    useEffect(() => {
        if (isCallStart) {
            const { workStart } = workActionCreators;
            workStart({
                login: currentUser,
                request_ids: [+id],
            });
        }
    }, [detailWorkV2]);

    useEffect(() => {
        const { isWorkStart } = workStatus;
        if (isWorkStart) {
            getWorkDetail(+id);
        }
    }, [workStatus]);

    const statusComment = useSelector((state) => state.comment.status);
    useEffect(() => {
        const { isCreateComment } = statusComment;
        if (isCreateComment) {
            getDataCommentDetail(+id);
        }
    }, [statusComment]);

    const getDataCommentDetail = (request_id) => {
        const { actionGetListDataComment } = commentActionCreators;
        const payload = { request_id, type_api: 'web' };
        actionGetListDataComment(payload);
    };

    useEffect(() => {
        if (workStatus.isBypassSuccess) {
            getWorkDetail(+id);
        }
    }, [workStatus]);

    return isEditPage ? (
                <EditSchedule
            typePage={typePage}
            handleCancelSchedule={handleCancelSchedule} //huy edit schedule
            handleChangeFilterProfile={handleChangeFilterProfile}
            onClickSave={handleUpdateSchedule}
            setIsLoading={setIsLoading}
            isLoading={isLoading}
            dataCreateProfile={dataCreateProfile}
            fileUpload={fileUpload}
            handleActionsWork={handleActionsWork}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}
            closeDialog={closeDialog}
            onClickSaveRefuse={onClickSaveRefuse} // Từ chối công việc
            onClickSaveReAssignment={onClickSaveReAssignment} // phan cong lai cong viec
            onClickUpdateWork={onClickUpdateWork} // cap nhat cong viec
            getDataDeliverable={getDataDeliverable}
            deliverableItem={deliverableItem}
            handleChangeFileUpdateWork={handleChangeFileUpdateWork}
            submitChangeSLA={submitChangeSLA}
            InfoSLA={InfoSLA}
            handleChangefileRejections={handleChangefileRejections}
            dataComment={dataComment}
            isReload={isReloadComment}
            handleDataComment={handleDataComment}
            onClickUploadComment={onClickUploadComment}
            handleCheckFileMax={handleCheckFileMax}
            handleCheckTypeSupported={handleCheckTypeSupported}
            listChannelSelected={listChannelsSelected}
            fetchListMember={fetchListMember}
            fetchListFileShared={fetchListFileShared}
            onClickSearchStaff={onClickSearchStaff}
            inviteMember={inviteMember}
            createGroupChat={createChannelRocket}
            dataListTask={dataListTask}
            dataListTaskByRequestId={dataListTaskByRequestId}
            handleUpdateWorkList={handleUpdateWorkList}
            handleValidationWork={handleValidationWork}
            handleRefuseDoneWork={handleRefuseDoneWork}
            dataRequire={dataRequire}
            handleChangeDataWorkList={handleChangeDataWorkList}
            handleChangeCreateSubtask={handleChangeCreateSubtask}
            handleChangeBudgetAdvance={handleChangeBudgetAdvance}
            handleDownloadFile={handleDownloadFile}
            searchMemberRocket={searchMemberRocket}
            handleUpdatePage={handleUpdatePage}
            listFundAll={listFundAll} // don vi nhan ngan sach
            listCommitmentAll={listCommitmentAll} // nhom chi phionClickSaveReAssignment
            dataSearchAll={dataSearchAll}
            resetDataSearch={resetDataSearch}
            openPopupLoading={isWorkStartSuccess}
            handleRejectWork={handleRejectWork}
            setDepartment={setDepartment}
            department={department}
            convertDepartmentList={convertDepartmentList}
            handleCompleteWork={handleCompleteWork}
            closeDoneDialog={closeDoneDialog}
            isVisibleDone={isVisibleDone}
            handleDoneWork={handleDoneWork}
            handleCloneWork={handleCloneWork}
            handleCancelWork={handleCancelWork}
            handleReceiveWork={handleReceiveWork}
            handleActionsWorkAprroved={handleActionsWorkAprroved}
            handleCancelWorkAprroved={handleCancelWorkAprroved}
            handleRefreshData={handleRefreshData}
            handleShowChat={handleShowChat}
            getWorkDetail={getWorkDetail}
            dataItem={dataDefaultCreateProfile}
            setFileUpload={setFileUpload}
            setErrorElementId={setErrorElementId}
            errorElementId={errorElementId}
            currentId={currentId}
        />
    ) : (
        <NewCreateProFile
            typePage={typePage}
            handleCancelSchedule={handleCancelSchedule}
            handleChangeFilterProfile={handleChangeFilterProfile}
            onClickSave={typePage === 'schedule' ? handleUpdateSchedule : onClickSave}
            saveDraftTemplate={saveDraftTemplate}
            setIsLoading={setIsLoading}
            isLoading={isLoading}
            dataCreateProfile={dataCreateProfile}
            fileUpload={fileUpload}
            handleActionsWork={handleActionsWork}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}
            closeDialog={closeDialog}
            onClickSaveRefuse={onClickSaveRefuse} // Từ chối công việc
            onClickSaveReAssignment={onClickSaveReAssignment} // phan cong lai cong viec
            onClickUpdateWork={onClickUpdateWork} // cap nhat cong viec
            getDataDeliverable={getDataDeliverable}
            deliverableItem={deliverableItem}
            handleChangeFileUpdateWork={handleChangeFileUpdateWork}
            submitChangeSLA={submitChangeSLA}
            InfoSLA={InfoSLA}
            handleChangefileRejections={handleChangefileRejections}
            dataComment={dataComment}
            isReload={isReloadComment}
            handleDataComment={handleDataComment}
            onClickUploadComment={onClickUploadComment}
            handleCheckFileMax={handleCheckFileMax}
            handleCheckTypeSupported={handleCheckTypeSupported}
            listChannelSelected={listChannelsSelected}
            fetchListMember={fetchListMember}
            fetchListFileShared={fetchListFileShared}
            onClickSearchStaff={onClickSearchStaff}
            inviteMember={inviteMember}
            createGroupChat={createChannelRocket}
            dataListTask={dataListTask}
            dataListTaskByRequestId={dataListTaskByRequestId}
            handleUpdateWorkList={handleUpdateWorkList}
            handleValidationWork={handleValidationWork}
            handleRefuseDoneWork={handleRefuseDoneWork}
            dataRequire={dataRequire}
            handleChangeDataWorkList={handleChangeDataWorkList}
            handleChangeCreateSubtask={handleChangeCreateSubtask}
            handleChangeBudgetAdvance={handleChangeBudgetAdvance}
            handleDownloadFile={handleDownloadFile}
            searchMemberRocket={searchMemberRocket}
            handleUpdatePage={handleUpdatePage}
            listFundAll={listFundAll} // don vi nhan ngan sach
            listCommitmentAll={listCommitmentAll} // nhom chi phionClickSaveReAssignment
            dataSearchAll={dataSearchAll}
            resetDataSearch={resetDataSearch}
            openPopupLoading={isWorkStartSuccess}
            handleRejectWork={handleRejectWork}
            setDepartment={setDepartment}
            department={department}
            convertDepartmentList={convertDepartmentList}
            handleCompleteWork={handleCompleteWork}
            closeDoneDialog={closeDoneDialog}
            isVisibleDone={isVisibleDone}
            handleDoneWork={handleDoneWork}
            handleCloneWork={handleCloneWork}
            handleCancelWork={handleCancelWork}
            handleReceiveWork={handleReceiveWork}
            handleActionsWorkAprroved={handleActionsWorkAprroved}
            handleCancelWorkAprroved={handleCancelWorkAprroved}
            handleRefreshData={handleRefreshData}
            handleShowChat={handleShowChat}
            getWorkDetail={getWorkDetail}
            dataItem={dataDefaultCreateProfile}
            setFileUpload={setFileUpload}
            setErrorElementId={setErrorElementId}
            errorElementId={errorElementId}
            currentId={currentId}
            serviceChangeID={serviceChangeID}
            processWorkFlow={processWorkFlow}
            setTypeDialog={setTypeDialog}
            setVisibleDialog={setVisibleDialog}
            isLoadingBindingClone={isLoadingBindingClone}
            setIsLoadingBindingClone={setIsLoadingBindingClone}
        />
    );
};

const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    getThemeActionCreators: bindActionCreators(getThemeAction, dispatch),
    getCategoryActionCreators: bindActionCreators(getCategoryAction, dispatch),
    getReasonActionCreators: bindActionCreators(getReasonAction, dispatch),
    getfundCenterActionCreators: bindActionCreators(getfundCenterAction, dispatch),
    getCommitmentActionCeators: bindActionCreators(getCommitmentAction, dispatch),
    departmentActionCreators: bindActionCreators(departmentAction, dispatch),
    workActionCreators: bindActionCreators(workAction, dispatch),
    UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
    taskActionCreators: bindActionCreators(taskAction, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
    topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
    chatActionCreators: bindActionCreators(chatActions, dispatch),
    commentActionCreators: bindActionCreators(commentActions, dispatch),
    searchActionCreators: bindActionCreators(searchActions, dispatch),
    commonActionCreators: bindActionCreators(commonActions, dispatch),
    slaActionCreators: bindActionCreators(slaActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(NewCreateProFileContainer);
