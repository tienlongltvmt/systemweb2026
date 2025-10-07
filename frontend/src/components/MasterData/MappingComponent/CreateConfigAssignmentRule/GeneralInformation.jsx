import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Box, Button, Grid, Typography, Collapse } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import SelectFieldSearch from '@commons/SelectFieldSearch';
import { TextFieldDefault } from '@helpers/index';

function GeneralInformation(props, ref) {
    const {
        formState: { errors },
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {
            unit: '',
            functionTask: '',
            workType: '',
            position: '',
            level: '',
            unitOfCalculation: '',
            codeTask: '',
        },
    });

    const [isExpanded, setIsExpanded] = useState(true);
    const [selectedPriority, setSelectedPriority] = useState('');
    const [propertyRows, setPropertyRows] = useState([0]);
    const nextRowIdRef = useRef(1);

    const handleAddProperty = () => {
        const newId = nextRowIdRef.current;
        nextRowIdRef.current += 1;
        setPropertyRows((prev) => [...prev, newId]);
    };

    const handleRemoveProperty = (id) => {
        setPropertyRows((prev) => prev.filter((rowId) => rowId !== id));
    };

    useImperativeHandle(ref, () => ({
        getValues: () => ({
            ...getValues(),
            selectedPriority
        }),
    }));

    return (
        <Box className='general-information'>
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
                        Thông tin chung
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
                    <Grid container spacing={3}>
                        {/* Hàng 1 */}
                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name='unit'
                                error={''}
                                control={control}
                                label='Đơn vị'
                                placeholder='Chọn đơn vị'
                                dataOption={[{ value: 1, label: 'Ban nhân sự' }]}
                                labelMarginBottom={12}
                                require
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name='functionTask'
                                error={''}
                                control={control}
                                label='Chức năng/nhiệm vụ'
                                placeholder='Chọn chức năng nhiệm vụ'
                                dataOption={[{ value: 1, label: 'Hạ tầng QNTT' }]}
                                labelMarginBottom={12}
                                require
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name='workType'
                                error={''}
                                control={control}
                                label='Loại công việc'
                                placeholder='Chọn loại công việc'
                                dataOption={[{ value: 1, label: 'Backup dữ liệu' }]}
                                labelMarginBottom={12}
                                require
                            />
                        </Grid>

                        {/* Hàng 2 */}
                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name='position'
                                error={''}
                                control={control}
                                label='Vị trí'
                                placeholder='Chọn vị trí'
                                dataOption={[{ value: 1, label: 'Chuyên viên phân tích' }]}
                                labelMarginBottom={12}
                                require
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name='level'
                                error={''}
                                control={control}
                                label='Cấp bậc chức danh'
                                placeholder='Chọn chức danh'
                                dataOption={[{ value: 1, label: 'Nhân viên' }]}
                                labelMarginBottom={12}
                                require
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name='unitOfCalculation'
                                error={''}
                                control={control}
                                label='Đơn vị tính'
                                placeholder='Chọn đơn vị tính'
                                dataOption={[{ value: 1, label: 'Lần/ngày' }]}
                                labelMarginBottom={12}
                                require
                            />
                        </Grid>

                        {/* Hàng 3 */}
                        <Grid item xs={12} md={4}>
                            <TextFieldDefault
                                title='Mã giao việc'
                                control={control}
                                name='codeTask'
                                labelMarginBottom={12}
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
                                placeholder='Nhập mã'
                                require
                            />
                        </Grid>
                    </Grid>
                </Collapse>
            </Box>

            <Box className='wrapper-info'>
                <Typography
                    component={'h3'}
                    style={{
                        color: '#151515',
                        fontWeight: 600,
                        fontSize: '20px',
                        marginBottom: 17,
                    }}
                >
                    Thuộc tính
                </Typography>

                <Box className='wrapper-col'>
                    <Grid container spacing={3} style={{ marginBottom: 12 }}>
                        <Grid item xs={12} md={4}>
                            <Typography
                                component={'h4'}
                                style={{
                                    color: '#151515',
                                    fontWeight: 600,
                                    display: 'flex',
                                    gap: '4px',
                                    marginBottom: 12,
                                }}
                            >
                                Tên thuộc tính
                                <Typography component={'span'} style={{ color: '#EE0000' }}>
                                    *
                                </Typography>
                            </Typography>

                            <SelectFieldSearch
                                name='priorityLevel'
                                error={''}
                                control={control}
                                placeholder='Mức độ ưu tiên'
                                dataOption={[{ value: 1, label: 'Quan trọng' }]}
                            />
                        </Grid>

                        <Grid item xs={12} md={8}>
                            <Typography
                                component={'h4'}
                                style={{
                                    color: '#151515',
                                    fontWeight: 500,
                                    display: 'flex',
                                    gap: '4px',
                                    marginBottom: 12,
                                }}
                            >
                                Giá trị
                                <Typography component={'span'} style={{ color: '#EE0000' }}>
                                    *
                                </Typography>
                            </Typography>

                            <Box
                                className='wrap-level'
                                style={{
                                    display: 'flex',
                                    gap: 12,
                                    marginBottom: 12,
                                }}
                            >
                                <Button
                                    className={`btn-level ${selectedPriority === 'very_high' ? 'active' : ''}`}
                                    onClick={() => setSelectedPriority('very_high')}
                                >
                                    <svg
                                        width='14'
                                        height='12'
                                        viewBox='0 0 14 12'
                                        fill='none'
                                        xmlns='http://www.w3.org/2000/svg'
                                        style={{ display: selectedPriority === 'very_high' ? 'inline' : 'none' }}
                                    >
                                        <path
                                            d='M1.33008 6.9L4.47294 10.5L12.3301 1.5'
                                            stroke='#005FAF'
                                            stroke-width='1.5'
                                            stroke-linecap='round'
                                            stroke-linejoin='round'
                                        />
                                    </svg>
                                    Rất cao
                                </Button>

                                <Button
                                    className={`btn-level ${selectedPriority === 'high' ? 'active' : ''}`}
                                    onClick={() => setSelectedPriority('high')}
                                >
                                    <svg
                                        width='14'
                                        height='12'
                                        viewBox='0 0 14 12'
                                        fill='none'
                                        xmlns='http://www.w3.org/2000/svg'
                                        style={{ display: selectedPriority === 'high' ? 'inline' : 'none' }}
                                    >
                                        <path
                                            d='M1.33008 6.9L4.47294 10.5L12.3301 1.5'
                                            stroke='#005FAF'
                                            stroke-width='1.5'
                                            stroke-linecap='round'
                                            stroke-linejoin='round'
                                        />
                                    </svg>
                                    cao
                                </Button>

                                <Button
                                    className={`btn-level ${selectedPriority === 'normal' ? 'active' : ''}`}
                                    onClick={() => setSelectedPriority('normal')}
                                >
                                    <svg
                                        width='14'
                                        height='12'
                                        viewBox='0 0 14 12'
                                        fill='none'
                                        xmlns='http://www.w3.org/2000/svg'
                                        style={{ display: selectedPriority === 'normal' ? 'inline' : 'none' }}
                                    >
                                        <path
                                            d='M1.33008 6.9L4.47294 10.5L12.3301 1.5'
                                            stroke='#005FAF'
                                            stroke-width='1.5'
                                            stroke-linecap='round'
                                            stroke-linejoin='round'
                                        />
                                    </svg>
                                    Thường
                                </Button>

                                <Button
                                    className={`btn-level ${selectedPriority === 'low' ? 'active' : ''}`}
                                    onClick={() => setSelectedPriority('low')}
                                >
                                    <svg
                                        width='14'
                                        height='12'
                                        viewBox='0 0 14 12'
                                        fill='none'
                                        xmlns='http://www.w3.org/2000/svg'
                                        style={{ display: selectedPriority === 'low' ? 'inline' : 'none' }}
                                    >
                                        <path
                                            d='M1.33008 6.9L4.47294 10.5L12.3301 1.5'
                                            stroke='#005FAF'
                                            stroke-width='1.5'
                                            stroke-linecap='round'
                                            stroke-linejoin='round'
                                        />
                                    </svg>
                                    Thấp
                                </Button>
                            </Box>

                            {selectedPriority === 'very_high' && (
                                <TextFieldDefault
                                    control={control}
                                    name='reason'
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
                                    placeholder='Nhập lý do'
                                    isNoLabel
                                />
                            )}
                        </Grid>
                    </Grid>

                    {propertyRows.map((rowId, idx) => (
                        <Grid key={rowId} container spacing={3} style={{ marginBottom: 18 }} className={`row-property ${rowId}`}>
                            <Grid item xs={12} md={4}>
                                <SelectFieldSearch
                                    name={`propertyName_${rowId}`}
                                    error={''}
                                    control={control}
                                    placeholder='Chọn thuộc tính'
                                    dataOption={[{ value: 1, label: 'ABC' }]}
                                />
                            </Grid>

                            <Grid item xs={12} md={8}>
                                <Box
                                    style={{
                                        display: 'flex',
                                        gap: 24,
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <SelectFieldSearch
                                        name={`propertyValue_${rowId}`}
                                        error={''}
                                        control={control}
                                        isMulti
                                        placeholder='Chọn một hoặc nhiều giá trị'
                                        dataOption={[
                                            {
                                                value: 1,
                                                label: 'Thuộc tính 1'
                                            },
                                            {
                                                value: 2,
                                                label: 'Thuộc tính 2'
                                            }
                                        ]}
                                    />

                                    {idx > 0 && (
                                        <Button className='btn-del-property' onClick={() => handleRemoveProperty(rowId)}>
                                            <svg
                                                width='24'
                                                height='24'
                                                viewBox='0 0 24 24'
                                                fill='none'
                                                xmlns='http://www.w3.org/2000/svg'
                                            >
                                                <path
                                                    d='M18.8 7.19995H5.19995'
                                                    stroke='#005FAF'
                                                    stroke-width='1.5'
                                                    stroke-linecap='round'
                                                />
                                                <path
                                                    d='M17.4668 9.19995L17.0988 14.7192C16.9572 16.8432 16.8864 17.9051 16.1944 18.5525C15.5024 19.2 14.4381 19.2 12.3095 19.2H11.6908C9.56213 19.2 8.49781 19.2 7.8058 18.5525C7.11379 17.9051 7.043 16.8432 6.9014 14.7192L6.53345 9.19995'
                                                    stroke='#005FAF'
                                                    stroke-width='1.5'
                                                    stroke-linecap='round'
                                                />
                                                <path
                                                    d='M10 11.2L10.4 15.2'
                                                    stroke='#005FAF'
                                                    stroke-width='1.5'
                                                    stroke-linecap='round'
                                                />
                                                <path
                                                    d='M14.0001 11.2L13.6001 15.2'
                                                    stroke='#005FAF'
                                                    stroke-width='1.5'
                                                    stroke-linecap='round'
                                                />
                                                <path
                                                    d='M7.6001 7.20005C7.6448 7.20005 7.66715 7.20005 7.68742 7.19954C8.34617 7.18284 8.92732 6.76398 9.15147 6.1443C9.15837 6.12524 9.16543 6.10404 9.17957 6.06163L9.25724 5.82862C9.32354 5.62971 9.3567 5.53025 9.40067 5.44581C9.57611 5.10891 9.90069 4.87496 10.2758 4.81506C10.3698 4.80005 10.4746 4.80005 10.6843 4.80005H13.3159C13.5256 4.80005 13.6304 4.80005 13.7244 4.81506C14.0995 4.87496 14.4241 5.10891 14.5995 5.44581C14.6435 5.53025 14.6767 5.62971 14.743 5.82862L14.8206 6.06163C14.8347 6.10398 14.8418 6.12526 14.8487 6.1443C15.0729 6.76398 15.654 7.18284 16.3128 7.19954C16.333 7.20005 16.3554 7.20005 16.4001 7.20005'
                                                    stroke='#005FAF'
                                                    stroke-width='1.5'
                                                />
                                            </svg>
                                        </Button>
                                    )}
                                </Box>
                            </Grid>
                        </Grid>
                    ))}

                    <Button className='button-add' onClick={handleAddProperty}>
                        <svg
                            width='24'
                            height='24'
                            viewBox='0 0 24 24'
                            fill='none'
                            xmlns='http://www.w3.org/2000/svg'
                        >
                            <path
                                d='M18.4001 12.0001L12.0001 12.0002M12.0001 12.0002H5.6001M12.0001 12.0002L12.0001 5.6001M12.0001 12.0002V18.4001'
                                stroke='#005FAF'
                                stroke-width='1.5'
                                stroke-linecap='round'
                            />
                        </svg>
                        Thêm
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}
export default forwardRef(GeneralInformation);
