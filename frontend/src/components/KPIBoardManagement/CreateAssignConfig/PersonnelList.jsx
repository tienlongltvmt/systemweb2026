import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Collapse } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import debounce from 'lodash/debounce';
import InputSearchComponent from '@commons/InputSearchComponent';
import { icons } from '@assets/index';

const useStyles = makeStyles({
    btnAssigned: {
        color: '#005FAF',
        fontSize: 12,
        fontWeight: 500,
        padding: '4px 0',
        width: '100%',
        '&:hover': {
            opacity: 0.8,
            background: 'transparent',
        },
    },

    btnAssign: {
        color: '#005FAF',
        fontSize: 12,
        fontWeight: 500,
        padding: '4px 0',
        borderRadius: 50,
        border: '1px solid #e3e3e3',
        background: '#F6FAFF',
        width: '100%',
        '&:hover': {
            opacity: 0.8,
        },
    },
});



export default function PersonnelList(props) {
    const { data, personnel, expandedCategories, handleAssignKPI, handleViewAssigned, dynamicListHeight, setSearchParams, type } = props;
    // console.log('data', data);

    const onChangeTextSearch = (val) => {
        setSearchParams(prev => ({
            ...prev,
            employeeName: val,
        }));
    };

    const classes = useStyles();

    const {
        formState: {},
        control,
    } = useForm({
        resolver: yupResolver(),
    });

    // Lấy tất cả KPI children từ các category đang mở rộng
    const getVisibleKPIChildren = () => {
        const visibleChildren = [];
        
        data.forEach(kpi => {
            if (expandedCategories.includes(kpi.id)) {
                kpi.children.forEach(child => {
                    visibleChildren.push({
                        ...child,
                        parentName: kpi.name // Thêm tên parent để debug
                    });
                });
            }
        });
        
        return visibleChildren;
    };

    const visibleKPIChildren = getVisibleKPIChildren();

    return (
        <Box className='zone-right'>
            <Box className='zone-right-top'>
                <Typography
                    className='zone-right-top-left'
                    style={{
                        color: '#677383',
                        fontSize: 12,
                    }}
                >
                    {type == 'department' ? 'Phòng ban' : 'Nhân sự'}
                </Typography>

                <Box className='zone-right-top-right'>
                    <InputSearchComponent
                        handleOnChange={debounce(onChangeTextSearch, 300)
}
                        name='contentSearch'
                        error=''
                        control={control}
                        placeholder={type == 'department' ? 'Tên hoặc mã phòng ban' : 'Tên hoặc mã nhân viên'}
                        isNoLabel
                        style={{
                            height: 34,
                            minHeight: 34,
                            padding: '2px 8px',
                        }}
                    />
                </Box>
            </Box>

            <Box className='list-person'
             style={{
                maxHeight: `${dynamicListHeight + 51}px`,
                height: `${dynamicListHeight + 51}px`,
                overflowY: 'auto',
            }}
            >
                {/* Header với tên nhân viên */}
                <Box className='grid-person'>
                    {personnel.map((p) => (
                        <Typography key={p.id} className='person-name'>
                            {p.name}
                        </Typography>
                    ))}
                </Box>

                {/* Body với các dòng KPI */}
                <Box className='grid-body'>
                    {data.map((kpi) => (
                        <Box 
                            key={kpi.id} 
                            className='kpi-category'
                            style={{
                                marginBottom: expandedCategories.includes(kpi.id) ? 0 : 16,
                                // transition: 'margin-bottom 300ms ease-in-out'
                            }}
                        >
                            {/* Dòng trống cho category (để đồng bộ với bên trái) */}
                            <Box className='row-category'>
                                {personnel.map((p) => (
                                    <Box key={p.id} className='cell-empty'></Box>
                                ))}
                            </Box>

                            {/* Các dòng KPI children */}
                            {expandedCategories.includes(kpi.id) && kpi.children.map((child) => (
                                <Box
                                    key={child.id}
                                    className='row-kpi'
                                >
                                    {/* Các cell trạng thái cho từng nhân viên */}
                                    {personnel.map((p) => {
                                        const personStatus = child.persons?.find((cp) => cp.id === p.id)?.status || 0;
                                        
                                        return (
                                            <Box
                                                key={p.id}
                                                className={`cell-status ${personStatus === 1 ? 'assigned' : 'assign'}`}
                                            >
                                                <Button
                                                    className={personStatus === 1 ? classes.btnAssigned : classes.btnAssign}
                                                    onClick={() => {
                                                        if (personStatus === 1) {
                                                            handleViewAssigned(p.id, child.id);
                                                        } else {
                                                            handleAssignKPI(p.id, child.id);
                                                        }
                                                    }}
                                                >
                                                    {personStatus === 1 ? 'Đã giao' : 'Giao KPI'}
                                                </Button>
                                            </Box>
                                        );
                                    })}
                                </Box>
                            ))}
                        </Box>
                    ))}
                </Box>
            </Box>
        </Box>
    );
}
