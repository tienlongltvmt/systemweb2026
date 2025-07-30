import { Box, Button, Typography } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';
import downloadIcon from '@assets/icon/configuration/download.svg';

const API_END_POINT = process.env.URL_API.substring(0, process.env.URL_API.length - 3);
const FILE_DOWNLOAD = API_END_POINT + 'ai_masterdata_importer/static/import_template/chu-de-template.xlsx';


const DownloadButton = () => {
    return <Box>
        <Button style={styles.buttonDownload} startIcon={<img src={downloadIcon} alt="Download" />}>
            <a style={{ color: '#7791e0', width: 100, textDecoration: 'auto' }}
                href={FILE_DOWNLOAD}>Tải tệp mẫu</a>
        </Button>
    </Box>;
};

export default DownloadButton;