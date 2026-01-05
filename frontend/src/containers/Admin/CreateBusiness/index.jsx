// fix bug by van dao 04/04/2022
import * as categoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as projectAction from '@actions/project';
import * as themeAction from '@actions/theme';
import * as uploadFileAction from '@actions/uploadFile';
import * as userAction from '@actions/user';
import * as workAction from '@actions/work';
import * as reasonAction from '@actions/reason';
import { getUserInfoAruze } from '@commons/storage';
import * as searchActions from '@actions/search';
import { useDispatch, useSelector } from 'react-redux';
import NewWorkComponent from '@components/Admin/CreateNewWork';
import * as unitCodeAction from '@actions/unitCode';
import { bindActionCreators, compose } from 'redux';
import * as taskActions from '@actions/task';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import * as moment from 'moment';
import * as React from 'react';
import { useEffect, useState } from 'react';
import * as personnelActions from '@actions/personnel';
import { convertData, convertDataWork } from './convertData';
import { setTemplate } from '@commons/storage';
import {
    actionSaveTemplate,
    convertDateStringLocalToISOUTC,
    convertDateToSubmit,
} from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as _ from 'lodash';
import { convertAttr, formatDateTimeToUTC } from '../../../constants/shared';
import { dayOfWeek, listOptionSelectDay } from '@components/Admin/CreateNewWork/workRepeat';
import * as getListRequestAction from '@actions/configurationTopic';
import * as commonActions from '@actions/common';
import * as scheduleAction from '@actions/scheduleRequest';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { LoadingHelper } from '@helpers/';
import { SIDEBAR_TYPE, PAGE_ROOT, COMPONENT_TYPE } from '@components/PlanManagement/constant';
import { useHistory, useLocation } from 'react-router';

