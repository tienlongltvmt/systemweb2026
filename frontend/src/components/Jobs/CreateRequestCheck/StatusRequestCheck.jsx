import React from 'react';
import { Box, Typography } from '@material-ui/core';

const StatusRequestCheck = (props) => {
    const { dataSubmit } = props;

    return (
        <Box style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Typography>Mã YC: {dataSubmit?.name}</Typography>
            <BoxStatus status={dataSubmit?.status}/>
        </Box>
    );
};

export default StatusRequestCheck;

export const BoxStatus = (props) => {
    const { status } = props;
    const backgroundColor = (key) => {
        switch (key) {
            case 'waiting_approve':
                return '#FCEBD9';
            case 'approved':
                return '#D8E6DF';
            case 'reject':
                return '#FFF4F2';
            default:
                return '#D8D8D8';
        }
    };
    const color = (key) => {
        switch (key) {
            case 'waiting_approve':
                return '#F29D41';
            case 'approved':
                return '#3A845D';
            case 'reject':
                return '#E12A00';
            default:
                return '#343434';
        }
    };

    return (
            <Box
                sx={{
                    padding: 4,
                    paddingLeft: 8,
                    paddingRight: 8,
                    borderRadius: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: backgroundColor(status?.code),
                    fontWeight: '500',
                    lineHeight:'20px',
                    fontSize: 14,
                    fontFamily: 'Roboto',
                    color: color(status?.code),
                    minWidth:84,
                    maxWidth:130,
                }}
            >
                {status?.name || ''}
            </Box>
    );
};
// ('draft', 'Draft'),
// ('waiting_approve', 'Waiting Approve'),
// ('approved', 'Approved'),
// ('reject', 'Reject')
