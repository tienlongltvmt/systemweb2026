import * as React from 'react';
import {useState} from 'react';
import Dropzone from 'react-dropzone';
import iconUpload from '@assets/icons/iconUpload.svg';
import iconLoading from '@assets/icons/iconLoading.svg';
import {Box, Grid,Button} from '@material-ui/core';
import * as _ from 'lodash';

export default function UploadComponent (props) {
    const { classes,
        onClickSave, openDialog,
        dialogTitle,handleFile,
        onCloseDialog,fileUpload,
        handleChooseActionSave,
        isResetData,status,
        statusAction,
        handleCloseActionSave,
        initialValues,
        maxFiles,isLoading,
        ...otherProps } = props;
    
    const [currentFile, setCurrentFile] = useState('');
    const chooseFile = (files) => {
        handleFile(files);
        setCurrentFile(files.map(file => <li key={file.path}>{file.path}</li>));
    };
    return (
        <Box>
            {
                isLoading ? (<Box 
                    display='flex'
                    flexDirection='column'
                    alignItems='center'
                >
                    <img
                        className={classes.imageShow}
                        src={iconLoading}
                        alt="icon"
                        width={160}
                        height={200}
                    />
                    <h4>Hệ thống đang upload dữ liệu,Vui lòng chờ trong giây lát</h4>
                </Box>) : (
                    <Dropzone 
                        onDrop={ acceptedFiles => 
                            chooseFile(acceptedFiles)
                        }
                       
                        multiple={false}
                    >
                        {({getRootProps, getInputProps}) => (
                            <section>
                                <div {...getRootProps()}>
                                    <input {...getInputProps()} />
                                    <Box display='flex'
                                        alignItems='center'
                                        flexDirection='column'
                                        component="span"
                                        marginBottom={5}
                                        className={classes.viewChooseImage}>
                                        
                                        <img
                                            className={classes.imageShow}
                                            src={iconUpload}
                                            alt="icon"
                                            width={92}
                                            height={64}
                                        />
                                        <span style={{ marginTop: 20,marginBottom: 7}}>Kéo thả tệp vào đây</span>
                                        <span style={{marginBottom: 20}}>hoặc</span>
                                        <Button style={{
                                            width: 122,
                                            height: 27,
                                            borderRadius: 6,
                                            backgroundColor: '#67C2F5',
                                            color: '#fff'
                                        }}> Chọn tệp
                                        </Button>
                                        {
                                            !_.isEmpty(currentFile) && (<aside>
                                                <h4>File Upload</h4>
                                                <ul>{currentFile}</ul>
                                            </aside>)
                                        }
                                    </Box>
                                </div>
                            </section>
                        )}
                    </Dropzone>
                )
            }
        </Box>
    );
}
