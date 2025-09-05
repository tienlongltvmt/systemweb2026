import React, { useCallback, useEffect } from 'react';
import iconMinus from '@assets/icon/iconMinus.svg';
import { Box, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import Input from '@material-ui/core/Input';
import { useFieldArray } from 'react-hook-form';
import useStyles from './styles';
import * as _ from 'lodash';
import ItemField from './fieldItem';
import AttributeField from './fieldAttribute';
import iconPlus from '@assets/icon/newIconPlus.svg';
import { useTranslation } from 'react-i18next';

const Fields = (props) => {
    const {
        control,
        register,
        setValue,
        getValues,
        listConvertDataSearchCommitment,
        defaultValues,
        errors,
        listConvertDataSearchFund,
        watch_budget_lines,
        listConvertDataSearchDepartment,
        fieldsName,
        onChangeSearch,
        isSearching,
    } = props;
    const { t } = useTranslation();

    const { fields, append, remove } = useFieldArray({
        control,
        name: fieldsName,
    });
    const dataBudgetDefault = {
        fund_center_id: '',
        commitment_group_id: '',
        budget_amount: '',
        budget_advance: '',
        budget_result: '',
        advance_amount: 0,
    };

    return (
        <>
            {fields.map((item, index) => {
                return (
                    <>
                        {fieldsName === 'budget_lines' ? (
                            <ItemField
                                dataBudgetDefault={dataBudgetDefault}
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
                            />
                        ) : (
                            <AttributeField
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
                        )}
                    </>
                );
            })}
            {fieldsName === 'budget_lines' && (
                <Box
                    display='flex'
                    alignItems='center'
                    style={{
                        marginTop: '16px',
                        marginBottom: '16px',
                        cursor: 'pointer',
                    }}
                    onClick={() => {
                        append(dataBudgetDefault);
                    }}
                >
                    <img src={iconPlus} />
                    <span className='textPlus'>{t('them_don_vi_nhan_ngan_sach')}</span>
                </Box>
            )}
        </>
    );
};
export default React.memo(Fields);
