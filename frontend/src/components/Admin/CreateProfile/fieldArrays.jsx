import React, {useCallback, useEffect} from 'react';
import iconPlus from '@assets/icon/iconPlus.svg';
import iconMinus from '@assets/icon/iconMinus.svg';
import { Box, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import Input from '@material-ui/core/Input';
import {  useFieldArray } from 'react-hook-form';
import useStyles from './styles';
import * as _ from 'lodash';
import ItemField from './fieldItem';
import AttributeField from './fieldAttribute';

const Fields =(props) => {
    const { control, register, setValue, getValues,
        listConvertDataSearchCommitment,defaultValues,errors,
        listConvertDataSearchFund,watch_budget_lines,listConvertDataSearchDepartment,
        fieldsName, onChangeSearch,isSearching
    } = props;
    const { fields, append, remove } = useFieldArray({
        control,
        name:fieldsName
    });
    return (
        <>
            {fields.map((item, index) => {
                return (
                    <>
                        {
                            fieldsName === 'budget_lines' ? 
                                <ItemField
                                    key={item.id}
                                    remove={remove}
                                    append={append}
                                    fields={fields}
                                    control={control}
                                    errors={errors}
                                    index={index}
                                    watch_budget_lines={watch_budget_lines}
                                    item={item}
                                    isSearching={isSearching}
                                    listConvertDataSearchFund={listConvertDataSearchFund}
                                    listConvertDataSearchCommitment={listConvertDataSearchCommitment}
                                    listConvertDataSearchDepartment={listConvertDataSearchDepartment}
                                    onChangeSearch={onChangeSearch}
                                    setValue={setValue}
                                    getValues={getValues}
                                /> : <AttributeField
                                    key={item.id}
                                    remove={remove}
                                    append={append}
                                    fields={fields}
                                    control={control}
                                    setValue={setValue}
                                    index={index}
                                    errors={errors}
                                    item={item}
                                /> 

                        
                        }
                    </>
                );
            })}
        </>
    );
};
export default React.memo(Fields);