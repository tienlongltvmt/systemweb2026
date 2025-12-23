import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Box, FormControlLabel, Typography, Grid, Collapse } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { TextFieldDefault } from '@helpers/index';
import './index.scss';
import useStyles from './styles';
import Checkbox from '@newCommon/Checkbox';
import * as _ from 'lodash';
import { getModelName, convertDataListDetail, convertDataList, convertDataListDescription } from '@constants/shared';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as searchActions from '@actions/search';
import * as commonActions from '@actions/common';
import * as themeActions from '@actions/theme';
import { getListDepartment, getUserDepartment } from '@services/actions/department';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import { getListFundCenter } from '@services/actions/fundCenter';
import { getListCommitment } from '@services/actions/commitment';
import Divider from '@newCommon/Divider';
import { parseMoney } from '@commons/utils';
import { getListFundReason } from '@services/apis/work';
import FieldArrays from '../Field/fieldArrays';
import { getListDepartmentApi, userDepartment2Api, userDepartmentApi } from '@services/apis/department';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';

const OtherInformation = ({
    control,
    id,
    isDisabled,
    errors,
    setValue,
    watch,
    register,
    getValues,
    handleChangeFilterProfile,
    clearErrors,
}) => {
    const { t } = useTranslation();
    const classes = useStyles();
    const isReadOnly = id ? true : false;

    const [searchKey, setSearchKey] = useState('');

    const watch_budget_lines = watch('budget_lines');
    const collapseTrinhHo = watch('collapseTrinhHo');
    const collapseVuotcap = watch('collapseVuotcap');
    const collapseGiaTri = watch('collapseGiaTri');
    const collapseNganSach = watch('collapseNganSach');
    const typeId = watch('type_id');
    const isFund = watch('is_fund');

    const [isSearching, setIsSearching] = useState(false);
    const [listReason, setListReason] = useState([]);

    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    let paramsSearchDefault = {
        login: userInfoAruze.login,
        modelName: false,
        key_word: '',
        limit: 20,
        type_menu: 'task',
    };
    const [paramsSearch, setParamsSearch] = useState(paramsSearchDefault);
    const pageSizeRef = useRef(20);
    const fundPageRef = useRef(1);
    const [fundOptions, setFundOptions] = useState([]);
    const [isLoadingFund, setIsLoadingFund] = useState(false);
    const dataServiceId = watch('service_id');

    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);

    const listDepartment = useSelector((state) => state.department.dataListDepartment);
    const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
    const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];
    const listUserDepartment = useSelector((state) => state.department.dataListUser);    

    const listConverDepartment = !_.isEmpty(listDepartment)
        ? listDepartment.map((item) => ({
            id: item.id,
            value: item.id,
            label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
            description: item?.name_grand_parent
                ? `${item?.name_parent} (${item?.name_grand_parent})`
                : `${item?.name_parent}`,
        }))
        : [];

    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? dataSearch.map((item) => ({
                id: item.id,
                value: item.id,
                label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
                description: item?.name_grand_parent
                    ? `${item?.name_parent} (${item?.name_grand_parent})`
                    : `${item?.name_parent}`,
            }))
            : listConverDepartment;

    const listSourcePaid = [
        { id: 1, value: 1, label: 'Trong ngân sách' },
        { id: 2, value: 2, label: 'Ngoài ngân sách' },
    ];

    const listConverCommitment = !_.isEmpty(listCommitment)
        ? listCommitment.map((item) => ({
            id: item.id,
            value: item.id,
            label: `[${item.code}] - ${item.name}`,
        }))
        : [];

    const listConvertDataSearchCommitment =
        !_.isEmpty(dataSearch) && statusSearch.isSearchCommitment
            ? dataSearch.map((item) => ({
                id: item.id,
                value: item.id,
                label: `[${item.code}] - ${item.name}`,
            }))
            : listConverCommitment;

    //nguoi chu tri
    const listConvertUserDepartment = !_.isEmpty(listUserDepartment)
        ? convertDataListDetail(listUserDepartment, true)
        : [];

    // search nguoi chu tri
    const listConvertDataSearchPersonnelSUser =
        !_.isEmpty(dataSearch) && statusSearch.isSearchUser
            ? convertDataListDetail(dataSearch, true)
            : listConvertUserDepartment;

    const listConvertFundCenter = !_.isEmpty(listFundCenter)
        ? listFundCenter.map((item) => ({
            id: item.id,
            value: item.id,
            label: `[${item.code}] - ${item.name}`,
        }))
        : [];

    const listConvertDataSearchFund =
        statusSearch.isSearchFund
            ? dataSearch.map((item) => ({
                id: item.id,
                value: item.id,
                label: `[${item.code}] - ${item.name}`,
            }))
            : fundOptions.length > 0
                ? fundOptions
                : listConvertFundCenter;

    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusSearch]);

    useEffect(() => {
        const payload = {
            login: userInfoAruze.login,
            limit: pageSizeRef.current,
            page: fundPageRef.current,
        };
        dispatch(getListDepartment({ ...payload }));
        dispatch(getListFundCenter({ ...payload }));
        dispatch(getListCommitment({ ...payload }));
        // dispatch(getListReason(payload));
    }, []);

    // Append/replace local dropdown options when new pages arrive (only when not searching)
    useEffect(() => {
        if (statusSearch.isSearchFund) return;
        if (fundPageRef.current > 1) {
            setFundOptions((prev) => _.uniqBy([...(prev || []), ...listConvertFundCenter], 'id'));
        } else {
            setFundOptions(listConvertFundCenter);
        }
        setIsLoadingFund(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [listFundCenter]);

    // keep commitment logic unchanged (no local pagination/loading)

    useEffect(() => {
        getListFundReasonBudget('');
    }, []);

    const getListFundReasonBudget = (searchText) => {
        getListFundReason({
            filter_condition: {
                keyword: searchText || ''
            },
            limit: 20,
            login: userInfoAruze.login,
            page: 1,
        })
            .then((response) => {
                const { DATA = [], RESULT = '', MESSAGE = '' } = response?.data?.result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(DATA);
                    setListReason(newData);
                }
            })
            .catch((e) => {
                console.error('error --->', e);
            });
    };

    const total = watch_budget_lines?.reduce((sum, item) => {
        const value = Number(String(item?.amount_fund || '0').replace(/,/g, '')) || 0;
        return sum + value;
    }, 0);

    const totalIn = watch_budget_lines?.reduce((sum, item) => {
        const id = item?.cost_department_id?.id;
        const value = Number(String(item?.amount_fund || '0').replace(/,/g, '')) || 0;
        if (id === listSourcePaid[0]?.id) {
            return sum + value;
        }
        return sum;
    }, 0);

    const totalOut = watch_budget_lines?.reduce((sum, item) => {
        const id = item?.cost_department_id?.id;
        const value = Number(String(item?.amount_fund || '0').replace(/,/g, '')) || 0;
        if (id === listSourcePaid[1].id) {
            return sum + value;
        }
        return sum;
    }, 0);

    const totalAdvance = watch_budget_lines?.reduce((sum, item) => {
        const value = Number(String(item?.advance_amount || '0').replace(/,/g, '')) || 0;
        return sum + value;
    }, 0);

    const isShowCheckBox = useMemo(() => {
        return dataServiceId?.label?.includes('08');
    }, [dataServiceId]);

    // Kiểm tra is_fund để ẩn/hiện checkbox "Bổ sung ngân sách"
    const shouldShowBudgetSupplement = useMemo(() => {
        // Lấy is_fund từ form hoặc từ type_id
        if (isFund !== undefined && isFund !== null) {
            return isFund === true;
        }
        // Fallback: lấy từ type_id nếu có
        if (typeId?.is_fund !== undefined) {
            return typeId.is_fund === true;
        }
        if (typeId?.data?.is_fund !== undefined) {
            return typeId.data.is_fund === true;
        }
        return false;
    }, [isFund, typeId]);

    // Reset checkbox và các giá trị liên quan khi is_fund = false
    useEffect(() => {
        if (!shouldShowBudgetSupplement && collapseNganSach) {
            setValue('collapseNganSach', false);
            setValue('fund_reason_id1', null);
            setValue('short_name', '');
            setValue('budget_lines', []);
            clearErrors('budget_lines');
            clearErrors('fund_reason_id1');
            clearErrors('short_name');
        }
    }, [shouldShowBudgetSupplement, collapseNganSach, setValue, clearErrors]);

    const dataItem = [];

    const onChangeSearch = (params) => {

        //nhóm phí
        if ((params.fieldName).includes('commitment_group_id')){
            const newPayload = {
                keyword: _.trim(params?.inputValue),
                limit: 20,
                page : 1,
                login: userInfoAruze.login,
            };
            dispatch(getListCommitment({ ...newPayload }));
        }

        if (params.fieldName === 'fund_reason_id1'){
            getListFundReasonBudget(_.trim(String(params.inputValue)));
        }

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
            if (params.fieldName === 'assign_department_id' && getValues('service_id')?.value) {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_service: Number(getValues('service_id').value),
                });
            }
            if (
                // !isProject &&
                params.fieldName === 'user_id' &&
                getValues('assign_department_id')?.value
            ) {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_ad: Number(getValues('assign_department_id').value),
                });
            }

            if ((params.fieldName).includes('fund_center_id')){
                dispatch(searchActions.search({ ...filterSearch }));
            }

            setSearchKey(_.trim(String(params.inputValue)));
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setSearchKey('');
            dispatch(searchActions.resetSearch());
            dispatch(commonActions.actionRestDataSearch());
            dispatch(themeActions.resetSearchThemeGroupBy());
        }
    };

    const onScroll = (name, distanceScroll) => {
        if (distanceScroll > 0) return;
        // Avoid paginating while in search mode
        if (statusSearch.isSearchFund || statusSearch.isSearchCommitment) return;

        if (String(name).includes('fund_center_id')) {
            const nextPage = fundPageRef.current + 1;
            fundPageRef.current = nextPage;
            setIsLoadingFund(true);
            dispatch(
                getListFundCenter({
                    login: userInfoAruze.login,
                    limit: pageSizeRef.current,
                    page: nextPage,
                })
            );
        }
        // no pagination for commitment_group_id
    };

    const handleClickSUserId = (data) => {
        const findUser = listConvertDataSearchPersonnelSUser.find(
            (u) => String(u?.id) === String(data?.id)
        );
        if (
            findUser?.detail &&
            String(findUser?.detail?.department_id) !== String(getValues('nguoi_chu_tri')?.id)
        ) {
            const departmentUser = findUser?.detail;
            setValue('nguoi_chu_tri', {
                id: departmentUser.department_id,
                value: departmentUser.department_id,
                label: (
                    <>
                        <div>{departmentUser.department_name}</div>
                        {departmentUser.name_parent && (
                            <div style={{ color: '#a29d9d' }}>{departmentUser.name_parent}</div>
                        )}
                    </>
                ),
            });
        }
    };

    const handleClickPartnerDepartment = (data) => {
        setValue('phong_ban_chu_tri', data || null);
        setValue('nguoi_chu_tri', null);
    };

    const handleOnChange = (e, val) => {
        setValue('short_name', val);
        // setChangeDataCustom('short_name', val);
    };

    return (
        <Box mt={5}>
            {/* <Typography
                style={{
                    fontWeight: '600',
                    fontSize: '20px',
                    lineHeight: '140%',
                    letterSpacing: '0px',
                    color: '#151515',
                }}
            >
                {t('thong_tin_khac')}
            </Typography> */}

            {/* trinh_ho */}
            <Box className={classes.columnItem}>
                <FormControlLabel
                    className={classes.checkedCustom}
                    register='collapseTrinhHo'
                    control={
                        <Checkbox
                            checked={!!collapseTrinhHo}
                            onChange={(e) => {
                                const isChecked = e.target.checked;
                                setValue('collapseTrinhHo', isChecked);

                                // Nếu checkbox bị bỏ chọn → reset 2 field
                                if (!isChecked) {
                                    setValue('phong_ban_chu_tri', null);
                                    setValue('nguoi_chu_tri', null);
                                }
                            }}
                        />
                    }
                    label={t('trinh_ho')}
                />
                <Collapse in={collapseTrinhHo} timeout={200} className={classes.columnItemChild}>
                    <Box style={{padding: 16}}>
                        <Grid container spacing={2}>
                            <Grid md={6} item xs={12}>
                                <SelectWithPagination
                                    name='phong_ban_chu_tri'
                                    require
                                    error={_.get(errors, 'phong_ban_chu_tri', '')}
                                    control={control}
                                    label={t('phong_ban_chu_tri')}
                                    placeholder={t('chon_phong_ban_chu_tri')}
                                    handleChange={handleClickPartnerDepartment}
                                    labelMarginBottom={12}
                                    apiConfig={{
                                        customApi: getListDepartmentApi,
                                        transformData: (response) => {
                                            const records = response?.data?.result?.list_department || [];
                                            return convertDataListDescription(records);
                                        },
                                        buildParams: (page, limit, search) => ({
                                            login: userInfoAruze.login,
                                            limit,
                                            page,
                                            ...(search ? { key_word: search, keyword: search } : {}),
                                        }),
                                        errorMessage: 'Đã có lỗi khi lấy danh sách phòng ban'
                                    }}
                                />
                            </Grid>
                            <Grid md={6} item xs={12}>
                                <SelectWithPagination
                                    id='nguoi_chu_tri'
                                    require
                                    label={t('nguoi_chu_tri')}
                                    placeholder={t('chon_nguoi_chu_tri')}
                                    control={control}
                                    // handleChange={handleClickSUserId}
                                    name='nguoi_chu_tri'
                                    value={watch('nguoi_chu_tri')}
                                    setValue={(val) => setValue('nguoi_chu_tri', val)}
                                    error={_.get(errors, 'nguoi_chu_tri', '')}
                                    labelMarginBottom={12}
                                    params={{
                                        partner_department_id: watch('phong_ban_chu_tri'),
                                    }}
                                    apiConfig={{
                                        customApi: userDepartment2Api,
                                        transformData: (response) => {
                                            const records = response?.data?.result?.DATA?.list_user || [];
                                            return convertDataList(records);
                                        },
                                        buildParams: (page, limit, search) => ({
                                            login: userInfoAruze.login,
                                            params:{
                                                limit,
                                                page,
                                                partner_department_id: getValues('phong_ban_chu_tri')?.id,
                                                ...(search ? { keyword: search } : {}),
                                            }
                                            
                                        }),
                                        errorMessage: 'Đã có lỗi khi lấy danh sách người chủ trì'
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </Collapse>
            </Box>

            {/* vuot_cap - TODO: triển khai trong tương lai */}
            {/*<Box className={classes.columnItem}>*/}
            {/*    <FormControlLabel*/}
            {/*        className={classes.checkedCustom}*/}
            {/*        register='collapseVuotcap'*/}
            {/*        label={t('vuot_cap')}*/}
            {/*        control={*/}
            {/*            <Checkbox*/}
            {/*                checked={!!collapseVuotcap}*/}
            {/*                onChange={(e) => {*/}
            {/*                    const isChecked = e.target.checked;*/}
            {/*                    setValue('collapseVuotcap', isChecked);*/}
            {/*                }}*/}
            {/*            />*/}
            {/*        }*/}
            {/*    />*/}
            {/*    <Collapse in={collapseVuotcap} timeout={200} className={classes.columnItemChild}>*/}
            {/*        <Grid container spacing={2}>*/}
            {/*            <Grid md={12} item xs={12}>*/}
            {/*                <TextFieldDefault*/}
            {/*                    isNoLabel={false}*/}
            {/*                    title={t('ly_do_vuot_cap')}*/}
            {/*                    placeholder={t('ly_do_vuot_cap_place')}*/}
            {/*                    control={control}*/}
            {/*                    name='ly_do_vuot_cap'*/}
            {/*                    require*/}
            {/*                    error={_.get(errors, 'ly_do_vuot_cap', '')}*/}
            {/*                    inputProps={{*/}
            {/*                        pattern: '[a-zA-Z0-9]*',*/}
            {/*                        maxLength: 150,*/}
            {/*                    }}*/}
            {/*                    appendStyle={{ width: '100%' }}*/}
            {/*                    textFieldStyle={{*/}
            {/*                        minHeight: 40,*/}
            {/*                    }}*/}
            {/*                    customTitleStyle={{ fontWeight: 500, color: '#151515' }}*/}
            {/*                />*/}
            {/*            </Grid>*/}
            {/*        </Grid>*/}
            {/*    </Collapse>*/}
            {/*</Box>*/}

            {/* gia_tri_truoc/sau_thue */}
            {isShowCheckBox && (
                <Box className={classes.columnItem}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        register='collapseGiaTri'
                        label={t('gia_tri_truoc_sau_thue')}
                        control={
                            <Checkbox
                                checked={!!collapseGiaTri}
                                onChange={(e) => {
                                    const isChecked = e.target.checked;
                                    setValue('collapseGiaTri', isChecked);
                                }}
                            />
                        }
                    />
                    <Collapse in={collapseGiaTri} timeout={200} className={classes.columnItemChild}>
                        <Grid container spacing={2}>
                            <Grid md={6} item xs={12}>
                                <NumericInputField
                                    require
                                    title={t('gia_tri_truoc_thue')}
                                    placeholder={t('gia_tri_truoc_thue_place')}
                                    requireSignal
                                    control={control}
                                    type='number'
                                    name={'pre_tax_value'}
                                    isInteger
                                    decimalPlaces={0}
                                    disabled={isReadOnly}
                                    styleInput={{
                                        marginTop: 12,
                                        minHeight: 40,
                                        marginBottom: '8px',
                                    }}
                                    error={_.get(errors, 'pre_tax_value', '')}
                                />
                            </Grid>
                            <Grid md={6} item xs={12}>
                                <NumericInputField
                                    require
                                    title={t('gia_tri_sau_thue')}
                                    placeholder={t('gia_tri_sau_thue_place')}
                                    requireSignal
                                    control={control}
                                    type='number'
                                    name={'after_tax_value'}
                                    isInteger
                                    decimalPlaces={0}
                                    disabled={isReadOnly}
                                    styleInput={{
                                        marginTop: 12,
                                        minHeight: 40,
                                        marginBottom: '8px',
                                    }}
                                    error={_.get(errors, 'after_tax_value', '')}
                                />
                            </Grid>
                        </Grid>
                    </Collapse>
                </Box>
            )}

            {/* bo sung ngan sach - Chỉ hiển thị khi is_fund = true */}
            {shouldShowBudgetSupplement && (
                <Box className={classes.columnItem}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        register='collapseNganSach'
                        label={t('bo_sung_ngan_sach')}
                        control={
                            <Checkbox
                                checked={!!collapseNganSach}
                                onChange={(e) => {
                                    const isChecked = e.target.checked;
                                    setValue('collapseNganSach', isChecked);
                                }}
                            />
                        }
                    />
                <Collapse in={collapseNganSach} timeout={200} className={classes.columnItemChild}>
                    <Grid container spacing={2}>
                        <Grid md={6} item xs={12}>
                            <SelectWithPagination
                                require
                                isNoLabel={false}
                                label={t('ly_do_trinh_ngan_sach')}
                                placeholder={t('chon_ly_do_trinh_ngan_sach')}
                                control={control}
                                name='fund_reason_id1'
                                handleChange={(event) => {
                                    handleChangeFilterProfile('fund_reason_id1', event);
                                }}
                                error={_.get(errors, 'fund_reason_id1', '')}
                                id='fund_reason_id1'
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        marginTop: 12,
                                        borderRadius: 8,
                                        minHeight: 40,
                                    }),
                                }}
                                apiConfig={{
                                    customApi: getListFundReason,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA || [];
                                        return convertDataList(records);
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfoAruze.login,
                                        limit,
                                        page,
                                        ...(search ? { filter_condition: {keyword: search} } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách'
                                }}
                            />
                        </Grid>
                        <Grid md={6} item xs={12}>
                            <TextFieldDefault
                                require
                                isNoLabel={false}
                                title={t('noi_dung')}
                                placeholder={t('nhap_noi_dung')}
                                control={control}
                                handleOnChange={handleOnChange}
                                name='short_name'
                                error={_.get(errors, 'short_name', '')}
                                disabled={isDisabled}
                                isCountLength={false}
                                maxLength={500}
                                textDefault={getValues().short_name}
                                idError='short_name'
                                appendStyle={{ width: '100%' }}
                                textFieldStyle={{
                                    minHeight: 40,
                                }}
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    fontSize: 14,
                                }}
                            />
                        </Grid>
                    </Grid>
                    <FieldArrays
                        listConvertDataSearchFund={listConvertDataSearchFund}
                        listConvertDataSearchCommitment={listConvertDataSearchCommitment}
                        fieldsName='budget_lines'
                        watch_budget_lines={watch_budget_lines}
                        isSearching={isSearching}
                        listConvertDataSearchDepartment={listSourcePaid}
                        onChangeSearch={_.debounce(onChangeSearch, 400)}
                        onScroll={onScroll}
                        isLoadingFund={isLoadingFund}
                        {...{ control, register, dataItem, getValues, setValue, errors }}
                    />
                    <Divider style={{ marginTop: '16px', marginBottom: '16px' }} />
                    <Box display='flex' alignItems='center' justifyContent='space-between'>
                        <span className='normalText'>{t('tong_gia_tri_trong_ngan_sach')}</span>
                        <span className='normalText'>{parseMoney(totalIn)} đ</span>
                    </Box>
                    <Box
                        display='flex'
                        alignItems='center'
                        justifyContent='space-between'
                        mt={1.75}
                    >
                        <span className='normalText'>{t('tong_gia_tri_ngoai_ngan_sach')}</span>
                        <span className='normalText'>{parseMoney(totalOut)} đ</span>
                    </Box>
                    <Divider style={{ marginTop: '16px', marginBottom: '16px' }} />
                    <Box
                        display='flex'
                        alignItems='center'
                        justifyContent='space-between'
                        mt={1.75}
                    >
                        <span className='normalText'>{t('tong_ngan_sach_can_chi')}</span>
                        <span className='largeText'>{parseMoney(total)} đ</span>
                    </Box>
                    <Box
                        display='flex'
                        alignItems='center'
                        justifyContent='space-between'
                        mt={1.75}
                    >
                        <span className='normalText'>{t('gia_tri_tam_ung_luy_ke')}</span>
                        <span className='largeText'>{parseMoney(totalAdvance)} đ</span>
                    </Box>
                </Collapse>
                </Box>
            )}
        </Box>
    );
};
export default OtherInformation;
