import { Box, Typography } from '@material-ui/core';
import React from 'react';

const Status = (state) => {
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
            <Box style={styleStatus(state?.value)}>
                <Box style={stylePointStatus(state?.value)}></Box>
                <Typography style={styleTextStatus(state?.value)}>{state ? state?.string : ''}</Typography>
            </Box>
        </>
    );
};

export default Status;
const styleStatus = {
    width: '110px', 
    height: '24px',
    borderRadius: '16px', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center'
}

const styleText = {
    fontSize: '12px', 
    fontWeight: 500
}

const stylePoint = {
    width: '6px', 
    height: '6px', 
    borderRadius: '50%', 
    marginRight: '5px'
}

const styleStatusNew = {
    ...styleStatus,
    background: '#FCEBD9', 
    
}

const styleTextNew = {
    ...styleText,
    color: '#F29D41', 
}

const stylePointNew = {
    ...stylePoint,
    background: '#F29D41',
}

const styleStatusDoing = {
    ...styleStatus,
    background: '#E0EBFD', 
}

const styleTextDoing = {
    color: '#1954C5', 
    ...styleText,
}

const stylePointDoing = {
    ...stylePoint,
    background: '#1954C5',
}

const styleStatusDone = {
    ...styleStatus,
    background: '#D8E6DF', 
}

const styleTextDone = {
    color: '#3A845D', 
    ...styleText,
}

const stylePointDone = {
    ...stylePoint,
    background: '#3A845D',
}