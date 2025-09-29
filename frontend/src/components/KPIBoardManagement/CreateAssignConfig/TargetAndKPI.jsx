import React, { useEffect, useState } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { icons } from '@assets/index';
import debounce from 'lodash/debounce';

import InputSearchComponent from '@commons/InputSearchComponent';

export const truncateText = (input, maxLength = 60, suffix = '…') => {
    const text = input == null ? '' : String(input);
    if (typeof maxLength !== 'number' || maxLength <= 0) return '';
    if (text.length <= maxLength) return text;
    const trimmed = text.slice(0, maxLength).replace(/\s+$/u, '');
    return trimmed + suffix;
};

export default function TargetAndKPI(props) {
    const { targetAndKPI, expandedCategories, toggleCategory, dynamicListHeight, setSearchParams } = props;
    const {
        formState: { },
        control,
        clearErrors,
        handleSubmit,
    } = useForm({
        resolver: yupResolver(),
    });


    const onChangeTextSearch = (val) => {
        setSearchParams(prev => ({
            ...prev,
            searchTextKpi: val,
        }));
    };


    return (
        <Box className='zone-left'>
            <Box className='zone-left-top'>
                <Typography className='zone-left-top-left' style={{
                    color: '#677383',
                    fontSize: 12,
                }}>Mục tiêu / KPI</Typography>
                <Box className='zone-left-top-right'>
                    <InputSearchComponent
                        handleOnChange={debounce(onChangeTextSearch, 300)}
                        name='contentSearch'
                        error=''
                        control={control}
                        placeholder='Từ khoá tìm kiếm'
                        isNoLabel
                        style={{
                            height: 34,
                            minHeight: 34,
                            padding: '2px 8px'
                        }}
                    />
                </Box>
            </Box>

            <Box
                className='list-target-kpi'
                style={{
                    maxHeight: `${dynamicListHeight}px`,
                    height: `${dynamicListHeight}px`,
                    overflowY: 'auto',
                }}
            >
                {targetAndKPI?.map((item) => (
                    <Box className='parent-item' key={item.id} style={{
                        marginBottom: expandedCategories.includes(item.id) ? 0 : 16,
                        // transition: 'margin-bottom 300ms ease-in-out'
                    }}>
                        <Typography
                            title={item.name}
                            className='title'
                            onClick={() => toggleCategory(item)}
                        >
                            {expandedCategories.includes(item.id) ? (
                                <img
                                    src={icons?.ArrowDownBlack}
                                    className='arrow-icon'
                                    alt='arrow down'
                                />
                            ) : (
                                <img
                                    src={icons?.altArrowRight}
                                    className='arrow-icon'
                                    alt='arrow right'
                                />
                            )}
                            {truncateText(item.name, 60)}
                        </Typography>

                        <Collapse in={expandedCategories.includes(item.id)} className='child-list' timeout={0}>
                            {item?.children?.map((child) => {
                                return (
                                    <Box
                                        key={child.id}
                                        className='child-item'
                                    >
                                        <Typography className='child-badges'>
                                            KPI
                                        </Typography>

                                        <Typography
                                            className='child-name'
                                            title={child.name}
                                        >
                                            {truncateText(child.name, 50)}
                                        </Typography>
                                    </Box>
                                );
                            })}
                        </Collapse>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}
