import React, {useEffect, useState} from 'react';

import {Box, Typography, Popover, Tooltip, Zoom} from '@material-ui/core';
import {colors} from '@constants/colors';
import {icons} from '@assets/index';
import useStyle from './styles';
import {acceptFileUpload, typeImage, iconTypeFile} from '@constants/defaultValue';

const PreviewFile = (props) => {
    const classes = useStyle();
    const {listData, removeItems, handleRemoveFile, listItem, customColor} = props;
    let check = listItem && listItem.length > 0 ? 'flex' : 'none';
    return (
        <Box style={{paddingRight: 10, display: check, width: '100%', overflowX: 'auto'}}>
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
                                        display: 'flex', width: 70, height: 45,
                                        backgroundImage: `url(${item?.preview})`, backgroundSize: 'cover',
                                        borderRadius: 6,
                                        marginTop: 5, marginBottom: 5, marginLeft: 10,
                                        alignItems: 'flex-start',
                                        justifyContent: 'flex-end'
                                    }}>
                                    <img
                                        id={item?.lastModified}
                                        onClick={() => handleRemoveFile(item?.lastModified)}
                                        style={{
                                            width: 16, height: 16, cursor: 'pointer'
                                        }} src={icons?.close}/>
                                </Box>
                            );
                        } else {
                            return (

                                    <Box
                                        key={`file${index}`}
                                        style={{
                                            display: 'flex',
                                            width: 119, height: 45, backgroundColor: customColor ?? colors?.smokeWhite,
                                            borderRadius: 6, alignItems: 'center',
                                            paddingLeft: 10, paddingRight: 10,
                                            marginTop: 5, marginBottom: 5, marginLeft: 10,
                                        }}>
                                        <Tooltip title={typeFile}>
                                            <img
                                                id={item?.lastModified}
                                                style={{
                                                    width: 21, height: 21,
                                                }} src={urlIcon}/>
                                        </Tooltip>
                                        <Tooltip title={item?.name}>
                                        <Typography
                                            noWrap
                                            style={{
                                                paddingLeft: 8,
                                                fontSize: 11, fontWeight: '400', color: colors?.darkGray
                                            }}>
                                            {item?.name}
                                        </Typography>
                                        </Tooltip>

                                        {
                                            handleRemoveFile && (
                                                <img
                                                    id={item?.lastModified}
                                                    onClick={() => handleRemoveFile(item?.lastModified)}
                                                    style={{
                                                        position: 'relative',
                                                        top: 5, right: 0,
                                                        alignSelf: 'flex-start',
                                                        width: 16, height: 16,
                                                        cursor: 'pointer'
                                                    }} src={icons?.close}/>
                                            )
                                        }

                                    </Box>
                            );
                        }
                    }
                )}
        </Box>
    );
};

export default PreviewFile;