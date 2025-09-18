import React, { useEffect, useState } from 'react';

import { Box, Typography, Popover, Tooltip, Zoom } from '@material-ui/core';
import { colors } from '@constants/colors';
import { icons } from '@assets/index';
import useStyle from './styles';
import { acceptFileUpload, typeImage, iconTypeFile } from '@constants/defaultValue';

const PreviewFile = (props) => {
    const classes = useStyle();
    const { listData, removeItems, handleRemoveFile, listItem, customColor } = props;
    let check = listItem && listItem.length > 0 ? 'flex' : 'none';
    return (
        <Box style={{ paddingRight: 10, display: check, width: '100%', flexWrap: 'wrap' }}>
            {
                listItem && listItem.map((item, index) => {
                    const isImage = typeImage.findIndex(type => type == item?.type);
                    const arrayString = item?.name.toString().split('.');
                    const typeFile = arrayString[arrayString.length - 1];
                    const urlIcon = iconTypeFile[typeFile] ?? iconTypeFile['file']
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
                                            width: 20, height: 20,
                                        }} src={urlIcon} />
                                </div>
                                <div style={{ width: '100%', display: 'flex', gap: 8, flexDirection: 'column' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography
                                            noWrap
                                            style={{
                                                paddingLeft: 8,
                                                fontSize: 11, fontWeight: '400', color: colors?.darkGray
                                            }}>
                                            {item?.name}
                                        </Typography>
                                        {
                                            handleRemoveFile && (
                                                <img
                                                    id={item?.lastModified}
                                                    onClick={() => handleRemoveFile(item?.lastModified)}
                                                    style={{
                                                        width: 16, height: 16,
                                                        cursor: 'pointer'
                                                    }} src={icons?.close} />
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