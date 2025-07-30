import createIcon from '@assets/icon/configuration/add-circle.svg';
import { Box, Button, Typography } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';

const CreateButton = () => {
    return <Box>
        <Button style={styles.buttonAdd}
            startIcon={<img src={createIcon} alt="create" />}
        >
            <Typography>Tạo mới</Typography>
        </Button>
    </Box>;
};

export default CreateButton;