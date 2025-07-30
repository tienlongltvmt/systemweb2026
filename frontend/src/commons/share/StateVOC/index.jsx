import { Box, Typography } from '@material-ui/core';
import React from 'react';
const styleStatus = {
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
//
const styleStatusNew = {
    ...styleStatus,
    width: 100,
    background: '#DCDCDC',
};

const styleTextNew = {
    ...styleText,
    color: '#505050',
};

const stylePointNew = {
    ...stylePoint,
    background: '#505050',
};
//
const styleStatusDoing = {
    ...styleStatus,
    width: 110,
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
//
const styleStatusDone = {
    ...styleStatus,
    width: '88px',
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
//
const styleStatusSetting = {
    ...styleStatus,
    width: 100,
    background: '#FCEBD9',
};

const styleTextSetting = {
    color: '#794F20',
    ...styleText,
};

const stylePointSetting = {
    ...stylePoint,
    background: '#794F20',
};
//
const StateVOC = (props) => {
    const { state, text } = props;
    const styleStatus = (data) => {
        switch (data) {
            case 'new':
                return styleStatusNew;
            case 'in_progress':
                return styleStatusDoing;
            case 'setting':
                return styleStatusSetting;
            case 'closed':
                return styleStatusDone;
            case 'cancel':
                return styleStatusDone;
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
            case 'setting':
                return styleTextSetting;
            case 'closed':
                return styleTextDone;
            case 'cancel':
                return styleTextDone;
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
            case 'setting':
                return stylePointSetting;
            case 'closed':
                return stylePointDone;
            case 'cancel':
                return stylePointDone;
            default:
                return stylePointDone;
        }
    };
    return (
        <Box style={styleStatus(state)}>
            <Box style={stylePointStatus(state)}></Box>
            <Typography style={styleTextStatus(state)}>{text}</Typography>
        </Box>
    );
};

export default StateVOC;
