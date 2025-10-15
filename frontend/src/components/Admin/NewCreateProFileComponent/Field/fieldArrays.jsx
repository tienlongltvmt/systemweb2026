import React from 'react';
import { Box, Divider, Grid } from '@material-ui/core';
import { useFieldArray } from 'react-hook-form';
import * as _ from 'lodash';
import ItemField from './fieldItem';
import iconPlus from '@assets/icon/newIconPlus.svg';
import { useTranslation } from 'react-i18next';

const FieldArrays = (props) => {
    const {
        control,
        setValue,
        getValues,
        listConvertDataSearchCommitment,
        errors,
        listConvertDataSearchFund,
        watch_budget_lines,
        listConvertDataSearchDepartment,
        fieldsName,
        onChangeSearch,
        onScroll,
        isLoadingFund,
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
        budget_amount: 0,
        budget_advance: '',
        budget_result: '',
        advance_amount: 0,
        amount_fund: 0,
    };

    return (
        <>
            {fields.map((item, index) => {
                return (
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
                        onScroll={onScroll}
                        isLoadingFund={isLoadingFund}
                        setValue={setValue}
                        getValues={getValues}
                    />
                );
            })}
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
        </>
    );
};
export default React.memo(FieldArrays);
