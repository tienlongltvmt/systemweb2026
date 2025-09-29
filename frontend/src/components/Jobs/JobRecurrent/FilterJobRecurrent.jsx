import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import Button from '@newCommon/Button';
import InputSearchComponent from "@commons/InputSearchComponent";
import { RangeDatePicker } from "@commons/ReangeDatePicker";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import Popover from '@newCommon/Popover';
import { getListDepartmentApi } from "@services/apis/department";
import { searchApi } from "@services/apis/search";
import { getListCategoryV2 } from "@services/apis/workflow";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from 'react-hook-form';
import { useTranslation } from "react-i18next";
import useStyles from './styles';
import {
    importantOptions
} from '@constants/options';
import { commonApi } from "@services/apis/common";


const FilterJobRecurrent = props => {
    const { setCheckedOptionFilter, checkedOptionFilter, handSearch, filterCondition, setFilterCondition } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const [contentSearch, setContentSearch] = useState('');
    const {t} = useTranslation();
    //fitler
    const [workType, setWorkType] = useState('');
    const [createDate, setCreateDate] = useState([]);
    const [criticalLevel, setCriticalLevel] = useState('');
    const [departments, setDepartments] = useState([]);
    const [departmentsSearch, setDepartmentsSearch] = useState([]);
    const [works, setWorks] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [usersData, setUsersData] = useState([]);
    const [createUsersData, setCreateUsersData] = useState([]);
    const [implement, setimplement] = useState('');
    const [effectiveDate, setEffectiveDate] = useState([]);
    const [createUser, setCreateUser] = useState([]);
    const [departmentImplement, setDepartmentImplement] = useState([]);

    // useEffect(() => {
    //     const condition = {
    //         keyword: contentSearch,
    //         default_impact: criticalLevel ? criticalLevel.key : undefined,
    //         from_date: createDate && createDate.length > 0 ? createDate[0].format('YYYY-MM-DD') : undefined,
    //         to_date: createDate && createDate.length > 1 ? createDate[1].format('YYYY-MM-DD') : undefined,
    //         // effective date range for recurrent jobs
    //         effective_from_date: effectiveDate && effectiveDate.length > 0 ? effectiveDate[0]?.format('YYYY-MM-DD') : undefined,
    //         effective_to_date: effectiveDate && effectiveDate.length > 1 ? effectiveDate[1]?.format('YYYY-MM-DD') : undefined,
    //         department_id: department ? department.id : undefined,
    //         user_id: implement ? implement.id : undefined,
    //         create_uid: createUser ? createUser.id : undefined,
    //         assign_department_ids: Array.isArray(departmentImplement) && departmentImplement.length > 0
    //             ? departmentImplement.map(d => d.id)
    //             : (department && department.id ? [department.id] : undefined),
    //         value: {
    //             type_menu: workType ? workType.id : undefined,
    //             filter_domain_important_id: criticalLevel ? criticalLevel.key : undefined,
    //             filter_processing_department_id: department ? department.id : undefined,
    //         },
    //         category_id: workType ? workType.id : undefined,
    //     }
    //     setFilterCondition(condition);
    // }, [contentSearch, criticalLevel, workType, createDate, effectiveDate, implement, createUser, department, departmentImplement])


    // Lấy thông tin 
    useEffect(() => {
        const payload = {
            login: userInfo.login,
            limit: 100,
            page: 1,
        }
        const categoryRequest = getListCategoryV2(payload);
        const departmentRequest = getListDepartmentApi(payload);
        Promise.all([categoryRequest, departmentRequest]).then(res => {
            const works = res[0].data.result.DATA.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val.name
                }
                return temp;
            });
            setWorks(works);
            setDepartments(convertDataListDescription(res[1].data.result.list_department));
        })
    }, [])

    // Lấy thông tin dự án, user
    useEffect(() => {
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 100,
                    page: 1
                },
            },
            key: "res.users",
            method: "get_users",
        }
        commonApi(payloadUsers).then(res => {
            const lstUsers = res.data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                }
                return temp;
            });
            setUsersData(lstUsers);
            setCreateUsersData(lstUsers);
        })
    }, [])

    const hanchangeRangeCreateDate = (key, value) => {
        if (value && value.length === 2) setCreateDate([`${value[0].format('YYYY-MM-DD')}`, `${value[1].format('YYYY-MM-DD')}`]);
        else setCreateDate([])
    }

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'implement' && !_.isEmpty(String(inputValue))) {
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
                setUsersData(lstUsers);
                
                // Auto-select if only 1 result found
                if (lstUsers.length === 1) {
                    setimplement(lstUsers[0]);
                }
            })
            .catch(err => {
                console.error(err);
            })
            .finally(() => {
                setIsSearching(false);
            });
        }
        if (fieldName === 'createUser' && !_.isEmpty(String(inputValue))) {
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
                setCreateUsersData(lstUsers);
                
                // Auto-select if only 1 result found
                if (lstUsers.length === 1) {
                    setCreateUser(lstUsers[0]);
                }
            })
            .catch(err => {
                console.error(err);
            })
            .finally(() => {
                setIsSearching(false);
            });
        }
        if (fieldName === 'departmentImplement' && !_.isEmpty(String(inputValue))) {
            setIsSearching(true);
            const param = {
                key_word: inputValue,
                limit: 20,
                login: userInfo.login,
                model: "hr.department",
                page: 1
            }
            searchApi(param).then(res => {
                const result = res?.data?.result;
                if (result.RESULT === "SUCCESS") {
                    setDepartmentImplement(convertDataListDescription(result.list_result))
                }
            }).catch(err => {
                console.error(err)
            })
            .finally(() => {
                setIsSearching(false)
            })
        }
        if ((fieldName === 'department' || fieldName === 'departmentImplement') && !_.isEmpty(String(inputValue))) {
            setIsSearching(true);
            const param = {
                key_word: inputValue,
                limit: 10,
                login: userInfo.login,
                model: "hr.department",
                page: 1
            }
            searchApi(param).then(res => {
                const result = res?.data?.result;
                if (result.RESULT === "SUCCESS") {
                    setDepartmentsSearch(convertDataListDescription(result.list_result))
                }
            }).catch(err => {
                console.error(err)
            })
                .finally(() => {
                    setIsSearching(false)
                })
        }
        if (_.isEmpty(String(inputValue))) {
            setDepartmentsSearch([]);
            setIsSearching(false);
            // Reset users data to original list when search is cleared
            if (fieldName === 'implement') {
                setUsersData(createUsersData);
            }
            if (fieldName === 'createUser') {
                setCreateUsersData(createUsersData);
            }
        }
    }

    const listDepartment = departmentsSearch && departmentsSearch.length > 0 ? departmentsSearch : departments;
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const groupInputRef = useRef(null);
    const [groupWidth, setGroupWidth] = useState(undefined);

    const handleClick = (event) => {
        // anchor to groupInput container instead of the icon button
        const el = groupInputRef.current;
        if (el) {
            setAnchorEl(el);
            const width = el.getBoundingClientRect().width;
            setGroupWidth(Math.max(300, Math.floor(width)));
        }
    };

    // keep popover width in sync with anchor element and window resize
    useEffect(() => {
        if (!open) return;
        const el = groupInputRef.current;
        if (!el) return;

        const computeWidth = () => {
            const rect = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            const gap = parseFloat(style.columnGap || style.gap || '0');
            const paddingLeft = parseFloat(style.paddingLeft || '0');
            const paddingRight = parseFloat(style.paddingRight || '0');
            // rect.width already includes padding/border; add gap if present to better match visual width
            const measured = Math.floor(rect.width + gap);
            setGroupWidth(Math.max(300, measured));
        };

        computeWidth();
        const handleResize = () => computeWidth();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [open]);
    

    const handleClose = () => {
        setAnchorEl(null);
    };

    const resetFilters = () => {
        // Reset all filter states to default values
        setContentSearch('');
        setWorkType('');
        setCriticalLevel('');
        setCreateDate([]);
        setEffectiveDate([]);
        setimplement('');
        setCreateUser([]);
        
        // Reset users data to original list
        setUsersData(createUsersData);
        setCreateUsersData(createUsersData);
        
        // Reset departments data
        setDepartmentsSearch([]);

        setDepartmentImplement([]);
    }

    const open = Boolean(anchorEl);
    const id = open ? 'filter-job' : undefined;

    // Calculate total active filters (default 0). Increases/decreases as user changes filters
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        if (String(contentSearch).trim()) total += 1;
        if (workType) total += 1;
        if (criticalLevel) total += 1;
        if (Array.isArray(createDate) && createDate.length === 2 && createDate[0] && createDate[1]) total += 1;
        if (Array.isArray(effectiveDate) && effectiveDate.length === 2 && effectiveDate[0] && effectiveDate[1]) total += 1;
        if (Array.isArray(departmentImplement) && departmentImplement.length > 0) total += 1;
        if (implement) total += 1;
        if (Array.isArray(createUser) ? createUser.length > 0 : !!createUser) total += 1;
        return total;
    }, [contentSearch, workType, criticalLevel, createDate, effectiveDate, departmentImplement, implement, createUser]);
    

    console.log('implement, ', implement);

    const handleClickApply = ()=>{
            const condition = {
                keyword: contentSearch,
                default_impact: criticalLevel ? criticalLevel.key : undefined,
                from_date: createDate && createDate.length > 0 ? createDate[0].format('YYYY-MM-DD') : undefined,
                to_date: createDate && createDate.length > 1 ? createDate[1].format('YYYY-MM-DD') : undefined,
                // effective date range for recurrent jobs
                effective_from_date: effectiveDate && effectiveDate.length > 0 ? effectiveDate[0]?.format('YYYY-MM-DD') : undefined,
                effective_to_date: effectiveDate && effectiveDate.length > 1 ? effectiveDate[1]?.format('YYYY-MM-DD') : undefined,
                // department_id: department ? department.id : undefined,
                user_id: implement ? implement.id : undefined,
                create_uid: createUser ? createUser.id : undefined,
                assign_department_ids: Array.isArray(departmentImplement) && departmentImplement.length > 0
                    ? departmentImplement.map(d => d.id)
                    : undefined,
                value: {
                    type_menu: workType ? workType.id : undefined,
                    filter_domain_important_id: criticalLevel ? criticalLevel.key : undefined,
                    // filter_processing_department_id: department ? department.id : undefined,
                },
                category_id: workType ? workType.id : undefined,
            }
            handSearch(condition);
            handleClose();
    }

    const Options = props => {
        
        return (
            <Box sx={{ width: '100%'}}>
                <Box display={'flex'} alignItems={'start'} style={{gap: '16px'}}>
                    <Box flex={1}>
                        <SelectFieldSearch 
                            name='implement'
                            error=''
                            control={control}
                            label={t('nguoi_thuc_hien')}
                            placeholder={t('tat_ca')}
                            value={implement}
                            setValue={setimplement}
                            dataOption={usersData}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box flex={1}>
                        <SelectFieldSearch
                            name='createUser'
                            error=''
                            control={control}
                            label={t('nguoi_tao')}
                            placeholder={t('tat_ca')}
                            value={createUser}
                            setValue={setCreateUser}
                            dataOption={createUsersData}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box
                        flex={1}
                    >
                        <Typography className={classes.txtLabel}>{t('ngay_tao')}</Typography>
                        <RangeDatePicker
                            value={createDate}
                            onChange={setCreateDate}
                            placeHolder={t('chon_ngay_tao')}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box
                        flex={1}
                    >
                        <Typography className={classes.txtLabel}>{t('ngay_hieu_luc')}</Typography>
                        <RangeDatePicker
                            value={effectiveDate}
                            onChange={setEffectiveDate}
                            placeHolder={t('chon_ngay_hieu_luc')}
                            labelMarginBottom={12}
                        />
                    </Box>
                </Box>

                <Box display={'flex'} alignItems={'start'} justifyContent={'center'} style={{marginTop: '28px', gap: '16px'}}>
                    <Button size='small' variant='outline' width={105}
                            onClick={resetFilters}
                    >
                        <p className={classes.textSearchButton}>Làm mới</p>
                    </Button>
                    
                     <Button
                         size='small'
                         width={105}
                         backgroundColor={'#669FCF'}
                         onClick={handleClickApply}
                     >
                         <p className={classes.textSearchButton}>Áp dụng</p>
                     </Button>
                </Box>
            </Box>
        )
    }
    ////////////////////////////////////////

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box className={classes.groupInput} ref={groupInputRef}>
                    <Box className={classes.flex1}>
                        <InputSearchComponent
                            name='contentSearch'
                            error=''
                            control={control}
                            title={t('ten_cong_viec')}
                            placeholder={t('nhap_ten_cong_viec')}
                            value={contentSearch}
                            setValue={setContentSearch}
                            dataOption={[]}
                            handleSearch={handSearch}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box className={classes.flex1}>
                        <SelectFieldSearch
                            name='type_work'
                            error=''
                            control={control}
                            label={t('loai_cong_viec')}
                            placeholder={t('tat_ca')}
                            value={workType}
                            setValue={setWorkType}
                            dataOption={works}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box className={classes.flex1}>
                        <SelectFieldSearch
                            isMulti
                            name='departmentImplement'
                            error=''
                            control={control}
                            label={t('phong_ban')}
                            placeholder={t('tat_ca')}
                            value={departmentImplement}
                            setValue={setDepartmentImplement}
                            dataOption={departments}
                            isSearching={isSearching}
                            // onChangeSearch={_.debounce(onChangeSearch, 700)}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box className={classes.flex1}>
                        <SelectFieldSearch
                            name='type_work'
                            error=''
                            control={control}
                            label={t('phan_loai_thong_tin')}
                            placeholder={t('tat_ca')}
                            value={criticalLevel}
                            setValue={setCriticalLevel}
                            dataOption={importantOptions}
                            labelMarginBottom={12}
                        />
                    </Box>
                </Box>

                <Box width={165} className={classes.actions}>
                    <Box display='flex'>
                        <ButtonIcon 
                            iconSvg={icons.iconFilterHl} 
                            onClick={handleClick} 
                            titleTooltip='Bộ lọc nâng cao'
                            buttonStyles={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #005FAF' }}
                            iconStyles={{ width: 20, height: 20 }}
                            total={activeFiltersTotal}
                        ></ButtonIcon>
                    </Box>
                    

                    <Box flex={1}>
                        <ButtonContainer
                            onClick={handSearch}
                            styleTitle={{fontWeight: 500, fontSize: '14px', color: '#fff'}}
                            style={{ backgroundColor: '#669FCF',  borderRadius: '50px', padding: '9.5px 24px', height: 'auto', width: '100%' }}
                            title={t('tim_kiem')}></ButtonContainer>
                    </Box>
                </Box>
            </Grid>
            
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                minWidth={(groupWidth ? groupWidth + 68 : 500)}
                marginTop={6}
                paperPadding="28px 24px"
                appendStyle={groupWidth ? { width: `${groupWidth + 68}px` } : undefined}
            >
                <Options checked={checkedOptionFilter} setChecked={setCheckedOptionFilter} />
            </Popover>
        </Box>
    )
}

export default FilterJobRecurrent;