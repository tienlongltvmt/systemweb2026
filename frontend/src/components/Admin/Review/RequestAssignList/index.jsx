import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import FilterAssignList from './FilterAssignList';
import ActionAssignList from './ActionAssignList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import './index.scss';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE } from '../constant';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import PopupSelectYear from './PopupSelectYear';
import PopupConfirm1 from './PopupConfirm1';
import PopupConfirm2 from './PopupConfirm2';
import {
    checkCreateRequestAssign,
    deleteRequestAssign,
    getRequestAssignListAction,
    getYearlyPeriodList,
    getMonthlyPeriodList,
    resetRequestAssignDetail,
    updateLatestKpiEmployee, getRequestAssignDetail,
} from '@services/actions/requestAssign';
import { getYearMonthFromPlanning } from '@components/Admin/Review/helper';
import { icons } from '@assets/index';
import { Box, Typography } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import { toastFail } from '@commons/utils';
import * as requestAssignAction from '@actions/requestAssign';
import PopupConfirmInactive from '@components/Admin/Review/RequestAssignList/PopupConfirmInactive';

export default function RequestAssignList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const currentYear = new Date().getFullYear();
    const schema = yup.object().shape({
        yearlyGoal: yup
            .string()
            .required('Vui lòng nhập năm')
            .matches(/^\d{4}$/, 'Năm phải có 4 chữ số')
            .test('year-not-past', 'Dữ liệu năm không hợp lệ', (val) => {
                const n = Number(val);
                if (Number.isNaN(n)) return false;
                return n >= currentYear;
            }),
    });

    const {
        formState: { errors },
        setValue: setFormValue,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            yearlyGoal: String(currentYear),
        },
    });

    useEffect(() => {
        dispatch(resetRequestAssignDetail());
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Giao việc chi tiết', path: PATH_ROUTE.requestAssignConfig },
            ]),
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [selected, setSelected] = useState([]);

    const [openSelectYearModal, setOpenSelectYearModal] = useToggle(false);
    const [openConfirmModal1, setOpenConfirmModal1] = useToggle(false);
    const [openConfirmModalInactive, setOpenConfirmModalInactive] = useToggle(false);
    const [openConfirmModal2, setOpenConfirmModal2] = useToggle(false);
    const [idEdit, setIdEdit] = useState(null);
    const [paramUrlEdit, setParamUrlEdit] = useState({
        monthly_period_id: null,
        yearly_period_id: null,
        department_id: null,
        department_name: null,
        department_code: null,
        yearly_period_year: null,
    });
    const [existingObjectiveData, setExistingObjectiveData] = useState(null);
    const [upgradeItemsData, setUpgradeItemsData] = useState(null);
    const [oldVersionId, setOldVersionId] = useState(null);
    const [openDeleteModal, setOpenDeleteModal] = useToggle();
    const [itemIdToDelete, setItemIdToDelete] = useState('');
    const [isPopupConfirm2FromSelectYear, setIsPopupConfirm2FromSelectYear] = useState(false);
    const [isPopupConfirm1FromSelectYear, setIsPopupConfirm1FromSelectYear] = useState(false);
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    // Hàm mở dialog chọn kỳ năm (khi click button "Thêm mới")
    const handleOpenSelectYear = () => {
        setOpenSelectYearModal(true);
    };

    // Hàm đóng dialog chọn kỳ năm
    const handleCloseSelectYear = () => {
        setOpenSelectYearModal(false);
    };

    const handleCreate = (paramData, isUpgrade = false, versionData = null, itemList = [], userList = [], upgradeItems = null, oldVersionIdParam = null) => {
        const lastTwoDigits = String(paramData?.monthly_period_data?.code).slice(-2).padStart(2, '0');
        const code = `GVCT.${paramData.yearly_period_year}.${lastTwoDigits}`;
        // const monthlyPeriodName = paramData.monthly_period_description.toLowerCase().includes('kỳ')
        //     ? paramData.monthly_period_description : `${paramData.monthly_period_description}`;
        const monthlyPeriodName = `${paramData.monthly_period_data?.description}/${paramData?.yearly_period_description}`;
        const name = `Giao việc chi tiết ${paramData.department_name} ${monthlyPeriodName}`;
        let version = code;
        if (isUpgrade && versionData) {
            const currentVersion = versionData;
            const versionParts = currentVersion.split('.');
            const lastPart = versionParts[3];
            const lastPartNum = parseInt(lastPart, 10) || 0;
            const newLastPart = String(lastPartNum + 1).padStart(2, '0');
            versionParts[3] = newLastPart;
            version = versionParts.join('.');
        } else {
            version = `${code}.01`;
        }

        dispatch(
            requestAssignAction.createRequestAssign(
                {
                    login: userInfo?.login,
                    params: {
                        ...(isUpgrade ? { upgrade: true } : {}),
                        data: {
                            code,
                            name: name,
                            version: version,
                            monthly_period_id: paramData.monthly_period_id,
                            kpi_employee_id: paramData.kpi_employee_id,
                            kpi_plan_id: paramData.kpi_plan_id,
                            department_id: paramData.department_id,
                            items: itemList,
                            reassign_data: userList,
                            ...(oldVersionIdParam ? { old_version_id: oldVersionIdParam } : {}),
                        },
                    },
                },
                (result) => {
                    if (result?.RESULT === 'SUCCESS') {
                        history.push({
                            pathname: `${PATH_ROUTE.createRequestAssign}/${result?.DATA?.record.id}`,
                            search: `?mode=edit${isUpgrade && upgradeItems ? '&isUpgrade=true' : ''}`,
                            state: {
                                componentType: COMPONENT_TYPE.EDIT,
                                departmentInfo: {
                                    department_id: result?.DATA?.record.department_id.id,
                                    department_name: result?.DATA?.record.department_id.name,
                                    department_code: result?.DATA?.record.department_id.code,
                                    yearly_period_year: result?.DATA?.record.yearly_period_id.year,
                                },
                                kpi_plan_id: result?.DATA?.record.kpi_plan_id,
                                kpi_employee_id: result?.DATA?.record.kpi_employee_id,
                                upgradeItemsData: (isUpgrade && upgradeItems) ? upgradeItems : null,
                            },
                        });
                    }
                },
            ),
        );
    };

    // Hàm xử lý khi submit từ PopupSelectYear
    const handleSubmitPopupSelectYear = (data) => {
        const {
            department_id,
            department_name,
            department_code,
            yearly_period_id,
            yearly_period_year,
            yearly_period_description,
            monthly_period_id,
            monthly_period_description,
            monthly_period_data,
        } = data;

        if (monthly_period_data?.modify_deadline) {
            const currentDate = new Date();
            const endDate = new Date(monthly_period_data.modify_deadline);

            if (currentDate >= endDate) {
                toastFail('Đã quá hạn giao chỉ tiêu cá nhân');
                return;
            }
        }

        const params = {
            login: userInfo.login,
            params: {
                department_id: department_id,
                monthly_period_id: monthly_period_id,
            },
        };

        // Callback sau khi call API thành công
        const callback = (responseData) => {
            // Đóng dialog và reset form khi API thành công
            setOpenSelectYearModal(false);

            let caseCheck = responseData.case;

            switch (caseCheck) {
                case 1:
                    if (responseData.record_id.kpi_employee_data.state === 'inactive') {
                        setOpenConfirmModalInactive(true);
                        setIdEdit(responseData.record_id.id);
                        setParamUrlEdit({
                            kpi_employee_id: responseData.lastest_kpi_employee_id.id,
                        });
                    } else {
                        setIsPopupConfirm1FromSelectYear(true);
                        setOpenConfirmModal1(true);
                        setIdEdit(responseData.record_id.id);
                        setParamUrlEdit({
                            monthly_period_id,
                            yearly_period_id,
                            department_id,
                            department_name,
                            department_code,
                            yearly_period_year,
                            yearly_period_description,
                            monthly_period_data,
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                        });
                    }
                    break;
                case 2:
                    setExistingObjectiveData(responseData.current_version_data || null);
                    setUpgradeItemsData(responseData.current_version_data?.items || null);
                    setOldVersionId(responseData.current_version_data?.id || null);
                    setIsPopupConfirm2FromSelectYear(true);
                    setOpenConfirmModal2(true);
                    setParamUrlEdit({
                        monthly_period_id,
                        yearly_period_id,
                        department_id,
                        department_name,
                        department_code,
                        yearly_period_year,
                        yearly_period_description,
                        monthly_period_description,
                        monthly_period_data,
                        kpi_plan_id: responseData.kpi_plan_id,
                        kpi_employee_id: responseData.kpi_employee_id,
                    });
                    break;
                case 3: {
                    const paramData = {
                        monthly_period_id,
                        yearly_period_id,
                        department_id,
                        department_name,
                        department_code,
                        yearly_period_year,
                        yearly_period_description,
                        monthly_period_description,
                        monthly_period_data,
                        kpi_plan_id: responseData.kpi_plan_id,
                        kpi_employee_id: responseData.kpi_employee_id,
                    };

                    dispatch(
                        requestAssignAction.getRequestList(
                            {
                                login: userInfo?.login,
                                params: {
                                    filter_conditions: {
                                        keyword: '',
                                        kpi_plan_id: responseData.kpi_plan_id,
                                        assign_department_id: department_id,
                                    },
                                },
                            },
                            (data) => {
                                if (data) {
                                    handleCreate(paramData);
                                }
                            },
                        ),
                    );
                    break;
                }
                default:
                    break;
            }
        };

        // Dispatch action để gọi API
        dispatch(checkCreateRequestAssign({ params, callback }));
    };

    // Hàm đóng dialog xác nhận
    const handleCloseConfirm1 = () => {
        setOpenConfirmModal1(false);
        setIdEdit(null);
        setParamUrlEdit({
            service_id: null,
            yearly_period_id: null,
            department_id: null,
            department_name: null,
            department_code: null,
            yearly_period_year: null,
            kpi_plan_id: null,
            kpi_employee_id: null,
        });
        if (isPopupConfirm1FromSelectYear) {
            setOpenSelectYearModal(true);
        }
        setIsPopupConfirm1FromSelectYear(false);
    };

    const handleOpenConfirm1 = () => {
        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}/${idEdit}`,
            search: '?mode=edit',
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: paramUrlEdit.department_id,
                    department_name: paramUrlEdit.department_name,
                    department_code: paramUrlEdit.department_code,
                    yearly_period_year: paramUrlEdit.yearly_period_year,
                    yearly_period_description: paramUrlEdit.yearly_period_description,
                },
                kpi_plan_id: paramUrlEdit.kpi_plan_id,
                kpi_employee_id: paramUrlEdit.kpi_employee_id,
            },
        });
    };

    const handleOpenConfirm2 = () => {
        const itemList = upgradeItemsData?.map((item) => {
            return {
                item_id: item?.id,
                kpi_id: item?.kpi_id?.id,
                report_period_id: item?.report_period_id?.id,
                objective_month_item_id: item?.objective_month_item_id?.id,
                request_id: item?.request_id?.id
            };
        }) || [];

        const userList = upgradeItemsData?.map((item) => {
            return {
                request_id: item?.request_id?.id,
                user_id: item?.request_id?.user_id?.id
            };
        }) || [];

        const paramData = {
            monthly_period_id: paramUrlEdit.monthly_period_id,
            yearly_period_id: paramUrlEdit.yearly_period_id,
            department_id: paramUrlEdit.department_id,
            department_name: paramUrlEdit.department_name,
            department_code: paramUrlEdit.department_code,
            yearly_period_year: paramUrlEdit.yearly_period_year,
            yearly_period_description: paramUrlEdit.yearly_period_description,
            monthly_period_description: paramUrlEdit.monthly_period_description,
            monthly_period_data: paramUrlEdit.monthly_period_data,
            kpi_plan_id: paramUrlEdit.kpi_plan_id,
            kpi_employee_id: paramUrlEdit.kpi_employee_id,
        };
        handleCreate(paramData, true, existingObjectiveData?.version, itemList, userList, upgradeItemsData, oldVersionId);
    };

    const handleClickEdit = (event) => {
        setIdEdit(event.id);
        setParamUrlEdit({
            monthly_period_id: event.monthly_period_id,
            yearly_period_id: event.yearly_period_id.id,
            department_id: event.department_id.id,
            department_name: event.department_id.name,
            department_code: event.department_id.code,
            yearly_period_year: event.yearly_period_id.year,
            kpi_plan_id: event.kpi_plan_id,
            kpi_employee_id: event.kpi_employee_id,
        });

        history.push({
            pathname: `${PATH_ROUTE.createRequestAssign}/${event.id}`,
            search: '?mode=edit',
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: event.department_id.id,
                    department_name: event.department_id.name,
                    department_code: event.department_id.code,
                    yearly_period_year: event.yearly_period_id.year,
                },
                kpi_plan_id: event.kpi_plan_id,
                kpi_employee_id: event.kpi_employee_id,
            },
        });
    };

    const handleCloseConfirm2 = () => {
        setOpenConfirmModal2(false);
        setIdEdit(null);
        setOldVersionId(null);
        setParamUrlEdit({
            service_id: null,
            yearly_period_id: null,
            department_id: null,
            department_name: null,
            department_code: null,
            yearly_period_year: null,
        });
        if (isPopupConfirm2FromSelectYear) {
            setOpenSelectYearModal(true);
        }
        setIsPopupConfirm2FromSelectYear(false);
    };

    const handleCloseModalInactive = () => {
        setOpenConfirmModalInactive(false);
        setParamUrlEdit({
            service_id: null,
            yearly_period_id: null,
            department_id: null,
            department_name: null,
            department_code: null,
            yearly_period_year: null,
            kpi_plan_id: null,
            kpi_employee_id: null,
        });
        setOpenSelectYearModal(true);
    };

    const handleConfirmModalInactive = () => {
        const params = {
            login: userInfo.login,
            id: idEdit,
            params: {
                kpi_employee_id: paramUrlEdit.kpi_employee_id,
            },
        };
        const callback = () => {
            handleSearch();
            setOpenConfirmModalInactive(false);
        };
        dispatch(updateLatestKpiEmployee(params, callback));
    };

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        plan: '',
        term: '',
        status: '',
        createDate: [],
        createUser: [],
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    const totalDataTable = useSelector((state) => state?.requestAssign?.totalData);
    const requestAssignList = useSelector((state) => state?.requestAssign?.requestAssignList);
    const loading = useSelector((state) => state?.requestAssign?.status?.isLoading);
    const isLoadingCreateTarget = useSelector(
        (state) => state?.targetList?.status?.isLoadingCreateTarget,
    );

    const handleSearch = () => {
        if (page !== 1) {
            setPage(1);
        } else {
            fetchDataList();
        }
    };

    const fetchDataList = () => {
        let monthly_period_ids = null;
        if (searchParams.plan) {
            if (Array.isArray(searchParams.plan)) {
                // Nếu là array (multi-select)
                monthly_period_ids = searchParams.plan
                    .map(p => p?.id || p?.value)
                    .filter(id => id != null);
            } else {
                // Nếu là single object
                const planId = searchParams.plan?.id || searchParams.plan?.value;
                if (planId) {
                    monthly_period_ids = [planId];
                }
            }
        }

        let yearly_period_id = null;
        if (searchParams.term) {
            const termId = searchParams.term?.id || searchParams.term?.value || null;
            if (termId) {
                yearly_period_id = termId;
            }
        }

        let year = null;
        let month = null;
        if (!searchParams.term && !searchParams.plan && searchParams.planning) {
            const result = getYearMonthFromPlanning(searchParams.planning);
            year = result.year;
            month = result.month;
        }

        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams.unit?.id
                        ? [Number(searchParams.unit?.id || '')]
                        : null,
                    ...(monthly_period_ids && monthly_period_ids.length > 0
                        ? { monthly_period_ids }
                        : (year && month ? { year, month } : {})),
                    // Truyền yearly_period_id khi chọn kỳ năm
                    ...(yearly_period_id ? { yearly_period_id } : {}),
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                    // Thêm filter nâng cao
                    create_uid:
                        Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0
                            ? searchParams.createUser.map((user) => user.id)
                            : null,
                    from_date:
                        searchParams.createDate &&
                        searchParams.createDate.length > 0 &&
                        searchParams.createDate[0]
                            ? searchParams.createDate[0].format('YYYY-MM-DD')
                            : null,
                    to_date:
                        searchParams.createDate &&
                        searchParams.createDate.length > 1 &&
                        searchParams.createDate[1]
                            ? searchParams.createDate[1].format('YYYY-MM-DD')
                            : null,
                },
                page,
                limit,
            },
        };
        dispatch(getRequestAssignListAction(params));
    };

    const handleClickDelete = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteModal();
    };

    const handleConfirmDelete = () => {
        const params = {
            login: userInfo.login,
            params: {
                record_id: itemIdToDelete,
            },
        };

        const callback = () => {
            handleSearch();
            setOpenDeleteModal();
        };
        dispatch(deleteRequestAssign(params, callback));
    };

    const handleClickUpgrade = (event) => {
        const department_id = event.department_id?.id;
        const department_name = event.department_id?.name;
        const department_code = event.department_id?.code;
        const yearly_period_id = event.yearly_period_id?.id;
        const yearly_period_year = event.yearly_period_id?.year;
        const yearly_period_description = event.yearly_period_id?.description;
        const monthly_period_id = event.monthly_period_id?.id;
        const monthly_period_description = event.monthly_period_id?.description;
        const monthly_period_data = event.monthly_period_id;

        if (monthly_period_data?.modify_deadline) {
            const currentDate = new Date();
            const endDate = new Date(monthly_period_data.modify_deadline);

            if (currentDate >= endDate) {
                toastFail('Đã quá hạn giao chỉ tiêu cá nhân');
                return;
            }
        }

        const params = {
            login: userInfo.login,
            params: {
                department_id: department_id,
                monthly_period_id: monthly_period_id,
            },
        };

        const callback = (responseData) => {
            let caseCheck = responseData.case;

            switch (caseCheck) {
                case 1:
                    // Case 1: Đã tồn tại record → Mở popup xác nhận hoặc inactive
                    if (responseData.record_id.kpi_employee_data.state === 'inactive') {
                        setOpenConfirmModalInactive(true);
                        setIdEdit(responseData.record_id.id);
                        setParamUrlEdit({
                            kpi_employee_id: responseData.lastest_kpi_employee_id.id,
                        });
                    } else {
                        // Mở popup xác nhận và điều hướng đến trang edit
                        setIsPopupConfirm1FromSelectYear(false);
                        setOpenConfirmModal1(true);
                        setIdEdit(responseData.record_id.id);
                        setParamUrlEdit({
                            monthly_period_id,
                            yearly_period_id,
                            department_id,
                            department_name,
                            department_code,
                            yearly_period_year,
                            yearly_period_description,
                            monthly_period_description,
                            monthly_period_data,
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                        });
                    }
                    break;
                case 2: {
                    const getDetailCallback = (response) => {
                        const itemList = response?.items.map((item) => {
                            return {
                                item_id: item?.id,
                                kpi_id: item?.kpi_id?.id,
                                report_period_id: item?.report_period_id?.id,
                                objective_month_item_id: item?.objective_month_item_id?.id,
                                request_id: item?.request_id?.id
                            };
                        });

                        const userList = response?.items.map((item) => {
                            return {
                                request_id: item?.request_id?.id,
                                user_id: item?.request_id?.user_id?.id
                            };
                        });

                        const paramData = {
                            monthly_period_id,
                            yearly_period_id,
                            department_id,
                            department_name,
                            department_code,
                            yearly_period_year,
                            yearly_period_description,
                            monthly_period_description,
                            monthly_period_data,
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                        };
                        handleCreate(paramData, true, responseData.current_version_data?.version, itemList, userList, null, responseData.current_version_data?.id);
                    };

                    dispatch(getRequestAssignDetail({
                        login: userInfo?.login,
                        id: event?.id,
                    }, getDetailCallback));
                    break;
                }
                default:
                    toastFail('Không đủ điều kiện nâng cấp');
                    break;
            }
        };

        dispatch(checkCreateRequestAssign({ params, callback }));
    };

    const handleClickCreateNewPeriod = (event) => {
        const department_id = event.department_id?.id;
        const department_name = event.department_id?.name;
        const department_code = event.department_id?.code;
        const yearly_period_id = event.yearly_period_id?.id;
        const yearly_period_year = event.yearly_period_id?.year;
        const yearly_period_description = event.yearly_period_id?.description;
        const monthly_period_id = event.monthly_period_id?.id;
        const monthly_period_description = event.monthly_period_id?.description;
        const monthly_period_data = event.monthly_period_id;

        if (monthly_period_data?.modify_deadline) {
            const currentDate = new Date();
            const endDate = new Date(monthly_period_data.modify_deadline);

            if (currentDate >= endDate) {
                toastFail('Đã quá hạn giao chỉ tiêu cá nhân');
                return;
            }
        }

        // Bước 1: Gọi API lấy danh sách yearly period
        dispatch(
            getYearlyPeriodList(
                {
                    login: userInfo.login,
                    params: {
                        limit: limit,
                        page: page,
                        filter_conditions: {
                            keyword: '',
                            get_past: false,
                        }
                    },
                },
                (yearlyPeriodList) => {
                    if (!yearlyPeriodList?.records) {
                        toastFail('Không lấy được danh sách kỳ năm');
                        return;
                    }

                    // Tìm index của yearly_period_id hiện tại
                    const yearlyIndex = yearlyPeriodList.records.findIndex(
                        (item) => item.id === yearly_period_id
                    );

                    if (yearlyIndex === -1) {
                        toastFail('Không tìm thấy kỳ năm hiện tại');
                        return;
                    }

                    // Bước 2: Gọi API lấy danh sách monthly period của yearly_period_id hiện tại
                    dispatch(
                        getMonthlyPeriodList(
                            {
                                login: userInfo.login,
                                params: {
                                    yearly_period_id: yearly_period_id,
                                },
                            },
                            (monthlyPeriodList) => {
                                if (!monthlyPeriodList?.records) {
                                    toastFail('Không lấy được danh sách kỳ tháng');
                                    return;
                                }

                                // Tìm index của monthly_period_id hiện tại
                                const monthlyIndex = monthlyPeriodList.records.findIndex(
                                    (item) => item.id === monthly_period_id
                                );

                                if (monthlyIndex === -1) {
                                    toastFail('Không tìm thấy kỳ tháng hiện tại');
                                    return;
                                }

                                let nextMonthlyPeriodId = null;
                                let nextYearlyPeriodId = yearly_period_id;

                                // Kiểm tra nếu không phải giá trị cuối trong monthly period
                                if (monthlyIndex < monthlyPeriodList.records.length - 1) {
                                    // Lấy monthly period tiếp theo
                                    const nextMonthlyPeriod = monthlyPeriodList.records[monthlyIndex + 1];
                                    nextMonthlyPeriodId = nextMonthlyPeriod.id;
                                    processCreateNewPeriod(nextMonthlyPeriodId, nextMonthlyPeriod);
                                    return;
                                } else {
                                    // Nếu là giá trị cuối, kiểm tra yearly period tiếp theo
                                    if (yearlyIndex === yearlyPeriodList.records.length - 1) {
                                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                                        return;
                                    }

                                    // Lấy yearly period tiếp theo
                                    nextYearlyPeriodId = yearlyPeriodList.records[yearlyIndex + 1].id;

                                    // Gọi API lấy monthly period của yearly period tiếp theo
                                    dispatch(
                                        getMonthlyPeriodList(
                                            {
                                                login: userInfo.login,
                                                params: {
                                                    yearly_period_id: nextYearlyPeriodId,
                                                },
                                            },
                                            (nextMonthlyPeriodList, error) => {
                                                if (error || !nextMonthlyPeriodList?.records || nextMonthlyPeriodList.records.length === 0) {
                                                    toastFail('Không có kỳ tháng trong kỳ năm tiếp theo');
                                                    return;
                                                }

                                                // Lấy monthly period đầu tiên của yearly period tiếp theo
                                                const firstMonthlyPeriod = nextMonthlyPeriodList.records[0];
                                                const nextYearlyPeriod = yearlyPeriodList.records[yearlyIndex + 1];
                                                processCreateNewPeriod(firstMonthlyPeriod.id, firstMonthlyPeriod, nextYearlyPeriod);
                                            }
                                        )
                                    );
                                    return;
                                }


                            }
                        )
                    );
                }
            )
        );

        // Hàm xử lý tạo bảng giao việc
        const processCreateNewPeriod = (targetMonthlyPeriodId, targetMonthlyPeriodData, targetYearlyPeriodData = null) => {
            const targetYearlyPeriodId = targetYearlyPeriodData?.id || yearly_period_id;
            const targetYearlyPeriodYear = targetYearlyPeriodData?.year || yearly_period_year;
            const targetYearlyPeriodDescription = targetYearlyPeriodData?.description || yearly_period_description;
            const params = {
                login: userInfo.login,
                params: {
                    department_id: department_id,
                    monthly_period_id: targetMonthlyPeriodId,
                },
            };

            const callback = (responseData) => {
                let caseCheck = responseData.case;

                switch (caseCheck) {
                    case 1:
                        if (responseData.record_id.kpi_employee_data.state === 'inactive') {
                            setOpenConfirmModalInactive(true);
                            setIdEdit(responseData.record_id.id);
                            setParamUrlEdit({
                                kpi_employee_id: responseData.lastest_kpi_employee_id.id,
                            });
                        } else {
                            setIsPopupConfirm1FromSelectYear(false);
                            setOpenConfirmModal1(true);
                            setIdEdit(responseData.record_id.id);
                            setParamUrlEdit({
                                monthly_period_id: targetMonthlyPeriodId,
                                yearly_period_id: targetYearlyPeriodId,
                                department_id,
                                department_name,
                                department_code,
                                yearly_period_year: targetYearlyPeriodYear,
                                yearly_period_description: targetYearlyPeriodDescription,
                                monthly_period_data: targetMonthlyPeriodData,
                                kpi_plan_id: responseData.kpi_plan_id,
                                kpi_employee_id: responseData.kpi_employee_id,
                            });
                        }
                        break;
                    case 2:
                        setExistingObjectiveData(responseData.current_version_data || null);
                        setUpgradeItemsData(responseData.current_version_data?.items || null);
                        setOldVersionId(responseData.current_version_data?.id || null);
                        setIsPopupConfirm2FromSelectYear(false);
                        setOpenConfirmModal2(true);
                        setParamUrlEdit({
                            monthly_period_id: targetMonthlyPeriodId,
                            yearly_period_id: targetYearlyPeriodId,
                            department_id,
                            department_name,
                            department_code,
                            yearly_period_year: targetYearlyPeriodYear,
                            yearly_period_description: targetYearlyPeriodDescription,
                            monthly_period_description: targetMonthlyPeriodData.description,
                            monthly_period_data: targetMonthlyPeriodData,
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                        });
                        break;
                    case 3: {
                        const paramData = {
                            monthly_period_id: targetMonthlyPeriodId,
                            yearly_period_id: targetYearlyPeriodId,
                            department_id,
                            department_name,
                            department_code,
                            yearly_period_year: targetYearlyPeriodYear,
                            yearly_period_description: targetYearlyPeriodDescription,
                            monthly_period_description: targetMonthlyPeriodData.description,
                            monthly_period_data: targetMonthlyPeriodData,
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                        };

                        dispatch(
                            requestAssignAction.getRequestList(
                                {
                                    login: userInfo?.login,
                                    params: {
                                        filter_conditions: {
                                            keyword: '',
                                            kpi_plan_id: responseData.kpi_plan_id,
                                            assign_department_id: department_id,
                                        },
                                    },
                                },
                                (data) => {
                                    if (data) {
                                        handleCreate(paramData);
                                    }
                                }
                            )
                        );
                        break;
                    }
                    default:
                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                        break;
                }
            };

            dispatch(checkCreateRequestAssign({ params, callback }));
        };
    };

    const cols = React.useMemo(
        () =>
            columns(
                requestAssignList,
                handleClickEdit,
                handleClickDelete,
                handleClickUpgrade,
                handleClickCreateNewPeriod
            ),
        [requestAssignList],
    );

    const handleClickRow = (id) => {
        const isValidAssign = requestAssignList?.find(item => item.id === id);
        if(isValidAssign){
            history.push({
                pathname: `${PATH_ROUTE.createRequestAssign}/${id}`,
                search: '?mode=detail',
                state: {
                    componentType: COMPONENT_TYPE.DETAIL,
                },
            });
        }
    };

    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';

                if (!isTextarea && !isMultilineInput) {
                    event.preventDefault();
                    handleSearch();
                }
            }
        };

        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [handleSearch]);

    useEffect(() => {
        if (canSearchWithUnit) {
            fetchDataList();
        }
    }, [page, limit, canSearchWithUnit]);

    useEffect(() => {
        if (canSearchWhenSelectOption) {
            handleSearch();
        }
    }, [searchParams.status, searchParams.term, searchParams.plan, searchParams.unit]);
    useEffect(() => {
        fetchDataList();
    }, [page, limit]);

    useEffect(() => {
        setCanSearchWithUnit(true);
    }, []);

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            const filterArreaEl = document.querySelector('.filter-arrea');
            const filterArreaHeight = filterArreaEl 
                ? filterArreaEl.getBoundingClientRect().height
                : 0;

            const headerActionEl = document.querySelector('.header-action');
            const headerActionHeight = headerActionEl
                ? headerActionEl.getBoundingClientRect().height
                : 0;

            const footerEl = document.querySelector('.wrap-footer');
            const footerHeight = footerEl
                ? footerEl.getBoundingClientRect().height
                : 0;

            const paginationEl = document.querySelector('.pagination-wrapper');
            const paginationHeight = paginationEl
                ? paginationEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + filterArreaHeight + headerActionHeight + footerHeight + paginationHeight;
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 50;
            
            const scrollContainerEl = scrollContainerRef.current;
            if (scrollContainerEl && calculatedMaxHeight > 0) {
                setMaxHeight(`${calculatedMaxHeight}px`);
                
                setTimeout(() => {
                    const actualHeight = scrollContainerEl.getBoundingClientRect().height;
                    const ratio = actualHeight / calculatedMaxHeight;
                    
                    if (ratio > 0 && ratio < 1) {
                        const adjustedMaxHeight = calculatedMaxHeight / ratio;
                        setMaxHeight(`${adjustedMaxHeight}px`);
                    }
                }, 1000);
            } else {
                setMaxHeight(`${calculatedMaxHeight}px`);
            }
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const filterArreaEl = document.querySelector('.filter-arrea');
        const headerActionEl = document.querySelector('.header-action');
        const footerEl = document.querySelector('.wrap-footer');
        const paginationEl = document.querySelector('.pagination-wrapper');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (filterArreaEl) {
            resizeObserver.observe(filterArreaEl);
        }
        if (headerActionEl) {
            resizeObserver.observe(headerActionEl);
        }
        if (footerEl) {
            resizeObserver.observe(footerEl);
        }
        if (paginationEl) {
            resizeObserver.observe(paginationEl);
        }
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper
                openDialog={loading || isLoadingCreateTarget}
            />
            <FilterAssignList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionAssignList
                title="Danh sách bảng giao việc"
                handAddNew={handleOpenSelectYear}
            />

            <Box ref={scrollContainerRef}>
                <CustomizedGroupTable
                    defaultCollapse
                    hideExpandIcon={true}
                    handleClickRow={handleClickRow}
                    isHasCheckbox={false}
                    selected={selected}
                    setSelected={setSelected}
                    columns={cols}
                    dataSource={requestAssignList}
                    checkboxHeaderAlign={'center'}
                    checkboxCellAlign={'center'}
                    checkboxHeaderWidth={'56px'}
                    checkboxCellWidth={'56px'}
                    checkboxHeaderStyle={{ padding: '0' }}
                    checkboxCellStyle={{ padding: '0' }}
                    height={maxHeight}
                    {...(Array.isArray(requestAssignList) &&
                        requestAssignList.length > 0 && {
                            styleScrollX: {
                                overflowX: 'auto',
                                overflowY: 'auto',
                                xl: { overflowX: 'auto' },
                            },
                        })}
                />
            </Box>

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />

            <PopupSelectYear
                open={openSelectYearModal}
                onClose={handleCloseSelectYear}
                onSubmit={handleSubmitPopupSelectYear}
            />

            <PopupConfirm1
                open={openConfirmModal1}
                onClose={handleCloseConfirm1}
                onOpenConfirm={handleOpenConfirm1}
            />
            <PopupConfirm2
                open={openConfirmModal2}
                onClose={handleCloseConfirm2}
                onOpenConfirm={handleOpenConfirm2}
                existingData={existingObjectiveData}
            />
            <PopupConfirmInactive
                open={openConfirmModalInactive}
                onClose={handleCloseModalInactive}
                onOpenConfirm={handleConfirmModalInactive}
            />

            <CommonDialog
                open={openDeleteModal}
                onClose={setOpenDeleteModal}
                nameDialog=""
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="xs"
                paddingTitle="16px 16px 0 16px"
                contentPadding="0"
                actionsPadding="0 24px 20px 24px"
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDelete,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeleteModal,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn có chắc chắn muốn xóa bảng giao việc này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
