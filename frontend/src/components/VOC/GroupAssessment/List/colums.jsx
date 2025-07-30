import { Box, Typography } from '@material-ui/core';
import React from 'react';

export const columns = [
    {
        id: 1,
        title: 'ma',
        key: 'code',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.code ? row?.code : ''}</Box>;
        },
    },
    {
        id: 2,
        title: 'ten_nhom',
        key: ' name',
        minWidth: 250,
        render: (row) => {
            return <Box>{row?.name ? row?.name : ''}</Box>;
        },
    },
    {
        id: 3,
        title: 'ky_danh_gia',
        key: 'period',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.period_id ? row?.period_id.name : ''}</Box>;
        },
    },
    {
        id: 4,
        title: 'loai_nhom',
        key: 'groupType',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.group_type ? row?.group_type.string : ''}</Box>;
        },
    },
    {
        id: 5,
        title: 'lop_danh_gia',
        key: 'category',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.category_id ? row?.category_id.name : ''}</Box>;
        },
    },
    {
        id: 6,
        title: 'trang_thai',
        key: 'status',
        minWidth: 250,
        render: (row) => {
            const styleStatus = (data) => {
                switch (data) {
                    case 'new':
                        return styleStatusNew;
                    case 'in_progress':
                        return styleStatusDoing;
                    default:
                        return styleStatusDone;
                }
            };
            const styleTextStatus = (data) => {
                switch (data) {
                    case 'new':
                        return styleTextNew;
                    case 'in_progress':
                        return styleTextDoing;
                    default:
                        return styleTextDone;
                }
            };
            const stylePointStatus = (data) => {
                switch (data) {
                    case 'new':
                        return stylePointNew;
                    case 'in_progress':
                        return stylePointDoing;
                    default:
                        return stylePointDone;
                }
            };
            return (
                <>
                    <Box style={styleStatus(row?.state?.value)}>
                        <Box style={stylePointStatus(row?.state?.value)}></Box>
                        <Typography style={styleTextStatus(row?.state?.value)}>
                            {row?.state ? row?.state?.string : ''}
                        </Typography>
                    </Box>
                </>
            );
        },
    },
];

const styleStatus = {
    width: '110px',
    height: '24px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};

const styleText = {
    fontSize: '12px',
    fontWeight: 500,
};

const stylePoint = {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    marginRight: '5px',
};

const styleStatusNew = {
    ...styleStatus,
    background: '#FCEBD9',
};

const styleTextNew = {
    ...styleText,
    color: '#F29D41',
};

const stylePointNew = {
    ...stylePoint,
    background: '#F29D41',
};

const styleStatusDoing = {
    ...styleStatus,
    background: '#E0EBFD',
};

const styleTextDoing = {
    color: '#1954C5',
    ...styleText,
};

const stylePointDoing = {
    ...stylePoint,
    background: '#1954C5',
};

const styleStatusDone = {
    ...styleStatus,
    background: '#D8E6DF',
};

const styleTextDone = {
    color: '#3A845D',
    ...styleText,
};

const stylePointDone = {
    ...stylePoint,
    background: '#3A845D',
};