function CreateBusiness(props) {
    const {
        getConfigInfoActionCreators,
        themeActionCreators,
        categoryActionCreators,
        departmentActionCreators,
        userActionCreators,
        workActionCreators,
        UploadFileActionCreators,
        projectActionCreators,
        unitCodeActionCreators,
        taskActionCreators,
        reasonActionCreators,
        personnelActionsCreators,
        topicActionsCreators,
        commonActionCreators,
        scheduleActionCreators,
    } = props;
    const history = useHistory();
    const dispatch = useDispatch();
    const location = useLocation();
    const { state } = location;
    const idPlanConfig = new URLSearchParams(location.search).get('idPlanConfig') || state?.planId;
    const targetId = new URLSearchParams(location.search).get('targetId'); // Lấy targetId từ URL query params
    const statusConfigGruation = useSelector((state) => state.configTopic.status);
    const [dataClone, setDataClone] = useState(null);
    const [serviceId, setServiceId] = useState(null);
    const [isEmergency, setEmergency] = useState(false);
    const [typeId, setTypeIdId] = useState(null);
    const [urgency, setUrgency] = useState(null);
    const [categoryId, setCategoryId] = useState(null);
    const [projectId, setProjectId] = useState(null);
    const [partnerDepartment, setPartnerDepartment] = useState(null);
    const [assignDepartmentId, setAssignDepartment] = useState(null);
    const [checkedAssignWork, setCheckedAssignWork] = useState(false);
    const [requireUnitCode, setRequireUnitCode] = useState(false);
    const [currentUnitCode, setCurrentUnitCode] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const [createSuccess, setCreateSuccess] = useState(false);
    const [dataSubTask, setDataSubTask] = React.useState([]);
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [label, setLabel] = React.useState('');
    const saveTemplateCallbackRef = React.useRef(null); // Lưu callback để gọi sau khi save_template xong
    const [isLoading, setIsLoading] = React.useState(false);
    const [listAttribute, setListAttribute] = React.useState([]);
    const [attrId, setAttrId] = React.useState([]);
    const [attrValueId, setAttrValueId] = React.useState([]);
    const [currentDateCreate, setCurrentDateCreate] = React.useState('');
    const userInfoAruze = getUserInfoAruze();
    const [requestId, setRequestId] = React.useState(null);
    const [serviceChangeWorkID, setServiceChangeWorkID] = React.useState('');
    const [isCreateFrequence, setIsCreateFrequence] = React.useState(false);
    const taskId = new URLSearchParams(location.search).get('taskId');
    const requestAssignState = useSelector((state) => state.requestAssign?.requestAssignState);

    const dataItem = {
        assign_department_id: false,
        category_id: false, // loai cong viec
        service_id: false, // nhom chuc nang
        type_id: false, // chu de
        user_id: false,
        name_request: '',
        s_user_id: false,
        date_assigned: '',
        type: 'task',
        allow_level_pass: false,
        author_department_id: false,
        budget_lines: [],
        chanel_ids: [],
        created_by_id: '',
        date_created: moment(new Date()).format('DD-MM-YYYY HH:mm:ss'),
        deliverables_line: [],
        fund_type: false,
        list_attribute_id: [],
        list_attribute_value_id: [],
        note: false,
        partner_department_id: false,
        personal_responsible_id: false,
        project_id: false,
        reason_id: false,
        request_text: '',
        short_name: false,
        valid_date: false,
        default_impact: {
            id: 1,
            value: '1',
            label: 'Mức độ quan trọng - Thông thường',
        }, // muc do quan trong
        default_urgency: {
            id: 1,
            value: '1',
            label: 'Bình thường',
        }, // muc do uu tien
        security_level: false,
        is_request_budget: false,
        unit_code_id: false,
        bas_from_date: '',
        isProject: false,
    };

    const onClickSave = (params) => {
        // todo
        setIsLoading(true);
        setIsSaveTemplate(params?.isSaveTemplate);
        setLabel(params?.name_clone);
        let arrAttrValue = [];
        let arrAttr = [];
        if (isCreateFrequence) {
            const dataCreateReq = { ...dataItem, selected_month: params?.selected_month };
            let isDayly =
                params?.frequency?.value === 'day' || params?.frequency?.value === undefined;
            let isMonthFrequency = params?.frequency?.value === 'month';
            let isWeek = params?.frequency?.value === 'week';
            const isLastWorkDayOfMonth = params.typeDateStart?.value === 'lastWorkDayOfMonth';
            const isLastDayOfMonth = params.typeDateStart?.value === 'lastDayOfMonth';

            if (isLastWorkDayOfMonth) {
                params.last_working_day_of_month = isLastWorkDayOfMonth ? true : false;
                params.last_month_day = false;
            }
            if (isLastDayOfMonth) {
                params.last_month_day = isLastDayOfMonth ? true : false;
                params.last_working_day_of_month = false;
            }
            if (isMonthFrequency) {
                delete params.selected_week_day;
            }
            if (isWeek) {
                delete params.selected_day_in_month;
                delete params.selected_month;
                delete params.typeDateStart;
                delete params.last_month_day;
                delete dataCreateReq.selected_month;
            }

            if (isDayly) {
                delete dataCreateReq.selected_month;
            }

            const paramcreate = {
                ...dataCreateReq,
                login: userInfoAruze?.login,
                title: params.name_request,
                expect_work_result: params?.expect_work_result,
                request_text: params.request_text,
                service_id: Number(params.service_id?.value),
                category_id: Number(params.category_id?.value),
                request_type_id: Number(params.type_id?.value),
                start_date: params?.start_date
                    ? convertDateToSubmit(params.start_date)
                    : moment(Date.now()).format('yyyy-mm-dd'),
                end_date: params?.end_date ? convertDateToSubmit(params.end_date) : false,
                assign_date: formatDateTimeToUTC(params.date_created), // date_assigned 'YYYY-MM-DD HH:mm:ss'
                deadline_date: formatDateTimeToUTC(params.date_assigned), // deadline 'YYYY-MM-DD HH:mm:ss'
                frequency: isDayly ? 'week' : params?.frequency?.value,
                is_daily: isDayly ? true : false,
                selected_week_day: isDayly
                    ? dayOfWeek.map((item) => item.value)
                    : isMonthFrequency
                    ? null
                    : params?.selected_week_day, // ['monday', 'friday'']
                selected_day_in_month: params.selected_day_in_month, // [1,2,3]
                department_id: Number(params.assign_department_id.value),
                user_id: Number(params.user_id?.value),
                default_impact: params.default_impact?.value, // muc do quan trong
                default_urgency: params?.default_urgency?.value
                    ? params.default_urgency?.value
                    : dataItem?.default_urgency?.value, // muc do uu tien
                list_attribute_id: _.isEmpty(params.attributes)
                    ? []
                    : params.attributes.map((attr) => {
                          arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                          return arrAttr;
                      }),
                list_attribute_value_id: _.isEmpty(params.attributes)
                    ? []
                    : params?.attributes.forEach((attr) => {
                          if (attr.attribute_value_id?.value) {
                              arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                              return arrAttrValue;
                          }
                          return arrAttrValue;
                      }),
                last_month_day: params.last_month_day,
                last_working_day_of_month:
                    params.typeDateStart?.value === 'lastWorkDayOfMonth' ? true : false,
                project_id: +params.project_id?.id ?? undefined,
                milestone_id: params.milestone_id?.id,
                date_created: formatDateTimeToUTC(params.date_created),
            };

            if(params?.isPlanned) {
              paramcreate.bas_from_date = formatDateTimeToUTC(params?.bas_from_date);
            } else {
                delete paramcreate.bas_from_date;
            }
            

            if(params.number_of_artifacts) {
                paramcreate.number_of_artifacts = params.number_of_artifacts;
            }

            // Xử lý callback cho cả EDIT mode (có idPlanConfig) và CREATE mode (không có idPlanConfig)
            // Chỉ cần check pageRoot === PAGE_ROOT.PLAN, không cần check originalQueryParams
            // Vì originalQueryParams có thể là null nhưng vẫn cần redirect về DeclarePlan
            if(idPlanConfig || taskId || state?.pageRoot === PAGE_ROOT.PLAN) {
              // Tạo hàm redirect callback
              const redirectCallback = (request_id) => {
                const searchParams = new URLSearchParams();
                if (request_id) {
                    searchParams.set('jobId', request_id);
                }
                // Truyền targetId vào URL nếu có (từ URL query params hoặc state)
                const targetIdToPass = targetId || state?.monthItemId;
                if (targetIdToPass) {
                    searchParams.set('targetId', targetIdToPass);
                }
                
                if (idPlanConfig) {
                    // Case: Có idPlanConfig → redirect đến URL có id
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
                    // Case: CREATE mode (không có idPlanConfig) → redirect về URL ban đầu với query params
                    const originalParams = new URLSearchParams();
                    // Nếu có originalQueryParams, sử dụng nó; nếu không, tạo mới
                    if (state?.originalQueryParams) {
                        Object.entries(state.originalQueryParams).forEach(([key, value]) => {
                            originalParams.set(key, value);
                        });
                    }
                    if (request_id) {
                        originalParams.set('jobId', request_id);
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
              };
              
              // Nếu có isSaveTemplate, lưu callback vào ref để gọi sau khi save_template xong
              // Nếu không, gọi callback ngay
              if (params?.isSaveTemplate) {
                  saveTemplateCallbackRef.current = redirectCallback;
              } else {
                  paramcreate.callback = redirectCallback;
              }
            }

            workActionCreators.creatWorkFrequence({
                ...paramcreate,
                list_attribute_id: arrAttr,
                list_attribute_value_id: arrAttrValue,
            });
        } else {
            const paramCreate = {
                ...dataItem,
                assign_department_id: Number(params.assign_department_id.value), // phong ban thuc hien
                category_id: Number(params.category_id?.value), // loai cong viec
                default_impact: params.default_impact?.value, // muc do quan trong
                default_urgency: params?.default_urgency?.value
                    ? params.default_urgency?.value
                    : dataItem?.default_urgency?.value, // muc do uu tien
                service_id: Number(params.service_id?.value), // nhom chuc nang
                type_id: Number(params.type_id?.value), // chu de
                user_id: Number(params?.user_id?.value), // nguoi thuc hien
                name_request: params.name_request, // tieu de
                expect_work_result: params?.expect_work_result, // ket qua can dat duoc
                request_text: params.request_text, // mo ta cong viec
                s_user_id: params?.isAssigned ? Number(params.s_user_id?.value) : false, // nguoi chu tri
                date_assigned: formatDateTimeToUTC(params.date_assigned), // date_assigned 'YYYY-MM-DD HH:mm:ss'
                deadline_date: formatDateTimeToUTC(params.date_assigned), // deadline 'YYYY-MM-DD HH:mm:ss'
                partner_department_id: params?.isAssigned
                    ? Number(params.partner_department_id?.value)
                    : false, // Phòng ban chủ trì
                project_id: checkedAssignWork ? Number(params.project_id?.value) : false, // du an
                date_created: formatDateTimeToUTC(params.date_created), // date line 'YYYY-MM-DD HH:mm:ss'
                created_by_id: userInfoAruze.uid,
                author_department_id: userInfoAruze?.department_id,
                unit_code_id: requireUnitCode ? Number(params.unit_code_id?.value) : false, // mã đơn vị cơ sở
                list_attribute_id: _.isEmpty(params.attributes)
                    ? []
                    : params.attributes.map((attr) => {
                          arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                          return arrAttr;
                      }),
                list_attribute_value_id: _.isEmpty(params.attributes)
                    ? []
                    : params?.attributes.forEach((attr) => {
                          if (attr.attribute_value_id?.value) {
                              arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                              return arrAttrValue;
                          }
                          return arrAttrValue;
                      }),
                project_id: +params.project_id?.id ?? undefined,
                milestone_id: params.milestone_id?.id,
                urgency_reason: params?.urgency_reason || '',
                report_period_id: params?.report_period_id || '',
                monthly_period_id: params?.monthly_period_id || '',
                yearly_period_id: params?.yearly_period_id || '',
                kpi_id: params?.kpi_id || '',
            };

            if(params?.isPlanned) {
                paramCreate.bas_from_date = formatDateTimeToUTC(params?.bas_from_date);
              } else {
                delete paramCreate.bas_from_date;
              }
            
            if (params.default_impact?.value === '3') {
                paramCreate.request_password = params?.password_document;
            }
            if(params.number_of_artifacts) {
                paramCreate.number_of_artifacts = Number(params.number_of_artifacts.toString().replace(/,/g, ''));
            }

            let callback = null;
            // Xử lý callback cho cả EDIT mode (có idPlanConfig) và CREATE mode (không có idPlanConfig)
            // Chỉ cần check pageRoot === PAGE_ROOT.PLAN, không cần check originalQueryParams
            // Vì originalQueryParams có thể là null nhưng vẫn cần redirect về DeclarePlan
            if(idPlanConfig || taskId || state?.pageRoot === PAGE_ROOT.PLAN) {
              // Tạo hàm redirect callback
              const redirectCallback = (request_id) => {
                const searchParams = new URLSearchParams();
                if (request_id) {
                    searchParams.set('jobId', request_id);
                }
                // Truyền targetId vào URL nếu có (từ URL query params hoặc state)
                const targetIdToPass = targetId || state?.monthItemId;
                if (targetIdToPass) {
                    searchParams.set('targetId', targetIdToPass);
                }
                
                if (idPlanConfig) {
                    // Case: Có idPlanConfig → redirect đến URL có id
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
                    // Case: CREATE mode (không có idPlanConfig) → redirect về URL ban đầu với query params
                    const originalParams = new URLSearchParams();
                    // Nếu có originalQueryParams, sử dụng nó; nếu không, tạo mới
                    if (state?.originalQueryParams) {
                        Object.entries(state.originalQueryParams).forEach(([key, value]) => {
                            originalParams.set(key, value);
                        });
                    }
                    if (request_id) {
                        originalParams.set('jobId', request_id);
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
              };
              
              // Nếu có isSaveTemplate, lưu callback vào ref để gọi sau khi save_template xong
              // Nếu không, gọi callback ngay
              if (params?.isSaveTemplate) {
                  saveTemplateCallbackRef.current = redirectCallback;
              } else {
                  callback = redirectCallback;
              }
            }

            workActionCreators.creatWork({
                login: userInfoAruze?.login,
                data: {
                    ...paramCreate,
                    list_attribute_id: arrAttr,
                    list_attribute_value_id: arrAttrValue,
                },
                callback: callback,
            });
        }

    };
    useEffect(() => {
        categoryActionCreators.resetCategory();
        handleRefreshData();
    }, []);

    useEffect(() => {
        if (taskId) {
            setDataClone(null);
            handleCloneWork({ id: taskId });
        }
    }, [taskId]);

    // const closeDialog = () => {
    //     setVisibleDialog(false);
    //     setTypeDialog('');
    // };

    const handleRefreshData = () => {
        const { resetWork, actionResetContentProfile } = workActionCreators;
        const { resetListAttributes } = topicActionsCreators;
        const { actionResetDefaultImpactUrgency } = getConfigInfoActionCreators;
        const { resetAssignUser } = userActionCreators;
        const { resetUserDepartment } = departmentActionCreators;
        const { resetScheduleDetail } = scheduleActionCreators;
        resetScheduleDetail();
        actionResetDefaultImpactUrgency();
        actionResetContentProfile();
        resetAssignUser();
        resetListAttributes();
        resetUserDepartment();
        resetWork();
        categoryActionCreators.resetCategory();
        dispatch(themeAction.resetThemeGroupBy());
        // Reset local states để tránh hiển thị data từ lần trước
        setListAttribute([]);
        setCategoryId(null);
        setTypeIdId(null);
        setServiceId(null);
    };
    useEffect(() => {
        getConfigInfoActionCreators.resetConfig();
        getData();
    }, []);
    const getData = () => {
        reasonActionCreators.getListReason({
            login: userInfoAruze?.login,
            limit: 100,
            page: 1,
        });
        // if (_.isEmpty(listDataProject)) {
        //     projectActionCreators.getListProject({
        //         login:userInfoAruze?.login,
        //         limit: 100,
        //         page: 1
        //     });
        // }
        /*
        getConfigInfoActionCreators.getConfigInfo({
            login:userInfoAruze?.login,
            config_type: 'service',
            department_id: userInfoAruze?.department_id || false,
            limit: 100,
            page: 1
        });
        */
        departmentActionCreators.getListDepartment({
            login: userInfoAruze?.login,
            limit: 100,
            page: 1,
        });
        // unitCodeActionCreators.getListUnitCode({
        //     login:userInfoAruze?.login,
        //     limit: 10,
        //     page: 1
        // })
        // personnelActionsCreators.getListPersonnel({
        //     limit:10,
        //     page:1
        // });
    };
    // const listConfig = useSelector(state => state.config.dataConfigInfo);
    const listServiceInfo = useSelector((state) => state.config.dataServiceConfig);
    const statusConfig = useSelector((state) => state.config.status);
    // const listService = listConfig?.list_service || [];
    const listTheme = useSelector((state) => state.theme.dataListTheme);
    const listAssignDepartment = useSelector((state) => state.department.dataAssignDepartmentInfo);
    const assignRuleDepartment = useSelector((state) => state.department.dataAssignRuleDepartment);
    const dataUserAssign = useSelector((state) => state.department.dataUserAssign);
    const listDepartment = useSelector((state) => state.department.dataListDepartment);
    const listDepartmentByServiceId =
        useSelector((state) => state.department.dataListDepartmentByServiceId) || [];
    const listUserAssign = useSelector((state) => state.user.dataAssignUser);
    const listUrgencyConfig = useSelector((state) => state.config.dataUrgencyConfig);
    const listImpactConfig = useSelector((state) => state.config.dataImpactConfig);
    const listDataProject = useSelector((state) => state.project.dataListProject) || [];
    const errorWork = useSelector((state) => state.work.errors);
    const dataListUnitCode = useSelector((state) => state.unitCode.dataListUnitCode) || [];
    const listProject = listDataProject?.list_project || [];
    const statusWork = useSelector((state) => state.work.status);
    const scheduleStatus = useSelector((state) => state.scheduleRequest.status);
    const dataCreateWork = useSelector((state) => state.work.dataCreateWork);
    const listUserDepartment = useSelector((state) => state.department.dataListUser); // nguoi chu tri
    const dataListTask = useSelector((state) => state.task.dataListTask);
    const dataListReason = useSelector((state) => state.reason.dataListReason);
    const statusUpload = useSelector((state) => state.uploadFile.status);
    const listSubTask = useSelector((state) => state.task.dataListTask);
    const dataCloneWork = useSelector((state) => state?.scheduleRequest?.dataCloneSchedule);
    const dataCloneBusiness = useSelector((state) => state?.work?.dataCloneWork);
    // const listNewAttribute = useSelector(state => state.config.dataAttributeConfig) || [];
    const listNewAttribute = useSelector((state) => state.configTopic.listAttributes) || [];
    const statusDepartment = useSelector((state) => state.department.status);
    //
    useEffect(() => {
        handleChangeServiceInfo();
    }, []);
    const handleChangeServiceInfo = (event) => {
        const params = {
            login: userInfoAruze?.login,
            department_id: Number(userInfoAruze.department_id),
            limit: 100,
            page: 1,
        };
        getConfigInfoActionCreators.getServiceInfo(params);
    };
    const handleChangeService = (event) => {
        setListAttribute([]);
        setDataSubTask([]);
        getConfigInfoActionCreators.resetConfig();
        categoryActionCreators.resetCategory();
        departmentActionCreators.resetAssignDepartment();
        userActionCreators.resetAssignUser();
        departmentActionCreators.resetUserDepartment();
        const serviceId = event?.value;
        setServiceId(serviceId);
        setServiceChangeWorkID(serviceId);
        // themeActionCreators.getListThemeGroupBy({
        //     login:userInfoAruze?.login,
        //     service_ids: [Number(serviceId)],
        //     type_menu: 'task',
        //     limit: 100,
        //     page: 1
        // });
        // departmentActionCreators.getListDepartmentByServiceId({
        //     login: userInfoAruze?.login,
        //     filter_domain_service:Number(serviceId),
        //     limit: 100,
        //     page: 1
        // });
    };
    const handleChangeTheme = (event) => {
        setListAttribute([]);
        setDataSubTask([]);
        setCategoryId(null);
        departmentActionCreators.resetAssignDepartment();
        departmentActionCreators.resetUserDepartment();
        userActionCreators.resetAssignUser();
        const typeId = event?.value;
        setTypeIdId(typeId);
    };

    useEffect(() => {
        if (typeId) {
            categoryActionCreators.getListCategory(
                {
                    login: userInfoAruze?.login,
                    type_id: Number(typeId),
                    type_menu: 'task',
                    limit: 100,
                    page: 1,
                });
        }
    }, [typeId]);

    const listCategoryFromStore = useSelector((state) => state.category.dataListCategory);
    const listCategory = typeId ? listCategoryFromStore : [];

    const handleChangeAssignDepartment = (event, userValue) => {
        const assignDepartmentValue = event?.value;
        setAssignDepartment(assignDepartmentValue);
        if (assignDepartmentValue && !userValue) {
            let payload;
            if (assignRuleDepartment) {
                payload = {
                    login: userInfoAruze?.login,
                    assign_department_id: Number(assignDepartmentValue),
                    project_management_id: false,
                    limit: 50,
                    page: 1,
                };
            } else {
                payload = {
                    login: userInfoAruze?.login,
                    assign_department_id: Number(assignDepartmentValue),
                    project_management_id: false,
                    limit: 50,
                    page: 1,
                    get_admin: true,
                    default_urgency: '1',
                    date_created: convertDateStringLocalToISOUTC(
                        moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                    ),
                };
            }
            // userActionCreators.getAssignUser(
            //     payload
            // );
            // if(categoryId) {
            //     personnelActionsCreators.getDefaultAssignUser({
            //         login: userInfoAruze?.login,
            //         request_type: 'task',
            //         category_id: categoryId ? Number(categoryId) : false,
            //         type_id: typeId ? Number(typeId) : false,
            //         department_id: Number(assignDepartmentValue),
            //         attribute_value_ids: attrValueId,
            //         attribute_ids: attrId,
            //         unit_code_id: requireUnitCode ? currentUnitCode : false,
            //     });
            // }
            
        }
        // Chỉ gọi getDeadLine khi:
        // - listAttribute có data (length > 0) và đã chọn đủ attribute
        // - HOẶC không cần attribute (listAttribute.length === 0 và đã load xong API)
        const shouldCallDeadline = 
            (listAttribute?.length > 0 && attrId.length >= listAttribute.length) ||
            (listAttribute?.length === 0 && statusConfigGruation.isGetListAttribute);
        
        if (shouldCallDeadline) {
            getDeadLine({
                urgency: urgency ? urgency : '1',
                assignDepartmentId: assignDepartmentValue,
                attribute_ids: attrId,
                attribute_value_ids: attrValueId,
            });
        }
    };
    const handleChangePartnerDepartment = (event) => {
        const partnerDepartmentId = event?.value;
        setPartnerDepartment(partnerDepartmentId);
        departmentActionCreators.getUserDepartment({
            login: userInfoAruze?.login,
            limit: 100,
            partner_department_id: Number(partnerDepartmentId),
            page: 1,
        });
    };
    const handleChangeProject = (event) => {
        const projectId = event?.value;
        setProjectId(projectId);
        userActionCreators.getAssignUser({
            login: userInfoAruze?.login,
            assign_department_id: false,
            project_management_id: Number(projectId),
            limit: 100,
            page: 1,
        });
    };
    const handleChangeCategory = (event) => {
        setListAttribute([]);
        setCategoryId(event?.value);
        setDataSubTask([]);
        userActionCreators.resetAssignUser();
        const defaultUrgency = '1';
        handleGetDeadLine(defaultUrgency, event?.value);
        const categoryId = event?.value;
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: 'task',
            category_id: categoryId ? Number(categoryId) : 0,
            type_id: Number(typeId),
            attribute_value_ids: [],
            attribute_ids: [],
            unit_code_id: currentUnitCode,
        });
        if (!partnerDepartment && event?.value) {
            getListAttributes({ category_id: Number(event?.value), type_id: Number(typeId) });
        }
    };
    const handleChangeFile = (listFile) => {
        setFileUpload(listFile);
    };
    const handleChangeAssignWork = () => {
        setCheckedAssignWork(!checkedAssignWork);
        userActionCreators.resetAssignUser();
    };
    const handleUnitCode = (unitCode) => {
        const codeValue = _.isInteger(unitCode?.value) ? unitCode?.value : false;
        setCurrentUnitCode(codeValue);
        setRequireUnitCode(!requireUnitCode);
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: 'task',
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_value_ids: attrId,
            attribute_ids: attrValueId,
            unit_code_id: currentUnitCode,
        });
    };

    const [open, setOpen] = React.useState(false);
    const handleClickOpen = (data) => {
        handleGetSubTask(data);
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
        setIsLoading(false);
    };
    const handleChangeUrgency = (event) => {
        setUrgency(event?.value);
        if (event === '2') {
            setEmergency(true);
        }
        handleGetDeadLine(event);
    };

    const handleGetDeadLine = (urgency, category, number_of_artifacts) => {
        
        const payload = {
            category_id: category ? category : categoryId ? categoryId : null,
            urgency: urgency ? String(urgency) : '',
            assignDepartmentId: assignDepartmentId || false,
            attribute_ids: attrId,
            attribute_value_ids: attrValueId,
            date_created: formatDateTimeToUTC(currentDateCreate), // date line 'YYYY-MM-DD HH:mm:ss'
            number_of_artifacts,
        };
        getDeadLine(payload);
    };
    const handleCloneWork = async (event) => {
        const request_id = event?.id;
        const { cloneWork } = workActionCreators;
        cloneWork({ request_id });
        return true;
    };

    const handleFindUnitCode = (data) => {
        // unitCodeActionCreators.getListUnitCode({
        //     login:userInfoAruze?.login,
        //     limit: 10,
        //     key_work: data,
        //     page: 1
        // })
    };

    const handleFindServiceInfo = (data) => {
        getConfigInfoActionCreators.getServiceInfo({
            login: userInfoAruze?.login,
            key_word: data,
            department_id: Number(userInfoAruze.department_id),
            limit: 100,
            page: 1,
        });
    };

    const handleGetSubTask = async (dataCMS) => {
        let arrAttr = [];
        let arrAttrValue = [];
        const paramsListSubTask = await {
            type_id: Number(dataCMS.type_id.value), // chu de
            category_id: Number(dataCMS.category_id?.value), // loai cong viec
            default_urgency: dataCMS.default_urgency.value, // muc do uu tien
            assign_department: dataCMS?.assign_department_id?.value,
            date_created: formatDateTimeToUTC(dataCMS.date_created), // date line 'YYYY-MM-DD HH:mm:ss'
            type: 'task',
            list_attribute_id: _.isEmpty(dataCMS.attributes)
                ? []
                : dataCMS.attributes.map((attr) => {
                      arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                      return arrAttr;
                  }),
            attribute_value_ids: _.isEmpty(dataCMS.attributes)
                ? []
                : dataCMS?.attributes.forEach((attr) => {
                      if (attr.attribute_value_id?.value) {
                          arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                          return arrAttrValue;
                      }
                      return arrAttrValue;
                  }),
            unit_code_id: _.isEmpty(dataCMS?.unit_code_id)
                ? false
                : Number(dataCMS?.unit_code_id?.value),
        };
        await getSubTask({
            type_id: paramsListSubTask.type_id,
            category_id: paramsListSubTask.category_id,
            attribute_ids: arrAttr,
            date_created: paramsListSubTask.date_created,
            attribute_value_ids: arrAttrValue,
            default_urgency: paramsListSubTask.default_urgency,
            assign_department: paramsListSubTask?.assign_department,
            unitCode: requireUnitCode ? paramsListSubTask.unit_code_id : false,
        });
    };

    const getSubTask = (paramsSubTask) => {
        // taskActionCreators.getListTask({
        //     login: userInfoAruze?.login,
        //     type: 'task',
        //     project_management_id: checkedAssignWork ? Number(projectId) : false,
        //     assign_department: !checkedAssignWork ? (paramsSubTask?.assign_department || false) : false,
        //     type_id: typeId ? parseInt(typeId) : false,
        //     category_id: categoryId ? parseInt(categoryId) : false,
        //     default_urgency: urgency || '1',
        //     attribute_value_ids: paramsSubTask?.attribute_value_ids || [],
        //     attribute_ids: paramsSubTask?.attribute_ids || [],
        //     date_created: paramsSubTask.date_created,
        //     unit_code_id: paramsSubTask.unitCode
        // });
    };
    const getDeadLine = (params) => {
        if (!checkedAssignWork) {
            getConfigInfoActionCreators.getDeadline({
                login: userInfoAruze?.login,
                type_id: params?.type_id ? Number(params.type_id) : Number(typeId),
                category_id: params?.category_id ? Number(params.category_id) : Number(categoryId),
                default_urgency: params.urgency,
                assign_department: params?.assignDepartmentId
                    ? Number(params.assignDepartmentId)
                    : false,
                attribute_ids: params?.attribute_ids || [],
                attribute_value_ids: params?.attribute_value_ids || [],
                request_type: 'task',
                partner_department_id: partnerDepartment ? partnerDepartment : false,
                project_management_id: false,
                parent_id: false,
                parent_stage_id: false,
                date_created: params.date_created || false,
                number_of_artifacts: Number(params.number_of_artifacts) || undefined,
            });
        }
    };

    const convertListSubTask = _.chain(listSubTask)
        .groupBy('state')
        .map((value, key) => ({ state: key, groupState: value }))
        .value();

    const handleChangeAttribute = (attributes) => {
        let arrAttrValue = [];
        let arrAttr = [];
        const list_attribute_id = _.isEmpty(attributes)
            ? []
            : attributes.map((attr) => {
                  arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                  return arrAttr;
              });
        const list_attribute_value_id = _.isEmpty(attributes)
            ? []
            : attributes.forEach((attr) => {
                  if (attr.attribute_value_id?.value) {
                      arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                      return arrAttrValue;
                  }
                  return arrAttrValue;
              });
        setAttrId(arrAttr);
        setAttrValueId(arrAttrValue);
        if (assignDepartmentId && urgency) {
            getDeadLine({
                urgency: urgency,
                assignDepartmentId: assignDepartmentId,
                attribute_ids: arrAttr,
                attribute_value_ids: arrAttrValue,
            });
        }
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: 'task',
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_value_ids: arrAttrValue,
            attribute_ids: arrAttr,
            unit_code_id: currentUnitCode,
        });
    };
    const handleDateCreate = (date) => {
        setCurrentDateCreate(date);
        getDeadLine({
            urgency: urgency,
            assignDepartmentId: assignDepartmentId,
            attribute_ids: attrId,
            attribute_value_ids: attrValueId,
            date_created: formatDateTimeToUTC(date), // date line 'YYYY-MM-DD HH:mm:ss'
        });
    };

    const handleSearch = (paramSearch) => {
        searchActionsCreators.search({ ...paramSearch });
    };

    useEffect(() => {
        // get data clone
        const { isCloneSchedule } = scheduleStatus;
        const { isCloneWork } = statusWork;
        // Chỉ xử lý clone khi có flag clone = true VÀ có data thực sự từ API
        if (isCloneSchedule && dataCloneWork && dataCloneWork.category) {
            if (dataCloneWork) {
                setCheckedAssignWork(dataCloneWork?.project_id?.id);
                setCategoryId(dataCloneWork?.category?.id);
                setTypeIdId(dataCloneWork?.request_type?.id);
                setProjectId(_.get(dataCloneWork, 'project_id.id', false));
                setAssignDepartment(_.get(dataCloneWork, 'department.id', false));
                setUrgency(dataCloneWork.default_urgency);
                setRequireUnitCode(dataCloneWork?.unit_code_id ? true : false);
                setPartnerDepartment(dataCloneWork?.presiding_department_id?.id);
                setDataClone({
                    ...dataItem,
                    ...convertData(dataCloneWork),
                });
                getDeadLine({
                    urgency: dataCloneWork?.default_urgency,
                    assignDepartmentId: dataCloneWork?.department?.id,
                    category_id: dataCloneWork?.category?.id,
                    type_id: dataCloneWork?.request_type?.id,
                    partner_department_id: dataCloneWork?.presiding_department_id?.id,
                    attribute_ids:
                        dataCloneWork?.attributes?.length > 0
                            ? dataCloneWork?.attributes.map((item) => item?.id)
                            : [],
                    attribute_value_ids:
                        dataCloneWork?.attributes?.lengt > 0
                            ? dataCloneWork?.attributes.map((item) => item?.name)
                            : [],
                });
            }
            workActionCreators.resetWork();
            scheduleActionCreators.resetScheduleDetail();
        }
        // Chỉ xử lý clone khi isCloneWork = true VÀ có data thực sự từ API
        if (isCloneWork && dataCloneBusiness && dataCloneBusiness.category_id) {
            setCategoryId(dataCloneBusiness?.category_id);
            setTypeIdId(dataCloneBusiness?.type_id);
            setAssignDepartment(dataCloneBusiness?.assign_department_id || false);
            setUrgency(dataCloneBusiness.default_urgency);
            setAttrId(dataCloneBusiness.list_attribute_id || []);
            setAttrValueId(dataCloneBusiness.list_attribute_value_id || []);
            setRequireUnitCode(dataCloneBusiness?.unit_code_id ? true : false);
            setDataClone({
                ...dataItem,
                ...convertDataWork(dataCloneBusiness),
            });
            getDeadLine({
                urgency: dataCloneBusiness.default_urgency,
                assignDepartmentId: dataCloneBusiness.assign_department_id,
                attribute_ids: dataCloneBusiness.list_attribute_id,
                attribute_value_ids: dataCloneBusiness.list_attribute_value_id,
                category_id: dataCloneBusiness.category_id,
                type_id: dataCloneBusiness.type_id,
                partner_department_id: dataCloneBusiness.partner_department_id,
            });
            workActionCreators.resetWork();
        }
    }, [scheduleStatus, statusWork]);

    useEffect(() => {
        // get danh sach tac vu
        if (!_.isEmpty(convertListSubTask) && typeId && categoryId) {
            setDataSubTask(convertListSubTask);
        }
    }, [listSubTask]);

    const getListAttributes = (data) => {
        const { getAllListAttributes } = topicActionsCreators;

        const payload = {
            login: userInfoAruze?.login,
            type: 'task',
            page: 1,
            limit: 100,
            ...data,
        };
        getAllListAttributes(payload);
    };

    useEffect(() => {
        // Chỉ set listAttribute khi:
        // 1. API đã được gọi thành công (isGetListAttribute = true)
        // 2. Có data từ API (listNewAttribute có attribute)
        // 3. Đã chọn category (để tránh load từ lần trước khi mới vào màn hình)
        if (statusConfigGruation.isGetListAttribute && 
            listNewAttribute?.attribute?.length > 0 &&
            categoryId) {
            const convertAttrList =
                Array.isArray(listNewAttribute.attribute) && listNewAttribute.attribute.length > 0
                    ? listNewAttribute.attribute.map((att) => {
                          return {
                              attribute_id: {
                                  id: att.attribute_id,
                                  value: att.attribute_id,
                                  label: att.attribute,
                              },
                              attribute_value: att.value_ids?.map((value) => {
                                  return {
                                      attribute_id: value.id,
                                      attribute_value_id: value.id,
                                      attribute_value: value.name,
                                      code: value.code,
                                  };
                              }),
                              isFund: !att?.is_required,
                          };
                      })
                    : [];
            setListAttribute(convertAttrList);
        }
    }, [statusConfigGruation.isGetListAttribute, categoryId]);

    useEffect(() => {
        const { isCreateWork } = statusWork;
        if (errorWork && !isCreateWork) {
            setIsLoading(false);
        }
        if (isCreateWork) {
            setCreateSuccess(true);
            if (isSaveTemplate) {
                // Đợi API save_template hoàn thành trước khi cho phép redirect
                actionSaveTemplate({
                    login: userInfoAruze.login,
                    params: {
                        request_id: +dataCreateWork.request_id,
                        name: label,
                    },
                }, () => {
                    // Callback sau khi save_template thành công
                    // Gọi callback redirect đã được lưu trong ref
                    if (saveTemplateCallbackRef.current) {
                        saveTemplateCallbackRef.current(dataCreateWork.request_id);
                        saveTemplateCallbackRef.current = null; // Clear ref sau khi gọi
                    }
                });
            } else {
                // Không có isSaveTemplate, callback đã được gọi từ saga
                // Không cần làm gì ở đây
            }
            if (fileUpload && fileUpload.length > 0) {
                if (isCreateFrequence) {
                    setRequestId(dataCreateWork.record_id);
                    const transactionObjId = dataCreateWork?.record_id;
                    const emailLogin = userInfoAruze?.login;
                    const formDataUploadFile = new FormData();
                    formDataUploadFile.append('schedule_id', transactionObjId);
                    formDataUploadFile.append('login', emailLogin);
                    formDataUploadFile.append('request_action', 'original');
                    for (let i = 0; i < fileUpload.length; i++) {
                        formDataUploadFile.append('file', fileUpload[i]);
                    }
                    scheduleActionCreators.uploadFileScheduleRequest(formDataUploadFile);
                } else {
                    setRequestId(dataCreateWork.request_id);
                    const transactionObjId = isCreateFrequence
                        ? dataCreateWork?.record_id
                        : dataCreateWork.request_id;
                    const emailLogin = userInfoAruze?.login;
                    const formDataUploadFile = new FormData();
                    formDataUploadFile.append('request_id', transactionObjId);
                    formDataUploadFile.append('login', emailLogin);
                    formDataUploadFile.append('request_action', 'original');
                    for (let i = 0; i < fileUpload.length; i++) {
                        formDataUploadFile.append('file', fileUpload[i]);
                    }
                    UploadFileActionCreators.upLoadFile(formDataUploadFile);
                    setFileUpload([]);
                }
            } else {
                // Chỉ redirect đến detail screen nếu KHÔNG có callback (tức là không phải từ DeclarePlan)
                // Callback sẽ được gọi từ saga và tự redirect về DeclarePlan
                const hasCallback = idPlanConfig || taskId || state?.pageRoot === PAGE_ROOT.PLAN;
                if (!hasCallback) {
                    setIsLoading(false);
                    if (isCreateFrequence) {
                        handleChangeRouterSchedule(dataCreateWork.record_id);
                    } else {
                        handleChangeRouter(dataCreateWork.request_id);
                    }
                } else {
                    // Có callback, chỉ set loading false, callback sẽ tự redirect
                    setIsLoading(false);
                }
            }

            handleRefreshData();
        }
    }, [statusWork, idPlanConfig, state?.pageRoot]);

    const handleChangeRouterSchedule = (request_id) => {
        history.push(`${PATH_ROUTE.listScheduleRequest}/${request_id}`);
    };
    const handleChangeRouter = (request_id) => {
        history.push(`${PATH_ROUTE.detailRequestNew}/${request_id}`);
    };

    const statusUploadFile = useSelector((state) => state?.uploadFile?.status);
    const isUploadFileScheduleSuccess = useSelector(
        (state) => state?.scheduleRequest?.status?.isUploadFileSuccess
    );

    useEffect(() => {
        const isUploadFileSuccess = statusUploadFile?.isUploadFile;
        if (isUploadFileSuccess) {
            handleChangeRouter(requestId);
            setIsLoading(false);
        }
    }, [statusUploadFile]);

    useEffect(() => {
        if (isUploadFileScheduleSuccess && fileUpload.length > 0) {
            handleChangeRouterSchedule(requestId);
            setIsLoading(false);
        }
    }, [isUploadFileScheduleSuccess, requestId]);
    useEffect(() => {
        handleRefreshListAttribute();
    }, []);

    const handleRefreshListAttribute = () => {
        setListAttribute([]);
        const { resetListAllAttribute } = topicActionsCreators;
        resetListAllAttribute();
    };

    useEffect(() => {
        const { isAssignDepartmentInfo } = statusDepartment;
        if (isAssignDepartmentInfo) {
            const isDepartmentAssign =
                Array.isArray(listAssignDepartment) && listAssignDepartment?.length > 0
                    ? listAssignDepartment[0]?.id
                    : null;
            const payload = {
                assignDepartmentId: isDepartmentAssign,
                urgency: urgency ? urgency : '1',
                attribute_ids: attrId ? attrId : [],
                attribute_value_ids: attrValueId ? attrValueId : [],
            };
            // Chỉ gọi getDeadLine khi:
            // - listAttribute có data (length > 0) và đã chọn đủ attribute
            // - HOẶC không cần attribute (listAttribute.length === 0 và đã load xong API)
            const shouldCallDeadline = 
                (listAttribute?.length > 0 && attrId.length >= listAttribute.length) ||
                (listAttribute?.length === 0 && statusConfigGruation.isGetListAttribute);
            
            if (shouldCallDeadline) {
                getDeadLine(payload);
            }
        }
    }, [statusDepartment]);

    useEffect(() => {
        handleGetUrgency(typeId);
        handleGetImpact(typeId);
    }, [typeId]);

    const handleGetImpact = (typeId) => {
        getConfigInfoActionCreators.getImpactConfig({
            login: userInfoAruze?.login,
            type_id: Number(typeId),
            request_type: 'task',
            config_type: 'impact',
        });
    };
    const handleGetUrgency = (typeId) => {
        getConfigInfoActionCreators.getUrgencyConfig({
            login: userInfoAruze?.login,
            type_id: Number(typeId),
            request_type: 'task',
            config_type: 'urgency',
        });
    };
    return (
        <>
            <LoadingHelper openDialog={statusWork.isLoadingClone || (taskId && !dataClone)} />
            <NewWorkComponent
                onClickSave={onClickSave}
                // data
                open={open}
                dataItem={dataItem}
                createSuccess={createSuccess}
                dataListTask={dataListTask}
                handleClose={handleClose}
                handleClickOpen={handleClickOpen}
                listService={listServiceInfo} // nhom chuc nang
                handleChangeService={handleChangeService}
                listTheme={listTheme} //chu de
                handleChangeTheme={handleChangeTheme}
                listCategory={listCategory} // loai cong viec
                handleChangeCategory={handleChangeCategory}
                handleChangeAssignWork={handleChangeAssignWork}
                listAssignDepartment={listAssignDepartment} // don vi thuc hien
                handleChangeAssignDepartment={handleChangeAssignDepartment}
                checkedAssignWork={checkedAssignWork}
                listUserAssign={listUserAssign} // nguoi thuc hien
                listUrgencyConfig={listUrgencyConfig} // muc do uu tien
                listImpactConfig={listImpactConfig} // muc do quan trong
                handleChangeFile={handleChangeFile}
                listProject={listProject} // Du an
                handleChangeProject={handleChangeProject}
                handleChangePartnerDepartment={handleChangePartnerDepartment}
                listUserDepartment={listUserDepartment} // nguoi chu tri
                handleChangeUrgency={handleChangeUrgency}
                dataListReason={dataListReason} // li do ghi khan
                isEmergency={isEmergency}
                dataSubTask={dataSubTask}
                listDepartment={listDepartment}
                dataUserAssign={dataUserAssign} // nguoi chu tri
                listDepartmentByServiceId={listDepartmentByServiceId}
                dataClone={dataClone}
                handleCloneWork={handleCloneWork}
                isLoading={isLoading}
                handleGetSubTask={handleGetSubTask}
                listAttribute={listAttribute}
                handleChangeAttribute={handleChangeAttribute}
                handleDateCreate={handleDateCreate}
                handleUnitCode={handleUnitCode}
                requireUnitCode={requireUnitCode}
                dataListUnitCode={dataListUnitCode}
                handleFindUnitCode={_.debounce(handleFindUnitCode, 700)}
                handleFindServiceInfo={_.debounce(handleFindServiceInfo, 700)}
                handleSearch={_.debounce(handleSearch, 700)}
                fileUpload={fileUpload}
                serviceChangeWorkID={serviceChangeWorkID}
                setIsCreateFrequence={setIsCreateFrequence}
                isCreateFrequence={isCreateFrequence}
                handleGetDeadLine={handleGetDeadLine}
                categoryId={categoryId}
            />
        </>
    );
}
const mapStateToProps = (state) => ({
    dataListTask: state.task.infoLogin,
});
const mapDispatchToProps = (dispatch) => ({
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    themeActionCreators: bindActionCreators(themeAction, dispatch),
    categoryActionCreators: bindActionCreators(categoryAction, dispatch),
    departmentActionCreators: bindActionCreators(departmentAction, dispatch),
    userActionCreators: bindActionCreators(userAction, dispatch),
    workActionCreators: bindActionCreators(workAction, dispatch),
    UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
    scheduleActionCreators: bindActionCreators(scheduleAction, dispatch),
    taskActionCreators: bindActionCreators(taskActions, dispatch),
    projectActionCreators: bindActionCreators(projectAction, dispatch),
    reasonActionCreators: bindActionCreators(reasonAction, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
    unitCodeActionCreators: bindActionCreators(unitCodeAction, dispatch),
    searchActionsCreators: bindActionCreators(searchActions, dispatch),
    topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
    commonActionCreators: bindActionCreators(commonActions, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(CreateBusiness);
