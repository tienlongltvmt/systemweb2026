import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import Popover from '@newCommon/Popover';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Checkbox } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { searchApi } from '@services/apis/search';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import { getListDepartmentApi } from '@services/apis/department';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { getListAttributeByType } from '@services/apis/workflow';
import { convertDataList, convertDataListDescription, formatDataValueToId } from '@constants/shared';
import AttributeValueSelect from '@commons/share/AttributeValueSelect';
import SaveFilterDialog from './SaveFilterDialog';
import { DateObject } from 'react-multi-date-picker';
import AutoSelect from '@commons/AutoSelect';
import SelectionProjectFilter from '@commons/share/SelectionProjectFilter';
import { useTranslation } from 'react-i18next';
import icons from '@assets/icon';
import ButtonIcon from '@commons/Button/ButtonIcon';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import Button from '@newCommon/Button';

const filterValue = {
    assign: 1,
    implement: 2,
    primity: 3,
    criticalLevel: 4,
    createDate: 5,
    nature: 6,
    status: 7,
    deadline: 8,
    departmentApprove: 9,
    departmentImplement: 10,
    project: 11,
    typeId: 12,
    processDate: 13,
};

const filterOptions = [
    {
        id: filterValue.assign,
        label: 'nguoi_yeu_cau'
    },
    {
        id: filterValue.implement,
        label: 'nguoi_thuc_hien'
    },
    {
        id: filterValue.primity,
        label: 'muc_do_uu_tien'
    },
    {
        id: filterValue.criticalLevel,
        label: 'phan_loai_thong_tin'
    },
    {
        id: filterValue.createDate,
        label: 'ngay_tao'
    },
    {
        id: filterValue.processDate,
        label: 'ngay_xu_ly'
    },
    {
        id: filterValue.nature,
        label: 'tinh_chat'
    },
    // {
    //     id: filterValue.status,
    //     label: 'Tình trạng'
    // },
    {
        id: filterValue.deadline,
        label: 'deadline'
    },
    {
        id: filterValue.departmentApprove,
        label: 'don_vi_yeu_cau'
    },
    {
        id: filterValue.departmentImplement,
        label: 'don_vi_thuc_hien'
    },
    {
        id: filterValue.project,
        label: 'du_an'
    },
    {
        id: filterValue.typeId,
        label: 'chuc_nang_nhiem_vu'
    }
];

const statusOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'tat_ca',
            key: 'all'
        },
        {
            id: 2,
            value: 2,
            label: 'qua_han',
            key: '1'
        },
        {
            id: 3,
            value: 3,
            label: 'chua_qua_han',
            key: '0'
        },

    ];

const natureOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'nhan_viec',
            key: 'received'
        },
        {
            id: 2,
            value: 2,
            label: 'giao_viec',
            key: 'created'
        }

    ];

const stateOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'cho_tiep_nhan',
            key: 'started'
        },
        {
            id: 2,
            value: 2,
            label: 'can_tiep_nhan',
            key: 'need_receive'
        },
        {
            id: 3,
            value: 3,
            label: 'cho_xac_nhan_hoan_thanh',
            key: 'waiting_done'
        },
        {
            id: 4,
            value: 4,
            label: 'dang_thuc_hien',
            key: 'doing'
        },
        {
            id: 5,
            value: 5,
            label: 'thuc_hien_lai',
            key: 'refuse_done'
        },
        {
            id: 6,
            value: 6,
            label: 'hoan_thanh',
            key: 'closed'
        },
        {
            id: 7,
            value: 7,
            label: 'luu_tru_ho_so',
            key: 'save_request_request'
        },
        {
            id: 8,
            value: 8,
            label: 'huy',
            key: 'flag_cancel'
        },
        {
            id: 9,
            value: 9,
            label: 'tu_choi',
            key: 'flag_reject'
        },
        {
            id: 10,
            value: 10,
            label: 'ban_nhap',
            key: 'draft'
        },
        {
            id: 12,
            value: 12,
            label: 'duyet',
            key: 'approved_request_request'
        },
        {
            id: 13,
            value: 13,
            label: 'khong_duyet',
            key: 'refuse_request_request'
        },
        {
            id:14,
            value: 14,
            label: 'huy_sau_duyet',
            key: 'refuse_after_approved_request_request'
        }
    ];

