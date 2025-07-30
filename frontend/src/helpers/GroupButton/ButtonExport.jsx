import exportExcelProject from '@assets/icon/exportExcelProject.svg';
import { Box } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';
import ButtonActions from '@helpers/ButtonAction';

const ExportExcel = (props) => {
    const { iconDowload, title, onClick, isProject } = props;
    return (
        <Box>
            <ButtonActions
                onClick={onClick}
                style={isProject ? styles.buttonExportExcelProject : styles.buttonExport}
                icon={isProject ? exportExcelProject : iconDowload}
                title={title ? title : 'Export excel'}
                titleStyles={styles.titleImport}
            />
        </Box>
    );
};

export default ExportExcel;
