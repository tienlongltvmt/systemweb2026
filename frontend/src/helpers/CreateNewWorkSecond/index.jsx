import React from 'react';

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
import UploadFileHelper from '../CommonDialog/UploadFileHepler';
import { useForm } from 'react-hook-form';
import ListTaskComponent from '../ListTask';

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
const NewWorkSecondComponent = (props) => {
    const classes = useStyles();
    const [value, setValue] = React.useState('hihi');
    const handleChange = (event) => {
        setValue(event.target.value);
    };
    const {values, errors, handleSubmit,control,
        register,reset, methods, // setValue,
    } = useForm(submit);

    function submit() {
        // handleSubmitFilter(values);
    }

    const [open, setOpen] = React.useState(false);
    const handleClickOpen = () => {
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
    };
    return (
        <PageComponent showAll>
            <form
                autoComplete="off"
                onSubmit={handleSubmit}
                role="presentation"
            >
                <Box>
                    <BoxHeader
                        eleType='link'
                        eleTitle='Tạo mới công việc'
                        eleLeft='Danh sách template'
                        noPaddingHorizontal
                    />
                </Box>
                <Box className={classes.boxFirst}>
                    <Grid item container className={classes.listBoxFirst}>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={'kaka'}
                                    dataOption={currencies}
                                    label='Nhóm chức năng'
                                    name='GroupFunction'
                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={value}
                                    dataOption={currencies}
                                    label='Chức năng nhiệm vụ'
                                    name='Theme'
                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <SelectFieldDefault
                            // handleChange={handleChange}
                                control={control}
                                defaultValue={value}
                                dataOption={currencies}
                                label='Loại công việc'
                                name='workType'
                            />
                        </Grid>
                    </Grid>
                </Box>
                <Box style={{ marginTop: 22 }}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        control={<Checkbox icon={<img src={borderCheckBox} alt='' />} checkedIcon={<img src={iconChecked} alt='' />} />}
                        label="Giao việc theo dự án"
                        checked
                    />
                </Box>
                <Box style={{marginTop: 30}}>
                    <Grid item container>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={value}
                                    dataOption={currencies}
                                    label='Đơn vị thực hiện'
                                    name='unit'
                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={value}
                                    dataOption={currencies}
                                    label='Người thực hiện'
                                    name='performer'
                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={value}
                                    dataOption={currencies}
                                    label='Phòng ban chủ trì'
                                    name='PresidingDepartment'
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
         
                <Box style={{marginTop: 30}}>
                    <Grid item container>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={value}
                                    dataOption={currencies}
                                    label='Đơn vị thực hiện'
                                    name='unit'
                                />
                            </Box>
                        </Grid>
                        <Grid md={8} xs={12}>
                            <Box className={classes.boxInput}>
                                <fieldset className={classes.fieldsetCustom}>
                                    <legend className={classes.titleLegend}>Nội dung công việc</legend>
                                    <Input disableUnderline={true} className={classes.contentInput} />
                                </fieldset>
                            </Box>
                        </Grid>
                
                    </Grid>
                </Box>
                <Box style={{marginTop: 30}}>
                    <Grid item container>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <Box className={classes.boxInput}>
                                    <fieldset className={classes.fieldsetCustom}>
                                        <legend className={classes.titleLegend}>Deadline yêu cầu</legend>
                                        <Input disableUnderline={true} className={classes.contentInput} />
                                    </fieldset>
                                </Box>
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={value}
                                    dataOption={currencies}
                                    label='Mức độ ưu tiên'
                                    name='PriorityLevel'
                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                // handleChange={handleChange}
                                    control={control}
                                    defaultValue={value}
                                    dataOption={currencies}
                                    label='Mức độ quan trọng'
                                    name='ImportantlyLevel'
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
                <Box style={{ marginTop: 22 }}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        control={<Checkbox icon={<img src={borderCheckBox} alt='' />} checkedIcon={<img src={iconChecked} alt='' />} />}
                        label="Vượt cấp"
                        checked
                    />
                </Box>
                <Box style={{marginTop: 30}}>
                    <Grid item container>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <Box className={classes.boxInput}>
                                    <fieldset className={classes.fieldsetCustom}>
                                        <legend className={classes.titleLegend}>Lý do ghi khẩn</legend>
                                        <Input disableUnderline={true} className={classes.contentInput} />
                                    </fieldset>
                                </Box>
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <Box className={classes.boxInput}>
                                    <fieldset className={classes.fieldsetCustom}>
                                        <legend className={classes.titleLegend}>Ghi chú</legend>
                                        <Input disableUnderline={true} className={classes.contentInput} />
                                    </fieldset>
                                </Box>
                            </Box>
                        </Grid>
                
                    </Grid>
                </Box>
                <UploadFileHelper/>
                <Box style={{ marginTop: 22 }}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        control={<Checkbox icon={<img src={borderCheckBox} alt='' />} checkedIcon={<img src={iconChecked} alt='' />} />}
                        label="Lưu lại thành bản mẫu"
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
            </form>
        </PageComponent>
    );
};

export default NewWorkSecondComponent;