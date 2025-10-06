import React from 'react';
import { Box, Typography, Button } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import debounce from 'lodash/debounce';
import InputSearchComponent from '@commons/InputSearchComponent';

const useStyles = makeStyles({
    btnAssigned: {
        color: '#005FAF',
        fontSize: 12,
        fontWeight: 500,
        padding: '4px 0',
        width: '100px',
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
        width: '100px',
        '&:hover': {
            opacity: 0.8,
        },
    },
});

export default function PersonnelList(props) {
    const { data, personnel, expandedCategories, handleAssignKPI, handleViewAssigned, dynamicListHeight, setSearchParams, type } = props;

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
                        parentName: kpi.name
                    });
                });
            }
        });
        return visibleChildren;
    };

    const visibleKPIChildren = getVisibleKPIChildren();
    const hasFewRows = visibleKPIChildren.length <= 3;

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
                        handleOnChange={debounce(onChangeTextSearch, 300)}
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

            <Box
                className='list-person'
                style={{
                    maxHeight: `${dynamicListHeight + 51}px`,
                    height: hasFewRows ? 'auto' : `${dynamicListHeight + 51}px`,
                    overflowY: hasFewRows ? 'visible' : 'auto',
                }}
            >
                {/* Header với tên nhân viên */}
                <Box
                    className='grid-person'
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${personnel.length}, minmax(140px, 1fr))`,
                    }}
                >
                    {personnel.map((p) => (
                        <Typography key={p.id} className='person-name' title={p.name}>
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
                            }}
                        >
                            {/* Dòng trống cho category (để đồng bộ với bên trái) */}
                            <Box
                                className='row-category'
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: `repeat(${personnel.length}, minmax(140px, 1fr))`,
                                }}
                            >
                                {personnel.map((p) => (
                                    <Box key={p.id} className='cell-empty'></Box>
                                ))}
                            </Box>

                            {/* Các dòng KPI children */}
                            {expandedCategories.includes(kpi.id) && kpi.children.map((child) => (
                                <Box
                                    key={child.id}
                                    className='row-kpi'
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: `repeat(${personnel.length}, minmax(140px, 1fr))`,
                                    }}
                                >
                                    {/* Các cell trạng thái cho từng nhân viên */}
                                    {personnel.map((p) => {
                                        const personStatus = child.persons?.find((cp) => cp.id === p.id)?.status || 0;
                                        const parentId = kpi.id; // <-- parentId chính là id của category hiện tại

                                        return (
                                            <Box
                                                key={p.id}
                                                className={`cell-status ${personStatus === 1 ? 'assigned' : 'assign'}`}
                                            >
                                                <Button
                                                    className={personStatus === 1 ? classes.btnAssigned : classes.btnAssign}
                                                    onClick={() => {
                                                        if (personStatus === 1) {
                                                            // truyền (personId, childId, parentId)
                                                            handleViewAssigned(p.id, child.id, parentId);
                                                        } else {
                                                            // truyền (personId, childId, parentId)
                                                            handleAssignKPI(p.id, child.id, parentId);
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
