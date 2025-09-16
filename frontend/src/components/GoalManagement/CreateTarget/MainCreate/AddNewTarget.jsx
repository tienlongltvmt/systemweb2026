import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import InputSearchComponent from "@commons/InputSearchComponent";
import ButtonContainer from "@commons/Button/ButtonContainer";

export default function AddNewTarget(props) {
    const {handleAddNewTarget} = props;
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const [newTarget, setNewTarget] = useState('');
    return (
        <Box className='wrap-add'>
            <Box flex={1}>
                <InputSearchComponent
                    name='newTarget'
                    error=''
                    control={control}
                    title='Thêm mục tiêu'
                    placeholder='Thêm mục tiêu năm'
                    value={newTarget}
                    setValue={setNewTarget}
                    labelMarginBottom={8}
                    showSearchIcon={false}
                />
            </Box>

            <ButtonContainer
                onClick={() => handleAddNewTarget(newTarget)}
                styleTitle={{fontWeight: 500, fontSize: '14px', color: '#fff'}}
                style={{ backgroundColor: '#005FAF',  borderRadius: '50px', padding: '0', width: '86px', height: '40px', alignSelf: 'end'}}
                title='Thêm'
            />
        </Box>
    )
}