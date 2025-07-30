import React from 'react';
import { Box } from '@material-ui/core';
import icons from '@assets/icon';

const LoadingPageComponent = (props) => {
    const { width = 150, height = 150 } = props;
    return (
        <Box
            className='root-loading'
            style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems:'center',
                width: '100%',
                height: '100%',
            }}
        >
            <img src={icons.iconLoading} alt="icon" width={width} height={height} />
        </Box>
    );
};

export default LoadingPageComponent;
