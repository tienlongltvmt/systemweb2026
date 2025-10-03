import React, {useCallback} from 'react';
import { useDropzone } from 'react-dropzone';

import iconLeader from '@assets/icon/iconLeader.svg';
import iconMember from '@assets/icon/iconMember.svg';
import iconDate from '@assets/icon/iconDate.svg';
import iconPM from '@assets/icon/iconPM.svg';
import iconCategory from '@assets/icon/iconCategory.svg';
import iconChart from '@assets/icon/iconChart.svg';
import iconComplete from '@assets/icon/iconComplete.svg';
import iconNoComplete from '@assets/icon/iconNoComplete.svg';
import iconDueDate from '@assets/icon/iconDueDate.svg';
import iconEmergency from '@assets/icon/iconEmergency.svg';
import iconWarning from '@assets/icon/iconWarning.svg';
import iconProgess from '@assets/icon/iconProgess.svg';
import arrowRightIcon from '@assets/icon/arrowRightIcon.svg';
import iconRight from '@assets/icon/iconRight.svg';
import iconClose from '@assets/icon/iconClose.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconPlus from '@assets/icon/iconPlus.svg';
import iconMinus from '@assets/icon/iconMinus.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import useStyles from './styles';
import { Box, Divider, Grid, LinearProgress, TextField, Typography } from '@material-ui/core';
import BoxHeader from '@helpers/BoxHeader';
import PageComponent from '@helpers/PageComponent';
import ProcessTextInside from '@helpers/ProcessTextInside';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Input from '@material-ui/core/Input';
import ButtonActions from '@helpers/ButtonAction';
import { acceptFileUpload} from '@constants/defaultValue';

