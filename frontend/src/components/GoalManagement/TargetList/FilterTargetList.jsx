import React, { useEffect, useState } from 'react';
import { Box, Grid, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { statusTarget } from '@constants/options'

import InputSearchComponent from "@commons/InputSearchComponent";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import ButtonContainer from "@commons/Button/ButtonContainer";

export default function FilterTargetList(props) {
    const { handSearch } = props;

    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const [contentSearch, setContentSearch] = useState('');
    const [unit, setUnit] = useState([]);
    const [location, setLocation] = useState([]);
    const [status, setStatus] = useState([]);

    // Hàm xử lý search với tất cả parameters
    const handleSearch = () => {
        const searchParams = {
            keyword: contentSearch,
            unit: unit,
            location: location,
            status: status
        };
        
        handSearch(searchParams);
    };

    return (
        <Box className='filter-arrea'>
            <Box className='wrap-elm'>
                <Box className='group-input'>
                    <Box>
                        <InputSearchComponent
                            name='contentSearch'
                            error=''
                            control={control}
                            title='Từ khoá tìm kiếm'
                            placeholder='Từ khoá tìm kiếm'
                            value={contentSearch}
                            setValue={setContentSearch}
                            dataOption={[]}
                            handleSearch={handleSearch}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box>
                        <SelectFieldSearch
                            name='unit'
                            error=''
                            control={control}
                            label='Đơn vị'
                            placeholder='Tất cả'
                            value={unit}
                            setValue={setUnit}
                            dataOption={[]}
                            labelMarginBottom={12}
                        />
                    </Box>
                    
                    <Box>
                        <SelectFieldSearch
                            name='location'
                            error=''
                            control={control}
                            label='Vị trí'
                            placeholder='Tất cả'
                            value={location}
                            setValue={setLocation}
                            dataOption={[]}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box>
                        <SelectFieldSearch
                            name='status'
                            error=''
                            control={control}
                            label='Trạng thái'
                            placeholder='Tất cả'
                            value={status}
                            setValue={setStatus}
                            dataOption={statusTarget}
                            labelMarginBottom={12}
                        />
                    </Box>
                </Box>

                <Box className='group-action'>
                    <ButtonContainer
                        onClick={handleSearch}
                        styleTitle={{fontWeight: 500, fontSize: '14px', color: '#fff'}}
                        style={{ backgroundColor: '#669FCF',  borderRadius: '50px', padding: '9.5px 0', height: 'auto', width: '100%' }}
                        title='Tìm kiếm'
                    />
                </Box>
            </Box>
        </Box>
    )
}