const stateProfileOptions = 
[
    {
        id: 1,
        value: 1,
        label: 'da_luu_tru',
        key: 'save_request_request'
    },
    {
        id: 2,
        value: 2,
        label: 'duyet',
        key: 'approved_request_request'
    },
    {
        id: 3,
        value: 3,
        label: 'khong_duyet',
        key: 'refuse_request_request'
    },
    {
        id: 7,
        value: 7,
        label: 'huy_sau_duyet',
        key: 'refuse_after_approved_request_request'
    },
    {
        id: 4,
        value: 4,
        label: 'dang_thuc_hien',
        key: 'doing'
    },
    {
        id: 5,
        value: 5,
        label: 'da_huy',
        key: 'flag_cancel'
    },
    {
        id: 6,
        value: 6,
        label: 'ban_nhap',
        key: 'draft'
    },
   
    ];
const stateWorkOptions = 
[
    {
        id: 1,
        value: 1,
        label: 'cho_tiep_nhan',
        key: 'started'
    },
    {
        id: 2,
        value: 2,
        label: 'can_tiep_nhan',
        key: 'need_receive'
    },
    {
        id: 3,
        value: 3,
        label: 'cho_xac_nhan_hoan_thanh',
        key: 'waiting_done'
    },
    {
        id: 4,
        value: 4,
        label: 'dang_thuc_hien',
        key: 'doing'
    },
    {
        id: 5,
        value: 5,
        label: 'thuc_hien_lai',
        key: 'refuse_done'
    },
    {
        id: 6,
        value: 6,
        label: 'da_hoan_thanh',
        key: 'closed'
    },
    {
        id: 8,
        value: 8,
        label: 'da_huy',
        key: 'flag_cancel'
    },
    {
        id: 9,
        value: 9,
        label: 'da_tu_choi',
        key: 'flag_reject'
    },
];
export const primitiOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'binh_thuong',
            key: '1'
        },
        {
            id: 2,
            value: 2,
            label: 'khan_cap',
            key: '2'
        }

    ];

export const importantOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'thong_thuong',
            key: '1'
        },
        {
            id: 2,
            value: 2,
            label: 'quan_trong',
            key: '2'
        },
        {
            id: 3,
            value: 3,
            label: 'rat_quan_trong',
            key: '3'
        }

    ];

const jobOptions =
[
    {
        id: 1,
        value: 1,
        label: 'giao_viec',
        key: 'task'
    },
    {
        id: 2,
        value: 2,
        label: 'dich_vu_ho_tro',
        key: 'service_desk'
    },
    {
        id: 3,
        value: 3,
        label: 'ho_so',
        key: 'cms'
    }

];