const currencies = [
    {
        value: 'hihi',
        label: 'HIHI',
    },
    {
        value: 'hehe',
        label: 'HEHE',
    },
    {
        value: 'huhu',
        label: 'HUHU',
    },
    {
        value: 'kaka',
        label: 'KAKA',
    },
];
const FileComponent = (props) => {
    const classes = useStyles();
    const [value, setValue] = React.useState('hihi');
    const handleChange = (event) => {
        setValue(event.target.value);
    };
    const [listFile, setListFile] = React.useState([]);
    
    const {getRootProps, getInputProps} = useDropzone({
        maxFiles: 4,
        maxFilesize: 2, // MB
        accept: acceptFileUpload,
        multiple: true,
        onDrop: acceptedFiles => {
            setListFile(listFile.concat(acceptedFiles[0]));
            addId;
        }
    });
    const addId =() => {
        const newArr = listFile.map((item, i) => {
            const newItem = {id: i, ...item};
            return newItem; 
        });
        setListFile(newArr);
    };   
    const deleteFile =(data) => {
        addId;
        setListFile(listFile.filter((item) => item.lastModified !== data.lastModified));
    };
    return (
        <PageComponent showAll>
            <Box>
                <BoxHeader
                    eleType='link'
                    eleTitle='Tạo mới hồ sơ'
                    eleLeft='Danh sách template'
                    noPaddingHorizontal
                />
            </Box>
            <Box className={classes.boxFirst}>
                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Nhóm chức năng'
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Chức năng nhiệm vụ'
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Loại công việc'
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            <Box className={classes.boxSecond}>
                <Grid item container>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Tiêu đề'
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Mô tả công việc'
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            <Box style={{ marginTop: 29 }}>
                <Grid item container>
                    <Grid md={6} xs={12}
                        // {...getRootProps()}
                    >
                        <input type='file' id="raised-button-file" hidden {...getInputProps()}></input>
                        <label htmlFor="raised-button-file">
                            <Box className={classes.boxFile}>
                                <fieldset className={classes.fieldsetCustom}>
                                    <legend className={classes.titleLegend}>File đính kèm</legend>
                                    <Box className={classes.boxAttachment}>
                                        <Box className={classes.titleChooseFile}>
                                            Chọn file
                                        </Box>
                                    </Box>
                                </fieldset>
                            </Box>
                        </label>
                    </Grid>
                </Grid>

            </Box>
            <Box style={{ marginTop: 22, marginLeft: 27 }} >               
                {
                    listFile && listFile.length > 0 && (
                        listFile.map((file, index) => (
                            <Box className={classes.groupFile} key={index}>
                                <Box className={classes.nameFile}>
                                    {file.name}
                                </Box>
                                <Box onClick={() => deleteFile(file)}>
                                    <img src={iconClose} alt='' className={classes.iconClose} />
                                </Box>
                            </Box>
                        )
                            
                        )
                    )
                }
            </Box>


            <Box style={{ marginTop: 20 }}>
                <Grid item container >
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Mức độ ưu tiên'
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Múc độ bảo mật'
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                handleChange={handleChange}
                                value={value}
                                dataOption={currencies}
                                label='Mức độ quan trọng'
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>

            <Box style={{ marginTop: 30, display: 'flex' }}>
                <Box style={{ width: '47%', marginTop: 10 }}>
                    <Divider />
                </Box>
                <Box style={{ width: '81px', fontSize: '16px', fontWeight: 400, color: '#26200C', marginLeft: 10, marginRight: 10 }}>
          Thuộc tính
                </Box>
                <Box style={{ width: '47%', marginTop: 10 }}>
                    <Divider />
                </Box>
            </Box>
            <Box style={{ marginTop: 40 }}>
                <Grid item container >
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Giá trị'
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Phạm vi'
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>

            <Box style={{ marginTop: 24 }}>
                <Grid item container >
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Giá trị'
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Phạm vi'
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            <Box style={{ marginTop: 22 }}>
                <FormControlLabel
                    className={classes.checkedCustom}
                    control={<Checkbox icon={<img src={borderCheckBox} alt='' />} checkedIcon={<img src={iconChecked} alt='' />} />}
                    label="Bổ sung ngân sách"
                    checked
                />
            </Box>
            <Box style={{ marginTop: 30 }}>
                <Grid item container>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxInput}>
                            <fieldset className={classes.fieldsetCustom}>
                                <legend className={classes.titleLegend}>Nội dung trình ngân sách(50 ký tự, đồng bộ SAP)</legend>
                                <Input disableUnderline={true} className={classes.contentInput} />
                            </fieldset>
                        </Box>
                    </Grid>
                </Grid>
            </Box>

            <Box style={{ backgroundColor: '#F5F5F5', borderRadius: 5, height: 86, marginTop: 20 }}>
                <Box style={{ width: '100%', display: 'flex', paddingTop: 25 }}>
                    <Box style={{ width: '20%' }}>
                        <Box className={classes.boxPadding}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Đơn vị nhận ngân sách'
                            />
                        </Box>
                    </Box>
                    <Box style={{ width: '20%' }}>
                        <Box className={classes.boxPadding}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Nhóm phí'
                            />
                        </Box>
                    </Box>
                    <Box style={{ width: '20%' }}>
                        <Box className={classes.boxPadding}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Giá trị ngân sách'
                            />
                        </Box>
                    </Box>
                    <Box style={{ width: '20%' }}>
                        <Box className={classes.boxPadding}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Giá trị tạm ứng'
                            />
                        </Box>
                    </Box>
                    <Box style={{ width: '20%' }}>
                        <Box className={classes.boxPadding}>
                            <Box className={classes.boxInput}>
                                <fieldset className={classes.fieldsetCustomDisable}>
                                    <legend className={classes.titleLegend}>Giá trị còn lại</legend>
                                    <Input disableUnderline={true} className={classes.contentInput} disabled />
                                </fieldset>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Box >
                <Box className={classes.groupDelete}>
                    <Box className={classes.iconMinus}>
                        <img src={iconMinus} alt='' />
                    </Box>
                </Box>
            </Box>
            <Box style={{ marginTop: 60 }}>
                <Box style={{ backgroundColor: '#F5F5F5', borderRadius: 5, height: 86, marginTop: 20 }}>
                    <Box style={{ width: '100%', display: 'flex', paddingTop: 25 }}>
                        <Box style={{ width: '20%' }}>
                            <Box className={classes.boxPadding}>
                                <SelectFieldDefault
                                    value={value}
                                    dataOption={currencies}
                                    label='Đơn vị nhận ngân sách'
                                />
                            </Box>
                        </Box>
                        <Box style={{ width: '20%' }}>
                            <Box className={classes.boxPadding}>
                                <SelectFieldDefault
                                    value={value}
                                    dataOption={currencies}
                                    label='Nhóm phí'
                                />
                            </Box>
                        </Box>
                        <Box style={{ width: '20%' }}>
                            <Box className={classes.boxPadding}>
                                <SelectFieldDefault
                                    value={value}
                                    dataOption={currencies}
                                    label='Giá trị ngân sách'
                                />
                            </Box>
                        </Box>
                        <Box style={{ width: '20%' }}>
                            <Box className={classes.boxPadding}>
                                <SelectFieldDefault
                                    value={value}
                                    dataOption={currencies}
                                    label='Giá trị tạm ứng'
                                />
                            </Box>
                        </Box>
                        <Box style={{ width: '20%' }}>
                            <Box className={classes.boxPadding}>
                                <Box className={classes.boxInput}>
                                    <fieldset className={classes.fieldsetCustomDisable}>
                                        <legend className={classes.titleLegend}>Giá trị còn lại</legend>
                                        <Input disableUnderline={true} className={classes.contentInput} disabled />
                                    </fieldset>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Box >
                <Box className={classes.groupPlus}>
                    <Box className={classes.iconMinus}>
                        <img src={iconPlus} alt='' />
                    </Box>
                </Box>
                <Box className={classes.groupDelete}>
                    <Box className={classes.iconMinus}>
                        <img src={iconMinus} alt='' />
                    </Box>
                </Box>
            </Box>
            <Box style={{ marginTop: 72 }}>
                <Grid item container>
                    <Grid md={6} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                value={value}
                                dataOption={currencies}
                                label='Đơn vị chịu chi phí'
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12}>
                        <Box>


                            <Box className={classes.boxPadding}>
                                <Box className={classes.boxInput}>
                                    <fieldset className={classes.fieldsetCustomDisable}>
                                        <legend className={classes.titleLegend}>Tổng giá ngân sách</legend>
                                        <Input disableUnderline={true} className={classes.contentInput} disabled />
                                    </fieldset>
                                </Box>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </Box>

            <Box style={{ marginTop: 22 }}>
                <FormControlLabel
                    className={classes.checkedCustom}
                    control={<Checkbox icon={<img src={borderCheckBox} alt='' />} checkedIcon={<img src={iconChecked} alt='' />} />}
                    label="Lưu lại làm biểu mẫu"
                    checked
                />
            </Box>
            <Box style={{ marginTop: 32, textAlign: 'center' , height: 40, display:'flex', justifyContent:'center'}}>
                <Box className={classes.buttonLeft}>
                    <Box className={classes.titleButton}>
            Danh sách tác vụ
                    </Box>
                </Box>
                <Box className={classes.buttonRight}>
                    <Box className={classes.titleButton}>
            Tạo mới
                    </Box>
                </Box>
            </Box>

        </PageComponent>
    );
};

export default FileComponent;