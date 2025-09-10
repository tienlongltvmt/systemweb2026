import React, { useCallback } from 'react';

import iconMinus from '@assets/icon/iconMinus.svg';
import { Box, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import Input from '@material-ui/core/Input';
import useStyles from './styles';
import * as _ from 'lodash';
import TextFieldDefault from '@helpers/CommonDialog/TextFieldDefault';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import { useTranslation } from 'react-i18next';
import iconTrash from '@assets/icon/newIconTrash.svg';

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
        dataBudgetDefault,
    } = props;

    const classes = useStyles();
    const { t } = useTranslation();

    const handleRemove = async (index) => {
        await remove(index);
        if (fields.length === 1) {
            append(dataBudgetDefault);
        }
    };

    // const setToltalBudget = () => {
    //     const sum = _.sumBy(getValues('budget_lines'), function (item) {
    //         return _.isInteger(parseInt(item?.budget_amount || 0, 10))
    //             ? parseInt(item?.budget_amount || 0, 10)
    //             : 0;
    //     });
    //     const total = _.isInteger(sum) && sum !== 0 ? sum : 0;
    //     setValue('total_budget', total);
    // };

    // const budGetAdvance = (fieldName, val) => {
    //     if (_.isEqual(fieldName, `budget_lines.${index}.budget_amount`)) {
    //         setValue(`budget_lines.${index}.budget_amount`, val);
    //         const residual_amount =
    //             Number(val) - Number(_.get(watch_budget_lines[index], 'advance_amount', ''));
    //         const result =
    //             residual_amount === 0 && _.isEmpty(getValues(`budget_lines.${index}.budget_amount`))
    //                 ? 0
    //                 : residual_amount;
    //         setValue(`budget_lines.${index}.residual_amount`, result);
    //     }
    //     if (_.isEqual(fieldName, `budget_lines.${index}.advance_amount`)) {
    //         setValue(`budget_lines.${index}.advance_amount`, val);
    //         const residual_amount =
    //             Number(_.get(watch_budget_lines[index], 'budget_amount', '')) - Number(val);
    //         const result =
    //             residual_amount === 0 && _.isEmpty(getValues(`budget_lines.${index}.budget_amount`))
    //                 ? 0
    //                 : residual_amount;
    //         setValue(`budget_lines.${index}.residual_amount`, result);
    //     }
    //     // setToltalBudget();
    // };

    // React.useEffect(() => {
    //     setValue(`budget_lines.${index}.isBudget`, getValues('isBudget'));
    // }, [getValues('isBudget')]);

    // React.useEffect(() => {
    //     if (!_.isEmpty(fields)) {
    //         setValue(`budget_lines.${index}.fund_center_id`, fields[index].fund_center_id);
    //         setValue(
    //             `budget_lines.${index}.commitment_group_id`,
    //             fields[index].commitment_group_id
    //         );
    //         setValue(`budget_lines.${index}.cost_department_id`, fields[index].cost_department_id);
    //         setValue(`budget_lines.${index}.budget_amount`, fields[index].budget_amount);
    //         setValue(`budget_lines.${index}.advance_amount`, fields[index].advance_amount);
    //     }
    // }, [fields]);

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
                    <span className='title-budget'>{t('chi_tiet_ngan_sach')}</span>
                    {fields?.length > 1 && (
                        <img
                            src={iconTrash}
                            onClick={() => handleRemove(index)}
                            style={{ cursor: 'pointer' }}
                        />
                    )}
                </Box>

                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                isNoLabel={false}
                                // handleChange={handleChange}
                                require
                                control={control}
                                isSearching={isSearching}
                                dataOption={isSearching ? [] : listConvertDataSearchFund}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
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
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                isNoLabel={false}
                                require
                                // handleChange={handleChange}
                                control={control}
                                isSearching={isSearching}
                                dataOption={isSearching ? [] : listConvertDataSearchCommitment}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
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
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require={false}
                                isNoLabel={false}
                                placeholder='Chọn đơn vị chịu chi phí'
                                // handleChange={handleChange}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                control={control}
                                dataOption={isSearching ? [] : listConvertDataSearchDepartment}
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
                </Grid>
                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <NumericInputField
                                isNoLabel={false}
                                require
                                title='Giá trị ngân sách'
                                control={control}
                                type='number'
                                placeholder={t('gia_tri_ngan_sach')}
                                name={`budget_lines.${index}.amount_fund`}
                                isInteger
                                decimalPlaces={0}
                                error={_.get(errors, `budget_lines.${index}.amount_fund`, '')}
                                textFieldStyle={{
                                    marginTop: 12,
                                    minHeight: 40,
                                }}
                                defaultValue={getValues(`budget_lines.${index}.amount_fund`)}
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <NumericInputField
                                isNoLabel={false}
                                title='Giá trị tạm ứng'
                                control={control}
                                type='number'
                                placeholder='0'
                                name={`budget_lines.${index}.advance_amount`}
                                isInteger
                                decimalPlaces={0}
                                textFieldStyle={{
                                    marginTop: 12,
                                    minHeight: 40,
                                }}
                                defaultValue={getValues(`budget_lines.${index}.advance_amount`)}
                            />
                        </Box>
                    </Grid>
                </Grid>

                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <Box className={classes.boxInput}>
                                <NumericInputField
                                    isNoLabel={false}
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
                                    textFieldStyle={{
                                        marginTop: 12,
                                        minHeight: 40,
                                    }}
                                    defaultValue={getValues(
                                        `budget_lines.${index}.residual_amount`
                                    )}
                                />
                            </Box>
                        </Box>
                    </Grid>

                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <Box className={classes.boxInput}>
                                <NumericInputField
                                    isNoLabel={false}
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
                                    textFieldStyle={{
                                        marginTop: 12,
                                        minHeight: 40,
                                    }}
                                    defaultValue={getValues(`budget_lines.${index}.sidual_amount`)}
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
