import React from 'react';
import { Box, Typography } from '@material-ui/core';
import icons from '@assets/icon';

const EmptyTableOverlay = ({ message = 'Không có dữ liệu' }) => {
    return (
        <Box
            sx={{
                position: 'absolute',
                top: 56,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'white',
                zIndex: 2,
            }}
        >
            <img src={icons.emptyData} alt="" style={{ width: 64, height: 64, marginBottom: 8 }}/>
            <Typography style={{ color: '#8694A5', fontSize: 14, fontWeight: 400 }}>{message}</Typography>
        </Box>
    );
};

export default EmptyTableOverlay;