const FilterJobLookup = props => {
    const { setCheckedOptionFilter, checkedOptionFilter, handSearch, setFilterCondition ,getListFilter , dataFilterLike, isRedirectSummary } = props;
    const classes = useStyles();
    const {t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const [workType, setWorkType] = useState('');
    const [criticalLevel, setCriticalLevel] = useState('');
    const [contentSearch, setContentSearch] = useState('');
    //fitler
    const [assign, setAssign] = useState('');
    const [implement, setimplement] = useState('');
    const [primity, setPrimity] = useState('');
    const [state, setState] = useState(!isRedirectSummary ? stateOptions?.filter(val => val.id !== 6 && val.id !== 8 && val.id !== 9 && val.id !== 13 && val.id !== 12 && val.id !== 14): []);
    const [createDate, setCreateDate] = useState([]);
    const [processDate, setProcessDate] = useState([]);
    const [nature, setNature] = useState('');
    const [status, setStatus] = useState('');
    const [deadline, setDeadline] = useState([]);
    const [project, setProject] = useState([]);
    const [projectData, setProjectData] = useState([]);
    const [usersDataAssgin, setUsersDataAssgin] = useState([]);
    const [usersDataImplement, setUsersDataImplement] = useState([]);
    const [departmentApprove, setDepartmentApprove] = useState([]);
    const [departmentImplement, setDepartmentImplement] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [typeId, setTypeId] = useState('');
    const [dataSearchListType, setDataSearchListType] = useState([]);
    const [dataListType, setDataListType] = useState([]);
    const [attributeData, setAttributeData] = useState([]);
    const [valueAttr,setValueAttr] = useState({value: ''});
    const [dataSearchType, setDataSearchType] = React.useState();
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [openSaveFilter,setOpenSaveFilter] = useState(false);
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
    useEffect(() => {
        const condition = {
            type: workType ? workType.key : undefined,
            default_impact: criticalLevel ? criticalLevel.key : undefined,
            keyword: contentSearch,
            create_uid: assign ? assign.id : undefined,
            user_id: implement ? implement.id : undefined,
            default_urgency: primity ? primity.key : undefined,
            status: state?.length > 0 ? state.map(val => val.key) : undefined,
            create_date: createDate && createDate.length > 0 ? createDate.map(val => val.format('YYYY-MM-DD')) : undefined,
            process_date: processDate && processDate.length > 0 ? processDate.map(val => val.format('YYYY-MM-DD')) : undefined,
            task_type: nature ? nature.key : undefined,
            over_deadline: status ? status.key : undefined,
            deadline_date: deadline && deadline.length > 0 ? deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
            author_department_ids: departmentApprove && departmentApprove?.length > 0 ? departmentApprove.map(val => val.id) : undefined,
            assign_department_ids: departmentImplement && departmentImplement?.length > 0 ? departmentImplement.map(val => val.id) : undefined,
            project_id: project?.length > 0 ? project.map(i => +i.id) : undefined,
            request_type_id: typeId ? typeId.id : undefined,
            attribute_value_ids: valueAttr && attributeData.length > 0 ? attributeData.map((item,index) => {
                return valueAttr?.value[`attributes.${index}.attribute_value_id`]?.attribute_value_id?.id;
            }).filter(item => item) : undefined,
            attribute_ids: valueAttr && attributeData.length > 0 ? attributeData.map((item,index) => {
                return valueAttr?.value[`attributes.${index}.attribute_value_id`]?.attribute_id;
            }).filter(item => item) : undefined,
        };
        setFilterCondition(condition);
    }, [workType, criticalLevel, contentSearch, assign, implement, primity, state, createDate, processDate, nature, status, deadline, departmentApprove, departmentImplement, project, typeId, valueAttr]);

    // Lấy thông tin dự án, user
    useEffect(() => {
        // User
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 50,
                    page: 1
                },
            },
            key: 'res.users',
            method: 'get_users',
        };
        const usersRequest = commonApi(payloadUsers);
        // Project
        const payloadProjects = {
            data: {
                login: userInfo.login,
                params: {
                    args: [],
                    limit: 20,
                },
            },
            key: 'bas.project.management',
            method: 'search',
        };
        const projectsRequest = commonApi(payloadProjects);
        const payloadDepartment = {
            login: userInfo.login,
            limit: 100,
            page: 1,
        };
        const departmentRequest = getListDepartmentApi(payloadDepartment);

        getListRequestTypesApi({
            login: userInfo?.login,
            type_menu: 'cms',
            service_ids: [],
            limit: 20, // optional,
            page: 1, // optional
            sort: 'code'
        }) .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', DATA = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(DATA);
                    setDataListType(newArr);
                }
        })
        .catch((err) => {
            console.error(err);
        });
        Promise.all([usersRequest, projectsRequest, departmentRequest]).then(res => {
            const lstUsers = res[0].data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                };
                return temp;
            });
            setUsersDataAssgin(lstUsers);
            setUsersDataImplement(lstUsers);
            const lstProject = res[1].data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val.name
                };
                return temp;
            });
            setProjectData(lstProject);
            setDepartments(convertDataListDescription(res[2].data.result.list_department));
        });
    }, []);

    //lấy thông tin chủ đề
    useEffect(() => {
        if (dataSearchType && !_.isEmpty(dataSearchType?.keyword)) {
            setIsSearching(true);
            const timeOutId = setTimeout(() => {
                getListRequestTypesApi(dataSearchType)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', DATA = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataList(DATA);
                            setDataSearchListType(newArr);
                        }
                    })
                    .catch((err) => {
                        console.error(err);
                    })
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchType]); 

    const listOptionsType =
        !_.isEmpty(dataSearchListType) && isSearchSuccess ? dataSearchListType : dataListType;

    const getListAttribute = (data) => {
        getListAttributeByType(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', attribute = [] } = result;
                if (RESULT === 'SUCCESS') {
                    setAttributeData(attribute);
                }else {
                    setAttributeData([]);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };

    //handle chọn chủ đề
    const handleChooseOptions = (key, value) => {
        if (key == 'request_type_id') {
            if(!_.isEmpty(value)){
                setValueAttr({value:''});
                setAttributeData([]);
                getListAttribute({
                    login: userInfo?.login,
                    request_type: 'cms',
                    config_type: 'attribute',
                    type_id: parseInt(value?.value),
                });            
            }
            if(_.isEmpty(value)){
                setValueAttr({value:''});
                setAttributeData([]);
            }
        }
    };

    const hanchangeRangeCreateDate = (key, value) => {
        if (value && value.length === 2) setCreateDate([`${value[0].format('YYYY-MM-DD')}`, `${value[1].format('YYYY-MM-DD')}`]);
        else setCreateDate([]);
    };

    const hanchangeRangeDeadline = (key, value) => {
        if (value && value.length === 2) setDeadline([`${value[0].format('YYYY-MM-DD')}`, `${value[1].format('YYYY-MM-DD')}`]);
        else setDeadline([]);
    };

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'implement' || fieldName === 'assign') {
            setIsSearching(true);
            const payloadUsers = {
                data: {
                    login: userInfo.login,
                    params: {
                        name: inputValue,
                        limit: 50,
                        page: 1
                    },
                },
                key: 'res.users',
                method: 'get_users',
            };
            commonApi(payloadUsers).then(res => {
                const lstUsers = res.data.result.DATA.records.map(val => {
                    const temp = {
                        id: val.id,
                        value: val.id,
                        label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                    };
                    return temp;
                });
                if (fieldName === 'implement') setUsersDataImplement(lstUsers);
                if (fieldName === 'assign') setUsersDataAssgin(lstUsers);
            })
            .catch(err => {
                console.error(err);
            })
            .finally(() => {
                setIsSearching(false);
            });
        }
        if (fieldName === 'departmentApprove' || fieldName === 'departmentImplement') {
            setIsSearching(true);
            const param = {
                key_word: inputValue,
                limit: 10,
                login: userInfo.login,
                model: 'hr.department',
                page: 1
            };
            searchApi(param).then(res => {
                const result = res?.data?.result;
                if (result.RESULT === 'SUCCESS') {
                    setDepartments(convertDataListDescription(result.list_result));
                }
            }).catch(err => {
                console.error(err);
            })
            .finally(() => {
                setIsSearching(false);
            });
        }
        if (fieldName === 'request_type_id') {
            if(_.isEmpty(inputValue)){
                setDataSearchListType([]);
                setIsSearchSuccess(false);
            }
            return setDataSearchType({
                limit: 20,
                page: 1,
                login: userInfo?.login,
                type_menu: 'cms',
                service_ids: [],
                keyword: inputValue,
                sort: 'code'
            });
        }
    };

    //convert thuộc tính
    const convertData = (rawData) => {
        const convertDataAttribute = !_.isEmpty(rawData) ? ( rawData.map((item) => ({
            id: item.attribute_value_id,
            value: item.attribute_value_id,
            label: item?.attribute_code && item?.attribute_value?`[${item?.attribute_code}] - ${item.attribute_value}` : item.attribute_value  ? item.attribute_value : item?.attribute_code ?item?.attribute_code : '',
        }))) : [];
        return convertDataAttribute;
    };

    const changeArrt = (key,newAtt,attribute_id) => {
        setValueAttr({
            value: {
                ...valueAttr.value,
                [key]: {
                    attribute_value_id: newAtt,
                    attribute_id: newAtt ? attribute_id.attribute_id : null,
                }
            }
        });
    };


    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'filter-job' : undefined;

    const Options = props => {
        const { checked, setChecked } = props;
        const handleToggle = (value) => () => {
            const currentIndex = checked.indexOf(value);
            const newChecked = [...checked];

            if (currentIndex === -1) {
                newChecked.push(value);
            } else {
                newChecked.splice(currentIndex, 1);
            }

            setChecked(newChecked);
        };
        return (
            <List sx={{ width: '100%', maxWidth: 360, }}>
                {filterOptions.map((value) => {
                    const labelId = `checkbox-list-label-${value.id}`;

                    return (
                        <ListItem
                            key={value.id}
                            disablePadding
                        >
                            <ListItemButton role={undefined} onClick={handleToggle(value.id)} dense>
                                <ListItemIcon>
                                    <Checkbox
                                        edge="start"
                                        checked={checked.indexOf(value.id) !== -1}
                                        tabIndex={-1}
                                        disableRipple
                                        inputProps={{ 'aria-labelledby': labelId }}
                                        sx={{
                                            '& .MuiSvgIcon-root': { fontSize: 24 },
                                            color: '#B3B3B3',
                                            '&.Mui-checked': {
                                                color: '#4F4F4F',
                                            },
                                            '& .MuiCheckbox-indeterminate': {
                                                color: '#4F4F4F !important',
                                                background: '#4F4F4F !important',
                                            },
                                        }}
                                    />
                                </ListItemIcon>
                                <ListItemText id={labelId} primary={t(value.label)} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        );
    };
    ////////////////////////////////////////
    const handleShowPopupSaveFilter = () => {
        setOpenSaveFilter(true);
    };
    const handleClosePopupSaveFilter = () => {
        setOpenSaveFilter(false);
    };
    // data save filter
    const saveFilterCondition = {
        type: workType ?? undefined,
        default_impact: criticalLevel ?? undefined,
        keyword: contentSearch ?? '',
        create_uid: assign ?? undefined,
        user_id: implement ??  undefined,
        default_urgency: primity ?? undefined,
        status: state ?? undefined,
        create_date: createDate && createDate.length > 0 ? createDate.map(val => val.format('YYYY-MM-DD'))  : undefined,
        process_date: processDate && processDate.length > 0 ? processDate.map(val => val.format('YYYY-MM-DD'))  : undefined,
        task_type: nature ?? undefined,
        over_deadline: status ?? undefined,
        deadline_date: deadline && deadline.length > 0 ? deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
        author_department_ids: departmentApprove ?? undefined,
        assign_department_ids: departmentImplement ?? undefined,
        project_id: project ?? undefined,
        request_type_id: typeId ?? undefined,
        valueAttr:valueAttr,
        attributeData:attributeData
    }; 

    const handleDateObject = (data) => {
        if(data && data?.length > 0) {
            const newDate = data.map(item => new DateObject(new Date(item)));
            return newDate;
        } 
        return '';
    }; 
    
    // flexible attribute values
    const handleProjectManagement = (value, item, options) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(options);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
           return setProject(options);
        }

        if(item?.id === 0 && isEqual){
            return setProject([]);
        }
        setProject(value);
    };

    // flexible attribute values
    const handleSetState = (value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(stateOptions);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
           return setState(stateOptions);
        }

        if(item?.id === 0 && isEqual){
            return setState([]);
        }
        setState(value);
    };

    const handleFilterLike = (data) => {
        setWorkType(data?.type ?? '');
        setState(data?.status ?? '');
        setAssign(data?.create_uid ?? '');
        setimplement(data?.user_id ?? '');
        setPrimity(data?.default_urgency ?? '');
        setCriticalLevel(data?.default_impact ?? '');
        setCreateDate(handleDateObject(data?.create_date) ?? '');
        setProcessDate(handleDateObject(data?.process_date) ?? '');
        setNature(data?.task_type ?? '');
        setStatus(data?.over_deadline ?? '');
        setDeadline(handleDateObject(data?.deadline_date) ?? '');
        setDepartmentApprove(data?.author_department_ids ?? '');
        setDepartmentImplement(data?.assign_department_ids ?? '');
        setProject(data?.project_id ?? '');
        setTypeId(data?.request_type_id ?? '');
        setValueAttr(data?.valueAttr ?? '');
        setAttributeData(data?.attributeData ?? '');
        setContentSearch(data?.keyword ?? '');
    };

    const handleCheckOptionFilter = (data) => {
        const newArray = [];
        if(data?.create_uid) {
            newArray.push(1);
        }
        if(data?.user_id) {
            newArray.push(2);
        }
        if(data?.default_urgency) {
            newArray.push(3);
        }
        if(data?.default_impact) {
            newArray.push(4);
        }
        if(data?.create_date?.length > 0) {
            newArray.push(5);
        }
        if(data?.task_type) {
            newArray.push(6);
        }
        if(data?.over_deadline) {
            newArray.push(7);
        }
        if(data?.deadline_date?.length > 0) {
            newArray.push(8);
        }
        if(data?.author_department_ids?.length > 0) {
            newArray.push(9);
        }
        if(data?.assign_department_ids?.length > 0) {
            newArray.push(10);
        }
        if(data?.project_id) {
            newArray.push(11);
        }
        if(data?.request_type_id) {
            newArray.push(12);
        }
        setCheckedOptionFilter(newArray);
    };

    useEffect(() => {
        if(dataFilterLike){
            handleFilterLike(dataFilterLike);
            handleCheckOptionFilter(dataFilterLike);
        }
    }, [dataFilterLike]);

    const dataOptionsState = useMemo(() =>{
    
        switch (workType?.key) {
            case 'task':
                return stateWorkOptions;
            case 'service_desk':
                return stateWorkOptions;
            case 'cms':
                return stateProfileOptions;
            default:
                return stateOptions;
        }
    },[workType]);

    const handleChangeWorkType = (value) => {
        setWorkType(value);
        setState([]);
    };

    /**
     * Handles opening the filter popup
     * @param {React.MouseEvent} event - The click event that triggered the popup
     */
    const handleFilterClick = (event) => {
        setAnchorEl(event.currentTarget);
        setIsFilterPopupOpen(true);
    };

    /**
     * Handles closing the filter popup
     */
    const handleFilterClose = () => {
        setAnchorEl(null);
        setIsFilterPopupOpen(false);
    };

    const getActiveFilterCount = () => {
        let count = 0;

        // // Kiểm tra filter_hot_news
        // if (filterWork?.filter_hot_news && filterWork.filter_hot_news !== '') {
        //     count++;
        // }
        //
        // // Kiểm tra date_created
        // if (filterWork?.date_created && filterWork.date_created !== '' && filterWork.date_created !== null) {
        //     count++;
        // }
        //
        // // Kiểm tra date_submit
        // if (filterWork?.date_submit && filterWork.date_submit !== '' && filterWork.date_submit !== null) {
        //     count++;
        // }

        return count;
    };

    return (
        <Box>
            <Box className={classes.container}>
                <InputSearchComponent
                    name='contentSearch'
                    error=''
                    control={control}
                    title={t('ten_cong_viec')}
                    placeholder={t('tu_khoa_tim_kiem')}
                    value={contentSearch}
                    setValue={setContentSearch}
                    dataOption={[]}
                    handleSearch={handSearch}
                />

                <SelectFieldSearch
                    name='type_work'
                    error=''
                    control={control}
                    label={t('phan_loai_thong_tin')}
                    placeholder={t('chon_phan_loai_thong_tin')}
                    value={criticalLevel}
                    setValue={setCriticalLevel}
                    dataOption={importantOptions}
                />

                <SelectFieldSearch
                    name='type_work'
                    error=''
                    control={control}
                    label={t('loai_cong_viec')}
                    placeholder={t('chon_loai_cong_viec')}
                    value={workType}
                    setValue={handleChangeWorkType}
                    dataOption={jobOptions}
                />

                <Box style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>
                        {t('trang_thai')}
                    </Typography>
                    <AutoSelect
                        dataOption={dataOptionsState}
                        listSelected={state}
                        setListSelected={(value, item) => handleSetState(value, item)}
                        placeholder={t('chon_trang_thai')}
                        handleChangeSearch={() => {}}
                    />
                </Box>

                <Box style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography>&nbsp;</Typography>
                    <Box className={classes.buttonGroup}>
                        <div className={classes.boxFilterSearchNumber}>{getActiveFilterCount()}</div>
                        <ButtonIcon
                            iconSvg={icons.filterList}
                            titleTooltip={'Bộ lọc nâng cao'}
                            onClick={handleFilterClick}
                        />
                        <ButtonAccept
                            title={t('tim_kiem')}
                            styleCustom={styleCustom.buttonPrimary}
                            onClick={handSearch}
                        />
                    </Box>
                </Box>
            </Box>

            {/* Popup Filter */}
            <Popover
                open={isFilterPopupOpen}
                anchorEl={anchorEl}
                onClose={handleFilterClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                marginTop={8}
                paperPadding="24px"
            >
                <div>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                name='primity'
                                error=''
                                control={control}
                                label={t('muc_do_uu_tien')}
                                placeholder={t('chon_muc_do_uu_tien')}
                                value={primity}
                                setValue={setPrimity}
                                dataOption={primitiOptions}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <Box>
                                <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>{t('ngay_tao')}</Typography>
                                <RangeDateCustomize
                                    value={createDate}
                                    onChange={setCreateDate}
                                    placeHolder={t('chon_ngay_tao')}
                                />
                            </Box>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <Box>
                                <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>{t('ngay_xu_ly')}</Typography>
                                <RangeDateCustomize
                                    value={processDate}
                                    onChange={setProcessDate}
                                    placeHolder={t('chon_ngay_xu_ly')}
                                />
                            </Box>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <Box>
                                <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>{t('deadline')}</Typography>
                                <RangeDateCustomize
                                    value={deadline}
                                    onChange={setDeadline}
                                    placeHolder={t('chon_deadline')}
                                />
                            </Box>
                        </Grid>
                    </Grid>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                isMulti
                                name='departmentApprove'
                                error=''
                                control={control}
                                label={t('don_vi_yeu_cau')}
                                placeholder={t('chon_don_vi_yeu_cau')}
                                value={departmentApprove}
                                setValue={setDepartmentApprove}
                                dataOption={departments}
                                isSearching={isSearching}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                isMulti
                                name='departmentImplement'
                                error=''
                                control={control}
                                label={t('don_vi_thuc_hien')}
                                placeholder={t('chon_don_vi_thuc_hien')}
                                value={departmentImplement}
                                setValue={setDepartmentImplement}
                                dataOption={departments}
                                isSearching={isSearching}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                name='assign'
                                error=''
                                control={control}
                                label={t('nguoi_yeu_cau')}
                                placeholder={t('chon_nguoi_yeu_cau')}
                                value={assign}
                                setValue={setAssign}
                                dataOption={usersDataAssgin}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                                isSearching={isSearching}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                name='implement'
                                error=''
                                control={control}
                                label={t('nguoi_thuc_hien')}
                                placeholder={t('chon_nguoi_thuc_hien')}
                                value={implement}
                                setValue={setimplement}
                                dataOption={usersDataImplement}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                                isSearching={isSearching}
                            />
                        </Grid>
                    </Grid>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                name='request_type_id'
                                error=''
                                control={control}
                                label={t('chuc_nang_nhiem_vu')}
                                placeholder={t('chon_chuc_nang_nhiem_vu')}
                                value={typeId}
                                setValue={setTypeId}
                                dataOption={isSearching ? [] : _.uniqBy(listOptionsType, 'id')}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                                handleChange={(event) => handleChooseOptions('request_type_id', event)}
                                isSearching={isSearching}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <SelectionProjectFilter
                                control={control}
                                listSelected={project}
                                setListSelected={(value, item, options) => handleProjectManagement(value, item, options)}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                name='nature'
                                error=''
                                control={control}
                                label={t('tinh_chat')}
                                placeholder={t('chon_tinh_chat')}
                                value={nature}
                                setValue={setNature}
                                dataOption={natureOptions}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <SelectFieldSearch
                                name='status'
                                error=''
                                control={control}
                                label={t('tinh_trang')}
                                placeholder={t('chon_tinh_trang')}
                                value={status}
                                setValue={setStatus}
                                dataOption={statusOptions}
                            />
                        </Grid>
                    </Grid>

                    <div className={classes.boxButtonFilter}>
                        <Button size='small' variant='outline' width={105}>
                            <p className={classes.textSearchButton}>Làm mới</p>
                        </Button>
                        <Button
                            size='small'
                            width={105}
                            textColor={'#669FCF'}
                            onClick={() => {
                            handleFilterClose();
                        }}>
                            <p className={classes.textSearchButton}>Áp dụng</p>
                        </Button>
                    </div>
                </div>
            </Popover>
        </Box>
    );
};

export default FilterJobLookup;

const styleCustom = {
    buttonPrimary: {
        button: {
            background: '#669FCF',
            width: 110,
            height: 40,
            borderRadius: 50,
            border: 'none',
            cursor: 'pointer',
        },
        title: {
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: 500,
        },
    },
    buttonSecondary: {
        button: {
            background: '#FFFFFF',
            width: 110,
            height: 40,
            borderRadius: 50,
            border: '1px solid #005FAF',
            cursor: 'pointer',
        },
        title: {
            color: '#005FAF',
            fontSize: 16,
            fontWeight: 500,
        },
    },
};