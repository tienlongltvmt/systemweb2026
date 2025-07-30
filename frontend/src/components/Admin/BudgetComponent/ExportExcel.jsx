import React,{useState,useEffect,useRef} from 'react';
import {colors} from '@constants/colors';
import {Button, Typography} from '@material-ui/core';
import {definedKeyValueExportWork} from '@constants/defaultValue';
import {searchApi} from '@services/apis/search';
import {
    showTypeWork,convertDatetimeToDateMinutes,calculateSLA,
    renderIconLevel,isOverDueDate,renderModelByKey, toastFail
} from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import { LoadingHelper } from '@helpers/';
import { downloadxlsx } from '@constants/shared';

const ExportExcel =(props)=>{
    const {filterWork,totalRecord} = props;
    const [dataExport,setDataExport] = useState([]);
    const [headersExport,setHeadersExport] =useState([]);
    const [isLoading, setIsLoading] = useState(false)
    const [currentExport, setCurrentExport] = useState()

    const exportRef =useRef();

    async function getDataExport(params){
        if(filterWork){
            const dataExportTmp = await searchApi({
                ...filterWork,
                limit: 20, // todo
            });
            const listDataTmp=[];
            if(dataExportTmp?.data?.result?.RESULT=='SUCCESS'){
                const userInfo = getUserInfoAruze();
                const dataResultTmp  = dataExportTmp?.data?.result?.list_result;
                if(dataResultTmp && Array.isArray(dataResultTmp) &&
                dataResultTmp.length>0 &&
                dataResultTmp.map(item=>{
                    const typeWorkObj = showTypeWork(item?.type);
                    listDataTmp.push({
                        type:typeWorkObj?.label,
                        name:item?.name,
                        name_request:item?.name_request,
                        feature:userInfo?.uid ==item?.user_id ? 'Nhận việc' :
                            (userInfo?.uid ==item?.create_by_id ? 'Giao việc' : '' ),
                        state:item?.state,
                        // created_date:convertDatetimeToDateMinutes(item?.created_date),
                        deadline_date:convertDatetimeToDateMinutes(item?.deadline_date),
                        bas_limit_time:calculateSLA(item?.bas_limit_time),
                        author_department_name:item?.author_department_name,
                        create_by_name:item?.create_by_name,
                        assign_department_name:item?.assign_department_name,
                        user_name:item?.user_name,
                    });

                }))
                return listDataTmp
                // dataResultTmp.unshift(listResultHeader)
                // await downloadxlsx(dataResultTmp, 'Công việc hoàn thành', {skipHeader: true})
                // await setIsLoading(false)

                //     setHeadersExport(listResultHeader);
                // setDataExport(listDataTmp);
                // exportRef.current?.link.click();
            }else {
                return listDataTmp
            }
        }
    }

      
    async function DataExport() {

        setIsLoading(true)
          let promises = [];
          const totalPage = Math.floor(totalRecord/30) + 1

            for (let i = 1; i <= totalPage; ++i) {
                setCurrentExport( totalPage === 1 ? totalRecord : i* 30 )
              const newData = await getDataExport({page: i});
              promises = [...promises, ...newData]
            }
            Promise.all(promises)
              .then((results) => {
                downloadxlsx([definedKeyValueExportWork,...results], 'Tra cứu ngân sách', {skipHeader:true})
                setIsLoading(false)
                exportRef.current?.link.click();

              })
              .catch((e) => {
                setIsLoading(false)
                toastFail(e)
              });
      }

    return (
        <>
            <LoadingHelper
                openDialog={isLoading}
                dialogTitle={`Export ${currentExport}/${totalRecord}`}
            />
            <Button
                style={styles?.buttonAdd}
                onClick={()=>DataExport()}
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