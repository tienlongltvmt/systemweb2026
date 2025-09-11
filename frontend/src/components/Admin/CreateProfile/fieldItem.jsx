import React, {useCallback} from 'react';
import iconPlus from '@assets/icon/iconPlus.svg';
import iconMinus from '@assets/icon/iconMinus.svg';
import { Box, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import Input from '@material-ui/core/Input';
import useStyles from './styles';
import * as _ from 'lodash';
import TextFieldDefault from '@helpers/CommonDialog/TextFieldDefault';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
const dataBudgetDefault = {
    fund_center_id: '',
    commitment_group_id: '',
    budget_amount: '',
    budget_advance: '',
    budget_result: ''
};

const ItemField =(props) => {
    const {index, remove, item, control, append, fields, listConvertDataSearchFund,
        listConvertDataSearchCommitment,isSearching,getValues,listConvertDataSearchDepartment,
        errors,watch_budget_lines,setValue,onChangeSearch,
    } = props;

    const classes = useStyles();
    const handleRemove = async (index) => {
        await remove(index);
        if (fields.length === 1) {
            append(dataBudgetDefault);
        }
    };

    const setToltalBudget = () => {
        const sum =  _.sumBy(getValues('budget_lines'), function (item) {
            return _.isInteger(parseInt(item?.budget_amount || 0, 10) ) ? parseInt(item?.budget_amount || 0, 10) : 0;
        });
        const total = _.isInteger(sum) && sum  !== 0 ? sum : 0;
        setValue('total_budget', total);
    };

    const budGetAdvance = (fieldName, val) => {
        if (_.isEqual(fieldName, `budget_lines.${index}.budget_amount`)) {
            setValue( `budget_lines.${index}.budget_amount`, val);
            const residual_amount = Number(val) - Number(_.get(watch_budget_lines[index], 'advance_amount', ''));
            const result = residual_amount === 0 && _.isEmpty(getValues(`budget_lines.${index}.budget_amount`)) ? 0 : residual_amount ;
            setValue(`budget_lines.${index}.residual_amount`, result);
        }
        if (_.isEqual(fieldName, `budget_lines.${index}.advance_amount`)) {
            setValue( `budget_lines.${index}.advance_amount`, val);
            const residual_amount = Number(_.get(watch_budget_lines[index], 'budget_amount', '')) - Number(val);
            const result = residual_amount === 0 && _.isEmpty(getValues(`budget_lines.${index}.budget_amount`)) ? 0 : residual_amount ;
            setValue(`budget_lines.${index}.residual_amount`, result);
        }
        setToltalBudget();
    };

    React.useEffect(() => {
        setValue(`budget_lines.${index}.isBudget`, getValues('isBudget'));
    }, [getValues('isBudget')]);

    React.useEffect(() => {
        if (!_.isEmpty(fields)) {
            setValue(`budget_lines.${index}.fund_center_id`, fields[index].fund_center_id);
            setValue(`budget_lines.${index}.commitment_group_id`, fields[index].commitment_group_id);
            setValue(`budget_lines.${index}.cost_department_id`, fields[index].cost_department_id);            
            setValue(`budget_lines.${index}.budget_amount`, fields[index].budget_amount);
            setValue(`budget_lines.${index}.advance_amount`, fields[index].advance_amount);
        }
    }, [fields]);

    return (
        <>
            <Box style={{ marginTop: 20 }} key={index}>
                <Box style={{ backgroundColor: '#F5F5F5', borderRadius: 5,  marginTop: 50, padding: 20 }}>
                    <Grid item container className={classes.listBoxFirst}>
                        <Grid md={8} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                    isNoLabel
                                    // handleChange={handleChange}
                                    control={control}
                                    isSearching={isSearching}
                                    dataOption={ isSearching ? [] :listConvertDataSearchFund}
                                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                                    label='Đơn vị nhận ngân sách'
                                    placeholder='Đơn vị nhận ngân sách'
                                    name={`budget_lines.${index}.fund_center_id`}
                                    error={_.get(errors, `budget_lines.${index}.fund_center_id`, '')}

                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                    isNoLabel
                                    // handleChange={handleChange}
                                    control={control}
                                    isSearching={isSearching}
                                    dataOption={ isSearching ? [] :listConvertDataSearchCommitment}
                                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                                    label='Nhóm phí'
                                    placeholder='Nhóm phí'
                                    name={`budget_lines.${index}.commitment_group_id`}
                                    error={_.get(errors, `budget_lines.${index}.commitment_group_id`, '')}
                                />
                            </Box>
                        </Grid>
                        <Grid item container className={classes.listBoxFirst}>
                            <Grid md={4} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <NumericInputField
                                        isNoLabel
                                        title = 'Giá trị ngân sách'
                                        control={control}
                                        type='number'
                                        placeholder='Giá trị ngân sách'
                                        handleOnChange={budGetAdvance}
                                        name={`budget_lines.${index}.budget_amount`}
                                        isInteger
                                        decimalPlaces={0}
                                    />
                                </Box>
                            </Grid>
                            <Grid md={4} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <NumericInputField
                                        isNoLabel
                                        title = 'Giá trị tạm ứng'
                                        control={control}
                                        type='number'
                                        placeholder='Giá trị tạm ứng'
                                        handleOnChange={budGetAdvance}
                                        name={`budget_lines.${index}.advance_amount`}
                                        isInteger
                                        decimalPlaces={0}
                                    />
                                </Box>
                            </Grid>
                            <Grid md={4} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <Box className={classes.boxInput}>
                                        <NumericInputField
                                            isNoLabel
                                            title = 'Giá trị còn lại'
                                            control={control}
                                            type='number'
                                            placeholder='Giá trị còn lại'
                                            handleOnChange={budGetAdvance}
                                            name={`budget_lines.${index}.residual_amount`}
                                            isInteger
                                            decimalPlaces={0}
                                            readOnly
                                            error={_.get(errors, `budget_lines.${index}.residual_amount`, '')}
                                        />
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid md={12} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <SelectFieldDefault
                                        require
                                        isNoLabel
                                        placeholder='Chọn đơn vị chịu chi phí'
                                        // handleChange={handleChange}
                                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                                        isSearching={isSearching}
                                        control={control}
                                        dataOption={ isSearching ? [] : listConvertDataSearchDepartment}
                                        label='Đơn vị chịu chi phí'
                                        name={`budget_lines.${index}.cost_department_id`}
                                        error={_.get(errors, `budget_lines.${index}.cost_department_id`, '')}
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </Grid>
                </Box>
            </Box>
            <Box >
                { index === fields.length - 1 && (<Box className={classes.groupPlus} 
                    onClick={() => {
                        append(dataBudgetDefault);
                    }}>
                    <Box className={classes.iconMinus}>
                        <img src={iconPlus} alt='' />
                    </Box>
                </Box>)}
                <Box className={classes.groupDelete}
                    onClick={() => handleRemove(index)}>
                    <Box className={classes.iconMinus}>
                        <img src={iconMinus} alt='' />
                    </Box>
                </Box>
            </Box>
                   
        </>
    );
};
export default React.memo(ItemField);