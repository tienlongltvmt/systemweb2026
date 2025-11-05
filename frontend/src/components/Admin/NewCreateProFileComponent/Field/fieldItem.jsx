import React, { useCallback } from 'react';
import iconMinus from '@assets/icon/iconMinus.svg';
import { Box, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import Input from '@material-ui/core/Input';
import useStyles from './styles';
import * as _ from 'lodash';
import TextFieldDefault from '@helpers/CommonDialog/TextFieldDefault';
import { useTranslation } from 'react-i18next';
import iconTrash from '@assets/icon/newIconTrash.svg';
import { useSelector } from 'react-redux';
import { convertDataListDescription } from '@constants/shared';
import NumbericTextField from '@newCommon/NumbericTextField';
import { getUserInfoAruze } from '@commons/storage';
import { getListFundCenterApi } from '@services/apis/fundCenter';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getListCommitmentApi } from '@services/apis/commitment';
import { getListDepartmentApi } from '@services/apis/department';

const ItemField = (props) => {
    const {
        index,
        remove,
        item,
        control,
        append,
        fields,
        listConvertDataSearchFund,
        listConvertDataSearchCommitment,
        isSearching,
        getValues,
        listConvertDataSearchDepartment,
        errors,
        watch_budget_lines,
        setValue,
        onChangeSearch,
        onScroll,
        dataBudgetDefault,
        isLoadingFund,
    } = props;

    const classes = useStyles();
    const { t } = useTranslation();
    const userInfoAruze = getUserInfoAruze();

    const handleRemove = async (index) => {
        await remove(index);
        if (fields.length === 1) {
            append(dataBudgetDefault);
        }
    };

    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listConvertDepartmentPay = listDepartment && convertDataListDescription(listDepartment);

    return (
        <Box style={{ marginTop: 20 }} key={index}>
            <Box
                display='flex'
                flexDirection='column'
                style={{
                    gap: '16px',
                    padding: '16px',
                    alignSelf: 'stretch',
                    borderRadius: '16px',
                    backgroundColor: '#F8F8F8',
                    marginTop: '16px',
                }}
                className='BudgetDetail'
            >
                <Box display='flex' justifyContent='space-between' width='100%'>
                    <span
                        className='title-budget'
                        style={{ fontSize: 14, fontWeight: 600, color: '#151515' }}
                    >
                        {t('chi_tiet_ngan_sach')}
                    </span>
                    {fields?.length > 1 && (
                        <img
                            src={iconTrash}
                            onClick={() => handleRemove(index)}
                            style={{ cursor: 'pointer' }}
                        />
                    )}
                </Box>

                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectWithPagination
                                isNoLabel={false}
                                require
                                control={control}
                                isLoading={isLoadingFund}
                                label='Đơn vị nhận ngân sách'
                                placeholder={t('chon_don_vi_nhan_ngan_sach')}
                                name={`budget_lines.${index}.fund_center_id`}
                                error={_.get(errors, `budget_lines.${index}.fund_center_id`, '')}
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        marginTop: 12,
                                        borderRadius: 8,
                                        minHeight: 40,
                                    }),
                                }}
                                apiConfig={{
                                    customApi: getListFundCenterApi,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.list_fund_center || [];
                                        return records.map((item) => ({
                                                    id: item.id,
                                                    value: item.id,
                                                    label: `[${item.code}] - ${item.name}`,
                                                }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfoAruze.login,
                                        limit,
                                        page,
                                        ...(search ? { filter_condition: {keyword: search} } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị nhận ngân sách'
                                }}
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectWithPagination
                                isNoLabel={false}
                                require
                                control={control}
                                label='Nhóm phí'
                                placeholder={t('chon_nhom_phi')}
                                name={`budget_lines.${index}.commitment_group_id`}
                                error={_.get(
                                    errors,
                                    `budget_lines.${index}.commitment_group_id`,
                                    ''
                                )}
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        marginTop: 12,
                                        borderRadius: 8,
                                        minHeight: 40,
                                    }),
                                }}
                                apiConfig={{
                                    customApi: getListCommitmentApi,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.list_commitment_group || [];
                                        return records.map((item) => ({
                                                    id: item.id,
                                                    value: item.id,
                                                    label: `[${item.code}] - ${item.name}`,
                                                }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfoAruze.login,
                                        limit,
                                        page,
                                        ...(search ? { filter_condition: {keyword: search} } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách nhóm phí'
                                }}
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                isNoLabel={false}
                                placeholder={t('chon_nguon')}
                                // handleChange={handleChange}
                                // onChangeSearch={_.debounce(onChangeSearch, 100)}
                                control={control}
                                dataOption={listConvertDataSearchDepartment}
                                label='Nguồn'
                                name={`budget_lines.${index}.cost_department_id`}
                                error={_.get(
                                    errors,
                                    `budget_lines.${index}.cost_department_id`,
                                    ''
                                )}
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        marginTop: 12,
                                        borderRadius: 8,
                                        minHeight: 40,
                                    }),
                                }}
                            />
                        </Box>
                    </Grid>

                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectWithPagination
                                require
                                isNoLabel={false}
                                placeholder={t('chon_don_vi_chiu_phi')}
                                control={control}
                                label='Đơn vị chịu chi phí'
                                name={`budget_lines.${index}.department_pay_id`}
                                error={_.get(errors, `budget_lines.${index}.department_pay_id`, '')}
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        marginTop: 12,
                                        borderRadius: 8,
                                        minHeight: 40,
                                    }),
                                }}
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
                                        ...(search ? { filter_condition: {keyword: search} } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị chịu chi phí'
                                }}
                            />
                        </Box>
                    </Grid>
                </Grid>
                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <NumbericTextField
                                isNoLabel={false}
                                maxlength={10}
                                require
                                title='Giá trị ngân sách'
                                control={control}
                                type='number'
                                placeholder={t('gia_tri_ngan_sach_de_xuat')}
                                name={`budget_lines.${index}.amount_fund`}
                                isInteger
                                decimalPlaces={0}
                                error={_.get(errors, `budget_lines.${index}.amount_fund`, '')}
                                styleInput={{
                                    marginTop: 12,
                                    minHeight: 40,
                                }}
                                defaultValue={getValues(`budget_lines.${index}.amount_fund`)}
                                styleTitle={{
                                    fontSize: 14,
                                    fontWeight: 500,
                                    color: '#151515',
                                }}
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <NumbericTextField
                                isNoLabel={false}
                                maxlength={10}
                                title='Giá trị tạm ứng'
                                require
                                control={control}
                                type='number'
                                placeholder={t('gia_tri_ngan_sach_tam_ung')}
                                name={`budget_lines.${index}.advance_amount`}
                                isInteger
                                decimalPlaces={0}
                                styleInput={{
                                    marginTop: 12,
                                    minHeight: 40,
                                }}
                                error={_.get(errors, `budget_lines.${index}.advance_amount`, '')}
                                defaultValue={getValues(`budget_lines.${index}.advance_amount`)}
                                styleTitle={{
                                    fontSize: 14,
                                    fontWeight: 500,
                                    color: '#151515',
                                }}
                            />
                        </Box>
                    </Grid>
                </Grid>

                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <Box className={classes.boxInput}>
                                <NumbericTextField
                                    isNoLabel={false}
                                    maxlength={10}
                                    title='Giá trị ngân sách đã duyệt'
                                    control={control}
                                    type='number'
                                    placeholder='0'
                                    // handleOnChange={budGetAdvance}
                                    name={`budget_lines.${index}.residual_amount`}
                                    isInteger
                                    decimalPlaces={0}
                                    readOnly
                                    error={_.get(
                                        errors,
                                        `budget_lines.${index}.residual_amount`,
                                        ''
                                    )}
                                    styleInput={{
                                        marginTop: 12,
                                        minHeight: 40,
                                    }}
                                    defaultValue={getValues(
                                        `budget_lines.${index}.residual_amount`
                                    )}
                                    styleTitle={{
                                        fontSize: 14,
                                        fontWeight: 500,
                                        color: '#151515',
                                    }}
                                />
                            </Box>
                        </Box>
                    </Grid>

                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <Box className={classes.boxInput}>
                                <NumbericTextField
                                    isNoLabel={false}
                                    maxlength={10}
                                    title='Giá trị tạm ứng đã duyệt'
                                    control={control}
                                    type='number'
                                    placeholder='0'
                                    // handleOnChange={budGetAdvance}
                                    name={`budget_lines.${index}.sidual_amount`}
                                    isInteger
                                    decimalPlaces={0}
                                    readOnly
                                    error={_.get(errors, `budget_lines.${index}.sidual_amount`, '')}
                                    styleInput={{
                                        marginTop: 12,
                                        minHeight: 40,
                                    }}
                                    defaultValue={getValues(`budget_lines.${index}.sidual_amount`)}
                                    styleTitle={{
                                        fontSize: 14,
                                        fontWeight: 500,
                                        color: '#151515',
                                    }}
                                />
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </Box>
    );
};
export default React.memo(ItemField);
