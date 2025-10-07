import React, { useState, forwardRef, useImperativeHandle } from 'react';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { Box, Typography, Collapse } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';

function AdditionalInformation(props, ref) {
    const [isExpanded, setIsExpanded] = useState(true);

    const {
        formState: { errors },
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {
            timeLimit: '',
            performanceRating: '',
        },
    });

    useImperativeHandle(ref, () => ({
        getValues: () => ({
            ...getValues(),
        }),
    }));

    return (
        <Box className='additional-information'>
            <Box className='wrapper-info'>
                <Box
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '17px',
                    }}
                >
                    <Typography
                        component={'h3'}
                        style={{
                            color: '#151515',
                            fontWeight: 600,
                            fontSize: '20px',
                        }}
                    >
                        Thông tin bổ sung
                    </Typography>

                    <Box
                        className='toggle-form'
                        style={{ cursor: 'pointer' }}
                        onClick={() => setIsExpanded(!isExpanded)}
                    >
                        <svg
                            width='30'
                            height='30'
                            viewBox='0 0 30 30'
                            fill='none'
                            xmlns='http://www.w3.org/2000/svg'
                            style={{
                                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.3s ease',
                            }}
                        >
                            <path
                                d='M22 12L15 18L8 12'
                                stroke='#151515'
                                stroke-width='1.5'
                                stroke-linecap='round'
                                stroke-linejoin='round'
                            />
                        </svg>
                    </Box>
                </Box>

                <Collapse in={isExpanded}>
                    <Box style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        <Box flex={1}>
                            <TextFieldDefault
                                control={control}
                                name='performanceRating'
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: '1px solid #E3E3E3',
                                    borderRadius: 8,
                                    padding: '1px 12px',
                                }}
                                error={''}
                                title='Định mức hiệu suất (Giờ)'
                                labelMarginBottom={12}
                                require
                                type='number'
                                placeholder='0'
                            />
                        </Box>
                        
                        <Box flex={1}>
                            <TextFieldDefault
                                control={control}
                                name='timeLimit'
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: '1px solid #E3E3E3',
                                    borderRadius: 8,
                                    padding: '1px 12px',
                                }}
                                error={''}
                                title='Định mức thời hạn (Giờ)'
                                labelMarginBottom={12}
                                require
                                type='number'
                                placeholder='0'
                            />
                        </Box>
                    </Box>
                </Collapse>
            </Box>
        </Box>
    );
}
export default forwardRef(AdditionalInformation);
