import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { TextFieldDefault } from '@helpers/index';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { addTargetTreeListAction } from '@services/actions/targetList';
import * as _ from 'lodash';

export default function AddNewTarget(props) {
    const { className, disabled = false, listTarget } = props;

    const schema = Yup.object().shape({
        targetCode: Yup.string().required('Mã mục tiêu là bắt buộc'),
        targetName: Yup.string().required('Tên mục tiêu là bắt buộc'),
    });

    const {
        formState: { errors },
        handleSubmit,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: { targetCode: '', targetName: '' },
    });

    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const detailData = useSelector((state) => state?.targetList?.detailData);

    const handleAddNewTarget = (values) => {
        if (disabled) return;
        const { targetCode, targetName } = values;
        const params = {
            login: userInfo.login,
            params: {
                objective_year_id: false, // case click thêm mới ngoài màn target/list thì là false
                data: {
                    year_objective_code: targetCode,
                    year_objective_name: targetName,
                    type_id: 2784, //đây là id của node
                    parent_type_id: 2786, //đây là id của node cha
                    objective_id: detailData?.id,
                },
            },
        };
        dispatch(addTargetTreeListAction(params));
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
                        labelMarginBottom={8}
                        titleSuggest='Nhập mã mục tiêu theo cấu trúc
                        MT.<Năm hiện tại>.Số thứ tự tăng dần
                        (VD: MT.25.001)'
                        require
                        isSuggest
                        error={_.get(errors, 'targetCode', '')}
                        disabled={disabled}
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
                        require
                        error={_.get(errors, 'targetName', '')}
                        disabled={disabled}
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
                    disabled={disabled}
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
