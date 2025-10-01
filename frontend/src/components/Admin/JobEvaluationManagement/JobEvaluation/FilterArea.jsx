import React, { useState } from 'react';
import { Box } from '@material-ui/core';

import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

import InputSearchComponent from '@commons/InputSearchComponent';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import SelectFieldSearch from '@commons/SelectFieldSearch';

import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';

import icons from '@assets/icon';

import './index.scss';

export default function FilterArea(props) {
    const { handSearch } = props;

    const {
        formState: {},
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            contentSearch: '',
            typeOfReview: '',
            status: [],
            evaluationTime: [],
        },
    });

    const [isSearching, setIsSearching] = useState(false);

    const handleSearchClick  = () => {
        const formValues = getValues();

        let formattedEvaluation = [];
        if (Array.isArray(formValues.evaluationTime) && formValues.evaluationTime.length === 2) {
            const [start, end] = formValues.evaluationTime;
            if (start && end && start.format && end.format) {
                formattedEvaluation = [start.format('DD/MM/YYYY'), end.format('DD/MM/YYYY')];
            }
        }

        const filterData = {
            contentSearch: formValues.contentSearch,
            typeOfReview: formValues.typeOfReview,
            status: formValues.status,
            evaluationTime: formattedEvaluation,
        };

        handSearch(filterData);
    }

    return (
        <Box className='filter-area'>
            <Box className='group-input'>
                <Box flex={1}>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
                        control={control}
                        title='Từ khoá tìm kiếm'
                        placeholder='Từ khoá tìm kiếm'
                        dataOption={[]}
                        handleSearch={handSearch}
                        labelMarginBottom={12}
                    />
                </Box>

                <Box flex={1}>
                    <SelectFieldSearch
                        name='typeOfReview'
                        error=''
                        control={control}
                        label='Loại đánh giá'
                        placeholder='Tất cả'
                        dataOption={[{ value: '1', label: 'Tất cả' }]}
                        labelMarginBottom={12}
                    />
                </Box>

                <Box flex={1}>
                    <SelectFieldSearch
                        isMulti
                        name='status'
                        error=''
                        control={control}
                        label='Trạng thái'
                        placeholder='Tất cả'
                        dataOption={[
                            { value: '1', label: 'Chưa đánh giá' },]}
                        isSearching={isSearching}
                        labelMarginBottom={12}
                    />
                </Box>

                <Box flex={1}>
                    <RangeDatePicker
                        onChange={(value) => {
                            setValue('evaluationTime', value);
                        }}
                        placeHolder='dd/mm/yyyy - dd/mm/yyyy'
                        labelMarginBottom={12}
                        title='Thời gian đánh giá'
                        error={''}
                    />
                </Box>
            </Box>

            <Box className='group-actions'>
                <ButtonIcon
                    iconSvg={icons.iconFilterHl}
                    // onClick={handleClick}
                    titleTooltip='Bộ lọc nâng cao'
                    buttonStyles={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        border: '1px solid #005FAF',
                    }}
                    iconStyles={{ width: 20, height: 20 }}
                    // total={activeFiltersTotal}
                />

                <ButtonContainer
                    onClick={handleSearchClick}
                    styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                    style={{
                        backgroundColor: '#669FCF',
                        borderRadius: '50px',
                        padding: '9.5px 24px',
                        height: 'auto',
                        width: '109px',
                    }}
                    title='Tìm kiếm'
                />
            </Box>
        </Box>
    );
}
