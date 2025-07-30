import React,{useState,useEffect,useRef} from 'react';
import {colors} from '@constants/colors';
import {Button, Typography} from '@material-ui/core';
import {getReportBusinessInfoApi} from '@services/apis/report';
import {definedKeyValue} from '@constants/defaultValue';
import { LoadingHelper } from '@helpers/';
import { saveAsExcelStatistical } from '@constants/shared';


const ExportExcel =(props)=>{
    const {filterWork} = props;
    const [dataExport,setDataExport] = useState([]);
    const [headersExport,setHeadersExport] =useState([]);
    const [isLoading, setIsLoading] = useState(false)
    const exportRef =useRef();

    async function getDataExport(){
        if(filterWork && filterWork?.value){
            setIsLoading(true)
            const dataExportTmp = await getReportBusinessInfoApi({
                ...filterWork,
                limit:false
            });
            if(dataExportTmp?.data?.result?.RESULT=='SUCCESS' && _.isEmpty(data?.error)){
                const listResultHeader =[];
                const dataResultTmp = dataExportTmp?.data?.result?.data;
                await saveAsExcelStatistical(dataResultTmp, 'Báo cáo công việc', setIsLoading)
                exportRef.current?.link.click();
            }else {
                setIsLoading(false)
            }
        }
    }
    return (
        <>
            <LoadingHelper
                openDialog={isLoading}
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