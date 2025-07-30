import { LoadingHelper } from '@helpers/';
import PageComponent from '@commons/PageComponent';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Footer from './Footer';
import validate from './validate';
import useStyles from './styles';
import { Box, Grid, Typography, FormGroup, FormControlLabel, Checkbox, Tooltip, Zoom } from '@material-ui/core';
import * as _ from 'lodash';
import { listOptionAction } from './data';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import TextFieldDefault from '@commons/TextFieldDefault';
import { listTypeProjectOption } from '../ListProject/data';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import TableHistoryProject from './TableHistoryProject';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import {
    changeDocumentTitle,
    convertDataListDescription,
    convertDataListSelection,
    convertDateStringToLocal,
    convertObjectValue,
    convertSelectionValue,
    formatDataValueToId,
} from '@constants/shared';
import AutoSelect from '@commons/AutoSelect';
import { useDispatch, useSelector } from 'react-redux';
import { actionResetCloneProject } from '@services/actions/common';
import ProjectTreeSelect from '@commons/share/ProjectTreeSelect';
import InfoOutlinedIcon from '@material-ui/icons/InfoOutlined';

const CreateProject = () => {
    const {
        formState: { errors },
        control,
        handleSubmit,
        reset,
        setValue,
    } = useForm({ resolver: yupResolver(validate) });
    const classes = useStyles();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    const history = useHistory();
    const historyRef = useRef();
    const commonSelector = useSelector((s) => s.common);
    const [isLoadingPage, setIsLoadingPage] = useState(false);
    const [isDisable, setIsDisable] = useState(false);
    const [dataSubmit, setDataSubmit] = useState({
        code: '',
        name: '',
        contractor_ids: [],
        // investor_branch_id: null,
        investor_id: null,
        fund_center: '',
        region: null,
        type: null,
        parent_id: null,
        check_cms: true,
        level: 1,
    });

    // option state data field
    const [regions, setRegions] = useState([]);
    const [types, setTypes] = useState([]);
    const [investors, setInvestors] = useState([]);
    // const [investorBranchs, setInvestorBranchs] = useState([]);
    const [contractors, setContractors] = useState([]);
    const [parents, setParents] = useState([]);
    // searching
    const [dataSearch, setDataSearch] = useState({
        data: [],
        status: false,
    });

    const onClickSave = (params) => {
        setIsLoadingPage(true);
        const data = handleDataSubmit(dataSubmit);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    ids: id ? [+id] : undefined,
                    data: {
                        ...data,
                        parent_id: params?.parent_id?.id ? +params?.parent_id?.id : undefined,
                    },
                },
            },
            key: 'project.management',
            method: id ? 'update_project' : 'create_project',
        };
        commonApi(payload)
            .then((response) => {
                if (response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.STATUS_CODE === '00') {
                    toastSuccess(response.data.result.MESSAGE ?? showMessage() + ' thành công');
                    if (id) {
                        getDataDetail(id);
                        historyRef.current.reloadHistory();
                    } else {
                        history.push(PATH_ROUTE.listProject);
                    }
                } else {
                    toastFail(response.data.result.MESSAGE ?? showMessage() + ' thất bại');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra');
                console.error(error);
            })
            .finally(() => {
                setIsLoadingPage(false);
            });
    };

    const showMessage = () => {
        if (id) {
            return 'Chỉnh sửa dự án';
        }
        return 'Tạo mới dự án';
    };

    const handleDataSubmit = (data) => {
        return {
            ...data,
            contractor_ids: data?.contractor_ids?.length > 0 ? data?.contractor_ids?.map((i) => i.id) : [],
            // investor_branch_id: data?.investor_branch_id?.id ?? undefined,
            investor_id: data?.investor_id?.id ?? undefined,
            region: data?.region?.id ?? undefined,
            type: data?.type?.id ?? undefined,
            parent_id: data?.parent_id?.id ?? undefined,
            active: data?.active?.value ?? undefined,
            last_sync_sap_time: undefined,
            create_date: undefined,
            level:data?.level ? Number(data?.level) : undefined
        };
    };

    const handleChangeValueSubmit = (name, value) => {
        if(name === 'level'){
            setValue('level',Number(value));
        }
        setDataSubmit((old) => {
            return {
                ...old,
                [name]: value,
            };
        });
    };

    const handleChangeContractor = (name, value = [], item) => {
        const valueIds = formatDataValueToId(value.filter((i) =>i.id !== 0));
        const dataIds = formatDataValueToId(contractors);
        console.log(dataSubmit, '---------------- Data');
        console.log(dataSubmit.contractor_ids, '---------------- Data contractor_ids');
        const idsSubmit = formatDataValueToId(dataSubmit.contractor_ids);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
           return setDataSubmit((old) => {
                return {
                    ...old,
                    [name]: contractors.filter((i) => !idsSubmit.includes(i.id)),
                };
            });
        }

        if(item?.id === 0 && isEqual){
            return setDataSubmit((old) => {
                return {
                    ...old,
                    [name]: [],
                };
            });
        }
        setDataSubmit((old) => {
            return {
                ...old,
                [name]: value,
            };
        });
    };

    
    useEffect(() => {
        if (id) {
            getDataDetail(id);
        }
    }, [id]);

    const getDataDetail = (id) => {
        setIsDisable(true);
        setIsLoadingPage(true);
        const payload = {
            data: {
                login: userInfo?.login,
                id: +id,
                params: {},
            },
            key: 'project.management',
            method: 'get_detail_project',
        };

        commonApi(payload)
            .then((response) => {
                if (response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.STATUS_CODE === '00') {
                    const data = response?.data?.result?.DATA;
                    const newData = handleDataView(data);
                    reset(newData);
                    setDataSubmit(newData);
                    const title = data?.code ? `${data?.code} - ${data?.name}` : '';
                    changeDocumentTitle(title);
                } else {
                    toastFail(response.data.result.MESSAGE ?? 'Lấy dữ liệu thuộc tính thất bại');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra');
                console.error(error);
            })
            .finally(() => {
                setIsLoadingPage(false);
            });
    };
    const handleDataView = (data) => {
        return {
            ...data,
            active: listOptionAction.find((action) => String(action.value) === String(data?.active)),
            type: !_.isEmpty(data?.type) ? convertSelectionValue(data?.type) : null,
            region: !_.isEmpty(data?.region) ? convertSelectionValue(data?.region) : null,
            // investor_branch_id: !_.isEmpty(data?.investor_branch_id) ? convertObjectValue(data?.investor_branch_id, true) : null,
            investor_id: !_.isEmpty(data?.investor_id) ? convertObjectValue(data?.investor_id, true) : null,
            contractor_ids: data?.contractor_ids?.length > 0 ? convertDataListDescription(data?.contractor_ids, true) : [],
            create_date: data?.create_date ? convertDateStringToLocal(data?.create_date) : '',
            last_sync_sap_time: data?.last_sync_sap_time ? convertDateStringToLocal(data?.last_sync_sap_time) : '',
            parent_id: !_.isEmpty(data?.parent_id) ? convertObjectValue(data?.parent_id) : null,
        };
    };
    // list default
    useEffect(() => {
        getListParent();
        getListRegion();
        getListTypeProject();
        getListInvestor();
        getListContractor();
    }, []);
    // chi nhanh chủ đầu tư
    // useEffect(() => {
    //     if(dataSubmit.investor_id){
    //         setInvestorBranchs([]);
    //         getListInvestorBranch();
    //     }
    // },[dataSubmit.investor_id])
    // khu vực
    const getListRegion = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    field: 'region',
                },
            },
            key: 'project.management',
            method: 'get_selection_field_info',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListSelection(res?.data?.result?.DATA);
            if (regions?.length <= 0) {
                setRegions(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // loại dự án
    const getListTypeProject = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    field: 'type',
                },
            },
            key: 'project.management',
            method: 'get_selection_field_info',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListSelection(res?.data?.result?.DATA);
            if (types?.length <= 0) {
                setTypes(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // chủ đầu tư
    const getListInvestor = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                limit: 20,
                page: 1,
                sort: 'create_date desc',
                params: {
                    filter_conditions: {
                        keyword,
                    },
                },
            },
            key: 'project.investor',
            method: 'get_list_investor',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            if (investors?.length <= 0) {
                setInvestors(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // tổng thầu chủ đầu tư
    const getListContractor = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                limit: 100,
                page: 1,
                sort: 'create_date desc',
                params: {
                    filter_conditions: {
                        keyword,
                        is_contractor: true,
                    },
                },
            },
            key: 'project.investor',
            method: 'get_list_investor',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            if (contractors?.length <= 0) {
                setContractors(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // chi nhánh chủ đầu tư
    // const getListInvestorBranch = async (keyword = '') => {
    //     const payload = {
    //         data: {
    //             login: userInfo?.login,
    //             limit: 20,
    //             page: 1,
    //             sort: 'create_date desc',
    //             params: {
    //                 filter_conditions: {
    //                     keyword,
    //                     investor:+dataSubmit.investor_id?.id ?? undefined
    //                 },
    //             },
    //         },
    //         key: 'project.branch.investor',
    //         method: 'get_list_branch_investor',
    //     };
    //     const res = await commonApi(payload);

    //     if (res?.data?.result?.RESULT === 'SUCCESS') {
    //         const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
    //         if (investorBranchs?.length <= 0) {
    //             setInvestorBranchs(data);
    //         }
    //         if (keyword) {
    //             handleDataSearch(data, true);
    //         }
    //     } else {
    //         toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
    //     }
    // };
    // dự án cấp trên
    const getListParent = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                limit: 20,
                page: 1,
                sort: 'create_date desc',
                params: {
                    filter_conditions: {
                        keyword,
                        is_contractor: true,
                    },
                },
            },
            key: 'project.management',
            method: 'get_list_project',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            if (parents?.length <= 0) {
                setParents(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // handle setDataSearch
    const handleDataSearch = (data, status) => {
        setDataSearch({
            data,
            status,
        });
    };
    // change search
    const handleChangeSearch = (params) => {
        if (!_.isEmpty(params?.inputValue)) {
            if (params.fieldName === 'investor_id') {
                getListInvestor(params.inputValue);
            }
            // if (params.fieldName === 'investor_branch_id') {
            //     getListInvestorBranch(params.inputValue);
            // }
            if (params.fieldName === 'parent_id') {
                getListParent(params.inputValue);
            }
            if (params.fieldName === 'contractor_ids') {
                getListContractor(params.inputValue);
            }
        }

        if (_.isEmpty(params?.inputValue)) {
            handleDataSearch([], false);
        }
    };

    //  change search multiple

    const handleChangeSearchMultiple = (keyword) => {
        if (!_.isEmpty(keyword)) {
            getListContractor(keyword);
        }
        if (_.isEmpty(keyword)) {
            handleDataSearch([], false);
        }
    };
    //
    useEffect(() => {
        if (commonSelector?.status?.isGetDetail) {
            const newData = handleDataView(commonSelector.dataDetail);

            reset(newData);
            setDataSubmit(newData);
            dispatch(actionResetCloneProject());
        }
    }, [commonSelector.status]);
    const handleChangeParent = (value) => {
        const level = value?.data?.level ? value?.data?.level + 1 : 1;
        setDataSubmit((old) => {
            return {
                ...old,
                level,
                fund_center: level >= 3 && old?.code? `${old?.code}00` : '',
                contractor_ids:level >= 3 ? dataSubmit?.contractor_ids : [],
            };
        });
        setValue('level',level);
    };

    const handleOnBlur = (__,value) => {
        setDataSubmit((old) => {
            return {
                ...old,
                fund_center:value && old?.level >= 3 ? `${value}00` : ''
            };
        });
    }
    const handleOnBlurLevel = (__,value) => {
        setDataSubmit((old) => {
            return {
                ...old,
                fund_center: Number(value) >= 3 && old?.code? `${old?.code}00` : '',
                contractor_ids:Number(value) >= 3 ? dataSubmit?.contractor_ids : [],
            };
        });
    }
    // data show field

    const dataOptionInvertor = dataSearch.data && dataSearch.status ? dataSearch.data : investors;
    // const dataOptionInvertorBranchs = dataSearch.data && dataSearch.status ? dataSearch.data : investorBranchs;
    const dataOptionContractors = dataSearch.data && dataSearch.status ? dataSearch.data : contractors;
    const dataOptionParents = dataSearch.data && dataSearch.status ? dataSearch.data : parents;
    return (
        <PageComponent onClickSave={onClickSave} handleSubmit={handleSubmit}>
            <LoadingHelper openDialog={isLoadingPage || commonSelector.status.isLoading} onCloseDialog={() => setIsLoadingPage(false)} />
            <Box className={classes.root}>
                <Box
                    bgcolor="#FFFFFF"
                    borderRadius="10px"
                    py={1}
                    px={2}
                    mb={2}
                    style={{ overflow: 'hidden', height: 'calc(100vh - 152px)', overflowY: 'auto' }}
                >
                    <Typography className={classes.headerSearchTitle}>{showMessage()}</Typography>
                    <Grid container spacing={2} className={classes.main}>
                        <Grid item md={4} xs={6}>
                            <Box className={classes.boxSelect}>
                                <TextFieldDefault
                                    title="Mã dự án"
                                    isNoLabel={false}
                                    placeholder="Nhập mã dự án"
                                    name="code"
                                    idError="code"
                                    control={control}
                                    requireSignal
                                    require
                                    handleOnChange={handleChangeValueSubmit}
                                    value={dataSubmit.code}
                                    error={_.get(errors, 'code', '')}
                                    disabled={id ? true : false}
                                    suffixComponent={   
                                    <Box mr={1}>
                                        <Tooltip
                                            title={<ShowToolTipInfo/>}
                                            arrow
                                            placement="bottom"
                                            TransitionComponent={Zoom}
                                        >
                                            <InfoOutlinedIcon style={{width:16,height:16}}/>
                                        </Tooltip>
                                    </Box>
                                    }
                                    handleOnBlur={handleOnBlur}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={6}>
                            <Box className={classes.boxSelect}>
                                <TextFieldDefault
                                    title="Tên dự án"
                                    isNoLabel={false}
                                    placeholder="Nhập tên dự án"
                                    name="name"
                                    idError="name"
                                    control={control}
                                    requireSignal
                                    require
                                    handleOnChange={handleChangeValueSubmit}
                                    value={dataSubmit.name}
                                    error={_.get(errors, 'name', '')}
                                    disabled={isDisable}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <TextFieldDefault
                                    title="Tên dự án trên SAP"
                                    isNoLabel={false}
                                    placeholder="Nhập tên dự án trên SAP"
                                    name="name_sap"
                                    idError="name_sap"
                                    control={control}
                                    requireSignal
                                    require
                                    handleOnChange={handleChangeValueSubmit}
                                    value={dataSubmit.name_sap}
                                    error={_.get(errors, 'name_sap', '')}
                                    maxLength={40}
                                    isCountLength
                                    disabled={isDisable}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <ProjectTreeSelect
                                    control={control}
                                    isDisable={isDisable}
                                    placeholder="Chọn dự án cấp trên"
                                    name={'parent_id'}
                                    label="Dự án cấp trên"
                                    id="parent_id"
                                    handleChange={handleChangeParent}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <TextFieldDefault
                                    title="Cấp dự án"
                                    isNoLabel={false}
                                    name="level"
                                    control={control}
                                    value={dataSubmit.level}
                                    disabled={isDisable}
                                    isTel={true}
                                    type="number"
                                    handleOnChange={handleChangeValueSubmit}
                                    error={_.get(errors, 'level', '')}
                                    requireSignal
                                    require
                                    idError="level"
                                    handleOnBlur={handleOnBlurLevel}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <SelectFieldSearch
                                    name={'type'}
                                    label="Loại dự án "
                                    control={control}
                                    placeholder="Chọn loại dự án "
                                    dataOption={types || []}
                                    handleChange={(event) => handleChangeValueSubmit('type', event)}
                                    value={dataSubmit.type}
                                    isDisable={isDisable}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <SelectFieldSearch
                                    name={'investor_id'}
                                    label="Chủ đầu tư"
                                    control={control}
                                    placeholder="Chọn chủ đầu tư"
                                    require
                                    requireSignal
                                    dataOption={dataOptionInvertor || []}
                                    handleChange={(event) => handleChangeValueSubmit('investor_id', event)}
                                    value={dataSubmit.investor_id}
                                    isDisable={isDisable}
                                    error={_.get(errors, 'investor_id', '')}
                                    onChangeSearch={_.debounce(handleChangeSearch, 700)}
                                />
                            </Box>
                        </Grid>
                        {/* <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <SelectFieldSearch
                                    name={'investor_branch_id'}
                                    label="Chi nhánh chủ đầu tư "
                                    control={control}
                                    placeholder="Chọn chi nhánh chủ đầu tư "
                                    dataOption={dataOptionInvertorBranchs || []}
                                    handleChange={(event) => handleChangeValueSubmit('investor_branch_id', event)}
                                    value={dataSubmit.investor_branch_id}
                                    isDisable={isDisable || !dataSubmit?.investor_id?.id ? true  : false}
                                    onChangeSearch={_.debounce(handleChangeSearch, 700)}
                                    error={_.get(errors, 'investor_branch_id', '')}
                                    require
                                    requireSignal
                                />
                            </Box>
                        </Grid> */}
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                                    <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>Tổng thầu</Typography>
                                    <AutoSelect
                                        dataOption={dataOptionContractors ?? []}
                                        listSelected={dataSubmit?.contractor_ids}
                                        // setListSelected={(event) => handleChangeValueSubmit("contractor_ids", event)}
                                        setListSelected={(value, item) => handleChangeContractor("contractor_ids", value, item)}
                                        placeholder="Chọn tổng thầu"
                                        handleChangeSearch={_.debounce(handleChangeSearchMultiple, 700)}
                                        isDisable={dataSubmit.level <= 2 || isDisable}
                                    />
                                </div>
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <SelectFieldSearch
                                    name={'region'}
                                    label="Khu vực"
                                    control={control}
                                    placeholder="Chọn khu vực "
                                    dataOption={regions || []}
                                    handleChange={(event) => handleChangeValueSubmit('region', event)}
                                    value={dataSubmit.region}
                                    isDisable={isDisable}
                                    require
                                    requireSignal
                                    error={_.get(errors, 'region', '')}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <Box className={classes.boxSelect}>
                                <TextFieldDefault
                                    title="Fund center"
                                    isNoLabel={false}
                                    placeholder="Nhập fund center"
                                    name="fund_center"
                                    idError="fund_center"
                                    control={control}
                                    handleOnChange={handleChangeValueSubmit}
                                    value={dataSubmit.fund_center}
                                    maxLength={40}
                                    isCountLength
                                    disabled={dataSubmit.level <= 2 || isDisable}
                                />
                            </Box>
                        </Grid>
                        {id && (
                            <>
                                <Grid item md={4} xs={4}>
                                    <Box className={classes.boxSelect}>
                                        <SelectFieldSearch
                                            name={'active'}
                                            label="Trạng thái hiệu lực"
                                            control={control}
                                            placeholder="Chọn trạng thái hiệu lực"
                                            dataOption={listOptionAction || []}
                                            handleChange={(event) => handleChangeValueSubmit('active', event)}
                                            value={dataSubmit.active}
                                            isDisable={isDisable}
                                        />
                                    </Box>
                                </Grid>
                                <Grid item md={4} xs={4}>
                                    <Box className={classes.boxSelect}>
                                        <TextFieldDatePicker
                                            id="create_date"
                                            isNoLabel={false}
                                            title="Ngày tạo"
                                            placeholder="Chọn ngày tạo"
                                            control={control}
                                            name="create_date"
                                            selectTimeStamp
                                            customPosition="top"
                                            disabled={true}
                                            value={dataSubmit.create_date}
                                        />
                                    </Box>
                                </Grid>
                                <Grid item md={4} xs={4}>
                                    <Box className={classes.boxSelect}>
                                        <TextFieldDatePicker
                                            id="last_sync_sap_time"
                                            isNoLabel={false}
                                            title="Ngày đồng bộ gần nhất"
                                            placeholder="Chọn ngày đồng bộ gần nhất"
                                            control={control}
                                            name="last_sync_sap_time"
                                            selectTimeStamp
                                            customPosition="top"
                                            disabled={true}
                                            value={dataSubmit.last_sync_sap_time}
                                        />
                                    </Box>
                                </Grid>
                            </>
                        )}
                        <Grid item md={12} xs={12} style={{ display: 'flex', alignItems: 'center' }}>
                            <Box className={classes.boxSelect}>
                                <FormGroup>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={dataSubmit.check_cms}
                                                onChange={(e) => handleChangeValueSubmit('check_cms', e.target.checked)}
                                                disabled={isDisable}
                                            />
                                        }
                                        name="check_cms"
                                        label="Trình hồ sơ"
                                        style={{ fontFamily: 'Roboto', color: '#343434' }}
                                    />
                                </FormGroup>
                            </Box>
                        </Grid>
                        {id && (
                            <Grid item style={{ width: '100%' }}>
                                <Typography className={classes.titleName}>Lịch sử</Typography>
                                <TableHistoryProject dataSubmit={dataSubmit} control={control} setDataSubmit={setDataSubmit} ref={historyRef} />
                            </Grid>
                        )}
                    </Grid>
                </Box>
            </Box>
            <Footer isDisable={isDisable} getDataDetail={getDataDetail} setIsDisable={setIsDisable} />
        </PageComponent>
    );
};

export default CreateProject;


const ShowToolTipInfo =(props)=>{
    const classes = useStyles();
    const {}=props;
    return (
        <Box sx={{display:'flex',flexDirection:'column',gap:4,padding:4}}>  
            <Typography>Quy tắc đặt mã dự án: </Typography>   
            <Box sx={{display:'flex',flexDirection:'column',gap:4}}>
                <Typography>Cấp 1: Mã bắt đầu bằng G*, gồm 4 ký tự</Typography>   
                <Typography>Cấp 2: Mã gồm 4 ký tự số</Typography>   
                <Typography>Cấp 3: Mã phải bắt đầu bằng G*, XD*, BD*, gồm 8 ký tự</Typography>   
            </Box>
        </Box>
    );
};