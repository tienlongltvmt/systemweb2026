import React from 'react';
import iconDate from '@assets/icon/iconDate.svg';
import iconPDFActive from '@assets/icon/iconPDFActive.svg';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAccount from '@assets/icon/iconAccount.svg';
import iconExcelActive from '@assets/icon/iconExcelActive.svg';
import iconWordActive from '@assets/icon/iconWordActive.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import iconUploadFileActive from '@assets/icon/iconUploadFileActive.svg';
import iconPlusActive from '@assets/icon/iconPlusActive.svg';
import folderIcon from '@assets/icon/iconFolder.svg';
import iconTick from '@assets/icon/iconTick.svg';
import iconAccountRight from '@assets/icon/iconAccountRight.svg';
import iconAccountLeft from '@assets/icon/iconAccountLeft.svg';
import iconClock from '@assets/icon/iconClock.svg';
import iconCheckedBlue from '@assets/icon/iconCheckedBlue.svg';
import iconCheckBlue from '@assets/icon/iconCheckBlue.svg';
import iconTickBlue from '@assets/icon/iconTickBlue.svg';
import iconEdit from '@assets/icon/iconEdit.svg';
import iconDelete from '@assets/icon/iconDelete.svg';
import useStyles from './styles';
import { Box, Divider, Grid, LinearProgress, TextField, Typography } from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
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
const ActionWorkReceiveComponent = (props) => {
    const classes = useStyles();
    const [value, setValue] = React.useState('hihi');
    const handleChange = (event) => {
        setValue(event.target.value);

    };
    const [valueTab, setValueTab] = React.useState(1);
    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
    };
    return (
        <PageComponent showAll>
            <Box style={{ boxShadow: '0px 0px 4px rgba(38, 32, 12, 0.15)',
                height: 230, borderRadius: 4, marginTop: 54 }}>
                <Box style={{ padding: '23px 16px 30px 12px' }}>
                    <Box >
                        <Box style={{
                            float: 'left', fontSize: 14, fontWeight: 500, textTransform: 'uppercase',
                            color: '#333333'
                        }}>
              Tệp tin đính kèm
                        </Box>
                        <Box className={classes.titleBoxRight}>
                            <Box className={classes.groupButtonTitleRight}>
                                <Box>
                                    <img src={iconUploadFileActive} alt='' />
                                </Box>
                                <Box style={{
                                    fontWeight: 400, fontSize: 12, marginLeft: 10,
                                    color: '#007FFF'
                                }}>
                  Thêm tệp
                                </Box>
                            </Box>

                        </Box>
                    </Box>
                    <Box style={{ marginTop: 44 }}>
                        <Grid item container>
                            <Grid md={6}>
                                <Box style={{ width: '100%', height: 32, display: 'flex' }}>
                                    <Box>
                                        <img src={iconPDFActive} alt='' />
                                    </Box>
                                    <Box className={classes.boxRight}>
                                        <Box className={classes.groupFlex}>
                                            <Box className={classes.titleFile}>
                        Đề xuất cơ cấu tổ chức, chức năng.pdf
                                            </Box>
                                            <Box>
                                                <img src={iconDownloadFile} alt='' />
                                            </Box>
                                        </Box>
                                        <Box style={{ marginTop: 4, display: 'flex' }}>
                                            <Grid item container>
                                                <Grid md={6}>
                                                    <Box className={classes.timeFile}>
                            20/12/2021 - 21:34
                                                    </Box>

                                                </Grid>
                                                <Grid md={6}>
                                                    <Box className={classes.groupFlex}>
                                                        <Box>
                                                            <img src={iconAccount} alt='' />
                                                        </Box>
                                                        <Box className={classes.nameAccount}>
                              Nguyễn Văn Tùng
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid md={6}>
                                <Box style={{ width: '100%', height: 32, display: 'flex' }}>
                                    <Box>
                                        <img src={iconWordActive} alt='' />
                                    </Box>
                                    <Box className={classes.boxRight}>
                                        <Box className={classes.groupFlex}>
                                            <Box className={classes.titleFile}>
                        Đề xuất cơ cấu tổ chức, chức năng.docx
                                            </Box>
                                            <Box>
                                                <img src={iconDownloadFile} alt='' />
                                            </Box>
                                        </Box>
                                        <Box style={{ marginTop: 4, display: 'flex' }}>
                                            <Grid item container>
                                                <Grid md={6}>
                                                    <Box className={classes.timeFile}>
                            12/03/2020 - 10:30
                                                    </Box>

                                                </Grid>
                                                <Grid md={6}>
                                                    <Box className={classes.groupFlex}>
                                                        <Box>
                                                            <img src={iconAccount} alt='' />
                                                        </Box>
                                                        <Box className={classes.nameAccount}>
                              Lê Văn Lương
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                    <Box style={{ marginTop: 24 }} >
                        <Grid item container>
                            <Grid md={6}>
                                <Box style={{ width: '100%', height: 32, display: 'flex' }}>
                                    <Box>
                                        <img src={iconExcelActive} alt='' />
                                    </Box>
                                    <Box className={classes.boxRight}>
                                        <Box className={classes.groupFlex}>
                                            <Box className={classes.titleFile}>
                        Đề xuất cơ cấu tổ chức, chức năng.xlsx
                                            </Box>
                                            <Box>
                                                <img src={iconDownloadFile} alt='' />
                                            </Box>
                                        </Box>
                                        <Box style={{ marginTop: 4, display: 'flex' }}>
                                            <Grid item container>
                                                <Grid md={6}>
                                                    <Box className={classes.timeFile}>
                            29/01/2020 - 16:34
                                                    </Box>

                                                </Grid>
                                                <Grid md={6}>
                                                    <Box className={classes.groupFlex}>
                                                        <Box>
                                                            <img src={iconAccount} alt='' />
                                                        </Box>
                                                        <Box className={classes.nameAccount}>
                              Đào Xuân Mai
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid md={6}>
                                <Box style={{ width: '100%', height: 32, display: 'flex' }}>
                                    <Box>
                                        <img src={iconExcelActive} alt='' />
                                    </Box>
                                    <Box className={classes.boxRight}>
                                        <Box className={classes.groupFlex}>
                                            <Box className={classes.titleFile}>
                        Đề xuất cơ cấu tổ chức, chức năng.xlsx
                                            </Box>
                                            <Box>
                                                <img src={iconDownloadFile} alt='' />
                                            </Box>
                                        </Box>
                                        <Box style={{ marginTop: 4, display: 'flex' }}>
                                            <Grid item container>
                                                <Grid md={6}>
                                                    <Box className={classes.timeFile}>
                            29/01/2020 - 16:34
                                                    </Box>

                                                </Grid>
                                                <Grid md={6}>
                                                    <Box className={classes.groupFlex}>
                                                        <Box>
                                                            <img src={iconAccount} alt='' />
                                                        </Box>
                                                        <Box className={classes.nameAccount}>
                              Đào Xuân Mai
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>


                </Box>
            </Box>
            {/* *** Tác vụ *** */}
            <Box style={{ marginTop: 20 }}>
                <Box style={{
                    float: 'left', fontSize: 14, fontWeight: 500, textTransform: 'uppercase',
                    color: '#333333'
                }}>
          Tác vụ
                </Box>
                <Box className={classes.titleBoxRight}>
                    <Box className={classes.groupButtonTitleRight}>
                        <Box>
                            <img src={iconPlusActive} alt='' />
                        </Box>
                        <Box style={{
                            fontWeight: 400, fontSize: 12, marginLeft: 10,
                            color: '#007FFF'
                        }}>
              Tạo tác vụ
                        </Box>
                    </Box>

                </Box>
            </Box>
            <Box style={{ marginTop: 60, width: '100%' }}>
                <Box className={classes.boxProcessSecond}>
                    <Box className={classes.boxLeft}>
                        <img src={folderIcon} alt="" className={classes.iconFolder} />
                    </Box>
                    <Box className={classes.boxRightAction}>
                        <Box className={classes.title}>
                            <Box className={classes.subTitle}>
                Lập hồ sơ thầu cho dự án A
                            </Box>
                            <Box className={classes.buttonGroup}>
                                <Box className={classes.contentButtonGroup}>
                                    <Box className={classes.titleButton}>
                    Tiếp nhận
                                    </Box>
                                    <Box>
                                        <img src={iconTick} alt="" className={classes.iconTick} />
                                    </Box>
                                </Box>
                            </Box>
                        </Box>


                        <Box className={classes.description}>
                            <Grid item container>
                                <Grid md={9}>
                                    <Box className={classes.descriptionLeft}>
                                        <Grid item container>
                                            <Grid md={10}>
                                                <Grid item container>
                                                    <Grid md={4}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountRight} alt=""
                                                                    style={{ height: '18px' }} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                Nguyễn Văn Tuấn
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountLeft} alt="" 
                                                                    style={{ height: '18px' }} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                Vũ Hương Giang
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconDate} alt="" style={{ height: '18px' }} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                20/12/2020
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                </Grid>
                                            </Grid>
                                            <Grid md={2}>
                                                <Box className={classes.itemDescription}>
                                                    <Box className={classes.iconLeft}>
                                                        <img src={iconClock} alt="" style={{ height: '18px' }} />
                                                    </Box>
                                                    <Box className={classes.titleLeft}>
                            20h
                                                    </Box>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Grid>
                                <Grid md={3}>
                                    <Box style={{ display: 'flex', marginTop: '10px' }}>
                                        <Box style={{ width: '80%' }}>
                                            <LinearProgress variant="determinate" value={68}
                                                className={classes.colorPrimary}
                                                classes={{
                                                    colorPrimary: classes.colorPrimary,
                                                    barColorPrimary: classes.barColorPrimary
                                                }}
                                            />
                                        </Box>
                                        <Box style={{ marginTop: '-7px', marginLeft: '5px' }}>
                      68 %
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                        <Box>

                        </Box>
                    </Box>
                </Box>


                <Box className={classes.boxProcessSecond}>
                    <Box className={classes.boxLeft}>
                        <img src={folderIcon} alt="" className={classes.iconFolder} />
                    </Box>
                    <Box className={classes.boxRightAction}>
                        <Box className={classes.title}>
                            <Box className={classes.subTitle}>
                Lập hồ sơ thầu cho dự án A
                            </Box>
                            <Box className={classes.buttonGroup}>
                                <Box className={classes.contentButtonGroup}>
                                    <Box className={classes.titleButton}>
                    Tiếp nhận
                                    </Box>
                                    <Box>
                                        <img src={iconTick} alt="" className={classes.iconTick} />
                                    </Box>
                                </Box>
                            </Box>
                        </Box>


                        <Box className={classes.description}>
                            <Grid item container>
                                <Grid md={9}>
                                    <Box className={classes.descriptionLeft}>
                                        <Grid item container>
                                            <Grid md={10}>
                                                <Grid item container>
                                                    <Grid md={4}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountRight} alt="" 
                                                                    style={{ height: '18px' }} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                Nguyễn Văn Tuấn
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountLeft} alt="" 
                                                                    style={{ height: '18px' }} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                Vũ Hương Giang
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconDate} alt="" style={{ height: '18px' }} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                20/12/2020
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                </Grid>
                                            </Grid>
                                            <Grid md={2}>
                                                <Box className={classes.itemDescription}>
                                                    <Box className={classes.iconLeft}>
                                                        <img src={iconClock} alt="" style={{ height: '18px' }} />
                                                    </Box>
                                                    <Box className={classes.titleLeft}>
                            20h
                                                    </Box>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Grid>
                                <Grid md={3}>
                                    <Box style={{ display: 'flex', marginTop: '10px' }}>
                                        <Box style={{ width: '80%' }}>
                                            <LinearProgress variant="determinate" value={68}
                                                className={classes.colorPrimary}
                                                classes={{
                                                    colorPrimary: classes.colorPrimary,
                                                    barColorPrimary: classes.barColorPrimary
                                                }}
                                            />
                                        </Box>
                                        <Box style={{ marginTop: '-7px', marginLeft: '5px' }}>
                      68 %
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                        <Box>

                        </Box>
                    </Box>
                </Box>
            </Box>
            {/* *** Yêu cầu *** */}
            <Box style={{ marginTop: 20 }}>
                <Box style={{
                    fontSize: 14, fontWeight: 500, textTransform: 'uppercase',
                    color: '#333333'
                }}>
          Yêu cầu
                </Box>
                <Box style={{ marginTop: 12 }}>
                    <Box>
                        <FormControlLabel
                            className={classes.checkedCustom}
                            control={<Checkbox icon={<img src={iconCheckBlue} alt='' />}
                                checkedIcon={<img src={iconCheckedBlue} alt='' />} />}
                            label="Tạo file báo cáo"
                            checked
                        />
                    </Box>

                </Box>
                <Box >
                    <Box>
                        <FormControlLabel
                            className={classes.checkedCustom}
                            control={<Checkbox icon={<img src={iconCheckBlue} alt='' />}
                                checkedIcon={<img src={iconCheckedBlue} alt='' />} />}
                            label="Gửi email cho đơn vị liên quan"
                            checked
                        />
                    </Box>

                </Box>
                <Box >
                    <Box>
                        <FormControlLabel
                            className={classes.checkedCustom}
                            control={<Checkbox icon={<img src={iconCheckBlue} alt='' />} 
                                checkedIcon={<img src={iconCheckedBlue} alt='' />} />}
                            label="Cập nhật tài liệu quá trình tài liệu thanh tra, kiểm tra"
                        />
                    </Box>

                </Box>
            </Box>
            {/* *** Kết quả *** */}

            <Box style={{ marginTop: 20 }}>
                <Box style={{
                    fontSize: 14, fontWeight: 500, textTransform: 'uppercase',
                    color: '#333333'
                }}>
          Kết quả
                </Box>
                <Box style={{ marginTop: 12, backgroundColor: '#F6F6F6', height: 80, width: '100%' }}>
                    <Box style={{ padding: '8px 16px 7px 12px' }}>
                        <Box>
                            <Box className={classes.groupFlex}>
                                <Box>
                                    <img src={iconTickBlue} alt='' />
                                </Box>
                                <Box style={{ marginLeft: 10, fontSize: 14, fontWeight: 400, color: '#333333' }}>
                Báo cáo/ thông báo thanh tra
                                </Box>
                                <Box style={{ marginLeft: 16, backgroundColor: '#F7E8E5', 
                                    borderRadius: 4 , height:20, width: 56}}>
                                    <Box style={{ padding: '5px 0px', textAlign: 'center' ,
                                        fontSize:8, fontWeight: 500, color:'#FF6650'}}>
                  Bắt buộc
                                    </Box>
                                </Box>
                            </Box>
                            <Box style={{float:'right', marginTop: -20}}>
                                <img src ={iconEdit} alt =''/>
                            </Box>
                        </Box>
                      
                        <Box style={{
                            marginTop: 5, display: 'flex',
                            marginLeft: 25
                        }}>
                            <Box>
                                <img src={iconAttachActive} alt='' />
                            </Box>
                            <Box style={{ marginLeft: 8, color: '#75A7FB', fontSize: 12, 
                                fontWeight: 400, textDecorationLine: 'underline' }}>
                filehosoCMS.pdf
                            </Box>
                        </Box>
                        <Box style={{ marginLeft: 25, marginTop: 8, color: '#333333', 
                            opacity: 0.5, fontSize: 14, fontWeight: 400 }}>
              Mô tả kết quả công việc
                        </Box>
                    </Box>

                </Box>

                <Box style={{ marginTop: 12, height: 80, width: '100%' }}>
                    <Box style={{ padding: '8px 16px 7px 12px' }}>
                        <Box>
                            <Box className={classes.groupFlex}>
                                <Box>
                                    <img src={iconTickBlue} alt='' />
                                </Box>
                                <Box style={{ marginLeft: 10, fontSize: 14, fontWeight: 400, color: '#333333' }}>
                Báo cáo/ thông báo thanh tra
                                </Box>
                                <Box style={{ marginLeft: 16, backgroundColor: '#F7E8E5', 
                                    borderRadius: 4 , height:20, width: 56}}>
                                    <Box style={{ padding: '5px 0px', textAlign: 'center' ,
                                        fontSize:8, fontWeight: 500, color:'#FF6650'}}>
                  Bắt buộc
                                    </Box>
                                </Box>
                            </Box>
                            <Box style={{float:'right', marginTop: -20}}>
                                <img src ={iconEdit} alt =''/>
                            </Box>
                        </Box>
                    
                        <Box style={{
                            marginTop: 5, display: 'flex',
                            marginLeft: 25
                        }}>
                            <Box>
                                <img src={iconAttachActive} alt='' />
                            </Box>
                            <Box style={{ marginLeft: 8, color: '#75A7FB', fontSize: 12, 
                                fontWeight: 400, textDecorationLine: 'underline' }}>
                filehosoCMS.pdf
                            </Box>
                        </Box>
                        <Box style={{ marginLeft: 25, marginTop: 8, color: '#333333', 
                            opacity: 0.5, fontSize: 14, fontWeight: 400 }}>
              Mô tả kết quả công việc
                        </Box>
                    </Box>

                </Box>


                <Box style={{ marginTop: 12, height: 80, width: '100%' }}>
                    <Box style={{ padding: '8px 16px 7px 12px' }}>
                        <Box>
                            <Box className={classes.groupFlex}>
                                <Box>
                                    <img src={iconDelete} alt='' />
                                </Box>
                                <Box style={{ marginLeft: 10, fontSize: 14, fontWeight: 400, color: '#333333' }}>
                Danh mục kết quả 3
                                </Box>
                              
                            </Box>
                            <Box style={{float:'right', marginTop: -20}}>
                                <img src ={iconEdit} alt =''/>
                            </Box>
                        </Box>
                    
                    </Box>

                </Box>

            </Box>
        </PageComponent>
    );
};

export default ActionWorkReceiveComponent;