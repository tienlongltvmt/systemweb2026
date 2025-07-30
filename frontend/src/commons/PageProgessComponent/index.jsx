import { Typography } from '@material-ui/core';
import React from 'react';

const PageProgessComponent = () => {
    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100%',
            }}
        >
            <Typography style={{
                fontFamily: 'Roboto',
                fontWeight: 600,
                fontSize: 40,
                lineHeight: "47px",
            }}>Đang thực hiện...</Typography>
        </div>
    );
};
export default PageProgessComponent;
