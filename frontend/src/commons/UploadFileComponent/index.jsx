import { Box, Button, Typography } from '@material-ui/core';
import * as _ from 'lodash';
import * as React from 'react';
import { useState } from 'react';
import Dropzone from 'react-dropzone';
import useStyles from './styles';
import { fileToBase64 } from '@commons/utils';
import { acceptFileUpload } from '@constants/defaultValue';

export default function UploadFileComponent(props) {
    const classes = useStyles();
    const [uploadFiles, setUploadFiles] = useState([]);

    const convertFile = async file => {
        const b64_file = await fileToBase64(file);
        const it = {
            b64_file,
            file_name: file.name,
            file_size: file.size,
            file_type: file.type
        };
        return it;
    };
    const chooseFile = async files => {
        const promises = [];
        const fls = [...uploadFiles];
        files.forEach(async fileInfo => {
            const p = convertFile(fileInfo);
            promises.push(p);
        });
        const filePromises = await Promise.all(promises);
        fls.push(...filePromises);
        console.log(fls);
        setUploadFiles(fls);
    };

    const deleteFile = (e, file) => {
        e.preventDefault();
        const fls = uploadFiles.filter(val => val.file_name !== file.file_name);
        setUploadFiles([...fls]);
    };

    return (
        <Box>

            <Dropzone
                accept={acceptFileUpload}
                onDrop={acceptedFiles =>
                    chooseFile(acceptedFiles)
                }
            >
                {({ getRootProps, getInputProps }) => (
                    <section>
                        <div {...getRootProps()}>
                            <input {...getInputProps()} />
                            <Box display='flex'
                                alignItems='center'
                                component="span"
                                className={classes.viewChooseImage}>
                                
                                <Button style={{
                                    width: 122,
                                    height: 27,
                                    borderRadius: 6,
                                    backgroundColor: '#67C2F5',
                                    color: '#fff'
                                }}> Chọn tệp
                                </Button>
                                <span style={{marginLeft: 10}}>Kéo thả tệp vào đây</span>
                            </Box>
                        </div>
                    </section>
                )}
            </Dropzone>
            {
                uploadFiles && uploadFiles.length > 0 && <aside>
                    <h4>File Upload</h4>
                    <ul>
                        {
                            uploadFiles.map(file => {
                                return (
                                    <Box display='flex'>
                                        <li key={file.file_name}>{file.file_name}</li>
                                        <Typography className={classes.titleDelete}
                                            onClick={(e) => deleteFile(e, file)}>
                                            Xóa file
                                        </Typography>
                                    </Box>

                                );
                            }
                            )
                        }
                    </ul>
                </aside>
            }
        </Box>
    );
}
