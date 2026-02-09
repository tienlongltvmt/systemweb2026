import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Typography } from '@material-ui/core';
import FilterTargetList from './FilterTargetList';
import ActionTargetList from './ActionTargetList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import { PATH_ROUTE } from '@constants/pathRoute';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import _ from 'lodash';
import * as yup from 'yup';
import './index.scss';
import {
    createObjective,
    deleteTargetAction,
    getTargetListAction,
    checkCreateObjective,
    createNewVersion,
    getYearlyPeriodListTarget,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { COMPONENT_TYPE, DELETE_TYPE, STATE } from '../constant';
import { LoadingHelper, getDetailRequestIdFromChildren } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { convertDataList } from '@constants/shared';
import PopupSelectYear from './PopupSelectYear';
import PopupConfirm1 from './PopupConfirm1';
import PopupConfirm2 from './PopupConfirm2';
import PopupChooseEditType from './PopupChooseEditType';
import { toastFail } from '@commons/utils';


// import TextFieldDefault from '@commons/TextFieldDefault';


// Helper function để convert service_ids sang string cho URL
const convertServiceIdsToString = (serviceIds) => {
    if (!serviceIds) return '';
    
    if (Array.isArray(serviceIds)) {
        // Nếu phần tử đầu tiên là object, extract .id
        if (serviceIds.length > 0 && typeof serviceIds[0] === 'object') {
            return serviceIds.map(s => s.id || s).join(',');
        }
        // Mảng số thuần
        return serviceIds.join(',');
    }
    
    return String(serviceIds);
};

export default function TargetList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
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
        handleSubmit,
        control,
        setValue: setFormValue,
        getValues,
        watch,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            yearlyGoal: String(currentYear),
        },
    });

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [selected, setSelected] = useState([]);

    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useToggle(false);
    const [openSelectYearModal, setOpenSelectYearModal] = useToggle(false);
    const [openConfirmModal1, setOpenConfirmModal1] = useToggle(false);
    const [openConfirmModal2, setOpenConfirmModal2] = useToggle(false);
    const [openPopupChooseEditType, setOpenPopupChooseEditType] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState('');
    const [idEdit, setIdEdit] = useState(null);
    const [paramUrlEdit, setParamUrlEdit] = useState({
        service_id: null,
        yearly_period_id: null,
        department_id: null,
        department_name: null,
        department_code: null,
        yearly_period_year: null,
    });
    const [existingObjectiveData, setExistingObjectiveData] = useState(null);
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    // const [openNewTargetModal, setOpenNewTargetModal] = useToggle(false);


    // Hàm mở dialog chọn kỳ năm (khi click button "Thêm mới")
    const handleOpenSelectYear = () => {
        setOpenSelectYearModal(true);
    };

    // Hàm đóng dialog chọn kỳ năm
    const handleCloseSelectYear = () => {
        setOpenSelectYearModal(false);
    };

    // Hàm xử lý khi submit từ PopupSelectYear
    const handleSubmitPopupSelectYear = (data) => {
        const { department_id, department_name, department_name_short, department_code, yearly_period_id, yearly_period_year, yearly_period_description, service_ids } = data;
        
        // Tạo params để gọi API với yearly_period_id fix cứng là 1
        const params = {
            login: userInfo.login,
            params: {
                department_id: department_id,
                yearly_period_id: yearly_period_id,
            },
        };

        

        // Callback sau khi call API thành công
        const callback = (responseData) => {
            let caseCheck = responseData.case;
            const serviceIdStr = service_ids.join(',');
            const draftKey = `draft_objective_${serviceIdStr}_${yearly_period_id}_${department_id}`;

            switch(caseCheck){
                case 1:
                    setOpenConfirmModal1(true);
                    setIdEdit(responseData.record_id.id);
                    setParamUrlEdit({
                        service_ids, // Lưu mảng
                        yearly_period_id,
                        department_id,
                        department_name,
                        department_name_short,
                        department_code,
                        yearly_period_year,
                        yearly_period_description,
                    })
                    break;
                case 2:
                    // Lưu thông tin mục tiêu đã tồn tại
                    setExistingObjectiveData(responseData.current_version_data || null);
                    setOpenConfirmModal2(true);
                    break;
                case 3:
                    // Xóa draft cũ từ localStorage trước khi navigate đến màn create
                    // service_ids là mảng từ popup, join thành string cho URL
                    try {
                        localStorage.removeItem(draftKey);
                    } catch (error) {
                        console.error('Error clearing draft:', error);
                    }
                    
                    history.push({
                        pathname: `${PATH_ROUTE.createTarget}/null`, // Luôn dùng 'null' cho case tạo mới
                        search: `?service_id=${serviceIdStr}&yearly_period_id=${yearly_period_id}&department_id=${department_id}`,
                        state: {
                            componentType: COMPONENT_TYPE.CREATE,
                            departmentInfo: {
                                department_id,
                                department_name,
                                department_name_short,
                                department_code,
                                yearly_period_year,
                                yearly_period_description, // Thêm description
                            },
                        },
                    });
                    break;
                default:
                    break;
            }
            // Mở dialog xác nhận
            // setOpenConfirmModal1(true);
        };

        // Dispatch action để gọi API
        dispatch(checkCreateObjective({ params, callback }));
    };

    // Hàm mở dialog xác nhận
    const handleOpenConfirm = () => {
        // setOpenConfirmModal1(true);
    };

    const handleOpenPopupChooseEditType = () => {
        setOpenConfirmModal2(false);
        // Không clear existingObjectiveData ở đây vì cần truyền sang popup tiếp theo
        setOpenPopupChooseEditType(true);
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
        });
        setOpenSelectYearModal(true);
    };

    const handleOpenConfirm1 = () => {
        const serviceIdStr = convertServiceIdsToString(paramUrlEdit.service_ids);
        
        history.push({
            pathname: `${PATH_ROUTE.createTarget}/${idEdit}`,
            search: `?service_id=${serviceIdStr}&yearly_period_id=${paramUrlEdit.yearly_period_id}&department_id=${paramUrlEdit.department_id}`,
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: paramUrlEdit.department_id,
                    department_name: paramUrlEdit.department_name,
                    department_code: paramUrlEdit.department_code,
                    yearly_period_year: paramUrlEdit.yearly_period_year,
                    yearly_period_description: paramUrlEdit.yearly_period_description, // Thêm description
                },
            },
        });
    };

    const handleEditTargets = (event) => {
        setIdEdit(event.id);
        
        const serviceIdStr = convertServiceIdsToString(event.service_ids);
        
        setParamUrlEdit({
            service_ids: event.service_ids, // Lưu mảng (giữ nguyên format)
            yearly_period_id: event.yearly_period_id.id,
            department_id: event.department_id.id,
            department_name: event.department_id.name,
            department_code: event.department_id.code,
            yearly_period_year: event.yearly_period_id.year,
        });

        history.push({
            pathname: `${PATH_ROUTE.createTarget}/${event.id}`,
            search: `?service_id=${serviceIdStr}&yearly_period_id=${event.yearly_period_id.id}&department_id=${event.department_id.id}`,
            state: {
                componentType: COMPONENT_TYPE.EDIT,
                departmentInfo: {
                    department_id: event.department_id.id,
                    department_name: event.department_id.name,
                    department_code: event.department_id.code,
                    yearly_period_year: event.yearly_period_id.year,
                    yearly_period_description: event.yearly_period_id.description,
                },
            },
        });
    };

    const handleClickVersion = (row) => {
        const serviceIdStr = convertServiceIdsToString(row.service_ids);
        
        // Navigate đến màn preview
        history.push({
            pathname: `${PATH_ROUTE.previewTarget}/${row.id}`,
            search: `?service_id=${serviceIdStr}&yearly_period_id=${row.yearly_period_id?.id}&department_id=${row.department_id?.id}`,
            state: {
                backUrl: PATH_ROUTE.targetList,
            }
        });
    };

    const submissionCode = (e, row) => {
        e.stopPropagation();
        const parentId = row?.request_id?.id;
        if (parentId == null) return;
        const children = row?.children ?? row?.request_id?.children ?? [];
        const idUserLogin = userInfo?.id ?? userInfo?.uid;
        const targetId = getDetailRequestIdFromChildren(children, parentId, idUserLogin);
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${targetId}`, '_blank');
    };

    const handleCloseConfirm2 = () => {
        setOpenConfirmModal2(false);
        setOpenSelectYearModal(true);
        // Không clear data ở đây vì có thể user click "Nâng cấp" để sang popup tiếp theo
        // Data sẽ được clear ở PopupChooseEditType (popup cuối cùng)
    };

    const handleClosePopupChooseEditType = () => {
        setOpenPopupChooseEditType(false);
        setExistingObjectiveData(null);
        setOpenSelectYearModal(true);
    };

    // Handler tạo version mới
    const handleCreateNewVersion = (upgradeData) => {
        if (existingObjectiveData?.yearly_period_id?.modify_deadline && upgradeData?.params?.edit_type === 'year') {
            const currentDate = new Date();
            const endDate = new Date(existingObjectiveData?.yearly_period_id?.modify_deadline);

            if (currentDate >= endDate) {
                toastFail('Đã quá hạn chỉnh sửa mục tiêu kỳ năm');
                return;
            }
        }
        const callback = (responseData) => {
            const serviceIdStr = convertServiceIdsToString(responseData.record.service_ids);

            history.push({
                pathname: `${PATH_ROUTE.createTarget}/${responseData.record.id}`,
                search: `?service_id=${serviceIdStr}&yearly_period_id=${responseData.record.yearly_period_id.id}&department_id=${responseData.record.department_id.id}`,
                state: {
                    componentType: COMPONENT_TYPE.EDIT,
                    editType: upgradeData.params.edit_type, // Lưu loại chỉnh sửa
                    departmentInfo: {
                        department_id: responseData.record.department_id.id,
                        department_name: responseData.record.department_id.name,
                        department_code: responseData.record.department_id.code,
                        yearly_period_year: responseData.record.yearly_period_id.year,
                        yearly_period_description: responseData.record.yearly_period_id.description,
                    },
                },
            });
        };

        dispatch(createNewVersion({ params: upgradeData, callback }));
    };

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        service: '',
        yearlyPeriod: '',
        term: '', // Kỳ năm từ SelectWithPagination
        status: '',
        createDate: [], // ngày tạo (range)
        createUser: [], // người tạo (multi select)
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    const totalDataTable = useSelector((state) => state?.targetList?.totalData);
    const targetList = useSelector((state) => state?.targetList?.targetList);
    const loading = useSelector((state) => state?.targetList?.status?.isLoading);
    const isLoadingGetList = useSelector((state) => state?.targetList?.status?.isLoadingGetList);
    const isLoadingClone = useSelector((state) => state?.targetList?.status?.isLoadingClone);
    const isLoadingCreateTarget = useSelector((state) => state?.targetList?.status?.isLoadingCreateTarget);

    const handleSearch = () => {
        if(page !== 1){
            setPage(1);
        }else{
            fetchDataList();
        }
    };

    const fetchDataList = ()=>{
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams.unit?.id
                        ? [Number(searchParams.unit?.id || '')]
                        : null,
                    yearly_period_ids: searchParams.term?.id
                        ? [Number(searchParams.term?.id || '')]
                        : null,
                    service_ids: searchParams.service?.id
                        ? [Number(searchParams.service?.id || '')]
                        : null,
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                    // Thêm filter nâng cao
                    create_uid: Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0
                        ? searchParams.createUser.map(user => user.id)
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
        dispatch(getTargetListAction(params));
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteTargetModal();
    };

    const incrementVersion = (version) => {
        if (!version) return '001';

        // Tách version thành các phần (ví dụ: "MT.2025.001" -> ["MT", "2025", "001"])
        const parts = version.split('.');

        // Lấy phần số cuối cùng
        const lastPart = parts[parts.length - 1];

        // Tăng số lên 1
        const incremented = String(Number(lastPart) + 1).padStart(lastPart.length, '0');

        // Ghép lại
        parts[parts.length - 1] = incremented;
        return parts.join('.');
    };

    const handleClickUpgrade = (event) => {
        const department_id = event.department_id?.id;
        const yearly_period_id = event.yearly_period_id?.id;

        const params = {
            login: userInfo.login,
            params: {
                department_id: department_id,
                yearly_period_id: yearly_period_id,
            },
        };

        const callback = (responseData) => {
            if (responseData.case === 2 && responseData.current_version_data) {
                if (responseData?.current_version_data?.yearly_period_id?.modify_deadline &&
                    responseData?.current_version_data?.edit_type === 'year') {
                    const currentDate = new Date();
                    const endDate = new Date(responseData?.current_version_data?.yearly_period_id?.modify_deadline);

                    if (currentDate >= endDate) {
                        toastFail('Đã quá hạn chỉnh sửa mục tiêu kỳ năm');
                        return;
                    }
                }
                const upgradeData = {
                    login: userInfo.login,
                    id: responseData?.current_version_data?.id,
                    params: {
                        code: responseData?.current_version_data?.code,
                        name: responseData?.current_version_data?.name,
                        version: incrementVersion(responseData?.current_version_data?.version),
                        edit_type: responseData?.current_version_data?.edit_type,
                    },
                };
                handleCreateNewVersion(upgradeData);
            } else {
                toastFail('Không đủ điều kiện nâng cấp');
            }
        };

        dispatch(checkCreateObjective({ params, callback }));
    };

    const handleClickCreateNewPeriod = (event) => {
        const department_id = event.department_id?.id;
        const department_name = event.department_id?.name;
        const department_code = event.department_id?.code;
        const yearly_period_id = event.yearly_period_id?.id;
        const yearly_period_year = event.yearly_period_id?.year;
        const yearly_period_description = event.yearly_period_id?.description;
        const service_ids = event.service_ids || [];

        // Gọi API lấy danh sách yearly period
        dispatch(
            getYearlyPeriodListTarget(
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

                    // Kiểm tra nếu là giá trị cuối
                    if (yearlyIndex === yearlyPeriodList.records.length - 1) {
                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                        return;
                    }

                    // Lấy yearly_period_id tiếp theo
                    const nextYearlyPeriod = yearlyPeriodList.records[yearlyIndex + 1];

                    // Gọi API check create với yearly_period_id mới
                    const params = {
                        login: userInfo.login,
                        params: {
                            department_id: department_id,
                            yearly_period_id: nextYearlyPeriod?.id,
                        },
                    };

                    const callback = (responseData) => {
                        let caseCheck = responseData.case;
                        const serviceIdStr = service_ids.map(service => service.id).join(',');
                        const draftKey = `draft_objective_${serviceIdStr}_${nextYearlyPeriod?.id}_${department_id}`;

                        switch(caseCheck){
                            case 1:
                                setOpenConfirmModal1(true);
                                setIdEdit(responseData.record_id.id);
                                setParamUrlEdit({
                                    service_ids: service_ids.map(service => service.id),
                                    yearly_period_id: nextYearlyPeriod?.id,
                                    department_id,
                                    department_name,
                                    department_code,
                                    yearly_period_year: nextYearlyPeriod?.year,
                                    yearly_period_description: nextYearlyPeriod?.description,
                                })
                                break;
                            case 2:
                                setExistingObjectiveData(responseData.current_version_data || null);
                                setOpenConfirmModal2(true);
                                break;
                            case 3:
                                try {
                                    localStorage.removeItem(draftKey);
                                } catch (error) {
                                    console.error('Error clearing draft:', error);
                                }
                                
                                history.push({
                                    pathname: `${PATH_ROUTE.createTarget}/null`,
                                    search: `?service_id=${serviceIdStr}&yearly_period_id=${nextYearlyPeriod?.id}&department_id=${department_id}`,
                                    state: {
                                        componentType: COMPONENT_TYPE.CREATE,
                                        departmentInfo: {
                                            department_id,
                                            department_name,
                                            department_code,
                                            yearly_period_year: nextYearlyPeriod?.year,
                                            yearly_period_description: nextYearlyPeriod?.description,
                                        },
                                    },
                                });
                                break;
                            default:
                                toastFail('Không đủ điều kiện tạo mới bản ghi kì sau');
                                break;
                        }
                    };

                    dispatch(checkCreateObjective({ params, callback }));
                }
            )
        );
    };

    const cols = React.useMemo(() => columns(
        clickDeleteButton,
        targetList,
        handleEditTargets,
        handleClickVersion,
        submissionCode,
        handleClickUpgrade,
        handleClickCreateNewPeriod
    ), [targetList, handleEditTargets, handleClickVersion, submissionCode]);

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
        if(canSearchWithUnit){
            fetchDataList();
        }
    }, [page, limit, canSearchWithUnit]);

    useEffect(() => {
        if(canSearchWhenSelectOption){
            handleSearch();
        }
    }, [searchParams.status, searchParams.term, searchParams.service]); // Auto search khi thay đổi status, term, service

    // Bỏ auto filter đơn vị
    // useEffect(()=>{
    //     if(userInfo?.department_id){
    //         const newData = convertDataList([{id: userInfo?.department_id, code: userProfile?.department_code, name: userProfile?.department_name}]);
    //         setSearchParams({
    //             ...searchParams,
    //             unit: Array.isArray(newData) && newData?.length > 0 ? newData[0] : {},
    //         });
    //         setCanSearchWithUnit(true);
    //     }
    // },[userInfo?.department_id, userProfile?.department_code]);
    
    // Trigger fetch khi vào trang lần đầu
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
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 30;
            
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

    const getStateByRootId = (data, id) => {
        return data.find((item) => item.id === id)?.state || null;
    };

    const handleContinue = React.useMemo(
    () =>
        _.throttle((data) => {
        const callback = (id) => {
            history.push({
                pathname: `${PATH_ROUTE.createTarget}/${id}`,
                state: {
                    componentType: COMPONENT_TYPE.CREATE,
                    yearlyGoal: data?.yearlyGoal,
                    state: STATE.DRAFF,
                },
            });

            setOpenSelectYearModal(false);
            // setOpenNewTargetModal(false);

        };

        const params = {
            login: userInfo.login,
            params: {
                data: {
                    year: Number(data?.yearlyGoal),
                    department_id: userInfo.department_id,
                },
            },
        };
        dispatch(createObjective({ params, callback }));
        }, 2000, { trailing: false }),
    [] 
    );

    const handleClickRow = (id, request_id, row) => {
        const serviceIdStr = convertServiceIdsToString(row.service_ids);
        
        // Navigate đến màn preview
        history.push({
            pathname: `${PATH_ROUTE.previewTarget}/${row.id}`,
            search: `?service_id=${serviceIdStr}&yearly_period_id=${row.yearly_period_id?.id}&department_id=${row.department_id?.id}`,
            state: {
                backUrl: PATH_ROUTE.targetList,
            }
        });
    };

    const handleConfirmDeleteTarget = () => {
        setOpenDeleteTargetModal();
        const params = {
            login: userInfo.login,
            params: {
                ids: [Number(itemIdToDelete)],
                model_env: DELETE_TYPE.TARGET_NODE,
            },
        };

        const callback = () => {
            handleSearch();
        };
        dispatch(deleteTargetAction({ params, callback }));
    };

    const handleYearBlur = (fieldName, value) => {
        const numericValue = Number(value);
        if (!Number.isNaN(numericValue) && numericValue < currentYear) {
            setFormValue(fieldName, currentYear);
        }
    };
    

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading || isLoadingClone || isLoadingGetList || isLoadingCreateTarget} />
            <FilterTargetList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionTargetList
                title='Danh sách mục tiêu'
                handAddNew={handleOpenSelectYear}
                // handAddNew={setOpenNewTargetModal}

            />

            <Box ref={scrollContainerRef}>
                <CustomizedGroupTable
                    defaultCollapse
                    hideExpandIcon={true}
                    handleClickRow={handleClickRow}
                    // isHasCheckbox={true}
                    selected={selected}
                    setSelected={setSelected}
                    columns={cols}
                    dataSource={targetList}
                    checkboxHeaderAlign={'center'}
                    checkboxCellAlign={'center'}
                    checkboxHeaderWidth={'56px'}
                    checkboxCellWidth={'56px'}
                    checkboxHeaderStyle={{ padding: '0' }}
                    checkboxCellStyle={{ padding: '0' }}
                    height={maxHeight}
                    {...(Array.isArray(targetList) && targetList.length > 0 && {
                      styleScrollX: {
                          overflowX: 'auto',
                          overflowY: 'auto',
                          xl: { overflowX: 'auto' },
                      }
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
                onOpenConfirm={handleOpenConfirm}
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
                onOpenConfirm={handleOpenPopupChooseEditType}
                existingData={existingObjectiveData}
            />

            <PopupChooseEditType
                open={openPopupChooseEditType}
                onClose={handleClosePopupChooseEditType}
                existingData={existingObjectiveData}
                userInfo={userInfo}
                onCreateNewVersion={handleCreateNewVersion}
                // onOpenConfirm={handleOpenPopupChooseEditType}
            />

            {/* Modal theem mục tiêu */}
            {/* <CommonDialog
                open={openNewTargetModal}
                onClose={setOpenNewTargetModal}
                nameDialog='Năm lập mục tiêu'
                title=''
                maxWidth='sm'
                paddingTitle='40px 44px 0 44px'
                contentPadding='16px 44px'
                actionsPadding='0 24px 40px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Tiếp tục',
                    variant: 'contained',
                    onClick: handleSubmit(handleContinue),
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Đóng',
                    variant: 'outlined',
                    onClick: setOpenNewTargetModal,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <TextFieldDefault
                        title='Nhập năm'
                        control={control}
                        name='yearlyGoal'
                        value={watch('yearlyGoal')}
                        setValue={(val, fieldName) => setFormValue(fieldName, val)}
                        type='number'
                        inputProps={{
                            min: currentYear,
                        }}
                        maxLength={4}
                        handleOnBlur={handleYearBlur}
                        labelMarginBottom={8}
                        error={_.get(errors, 'yearlyGoal', '')}
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '3px 16px',
                            height: 40,
                            minHeight: 40,
                        }}
                        titleWrapperStyle={{ marginBottom: 12 }}
                    />
                </Box>
            </CommonDialog> */}

            {/* Modal xác nhận xóa mục tiêu */}
            <CommonDialog
                open={openDeleteTargetModal}
                onClose={setOpenDeleteTargetModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDeleteTarget,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeleteTargetModal,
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
                        Bạn có muốn xóa mục tiêu này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
