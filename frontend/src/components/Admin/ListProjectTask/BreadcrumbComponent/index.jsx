import iconNext from '@assets/icon/iconNext.svg';
import { Box, Typography } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';

const BreadcrumbComponent = (props) => {
    const classes = useStyles();
    return (
        <Box style={{ width: '100%',  backgroundColor: '#F5F5F5' }}>
            <Box style={{ padding: '7px 18px', display: 'flex' }}>
                <Typography
                    style={{ fontWeight:  '400', color: '#4A90E2', fontSize: 14   }}
                >Dự án số 2</Typography>
                <img style={{marginLeft: 17, marginRight: 17}} src={iconNext} />
                <Typography
                    style={{ fontWeight:  '400', color: '#4A90E2', fontSize: 14   }}
                >Triển khai dự án</Typography>
                {/* 
                <img style={{marginLeft: 17, marginRight: 17}} src={iconNext} />
                <Typography
                    style={{ fontWeight:  '400', color: '#4A90E2', fontSize: 14   }}
                >Triển khai dự án</Typography> 
                */}
                <img style={{marginLeft: 17, marginRight: 17}} src={iconNext} />
                <Typography
                    style={{ fontWeight:  '400', color: '#26200C', fontSize: 14   }}
                >Lập hồ sơ thầu cho dự án</Typography>
            </Box>
        </Box>
    );
};
export default BreadcrumbComponent;


