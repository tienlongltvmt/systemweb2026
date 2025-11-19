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
        isYearObjectiveDisabled,
        idFromUrl,
        handleAddYearObjectiveToState,
    } = props;
    
    // Disable toàn bộ phần thêm mục tiêu năm nếu edit_type === 'month'
    const isDisabled = disabled || isReadOnly || isYearObjectiveDisabled;

    const schema = Yup.object().shape({
        targetName: Yup.string()
                        .required('Tên mục tiêu là bắt buộc')
                        .max(255, 'Tên mục tiêu không được vượt quá 255 ký tự'),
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
        defaultValues: { targetName: '' },
    });

    const dispatch = useDispatch();
    const detailData = useSelector((state) => state?.targetList?.detailData);

    const handleAddNewTarget = (values) => {
        const { targetName } = values;
        console.log('[AddNewTarget] handleAddNewTarget called:', { targetName, selectedTarget, isDisabled });
        
        if (!targetName || !targetName.trim()) {
            console.log('[AddNewTarget] Empty name, skipping');
            return;
        }
        
        // Thêm vào state thay vì call API
        if (handleAddYearObjectiveToState) {
            console.log('[AddNewTarget] Adding to state...');
            // Sinh mã tạm thời, sẽ được replace bằng mã chính xác khi save
            const tempId = handleAddYearObjectiveToState({
                name: targetName,
                code: `TEMP${Date.now()}`, // Mã tạm, sẽ được generate lại khi save
                type_id: selectedTarget?.id,
            });
            
            console.log('[AddNewTarget] Added with tempId:', tempId);
            
            // Clear form
            setValue('targetName', '');
            clearErrors();
            
            // Không cần gọi getChildTarget nữa vì data đã lưu trong state
            // và NewAdditionList sẽ tự động hiển thị từ objectiveData
        } else {
            // Fallback: logic cũ call API (để tương thích backward)
            const params = {
                params: {
                    objective_year_id: false,
                    data: {
                        year_objective_name: targetName,
                        type_id: selectedTarget?.id,
                        kpi_objective_year_main_id: detailData?.id || Number(idFromUrl),
                    },
                },
            };

            const callback = () => {
                setValue('targetName', '');
                clearErrors();
                getChildTarget(selectedTarget?.id);
            };

            dispatch(addTargetTreeListAction({ params, callback }));
        }
    };

    return (
        <Box className={`wrap-add ${className || ''}`}>
            <Box flex={1} className='g-input' display="flex" alignItems="flex-start" style={{ gap: '12px' }}>
                <Box className='l-elm' flex={1}>
                    <TextFieldDefault
                        title='Thêm mục tiêu'
                        placeholder='Tên mục tiêu'
                        control={control}
                        name='targetName'
                        labelMarginBottom={8}
                        maxLength={255}
                        error={_.get(errors, 'targetName', '')}
                        disabled={isDisabled}
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>
                
                <Box style={{ marginTop: '30px' }}>
                    <ButtonContainer
                        onClick={handleSubmit(handleAddNewTarget)}
                        disabled={isDisabled}
                        styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                        type='button'
                        style={{
                            backgroundColor: isDisabled ? '#ccc' : '#005FAF',
                            borderRadius: '50px',
                            padding: '0',
                            width: '86px',
                            height: '40px',
                            cursor: isDisabled ? 'not-allowed' : 'pointer',
                        }}
                        title='Thêm'
                    />
                </Box>
            </Box>
        </Box>
    );
}
