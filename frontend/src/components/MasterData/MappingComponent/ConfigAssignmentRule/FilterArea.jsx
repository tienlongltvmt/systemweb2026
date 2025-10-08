import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Grid } from '@material-ui/core';

import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import icons from '@assets/icon';

import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonIcon from '@commons/Button/ButtonIcon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Popover from '@newCommon/Popover';
import { RangeDatePicker } from "@commons/ReangeDatePicker";
import Button from '@newCommon/Button';

export default function FilterArea(props) {
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const { searchParams } = props;

    const groupInputRef = useRef(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [groupWidth, setGroupWidth] = useState(undefined);
    const open = Boolean(anchorEl);
    const id = open ? 'filter-advance' : undefined;
    const activeFiltersTotal = 1;

    const toggleFilterAdvance = () => {
        const el = groupInputRef.current;
        console.log('el', el);
        if (el) {
            setAnchorEl(el);
            const width = el.getBoundingClientRect().width;
            setGroupWidth(Math.max(300, Math.floor(width)));
        }
    };

    const handleClose = () => setAnchorEl(null);

    return (
        <>
            <Box className='mapping-filter'>
                <Box className='mapping-filter__input' ref={groupInputRef}>
                    <SelectFieldSearch
                        name='unit'
                        error=''
                        control={control}
                        label='Đơn vị'
                        placeholder='Tất cả'
                        value={searchParams.unit}
                        dataOption={[{ value: 1, label: 'Ban nhân sự' }]}
                        labelMarginBottom={12}
                    />

                    <SelectFieldSearch
                        name='cnnv'
                        error=''
                        control={control}
                        label='CNNV'
                        placeholder='Tất cả'
                        value={searchParams.cnnv}
                        dataOption={[{ value: 1, label: 'Nhân viên' }]}
                        labelMarginBottom={12}
                    />

                    <SelectFieldSearch
                        name='workType'
                        error=''
                        control={control}
                        label='Loại công việc'
                        placeholder='Tất cả'
                        value={searchParams.workType}
                        dataOption={[{ value: 1, label: 'Backup dữ liệu' }]}
                        labelMarginBottom={12}
                    />

                    <SelectFieldSearch
                        name='state'
                        error=''
                        control={control}
                        label='Trạng thái'
                        placeholder='Tất cả'
                        value={searchParams.state}
                        dataOption={[{ value: 1, label: 'Hiệu lực' }]}
                        labelMarginBottom={12}
                    />

                    <SelectFieldSearch
                        name='prefix'
                        error=''
                        control={control}
                        label='Chức danh'
                        placeholder='Tất cả'
                        value={searchParams.prefix}
                        dataOption={[{ value: 1, label: 'CEO' }]}
                        labelMarginBottom={12}
                    />
                </Box>

                <Box className='mapping-filter__button'>
                    <Box display='flex'>
                        <ButtonIcon
                            iconSvg={icons.iconFilterHl}
                            onClick={toggleFilterAdvance}
                            titleTooltip='Bộ lọc nâng cao'
                            buttonStyles={{
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                border: '1px solid #005FAF',
                            }}
                            iconStyles={{ width: 20, height: 20 }}
                            total={activeFiltersTotal}
                        />
                    </Box>

                    <Box flex={1}>
                        <ButtonContainer
                            // onClick={handleSubmit}
                            styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                            style={{
                                backgroundColor: '#669FCF',
                                borderRadius: '50px',
                                padding: '9.5px 24px',
                                height: 'auto',
                                width: '100%',
                            }}
                            title='Tìm kiếm'
                        />
                    </Box>
                </Box>
            </Box>

            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                minWidth={groupWidth ? groupWidth + 68 : 500}
                marginTop={6}
                paperPadding='28px 24px'
                appendStyle={groupWidth ? { width: `${groupWidth + 68}px` } : undefined}
            >
                <Box sx={{ width: '100%' }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={4} lg={3}>
                            <Controller
                                name='unit'
                                control={control}
                                render={({ field }) => (
                                    <SelectFieldSearch
                                        {...field}
                                        control={control}
                                        label='Đơn vị tính'
                                        placeholder='Tất cả'
                                        dataOption={[{ value: 1, label: 'Lần/ngày' }]}
                                        labelMarginBottom={12}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={4} lg={3}>
                            <Controller
                                name='propertyName'
                                control={control}
                                render={({ field }) => (
                                    <SelectFieldSearch
                                        {...field}
                                        control={control}
                                        label='Thuộc tính'
                                        placeholder='Tất cả'
                                        dataOption={[{ value: 1, label: 'ABC' }]}
                                        labelMarginBottom={12}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={4} lg={3}>
                            <Controller
                                name='propertyValue'
                                control={control}
                                render={({ field }) => (
                                    <SelectFieldSearch
                                        {...field}
                                        control={control}
                                        label='Giá trị thuộc tính'
                                        placeholder='Tất cả'
                                        dataOption={[{ value: 1, label: 'ERK' }]}
                                        labelMarginBottom={12}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={4} lg={3}>
                            <Controller
                                name='createUser'
                                control={control}
                                render={({ field }) => (
                                    <SelectFieldSearch
                                        {...field}
                                        control={control}
                                        label='Người tạo'
                                        placeholder='Tất cả'
                                        dataOption={[{ value: 1, label: 'SangNQ' }]}
                                        labelMarginBottom={12}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={4} lg={3}>
                            <Controller
                                name='createDate'
                                control={control}
                                render={({ field }) => (
                                    <RangeDatePicker
                                        {...field}
                                        value={field.value}
                                        onChange={(v) => field.onChange(v)}
                                        placeHolder='dd/mm/yyyy ~ dd/mm/yyyy'
                                        title='Ngày tạo'
                                        labelMarginBottom={12}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={4} lg={3}>
                            <Controller
                                name='codeTask'
                                control={control}
                                render={({ field }) => (
                                    <SelectFieldSearch
                                        {...field}
                                        control={control}
                                        label='Mã giao việc'
                                        placeholder='Tất cả'
                                        dataOption={[{ value: 1, label: 'HN.1023.2025' }]}
                                        labelMarginBottom={12}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={4} lg={3}>
                            <Controller
                                name='implementer'
                                control={control}
                                render={({ field }) => (
                                    <SelectFieldSearch
                                        {...field}
                                        control={control}
                                        label='Người thực hiện'
                                        placeholder='Tất cả'
                                        dataOption={[{ value: 1, label: 'NguyenVanA' }]}
                                        labelMarginBottom={12}
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>

                    <Box
                        display='flex'
                        alignItems='start'
                        justifyContent='center'
                        style={{ marginTop: '28px', gap: '16px' }}
                    >
                        <Button
                            size='small'
                            variant='outline'
                            width={105}
                            // onClick={handleReset}
                            disabled={activeFiltersTotal === 0}
                        >
                            <Typography style={{fontSize: 14, fontWeight: 500}}>Làm mới</Typography>
                        </Button>

                        <Button
                            size='small'
                            width={105}
                            backgroundColor='#669FCF'
                            onClick={handleClose}
                            disabled={activeFiltersTotal === 0}
                        >
                            <Typography style={{fontSize: 14, fontWeight: 500}}>Áp dụng</Typography>
                        </Button>
                    </Box>
                </Box>
            </Popover>
        </>
    );
}
