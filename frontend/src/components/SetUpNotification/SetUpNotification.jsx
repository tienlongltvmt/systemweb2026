import PageComponent from "@commons/PageComponent";
import useStyles from "./styles";
import { Box, List, ListItem, Typography } from "@material-ui/core";
import React, { useEffect, useState } from "react";
import icons from "@assets/icon";
import CustomSwitch from "@commons/Switch";
import ButtonOutLine from "@commons/Button/ButtomOutline";
import { getUserInfoAruze } from "@commons/storage";
import { commonApi } from "@services/apis/common";
import { toastFail, toastSuccess } from "@commons/utils";
import { LoadingHelper } from "@helpers/";
import { keyIcon } from "@components/Header/contants";

const SetUpNotification = props => {
    const classes = useStyles();
    const [listAppNoti, setListAppNoti] = useState([]);
    const [loading, setLoading] = useState(false);
    const userInfo = getUserInfoAruze();
    const heightTable = 'calc(100vh - 250px)';

    const handleCheckNoti = (data) => {
        listAppNoti.map(val => {
            if(val?.id === data?.id) {
                val.value = val?.value === 'True' ? 'False' : 'True'
            }
        });
        setListAppNoti([...listAppNoti])
    }

    useEffect(() => {
        setLoading(true);
        const param = {
            data:{
                login: userInfo?.login,
                params: {} 
            },    
            key:"systemz.user.settings",
            method:"get_settings",
        }
        commonApi(param).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA, MESSAGE } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                setListAppNoti(DATA?.records);
            }else{
                toastFail(MESSAGE ? MESSAGE : 'Lấy danh sách thất bại');
            }
        }).finally(()=>{
            setLoading(false);
        })
    }, [])

    const saveAppNoti = () => {
        const param = {
            data:{
                login: userInfo?.login,
                params: {
                    data: listAppNoti.map(val => ({
                        id: val?.id,
                        value: val?.value
                    })),
                }
            },    
            key:"systemz.user.settings",
            method:"save_settings",
        }
        commonApi(param).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA, MESSAGE  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess('Cài đặt thông báo thành công');
                history.back();
            }else{
                toastFail(MESSAGE ? MESSAGE : 'Lưu thất bại')
            }
        }).finally(()=>{
            setLoading(false)
        })
    }

    return (
    <PageComponent>
        <Box>
            <Typography className={classes.textNotification}>Cài đặt Thông báo</Typography>
            <Typography className={classes.textApp}>Các ứng dụng được phép gửi thông báo</Typography>
            <Box bgcolor='#FFFFFF' borderRadius='10px' py={1} px={2} mb={2} mt={2} height={heightTable} style={{ overflow: 'auto' }}>
                <List className={classes.root}>
                    {
                        listAppNoti && listAppNoti?.length > 0 && listAppNoti.map((val, index) => {
                            const nameIcon = keyIcon[val?.application?.code];
                            return (
                                <ListItem dense key={index} role={undefined} className={classes.listItem }>
                                    <Box style={{display:'flex', justifyContent:'space-between',marginTop:15, marginBottom:15, width: '100%', alignItems: 'center'}}>
                                        <Box display='flex' alignItems='center'>
                                            <div className={classes.divIcon}>
                                               <img src={icons[nameIcon]}/>
                                            </div>
                                            <Typography style={{ marginLeft: 10 }}>{val?.name}</Typography>
                                        </Box>
                                        <CustomSwitch checked={listAppNoti.filter(val => val?.value === 'True').includes(val)} setChecked={() => handleCheckNoti(val)}></CustomSwitch>
                                    </Box>  
                                </ListItem>
                            )
                        })
                    }
                </List>
                <LoadingHelper openDialog={loading} onCloseDialog={()=>setLoading(false)}/>
            </Box>
            <Box display={'flex'} justifyContent='flex-end'>
                <ButtonOutLine className={classes.btnCancel}
                               style={{ border: "1px solid #005FAF",
                                        background: "white" }}
                               title="Hủy bỏ" onClick={() => history.back()}/>
                <ButtonOutLine
                        className={classes.btnSave}
                        title={'Lưu'} 
                        style={{  background: '#005FAF', marginLeft: 10 }}
                        onClick={saveAppNoti}/>
            </Box>
        </Box>
    </PageComponent>
    )
}

export default SetUpNotification;
