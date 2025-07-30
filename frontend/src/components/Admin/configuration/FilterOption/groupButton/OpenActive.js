import { Box, Button, Typography } from '@material-ui/core';
import React from 'react';
import activeIcon from '@assets/icon/configuration/calendar-tick.svg';
import { styles } from './styles';

const styleButtonActive = {
    background: '#27AE60',
    fontSize: '14px',
    lineHeight: '17px',
    fontFamily: 'Helvetica Neue',
    color: '#FFFFFF',
    width: '100%',
    height: 36,
    padding: 10,
    display: 'flex',
    justifyContent: 'center',
    alignsItem: 'center',
    border: 'none',
    outline: 'none',
    borderRadius: '4px',
    gap: '8px',
};
const OpenActiveButton = () => {
    return <Box>
        <Button style={styleButtonActive}
            startIcon={<img src={activeIcon} alt="create" />}
        >
            <Typography>Mở hiệu lực</Typography>
        </Button>
    </Box>;
};

export default OpenActiveButton;