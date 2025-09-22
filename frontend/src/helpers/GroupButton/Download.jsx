import { Box } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';
import downloadIcon from '@assets/icon/configuration/download2.svg';
import ButtonActions from '@helpers/ButtonAction';
import { useTranslation } from 'react-i18next';

const DownloadButton = (props) => {
    const { iconDowload, onClick, title, iconStyle } = props;
    const { t } = useTranslation();
    return (
        <Box>
            <ButtonActions
                onClick={onClick}
                style={styles.buttonDownload}
                icon={iconDowload ? iconDowload : downloadIcon}
                title={title ? t(title) : t('Tải tệp mẫu')}
                titleStyles={styles.titleDownload}
                iconStyle={iconStyle}
            />
        </Box>
    );
};

export default DownloadButton;
