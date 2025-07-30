import React,{useState,useEffect,useRef} from 'react';
import {colors} from '@constants/colors';
import {Button, Typography} from '@material-ui/core';
import {getReportBusinessInfoApi} from '@services/apis/report';
import {definedKeyValue} from '@constants/defaultValue';
import { LoadingHelper } from '@helpers/';
import { saveAsExcelStatistical } from '@constants/shared';
import { fakeTreeData, columns } from './contants';
import {downloadFileRequestList } from '@apis/work'
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import axios from 'axios';
import { API_REQUEST_REQUEST_FILE } from '@services/types/apiEndPoint';
import { toastFail } from '@commons/utils';

const ExportExcel =(props)=>{
    const {filterWork,dataExport} = props;
    const [isLoading, setIsLoading] = useState(false)
    const exportRef =useRef();

    async function getDataExport(){
        setIsLoading(true)
        // let newColumns = columns.filter(i=>i.key !== 'expand' && i.key !== '' && i.key !== 'copy' && i.key !== 'level').concat([{title:'Mức độ ưu tiên',key:'default_urgency'},{title:'Mức độ quan trọng',key:'default_impact'}])
        // await saveAsExcelStatistical(dataExport, 'Tra cứu công việc', setIsLoading,newColumns)
        // exportRef.current?.link.click();

        const formData = new FormData();

        formData.append('login',getUserInfoAruze()?.login)
        formData.append('params',JSON.stringify(filterWork?.params))
        const xAccessToken = getTokenAzure();
        const headers = {
          Authorization: `Bearer ${xAccessToken}`,
          'Content-Type': 'application/json',
        };
        axios({
          url: API_REQUEST_REQUEST_FILE,
          method: 'POST',
          data: formData,
          responseType: 'blob', // important
          headers: headers,
        }).then(r =>{
            const url = window.URL.createObjectURL(new Blob([r.data]));
            const link = document.createElement('a');
            link.href = url;
            link.target = "_blank";
            link.setAttribute('download', "Tra cứu công việc.xlsx"); //or any other extension
            document.body.appendChild(link);
            link.click();
        })
        .catch(err=>{
            toastFail('Đã có lỗi xảy ra khi tải file xuống')
        })
        .finally(()=> setIsLoading(false))
    }
    const onClose = () =>{
        setIsLoading(false)
    }
    return (
        <>
            <LoadingHelper
                openDialog={isLoading}
                onCloseDialog={onClose}
            />
            <Button
                style={styles?.buttonAdd}
                onClick={()=>getDataExport()}
            >
                <Typography style={styles.titleStyles}>
                        Xuất file excel
                </Typography>
            </Button>
        </>
    );
};
export default ExportExcel;

const styles = {
    buttonAdd: {
        width: 120,
        height:32,
        backgroundColor: colors?.lightYellow,
        padding: 0, paddingLeft: 4,
        borderRadius:5,
        alignItems: 'center',
        justifyContent:'center'
    },
    titleStyles: {
        fontSize: 14, fontWeight: '500',
        color: colors?.white,
        padding:0
    },
    
};
const headers = [
    { label: 'First Name', key: 'firstname' },
    { label: 'Last Name', key: 'lastname' },
    { label: 'Email', key: 'email' }
];

const data =[
    { firstname: 'Ahmed', lastname: 'Tomi', email: 'ah@smthing.co.com' },
    { firstname: 'Raed', lastname: 'Labes', email: 'rl@smthing.co.com' },
    { firstname: 'Yezzi', lastname: 'Min l3b', email: 'ymin@cocococo.com' }
];

