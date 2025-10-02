import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { TextFieldDefault } from '@helpers/index';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useDispatch, useSelector } from 'react-redux';
import { addTargetTreeListAction } from '@services/actions/targetList';
import * as _ from 'lodash';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';

export default function AddNewTarget(props) {
    const {
        className,
        disabled = false,
        selectedTarget,
        getChildTarget,
        componentType,
        isReadOnly,
    } = props;

    const schema = Yup.object().shape({
        targetCode: Yup.string()
                        .required('Mã mục tiêu là bắt buộc')
                        .max(12, 'Mã mục tiêu không được vượt quá 12 ký tự'),
        targetName: Yup.string().required('Tên mục tiêu là bắt buộc')
                        .max(250, 'Tên mục tiêu không được vượt quá 250 ký tự'),
    });

    const {
        formState: { errors },
        handleSubmit,
        control,
        getValues,
        setValue,
        clearErrors,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: { targetCode: '', targetName: '' },
    });

    const dispatch = useDispatch();

    const detailData = useSelector((state) => state?.targetList?.detailData);
    const targetObjectCaseAdd = useSelector((state) => state.targetList?.targetObjectCaseAdd);
    const cloneData = useSelector((state) => state.targetList?.cloneData);

    const handleAddNewTarget = (values) => {
        const { targetCode, targetName } = values;
        const params = {
            params: {
                objective_year_id: false,
                data: {
                    year_objective_code: targetCode,
                    year_objective_name: targetName,
                    type_id: selectedTarget?.id,
                    // parent_type_id: selectedTarget?.parent_id?.id,
                    kpi_objective_year_main_id:
                        componentType === COMPONENT_TYPE.CREATE
                            ? targetObjectCaseAdd.id
                            : componentType === COMPONENT_TYPE.COPPY ? cloneData?.id : detailData?.id,
                },
            },
        };

        const callback = () => {
            setValue('targetCode', '');
            setValue('targetName', '');
            clearErrors();
            getChildTarget(selectedTarget?.id);
        };

        dispatch(addTargetTreeListAction({ params, callback }));
    };

    return (
        <Box className={`wrap-add ${className || ''}`}>
            <Box flex={1} className='g-input'>
                <Box className='f-elm'>
                    <TextFieldDefault
                        title='Mã mục tiêu'
                        placeholder='Mã mục tiêu'
                        control={control}
                        name='targetCode'
                        maxLength={12}
                        labelMarginBottom={8}
                        titleSuggest='Nhập mã mục tiêu theo cấu trúc
                        MT.<Năm hiện tại>.Số thứ tự tăng dần
                        (VD: MT.25.001)'
                        require
                        isSuggest
                        error={_.get(errors, 'targetCode', '')}
                        disabled={disabled || isReadOnly}
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>

                <Box className='l-elm' flex={1}>
                    <TextFieldDefault
                        title='Tên mục tiêu'
                        placeholder='Tên mục tiêu'
                        control={control}
                        name='targetName'
                        labelMarginBottom={8}
                        maxLength={250}
                        require
                        error={_.get(errors, 'targetName', '')}
                        disabled={disabled || isReadOnly}
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>
            </Box>

            <Box style={{ textAlign: 'right', alignSelf: 'end' }}>
                <ButtonContainer
                    onClick={handleSubmit(handleAddNewTarget)}
                    disabled={disabled || isReadOnly}
                    styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                    type='button'
                    style={{
                        backgroundColor: disabled ? '#ccc' : '#005FAF',
                        borderRadius: '50px',
                        padding: '0',
                        width: '86px',
                        height: '40px',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                    }}
                    title='Thêm'
                />
            </Box>
        </Box>
    );
}
