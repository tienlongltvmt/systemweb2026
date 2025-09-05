import React, { useEffect, useMemo, useState } from 'react';
import {
    Box,
    FormControl,
    FormControlLabel,
    Typography,
    Grid,
    Divider,
    Collapse,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { TextFieldDefault } from '@helpers/index';
import BudgetDetail from './BudgetDetail';
import iconPlus from '@assets/icon/newIconPlus.svg';
import './index.scss';
import useStyles from './styles';
import Checkbox from '@newCommon/Checkbox';
import { budgetDataDummy, createBudgetChild, otherData } from './constant';
import * as _ from 'lodash';
import { useGetSUser } from '@hook/useGetSUser';
import { getModelName, convertDataListDescription, convertDataListDetail } from '@constants/shared';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as searchActions from '@actions/search';
import * as commonActions from '@actions/common';
import * as themeActions from '@actions/theme';
import { getListDepartment } from '@services/actions/department';
import FieldArrays from '@components/Admin/CreateProfile/fieldArrays';
import NumericInputField from '@helpers/CommonDialog/NumericInput';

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
}) => {
    const { t } = useTranslation();
    const classes = useStyles();
    const isReadOnly = id ? true : false;

    const [budgetData, setBudgetData] = useState(budgetDataDummy);
    const [searchKey, setSearchKey] = React.useState('');

    const watch_budget_lines = watch('budget_lines');

    const [collapseStates, setCollapseState] = useState({
        trinh_ho: false,
        vuot_cap: false,
        gia_tri: false,
        ngan_sach: false,
    });
    const { dataOption: dataOptionUsers, setParamsFilter, paramsFilter } = useGetSUser();
    const [isSearching, setIsSearching] = useState(false);
    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    let paramsSearchDefault = {
        login: userInfoAruze.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: 'task',
    };
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
    const dataServiceId = watch('service_id');

    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);
    const listReason = useSelector((s) => s.work.fundReasons);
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

    const listConverCommitment = !_.isEmpty(listCommitment)
        ? listCommitment.map((item) => ({
              id: item.id,
              value: item.id,
              label: `[${item.code}] - ${item.name}`,
          }))
        : [];

    const listConvertDataSearchCommitment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCommitment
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

    const listReasonConvert =
        listReason?.length > 0
            ? listReason.map((item) => {
                  return {
                      id: item.id,
                      label: item.name,
                      value: item.id,
                  };
              })
            : [];

    const listReasonSearch =
        dataSearch && dataSearch?.length > 0
            ? dataSearch.map((i) => {
                  return { id: i.id, label: i.name, value: i.id };
              })
            : listReasonConvert;

    const listConvertFundCenter = !_.isEmpty(listFundCenter)
        ? listFundCenter.map((item) => ({
              id: item.id,
              value: item.id,
              label: `[${item.code}] - ${item.name}`,
          }))
        : [];

    const listConvertDataSearchFund =
        !_.isEmpty(dataSearch) && statusSearch.iSearchFund
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : listConvertFundCenter;

    useEffect(() => {
        const payload = {
            login: userInfoAruze.login,
            limit: 100, // todo next page select
            page: 1,
        };
        dispatch(getListDepartment(payload));
    }, []);

    const isShowCheckBox = useMemo(() => {
        return dataServiceId?.label?.includes('08');
    }, [dataServiceId]);

    const handleAddBudget = () => {
        const maxId = Math.max(...budgetData.map((item) => item.id), 0);
        const newBudget = {
            id: maxId + 1,
            title: 'Chi tiết ngân sách',
            child: createBudgetChild,
        };

        setBudgetData((prev) => [...prev, newBudget]);
    };

    const onDeleteBudget = (idToDelete) => {
        setBudgetData((prev) => prev.filter((item) => item.id !== idToDelete));
    };

    const dataItem = [];

    const onChangeSearch = (params) => {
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
            if (params.fieldName === 's_user_id' && getValues('partner_department_id')?.value) {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_pbct: Number(getValues('partner_department_id').value),
                });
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

    const handleClickSUserId = (data) => {
        const findUser = listConvertDataSearchPersonnelSUser.find(
            (u) => String(u?.id) === String(data?.id)
        );
        if (
            findUser?.detail &&
            String(findUser?.detail?.department_id) !==
                String(getValues('partner_department_id')?.id)
        ) {
            const departmentUser = findUser?.detail;
            setValue('partner_department_id', {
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

    const onChangeSearchSUser = ({ fieldName, inputValue }) => {
        setParamsFilter({
            ...paramsFilter,
            params: {
                ...paramsFilter.params,
                keyword: inputValue,
            },
        });
    };

    // const handleClickPartnerDeparment = (data) => {
    //     setValue('s_user_id', null);
    //     handleClickPartnerDepartment(data);
    // };

    const handleClickPartnerDepartment = (data) => {
        setParamsFilter({
            ...paramsFilter,
            params: {
                ...paramsFilter.params,
                partner_department_id: data?.id,
            },
        });
        setValue('s_user_id', null);
    };

    const handleOnChange = (e, val) => {
        console.log('val, ', val);
        setValue('short_name', val);
        // setChangeDataCustom('short_name', val);
    };

    return (
        <Box mt={2}>
            <Typography
                style={{
                    fontWeight: '600',
                    fontSize: '20px',
                    lineHeight: '140%',
                    letterSpacing: '0px',
                    color: '#151515',
                }}
            >
                {t('thong_tin_khac')}
            </Typography>

            {/* trinh_ho */}
            <Box className={classes.columnItem}>
                <FormControlLabel
                    className={classes.checkedCustom}
                    onClick={() => {
                        setCollapseState((prevState) => ({
                            ...prevState,
                            trinh_ho: !prevState.trinh_ho,
                        }));
                    }}
                    checked={collapseStates.trinh_ho}
                    control={<Checkbox checked={collapseStates.trinh_ho} />}
                    label={t('trinh_ho')}
                />
                <Collapse
                    in={collapseStates.trinh_ho}
                    timeout={800}
                    className={collapseStates.trinh_ho && classes.columnItemChild}
                >
                    <Grid container spacing={2}>
                        <Grid md={6} item xs={12}>
                            <SelectFieldDefault
                                require
                                isNoLabel={false}
                                handleChange={handleClickPartnerDepartment}
                                control={control}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                dataOption={isSearching ? [] : listConvertDataSearchDepartment}
                                label={t('phong_ban_chu_tri')}
                                placeholder={t('chon_phong_ban_chu_tri')}
                                name='partner_department_id'
                                error={_.get(errors, 'partner_department_id', '')}
                            />
                        </Grid>
                        <Grid md={6} item xs={12}>
                            <SelectFieldDefault
                                require
                                control={control}
                                isNoLabel={false}
                                handleChange={handleClickSUserId}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                dataOption={isSearching ? [] : dataOptionUsers}
                                label={t('nguoi_chu_tri')}
                                placeholder={t('chon_nguoi_chu_tri')}
                                name='s_user_id'
                                error={_.get(errors, 's_user_id', '')}
                            />
                        </Grid>
                    </Grid>
                </Collapse>
            </Box>

            {/* vuot_cap */}
            <Box className={classes.columnItem}>
                <FormControlLabel
                    className={classes.checkedCustom}
                    onClick={() => {
                        setCollapseState((prevState) => ({
                            ...prevState,
                            vuot_cap: !prevState.vuot_cap,
                        }));
                    }}
                    checked={collapseStates.vuot_cap}
                    control={<Checkbox checked={collapseStates.vuot_cap} />}
                    label={t('vuot_cap')}
                />
                <Collapse
                    in={collapseStates.vuot_cap}
                    timeout={800}
                    className={collapseStates.vuot_cap && classes.columnItemChild}
                >
                    <Grid container spacing={2}>
                        <Grid md={12} item xs={12}>
                            <TextFieldDefault
                                isNoLabel={false}
                                title={t('ly_do_vuot_cap')}
                                placeholder={t('ly_do_vuot_cap_place')}
                                control={control}
                                name='ly_do_vuot_cap'
                                require
                                // require={isRequirePOCode}
                                // error={
                                //     isRequirePOCode
                                //         ? _.get(errors, 'po_code', '')
                                //         : ''
                                // }
                                // isDisable={isLoadingPOCode || isReadOnly}
                                inputProps={{
                                    pattern: '[a-zA-Z0-9]*',
                                    maxLength: 150,
                                }}
                                appendStyle={{ width: '100%' }}
                            />
                        </Grid>
                    </Grid>
                </Collapse>
            </Box>

            {/* gia_tri_truoc/sau_thue */}
            {isShowCheckBox && (
                <Box className={classes.columnItem}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        onClick={() => {
                            setCollapseState((prevState) => ({
                                ...prevState,
                                gia_tri: !prevState.gia_tri,
                            }));
                        }}
                        checked={collapseStates.gia_tri}
                        control={<Checkbox checked={collapseStates.gia_tri} />}
                        label={t('gia_tri_truoc_sau_thue')}
                    />
                    <Collapse
                        in={collapseStates.gia_tri}
                        timeout={800}
                        className={collapseStates.gia_tri && classes.columnItemChild}
                    >
                        <Grid container spacing={2}>
                            <Grid md={6} item xs={12}>
                                <NumericInputField
                                    title='Giá trị trước thuế'
                                    placeholder='Nhập giá trị trước thuế'
                                    requireSignal
                                    control={control}
                                    type='number'
                                    name={'pre_tax_value'}
                                    isInteger
                                    decimalPlaces={0}
                                    disabled={isReadOnly}
                                    styleTitle={{ marginBottom: '8px' }}
                                />
                            </Grid>
                            <Grid md={6} item xs={12}>
                                <NumericInputField
                                    title='Giá trị sau thuế'
                                    placeholder='Nhập giá trị sau thuế'
                                    requireSignal
                                    control={control}
                                    type='number'
                                    name={'after_tax_value'}
                                    isInteger
                                    decimalPlaces={0}
                                    disabled={isReadOnly}
                                    styleTitle={{ marginBottom: '8px' }}
                                />
                            </Grid>
                        </Grid>
                    </Collapse>
                </Box>
            )}

            {/* bo sung ngan sach */}
            <Box className={classes.columnItem}>
                <FormControlLabel
                    className={classes.checkedCustom}
                    onClick={() => {
                        setCollapseState((prevState) => ({
                            ...prevState,
                            ngan_sach: !prevState.ngan_sach,
                        }));
                    }}
                    checked={collapseStates.ngan_sach}
                    control={<Checkbox checked={collapseStates.ngan_sach} />}
                    label={t('bo_sung_ngan_sach')}
                />
                <Collapse
                    in={collapseStates.ngan_sach}
                    timeout={800}
                    className={collapseStates.ngan_sach && classes.columnItemChild}
                >
                    <Grid container spacing={2}>
                        <Grid md={6} item xs={12}>
                            <SelectFieldDefault
                                require
                                isNoLabel={false}
                                label={t('ly_do_trinh_ngan_sach')}
                                placeholder={t('chon_ly_do_trinh_ngan_sach')}
                                control={control}
                                name='fund_reason_id'
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                handleChange={(event) => {
                                    handleChangeFilterProfile('fund_reason_id', event);
                                }}
                                dataOption={isSearching ? [] : listReasonSearch}
                                isSearching={isSearching}
                                error={_.get(errors, 'fund_reason_id', '')}
                                id='fund_reason_id'
                            />
                        </Grid>
                        <Grid md={6} item xs={12}>
                            <TextFieldDefault
                                requireSignal
                                isNoLabel={false}
                                title={t('noi_dung')}
                                placeholder={t('nhap_noi_dung')}
                                control={control}
                                handleOnChange={handleOnChange}
                                name='short_name'
                                // name="name_request"
                                error={_.get(errors, 'short_name', '')}
                                // require
                                disabled={isDisabled}
                                isCountLength={true}
                                maxLength={150}
                                textDefault={getValues().short_name}
                                idError='short_name'
                                appendStyle={{ width: '100%' }}
                            />
                        </Grid>
                    </Grid>
                    <FieldArrays
                        listConvertDataSearchFund={listConvertDataSearchFund}
                        listConvertDataSearchCommitment={listConvertDataSearchCommitment}
                        fieldsName='budget_lines'
                        watch_budget_lines={watch_budget_lines}
                        isSearching={isSearching}
                        listConvertDataSearchDepartment={listConvertDataSearchDepartment}
                        onChangeSearch={onChangeSearch}
                        {...{ control, register, dataItem, getValues, setValue, errors }}
                    />

                    {/* <>
                        <BudgetDetail
                            budgetData={budgetData}
                            control={control}
                            onDeleteBudget={onDeleteBudget}
                        />
                        <Box
                            display='flex'
                            alignItems='center'
                            style={{
                                marginTop: '16px',
                                marginBottom: '16px',
                                cursor: 'pointer',
                            }}
                            onClick={handleAddBudget}
                        >
                            <img src={iconPlus} />
                            <span className='textPlus'>{t('them_don_vi_nhan_ngan_sach')}</span>
                        </Box>
                    </> */}
                </Collapse>
            </Box>

            {/* {otherList.map((item) => {
                const { child, id, checked } = item;
                return (
                    <Box className={classes.columnItem}>
                        <FormControlLabel
                            className={classes.checkedCustom}
                            onClick={() => {
                                handleToggleChecked(id);
                            }}
                            checked={checked}
                            control={<Checkbox checked={checked} />}
                            label={item.type}
                        />
                        <Collapse
                            in={checked}
                            timeout={800}
                            className={checked && classes.columnItemChild}
                        >
                            <Grid container spacing={2}>
                                {child?.length > 0 &&
                                    child.map((children) => {
                                        const { childName, title, type, placeHolder, data } =
                                            children;

                                        return (
                                            <Grid
                                                md={child?.length > 1 ? 6 : 12}
                                                className='child-container'
                                                item
                                                xs={12}
                                            >
                                                {type === 'select' && (
                                                    <SelectFieldDefault
                                                        require
                                                        placeholder={placeHolder}
                                                        label={title}
                                                        control={control}
                                                        // handleChange={handleChangeUser}
                                                        // readOnly={true}
                                                        dataOption={data}
                                                        // onChangeSearch={_.debounce(
                                                        //     onChangeSearchUser,
                                                        //     100
                                                        // )}
                                                        // isSearching={isSearchingUser}
                                                        name={childName}
                                                        // error={_.get(errors, 'user_id', '')}
                                                        // isDisable={true}
                                                        id={childName}
                                                    />
                                                )}
                                                {type === 'input' && (
                                                    <TextFieldDefault
                                                        isNoLabel={false}
                                                        title={title}
                                                        placeholder={placeHolder}
                                                        control={control}
                                                        name={childName}
                                                        // require={isRequirePOCode}
                                                        // error={
                                                        //     isRequirePOCode
                                                        //         ? _.get(errors, 'po_code', '')
                                                        //         : ''
                                                        // }
                                                        // isDisable={isLoadingPOCode || isReadOnly}
                                                        inputProps={{
                                                            pattern: '[a-zA-Z0-9]*',
                                                            maxLength: 150,
                                                        }}
                                                        appendStyle={{ width: '100%' }}
                                                    />
                                                )}
                                            </Grid>
                                        );
                                    })}
                            </Grid>

                            {id === 3 && (
                                <>
                                    <BudgetDetail
                                        budgetData={budgetData}
                                        control={control}
                                        onDeleteBudget={onDeleteBudget}
                                    />
                                    <Box
                                        display='flex'
                                        alignItems='center'
                                        style={{
                                            marginTop: '16px',
                                            marginBottom: '16px',
                                            cursor: 'pointer',
                                        }}
                                        onClick={handleAddBudget}
                                    >
                                        <img src={iconPlus} />
                                        <span className='textPlus'>
                                            {t('them_don_vi_nhan_ngan_sach')}
                                        </span>
                                    </Box>
                                </>
                            )}
                        </Collapse>
                    </Box>
                );
            })} */}
        </Box>
    );
};
export default OtherInformation;
