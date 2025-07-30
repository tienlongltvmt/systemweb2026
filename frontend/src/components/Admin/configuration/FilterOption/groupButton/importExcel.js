import importIcon from '@assets/icon/configuration/import.svg';
import { Box, Button } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';

const ImportExcel = ({ handleClickImport }) => {
    return <Box>
        <Button
            style={styles.buttonImport}
            onClick={handleClickImport}
            startIcon={<img src={importIcon} alt="import" />}
        >
            Import excel
        </Button>
    </Box>;
};

export default ImportExcel;