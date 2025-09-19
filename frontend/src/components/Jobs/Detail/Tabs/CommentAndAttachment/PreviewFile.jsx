import React from 'react';

import iconDocxFile from '@assets/icon/typeFilesDetail/docx.svg';
import iconExcelFile from '@assets/icon/typeFilesDetail/excel.svg';
import iconGIF from '@assets/icon/typeFilesDetail/gif.svg';
import iconPPFile from '@assets/icon/typeFilesDetail/powerpoint.svg';
import { icons } from '@assets/index';
import { colors } from '@constants/colors';
import { iconTypeFile, typeImage } from '@constants/defaultValue';
import { Box, IconButton, Typography } from '@material-ui/core';
import useStyle from './styles';
import { formatFileSize } from '@constants/shared';
import CloseIcon from '@material-ui/icons/Close';

const PreviewFile = (props) => {

    const handleShowTypeFile = (type) => {
        switch (type) {
            case 'xlsx' || 'xls':
                return iconExcelFile;
            case 'docx' || 'doc':
                return iconDocxFile;
            case 'pdf':
                return icons.pdfIcon;
            case 'pptx' || 'ppt':
                return iconPPFile;
            case 'gif':
                return iconGIF;
            default:
                return icons.imgIcon;
        }
    };

    const classes = useStyle();
    const { listData, removeItems, handleRemoveFile, listItem, customColor } = props;
    let check = listItem && listItem.length > 0 ? 'flex' : 'none';
    return (
        <Box style={{ paddingRight: 10, display: check, width: '100%', flexWrap: 'wrap', gap: 16 }}>
            {
                listItem && listItem.map((item, index) => {
                    const isImage = typeImage.findIndex(type => type == item?.type);
                    const arrayString = item?.name.toString().split('.');
                    const typeFile = arrayString[arrayString.length - 1];
                    if (isImage !== -1) {
                        return (
                            <Box
                                key={`image${index}`}
                                style={{
                                    display: 'flex', width: '100%',
                                    backgroundImage: `url(${item?.preview})`, backgroundSize: 'cover',
                                    borderRadius: 6,
                                    marginTop: 5, marginBottom: 5, marginLeft: 10,
                                }}>
                                <img
                                    id={item?.lastModified}
                                    onClick={() => handleRemoveFile(item?.lastModified)}
                                    style={{
                                        width: 16, height: 16, cursor: 'pointer'
                                    }} src={icons?.close} />
                            </Box>
                        );
                    } else {
                        return (
                            <Box
                                key={`file${index}`}
                                style={{
                                    display: 'flex',
                                    width: '100%',
                                    height: 45,
                                    borderRadius: 6, alignItems: 'center',
                                    gap: 12
                                }}>
                                <div className={classes.iconFile}>
                                    <img
                                        id={item?.lastModified}
                                        style={{
                                            width: 40, height: 40,
                                        }} src={handleShowTypeFile(typeFile)} />
                                </div>
                                <div style={{ width: '100%', display: 'flex', gap: 12, flexDirection: 'column' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <Typography
                                                noWrap
                                                style={{
                                                    paddingLeft: 8,
                                                    fontSize: 14, fontWeight: '500', color: '#1C2D44'
                                                }}>
                                                {item?.name}
                                            </Typography>
                                            <p>
                                                {formatFileSize(item?.size)}
                                            </p>
                                        </div>
                                        {
                                            handleRemoveFile && (
                                                <IconButton
                                                    id={item?.lastModified}
                                                    className={classes.closeButton}
                                                    onClick={() => handleRemoveFile(item?.lastModified)}
                                                >
                                                    <CloseIcon />
                                                </IconButton>
                                                // <img

                                                //     onClick={() => handleRemoveFile(item?.lastModified)}
                                                //     style={{
                                                //         width: 16, height: 16,
                                                //         cursor: 'pointer'
                                                //     }} src={icons?.close} />
                                            )
                                        }
                                    </div>
                                    <div className={classes.progress}></div>
                                </div>

                            </Box>
                        );
                    }
                }
                )}
        </Box>
    );
};

export default PreviewFile;